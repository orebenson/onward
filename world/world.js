// Local coordinates for every part start at its bottom-centre anchor.
const World=(()=>{
  const {length,blend,layers,biomes,route,opening}=worldRig;
  // The road opens with areas of their own length. After them the route carries on in order and loops, one length per biome.
  let loopFrom=0;
  const roads=opening.map(a=>({index:route.indexOf(a.biome),start:loopFrom,end:loopFrom+=a.length}));
  const loopFirst=roads.length?roads[roads.length-1].index+1:0;
  // The one place that turns metres into an area. Boundaries are the middle of the colour blend.
  function area(m){
    if(!(m>0))m=0; // NaN too
    if(m<loopFrom)return roads.find(a=>m<a.end);
    const n=Math.floor((m-loopFrom)/length),start=loopFrom+n*length;
    return {index:(loopFirst+n)%biomes.length,start,end:start+length};
  }
  // The biome the hero is in: it changes once the colours have finished blending.
  const biome=m=>biomes[area(m-blend/2).index];
  // The middle of a biome's first area, where its palette is unblended.
  function middle(index){
    const a=roads.find(a=>a.index===index)||area(loopFrom+(index-loopFirst+biomes.length)%biomes.length*length);
    return (a.start+a.end)/2;
  }
  const paths=new Map();
  function noise(n,seed){
    let h=Math.imul(n,0x9e3779b1)^seed;
    h=Math.imul(h^(h>>>16),0x7feb352d);
    h=Math.imul(h^(h>>>15),0x846ca68b);
    return ((h^(h>>>16))>>>0)/4294967296;
  }
  function transition(m){
    // Start the route in the middle of the first palette, with no wrap at zero.
    const from=area(m-blend/2),next=area(m+blend/2);
    const u=next.start>from.start?(m+blend/2-next.start)/blend:0;
    return [biomes[from.index],biomes[next.index],u*u*(3-2*u)];
  }
  function palette(from,next,t){
    return from.palette.map((color,j)=>{
      if(!t)return '#'+color;
      const a=parseInt(color,16),b=parseInt(next.palette[j],16);
      const channel=s=>Math.round(((a>>s)&255)*(1-t)+((b>>s)&255)*t);
      return 'rgb('+channel(16)+','+channel(8)+','+channel(0)+')';
    });
  }
  // Use absolute distance so the first meadow stays bright but later visits never reset to daylight.
  // Paced for a 25 km road: full daylight for the first area, half dark near 8 km, nine tenths by the end.
  function dread(m,pullback=0){
    const depth=1-Math.exp(-Math.max(0,m-1000)/10000);
    return depth+(1-depth)*.72*Math.min(1,pullback);
  }
  function draw(c,w,h,ground,m,time,opt={}){
    const d=m*6,seed=opt.seed??worldRig.seed,hidden=opt.hidden||{};
    const [from,next,mix]=transition(m);
    const [sky,haze,far,ridge,bank,,,,cap,lip,stone,deep]=palette(from,next,mix);
    const night=dread(m,opt.pullback);
    const eclipse=Math.max((from.eclipse??0)*(1-mix)+(next.eclipse??0)*mix,night);
    function path(color,s){
      if(!paths.has(s))paths.set(s,new Path2D(s));
      c.fillStyle=color;c.fill(paths.get(s));
    }
    function oval(color,x,y,a,b=a){
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill();
    }
    function rect(color,x,y,a,b){
      c.fillStyle=color;c.fillRect(x,y,a,b);
    }
    function hills(speed,base,amp,color){
      c.beginPath();c.moveTo(0,h);
      for(let x=0;x<w+5;x+=5){
        const u=(x+d*speed)/65;
        c.lineTo(x,base+amp*(Math.sin(u)+.32*Math.cos(u*2.65)));
      }
      c.lineTo(w,h);c.fillStyle=color;c.fill();
    }
    // Compute each anchor from its absolute cell. Seeking, death and reload
    // therefore need no history. Overscan covers the widest scaled silhouette.
    function layer(key,paint,row=0,cloudRig,opacity=1){
      if(hidden[key])return;
      const {speed,step,lift}=layers[key];
      const off=d*speed+(key==='clouds'?time*3:0)-row%2*step/2;
      const margin=key==='skyline'?270:key==='clouds'?310:key==='grove'?130:80;
      for(let i=Math.floor((off-margin)/step);i*step<off+w+margin;i++){
        const n=i*17+row*31+key.charCodeAt(0);
        const r=noise(n,seed),solid=key==='body'||key==='surface';
        const anchor=(i+(solid?0:.42*r))*step;
        // The material changes as the boundary travels across the screen.
        const at=(anchor-w/2)/(6*speed);
        const rig=cloudRig??biomes[area(at).index],slot=rig.slots[key];
        const trail=key==="edge"&&m>=12000&&i%9===0;
        if(!trail&&noise(n+1,seed)>=slot.density)continue;
        // Keep landmarks at least four cells apart, even at biome joins.
        let pool=slot.parts;
        if(key==='grove' && i%4 && pool.includes('gate')){
          pool=pool.filter(id=>id!=='gate');
          if(!pool.length)continue;
        }
        const part=trail?"footprint":pool[Math.floor(noise(n+2,seed)*pool.length)];
        const x=anchor-off,y=ground*(1-lift)-(key==='clouds'?r*56:0);
        const s=solid?1:slot.scale*(.72+.49*noise(n+3,seed));
        c.save();c.globalAlpha*=opacity;c.translate(x,y);c.scale(s,s);
        paint(part,r,rig.palette,step,i,s);
        c.restore();
        if(opt.anchors){
          const guide=y+(key==='body'?row*25+20:0);
          rect('#ff3377',x-4,guide-1,8,2);rect('#ff3377',x-1,guide-4,2,8);
        }
      }
    }
    const g=c.createLinearGradient(0,0,0,ground*.8);
    g.addColorStop(0,sky);g.addColorStop(1,haze);
    rect(g,0,0,w,h);
    if(night){
      const veil=c.createLinearGradient(0,0,0,ground*.78);
      veil.addColorStop(0,'#06051a');veil.addColorStop(.54,'#351435');veil.addColorStop(1,'#e44d55');
      c.save();c.globalAlpha=night*.96;rect(veil,0,0,w,ground);c.restore();
    }
    const sunX=w*.74,sunY=ground*.28;
    const radius=(28+22*eclipse)*(1+(opt.pullback||0));
    const glow=c.createRadialGradient(sunX,sunY,radius*.7,sunX,sunY,radius*2.6);
    glow.addColorStop(0,haze);
    glow.addColorStop(1,'#ffae5800');
    c.save();
    c.globalAlpha=.18+eclipse*.4;
    rect(glow,0,0,w,ground);
    c.restore();
    oval('#fff1bb',sunX,sunY,radius);
    if(eclipse>0){
      c.save();
      c.globalAlpha=eclipse;
      oval('#ffad67',sunX,sunY,radius);
      oval('#261022',sunX-1,sunY-3,radius-3);
      // As the eclipse grows, its corona hooks inward like a closing iris.
      c.translate(sunX,sunY);c.scale(radius/50,radius/50);
      c.globalAlpha=night*night;
      for(let i=0;i<16;i++){
        c.rotate(Math.PI/8);
        path('#ff845d',i%2?'M-5 -48 Q-11 -62 3 -69 Q-4 -62 1 -49':'M-5 -49 Q-18 -74 9 -92 Q-7 -74 2 -49');
      }
      oval('#10081e',0,0,47);
      path('#ff764b','M-31 0 Q0 -21 31 0 Q0 21 -31 0');
      oval('#ffcf83',0,0,10);
      oval('#160a1c',-2,0,3,11);
      c.restore();
    }
    function clouds(part,r,p){
      if(part==='rays'){
        const beam=c.createLinearGradient(0,-34,0,150);
        beam.addColorStop(0,'#'+p[1]+'85');
        beam.addColorStop(1,'#'+p[1]+'00');
        path(beam,'M-62 -30 H-50 L-126 152 H-193 Z M-30 -30 H-23 L-55 152 H-81 Z M-11 -30 H-6 L-14 145 H-35');
        path('#'+p[1]+'d0','M-87 -25 Q-84 -35 -62 -33 Q-49 -50 -25 -38 Q-9 -59 19 -40 Q50 -44 55 -28 Q42 -21 -87 -25');
      }else if(part==='storm'){
        const base='#'+p[2],rim='#'+p[1];
        path(base+'ec','M-149 -21 Q-115 -64 -61 -54 Q-20 -82 24 -51 Q101 -65 146 -23 Q106 -3 62 -17 Q26 12 -18 -11 Q-53 -1 -97 -17 Z');
        path(rim+'66','M-129 -24 Q-74 -26 -40 -17 Q-15 -35 31 -20 Q53 -14 82 -31 Q113 -37 144 -27 Q126 -18 89 -20 Q55 -5 35 -13 Q-2 -23 -38 -9 Q-74 -17 -129 -24');
        if(r>.58){
          path(rim+'59','M30 -17 L-1 26 H20 L-11 78 35 14 H13 L43 -17');
          path('#ecfff4bb','M35 -14 L7 20 H25 L-4 66 29 17 H12 L37 -14');
        }
      }else if(part==='aurora'){
        const curtain=c.createLinearGradient(0,-75,0,40);
        curtain.addColorStop(0,'#'+p[7]+'00');
        curtain.addColorStop(.62,'#'+p[7]+'92');
        curtain.addColorStop(1,'#'+p[1]+'12');
        path(curtain,'M-164 -47 C-99 -75 -51 3 12 -23 S108 -70 164 -29 L164 -6 C98 -38 76 2 16 16 S-103 -46 -164 -16');
        path('#'+p[7]+'69','M-164 -16 C-108 -51 -49 24 16 16 S101 -37 164 -6 C107 -30 79 7 17 21 S-109 -45 -164 -16');
      }else if(part==='stars'){
        oval('#'+p[7]+'38',-20,4,19);
        path('#'+p[7]+'88','M-137 -39 L-22 -3 -16 6 -27 7 Z');
        path('#fff0f8','M-25 4 L-20 -4 -16 4 -20 11 Z M47 -31 L49 -36 51 -31 49 -26 Z M92 4 L94 0 96 4 94 8 Z');
        oval('#'+p[7]+'a5',22,-15,1.3);
        oval('#'+p[7]+'a5',70,23,1.2);
        oval('#'+p[7]+'a5',-71,20,1.6);
      }else if(part==='cloud'){
        path('#ffffffb0','M-55 0 Q-52 -8 -32 -8 Q-27 -26 -7 -20 C5 -44 34 -30 32 -13 Q51 -13 53 -3 Q25 4 -55 0');
        oval('#ffffff85',-26,7,17,1.5);
      }else{
        const smoke=part==='smoke';
        path('#'+p[2]+(smoke?'c8':'6a'),'M-124 0 Q-88 -16 -58 -11 Q-32 -36 4 -23 Q37 -42 60 -22 Q98 -24 124 -8 Q61 -11 27 0 Q-25 13 -124 0');
        path('#'+p[1]+'65','M-91 4 Q-41 8 -3 -1 Q45 -15 103 -9 Q53 -4 26 6 Q-18 21 -91 4');
      }
    }
    const ordinaryClouds=rig=>rig.slots.clouds.parts.every(id=>id==='cloud');
    const sameClouds=ordinaryClouds(from)&&ordinaryClouds(next)&&
      from.slots.clouds.scale===next.slots.clouds.scale&&from.slots.clouds.density===next.slots.clouds.density;
    const light=1-night*.76;
    layer('clouds',clouds,0,from,light*(sameClouds?1:1-mix));
    if(mix&&!sameClouds)layer('clouds',clouds,0,next,light*mix);
    layer('skyline',(part,r,p)=>{
      const shadow='#'+p[3]+'ba',rim='#'+p[1]+'81';
      if(part==='terrace'){
        path(far,'M-135 0 Q-103 -15 -80 -55 Q-60 -87 -32 -78 Q-17 -112 12 -127 Q37 -116 51 -86 Q74 -71 87 -42 L135 0');
        path(shadow,'M12 -127 Q37 -116 51 -86 Q74 -71 87 -42 L135 0 H1 L27 -38 17 -72 28 -92');
        path(rim,'M-80 -55 Q-57 -94 -32 -78 Q-18 -113 12 -127 Q-1 -110 -7 -93 Q-40 -73 -57 -43 Q-78 -36 -103 -13 M-39 -36 Q-12 -51 20 -54 L10 -47 Q-15 -44 -39 -36');
      }else if(part==='cliff'){
        path(far,'M-132 0 L-95 -35 -79 -101 -50 -122 -24 -119 -9 -152 24 -148 37 -83 61 -90 75 -54 102 -47 132 0');
        path(shadow,'M24 -148 L37 -83 61 -90 75 -54 102 -47 132 0 H43 L21 -45 24 -76 8 -74 14 -121');
        path(rim,'M-79 -101 L-50 -122 -24 -119 -9 -152 24 -148 8 -137 -7 -140 -20 -108 -51 -112 -68 -92 M-67 -65 L-33 -73 -6 -71 -37 -61 -70 -59 M24 -42 L51 -44 88 -37 100 -30 49 -36');
      }else if(part==='citadel'){
        path(far,'M-128 0 L-95 -20 -83 -60 -77 -59 -77 -96 -72 -106 -66 -96 -66 -67 -52 -70 -44 -146 -32 -168 -20 -144 -15 -104 -2 -108 8 -127 20 -108 25 -71 42 -64 52 -107 61 -127 69 -104 76 -71 94 -53 111 -16 128 0');
        path(shadow,'M-32 -168 L-20 -144 -15 -104 -2 -108 8 -127 20 -108 25 -71 42 -64 52 -107 61 -127 69 -104 76 -71 94 -53 111 -16 128 0 H-25 L-24 -47 -34 -74 -29 -92');
        path(rim,'M-40 -124 L-33 -137 -27 -124 V-110 H-40 Z M3 -101 L8 -113 14 -100 V-88 H3 Z M55 -94 L61 -107 66 -94 V-81 H56 Z');
      }else if(part==='glacier'){
        path(far,'M-136 0 L-83 -38 -61 -91 -48 -84 -27 -141 -8 -137 22 -174 44 -110 64 -119 75 -78 106 -47 136 0');
        path(shadow,'M22 -174 L44 -110 64 -119 75 -78 106 -47 136 0 H24 L32 -44 13 -76 23 -113');
        path('#e3fcffb5','M-61 -91 L-48 -84 -27 -141 -8 -137 22 -174 44 -110 64 -119 72 -92 54 -97 43 -81 25 -122 11 -108 6 -130 -14 -115 -27 -124 -44 -79 -70 -68');
        path('#a8fff2a0','M-17 -94 L-7 -81 -17 -48 -8 -21 -26 -47 Z M44 -79 L59 -72 50 -47 61 -31 43 -44');
      }else if(part==='island'){
        c.save();c.translate(0,-32-r*39);
        path(far,'M-113 -43 L-75 -57 -56 -87 -33 -77 -11 -113 9 -101 34 -75 55 -81 69 -63 113 -47 67 -34 31 -4 8 5 -9 -3 -31 -19 -60 -25');
        path(shadow,'M-113 -43 L-52 -42 -26 -48 15 -40 52 -45 113 -47 67 -34 31 -4 8 5 -9 -3 -31 -19 -60 -25');
        path('#'+p[7]+'a5','M-75 -57 L-56 -87 -33 -77 -11 -113 9 -101 34 -75 55 -81 69 -63 49 -71 31 -65 6 -91 -10 -99 -29 -68 -54 -75 Z');
        path('#'+p[7]+'af','M-23 -26 L-12 -22 -4 -1 -13 -7 Z M36 -31 L48 -35 28 -13 19 -10 Z');
        c.restore();
      }else if(part==='caldera'){
        path(far,'M-128 0 L-83 -29 -51 -64 -27 -119 -10 -124 9 -116 29 -126 57 -66 89 -32 128 0');
        path('#'+p[3],'M9 -116 L29 -126 57 -66 89 -32 128 0 H26 L37 -27 15 -56 26 -77');
        path('#'+p[7]+'aa','M-27 -119 L-10 -124 9 -116 29 -126 22 -110 7 -107 1 -88 -19 -75 -30 -45 -58 -28 -36 -51 -28 -80 -7 -98 -10 -111');
        path('#'+p[1]+'88','M-18 -126 Q-43 -152 -22 -163 Q-58 -174 -94 -170 Q-52 -200 -1 -177 Q30 -171 13 -151 Q6 -140 28 -126 Q2 -133 -18 -126');
      }else if(part==='fang'){
        path(far,'M-132 0 L-75 -42 -80 -111 -55 -87 -39 -30 -20 -60 -33 -151 1 -179 12 -104 32 -62 49 -53 69 -126 82 -151 84 -83 108 -38 132 0');
        path('#'+p[3],'M1 -179 L12 -104 32 -62 49 -53 30 -36 53 0 H-4 L9 -45 -12 -83 M82 -151 L84 -83 108 -38 132 0 H78 L68 -39');
        path('#'+p[7]+'52','M-33 -151 L1 -179 -13 -148 -19 -105 M69 -126 L82 -151 77 -107 63 -72');
      }else if(part==='warfort'){
        // A stockade on a hill: sharpened walls, two lookouts and a chieftain's horned hall.
        path(far,'M-152 36 L-134 0 -112 -22 -104 -52 -99 -62 -94 -52 -89 -64 -84 -52 -80 -62 -77 -96 -83 -97 -84 -108 -67 -128 -50 -108 -51 -97 -57 -96 -55 -60 -49 -70 -44 -58 -38 -70 -33 -60 -28 -88 -38 -112 -35 -138 -27 -116 -15 -106 0 -124 15 -106 27 -116 35 -138 38 -112 28 -88 33 -60 39 -70 45 -58 51 -70 57 -58 62 -66 64 -82 59 -83 58 -92 72 -108 86 -92 85 -83 80 -82 82 -58 88 -66 94 -54 100 -62 107 -48 114 -20 134 0 152 36');
        path(shadow,'M0 -124 L15 -106 27 -116 35 -138 38 -112 28 -88 33 -60 H15 V-86 L9 -98 Z M72 -108 L86 -92 85 -83 80 -82 82 -58 H76 V-83 L80 -91 Z M-67 -128 L-50 -108 -51 -97 -57 -96 -55 -60 H-62 V-97 L-58 -107 Z M-94 -52 L-89 -30 -84 -52 -89 -64 Z M-49 -70 L-44 -58 -46 -30 -51 -56 Z M51 -70 L57 -58 54 -30 49 -56 Z M100 -62 L107 -48 104 -22 98 -50 Z M-62 -40 L82 -36 100 -24 -96 -28 Z');
        path(rim,'M-84 -108 L-67 -128 -62 -121 -76 -106 Z M-38 -112 L-35 -138 -32 -118 -28 -108 Z M-22 -100 L0 -124 5 -118 -14 -97 Z M59 -92 L72 -108 76 -103 66 -91 Z M-104 -52 L-99 -62 -97 -57 -103 -34 -108 -30 Z');
        path('#'+p[7]+'c4','M-70 -106 H-63 V-98 H-70 Z M-9 -84 Q0 -99 9 -84 V-66 H-9 Z M69 -92 H75 V-85 H69 Z');
      }else if(part==='mesa'){
        path(far,'M-110 0 L-51 -35 -43 -104 -16 -106 -12 -135 28 -135 39 -55 60 -49 72 -15 106 0');
        path('#60315c40','M-2 -135 H28 L39 -55 60 -49 72 -15 106 0 H-35 L-9 -50');
        path('#fff8bf88','M-44 -104 L-16 -106 -12 -135 H28 V-129 H-7 L-9 -97 H-44');
      }else{
        path(far,'M-122 0 L-55 -74 -43 -70 -4 -145 12 -122 26 -115 49 -62 61 -70 123 0');
        path('#43357430','M-4 -145 L12 -122 26 -115 49 -62 61 -70 123 0 H8 L-10 -67 2 -86');
        path(part==='spire'?'#ffcff6a0':'#ffffffb8','M-4 -145 L12 -122 26 -115 35 -94 12 -105 4 -97 -7 -116 -30 -95');
        if(part==='spire')path('#ffe2ff88','M-4 -145 L4 -97 -12 -53');
      }
    });
    hills(.22,ground*.75,24,ridge);
    // The horizon veil sits between the skyline and the combat-side scenery.
    const veil=c.createLinearGradient(0,ground*.47,0,ground*.98);
    veil.addColorStop(0,'transparent');
    veil.addColorStop(.52,haze);
    veil.addColorStop(1,'transparent');
    c.save();c.globalAlpha=.26;rect(veil,0,ground*.47,w,ground*.51);c.restore();
    layer('grove',(part,r,p)=>{
      const [dark,mid,light]=p.slice(5,8).map(v=>'#'+v);
      if(r<.5)c.scale(-1,1);
      switch(part){
        case 'oak':
          path('#593d38','M-12 5 Q-4 -10 -7 -36 L-26 -62 -5 -49 2 -88 7 -45 28 -58 8 -29 Q5 -5 17 5');
          path('#996047','M-7 0 L-2 -13 -4 -41 1 -32 1 -8');
          for(const [x,y,a] of [[-21,-55,22],[18,-60,28],[-6,-84,29]]){
            oval(dark,x,y,a);oval(mid,x-2,y-5,a*.92);
            oval(light,x-6,y-a*.62,a*.69,a*.43);
            oval(light,x+10,y-a*.46,a*.32);
            oval('#fff6a880',x-10,y-a*.83,5,2);
          }
          break;
        case 'gate':
          path(dark,'M-31 2 L-27 -76 H-18 L-21 2 M21 2 L18 -76 H27 L31 2 M-36 -55 H36 V-48 H-36 M-47 -87 Q0 -78 47 -87 L41 -75 Q0 -68 -41 -75');
          path(mid,'M-40 -75 H40 L33 -69 H-33 M-5 -69 H5 V-54 H-5');
          rect('#ffe59f',-2,-66,4,8);
          break;
        case 'pine':
          rect(dark,-5,-39,10,43);
          for(let j=0;j<3;j++){
            c.save();c.translate(0,-15-j*27);c.scale(1-.16*j,1);
            path(dark,'M-37 0 Q-12 -25 0 -60 Q10 -25 37 0 Q20 6 0 1 Q-20 7 -37 0');
            path(mid,'M-35 -3 L0 -60 -6 -18 5 -20 -8 -6 -22 -4 -17 -11');
            path(light,'M-31 -9 Q-12 -33 0 -60 Q13 -31 30 -10 L14 -14 16 -8 -3 -15 -14 -9 -13 -15');
            c.restore();
          }
          break;
        case 'cactus':
          path(dark,'M-10 3 V-34 Q-39 -32 -37 -60 V-67 A7 7 0 0 1 -23 -67 V-55 Q-23 -47 -10 -48 V-88 A11 11 0 0 1 12 -88 V-38 Q26 -36 26 -49 V-55 A6 6 0 0 1 38 -55 V-41 Q38 -23 12 -24 V3');
          oval(mid,-2,-45,8,52);rect(light,-6,-88,3,70);
          oval('#ff7759',0,-99,8,5);oval('#ffdc80',-3,-101,4,3);
          break;
        case 'willow':
          path(dark,'M-22 4 L-12 -14 -6 -48 -27 -75 -49 -65 -67 -35 -64 -73 -41 -99 -9 -101 17 -117 44 -107 61 -80 69 -43 53 -57 45 -37 37 -75 22 -86 11 -59 7 -17 24 4');
          path(mid,'M-57 -66 L-38 -94 -10 -97 17 -113 41 -104 55 -84 63 -63 48 -74 41 -57 35 -84 16 -96 -8 -80 -19 -58 -26 -79 -44 -76 -55 -53');
          path(light,'M-48 -85 Q-31 -104 -10 -93 Q16 -124 42 -101 L50 -89 Q20 -103 -8 -82 Q-30 -92 -48 -75');
          path(light+'91','M-52 -75 L-47 -71 -50 -44 -55 -35 Z M31 -88 L35 -88 40 -60 37 -53 Z M52 -84 L57 -82 62 -51 58 -54 Z');
          break;
        case 'monolith':
          path(dark,'M-42 3 L-36 -18 -24 -27 -18 -120 -6 -144 15 -137 25 -116 23 -33 40 -20 47 3');
          path(mid,'M-18 -120 L-6 -144 15 -137 9 -125 14 -31 2 -20 -21 -28');
          path(light+'bd','M-5 -112 L4 -119 11 -105 2 -96 Z M-5 -84 L2 -92 2 -76 9 -67 2 -48 -2 -66 1 -74 Z');
          path(light+'6c','M-33 -16 L-20 -24 -3 -15 -17 -11 -31 -8 Z M15 -27 L31 -18 36 -7 22 -14');
          break;
        case 'lighthouse':
          path(dark,'M-50 4 L-44 -18 -25 -24 -19 -98 -26 -98 -26 -111 -19 -111 -19 -127 -32 -127 0 -151 31 -127 19 -127 19 -111 27 -111 27 -98 19 -98 25 -25 45 -13 51 4');
          path(mid,'M-15 -100 H3 L1 -33 -19 -25 Z M-25 -127 L0 -147 19 -127 Z');
          path(light,'M-14 -125 H-4 V-111 H-14 Z M1 -125 H14 V-111 H1 Z M-17 -72 H-10 V-60 H-17 Z');
          path(light+'37','M15 -122 L94 -143 97 -104 15 -114 Z');
          break;
        case 'spiregate':
          path(dark,'M-54 4 L-42 -18 -39 -75 -49 -97 -28 -122 -18 -145 -14 -121 0 -138 15 -121 21 -146 30 -119 49 -97 39 -75 42 -18 54 4 H16 L22 -24 21 -59 0 -93 -21 -59 -22 -24 -16 4');
          path(mid,'M-39 -75 L-49 -97 -28 -122 -18 -145 -21 -111 -37 -95 -29 -77 -31 -17 -41 3 H-54 Z M21 -146 L30 -119 49 -97 39 -75 42 -18 54 4 H37 L29 -27 29 -80 38 -97 25 -112');
          path(light+'bb','M-24 -73 L0 -109 25 -73 26 -58 18 -65 0 -91 -18 -65 -24 -54 Z');
          path(light,'M-6 -125 L0 -135 6 -125 0 -117 Z');
          break;
        case 'deadwood':
          path(dark,'M-18 4 L-7 -16 -11 -51 -36 -74 -46 -110 -33 -87 -17 -76 -22 -114 -10 -146 -11 -108 2 -79 26 -99 31 -132 38 -106 27 -80 12 -65 15 -38 42 -55 54 -81 50 -53 17 -23 24 4');
          path(mid,'M-10 0 L-1 -21 -5 -52 -21 -75 -7 -66 1 -79 5 -50 10 -29 8 -8 16 3');
          path(light+'65','M-11 -108 L-10 -146 -20 -111 -16 -89 M30 -115 L31 -132 35 -111 29 -92');
          break;
        case 'ruin':
          path(dark,'M-48 3 L-44 -65 -32 -68 -31 -101 -19 -113 -4 -104 17 -114 27 -95 29 -68 44 -66 50 3 H19 L16 -58 2 -75 -15 -58 -20 3');
          path(mid,'M-44 -65 L-32 -68 -31 -101 -19 -113 -22 -66 -31 -48 -36 2 H-48 M2 -75 L17 -82 29 -61 35 2 H19 L16 -58');
          path(light+'88','M-31 -101 L-19 -113 -4 -104 17 -114 25 -102 6 -94 -5 -96 -18 -101 -22 -88');
          break;
        case 'arch':
          path(dark,'M-61 4 L-51 -32 -58 -70 -50 -108 -31 -155 -17 -174 -24 -120 -16 -115 0 -133 18 -115 26 -122 24 -164 51 -125 58 -86 44 -42 58 4 H18 L26 -49 24 -77 1 -101 -23 -79 -25 -48 -16 4');
          path(mid,'M-61 4 L-51 -32 -58 -70 -50 -108 -31 -155 -37 -102 -32 -72 -40 -41 -35 4 M24 -164 L51 -125 58 -86 44 -42 58 4 H38 L35 -37 43 -77 38 -117');
          path(light+'c4','M-23 -79 L1 -101 24 -77 25 -61 15 -76 1 -86 -13 -75 -24 -55');
          path(light+'99','M-45 -71 L-38 -61 -44 -40 -40 -22 -48 -6 -46 -26 -49 -42 -43 -61 M43 -77 L49 -58 40 -37 45 -17 36 -3 40 -20 35 -37');
          break;
        case 'hut':
          // Hides over bent ribs, tusks at the smoke hole and a lit doorway.
          path(dark,'M-62 4 Q-58 -44 -30 -72 L-10 -88 -23 -114 -4 -98 0 -92 5 -98 24 -114 11 -87 32 -70 Q58 -42 63 4');
          path(mid,'M-55 0 Q-50 -42 -26 -66 L-6 -82 -2 -58 -13 -30 -16 0 Z M9 -82 L28 -64 Q40 -50 47 -30 L30 -36 19 -58 Z');
          path('#e9dcb4','M-10 -86 L-23 -114 -3 -94 Z M11 -86 L24 -114 5 -94 Z');
          path(light+'70','M-46 -18 L-40 -38 -24 -58 -29 -36 -34 -16 Z M12 -74 L26 -60 36 -46 22 -54 Z');
          path('#e9dcb4a0','M-31 -66 L-28 -68 Q-36 -36 -36 0 H-40 Q-39 -38 -31 -66');
          path(light,'M-9 4 Q-10 -34 5 -48 Q22 -34 22 4');
          path('#ffe59f','M-2 4 Q-3 -22 6 -34 Q15 -22 15 4');
          path(dark,'M-12 -36 Q5 -58 25 -34 L16 -38 13 -30 6 -42 1 -31 -5 -39');
          break;
        case 'palisade':
          // Slightly wider than a cell, so neighbours read as one broken wall.
          path(dark,'M-52 4 L-50 -52 -43 -68 -36 -54 -34 -62 -26 -80 -18 -62 -16 -52 -8 -70 0 -54 2 -64 11 -84 19 -64 21 -55 28 -70 35 -55 37 -48 45 -62 52 -46 54 4');
          path(mid,'M-48 0 L-46 -51 -43 -61 -40 -50 -42 0 Z M-31 0 V-60 L-26 -73 -23 -58 -24 0 Z M-13 0 V-52 L-8 -63 -5 -50 -6 0 Z M5 0 V-62 L11 -77 13 -60 12 0 Z M24 0 V-54 L28 -63 30 -52 29 0 Z M41 0 V-46 L45 -55 47 -44 46 0 Z');
          path(light+'a0','M-46 -51 L-43 -61 -42 -50 Z M-31 -60 L-26 -73 -27 -58 Z M-13 -52 L-8 -63 -9 -50 Z M5 -62 L11 -77 9 -60 Z M24 -54 L28 -63 27 -52 Z M41 -46 L45 -55 44 -44 Z');
          path('#c9ab6c','M-51 -40 L52 -34 V-29 L-51 -35 Z M-52 -20 L53 -16 V-11 L-52 -15 Z');
          if(r%.25<.1){
            path('#e9dcb4','M2 -40 Q0 -54 11 -55 Q22 -54 20 -40 L16 -36 15 -31 H7 L6 -36 Z');
            path(dark,'M5 -44 H10 V-39 H5 Z M13 -44 H18 V-39 H13 Z');
          }
          break;
        case 'watchtower':
          path(dark,'M-36 4 L-26 -90 H-36 L-38 -112 H-25 V-128 H-38 L0 -164 38 -128 H25 V-112 H38 L36 -90 H26 L36 4 H24 L15 -90 H-15 L-24 4 Z M-28 -7 L20 -46 23 -40 -26 1 Z M28 -7 L-20 -46 -23 -40 26 1 Z M-21 -48 L16 -84 20 -79 -19 -41 Z M21 -48 L-16 -84 -20 -79 19 -41 Z');
          path(mid,'M-32 0 L-23 -86 H-19 L-27 0 Z M19 -86 H23 L32 0 H28 Z M-33 -93 L-34 -106 H34 L33 -101 Z M-29 -131 L0 -158 8 -150 -8 -131 Z');
          path(light,'M-17 -112 V-126 H17 V-112 Z');
          path(dark,'M-6 -111 V-119 Q0 -128 6 -119 V-111 Z');
          path('#c9ab6c','M-37 -100 H37 V-97 H-37 Z');
          path('#e9dcb4','M-3 -160 L-13 -180 1 -167 13 -180 5 -160 Z');
          path('#9c3b2e','M22 -90 H40 L38 -48 31 -58 24 -46 Z');
          path('#e9dcb4','M27 -82 L31 -76 35 -82 35 -72 31 -67 27 -72 Z');
          break;
        case 'totem':
          path(dark,'M-7 4 L-6 -96 -34 -104 -38 -120 -28 -114 -14 -112 Q-18 -138 0 -142 Q18 -138 14 -112 L28 -114 38 -120 34 -104 6 -96 7 4 H18 L15 -6 H-14 L-19 4 Z');
          path(mid,'M-4 0 L-3 -94 H1 L0 0 Z');
          path('#e9dcb4','M-13 -113 Q-15 -136 0 -138 Q15 -136 13 -113 L8 -107 7 -98 H-7 L-8 -107 Z M-14 -111 L-27 -112 -36 -118 -32 -107 -12 -103 Z M14 -111 L27 -112 36 -118 32 -107 12 -103 Z');
          path(dark,'M-9 -120 L-2 -117 -3 -110 -9 -111 Z M9 -120 L2 -117 3 -110 9 -111 Z M-3 -104 H-1 V-98 H-3 Z M2 -104 H4 V-98 H2 Z');
          path('#9c3b2e','M-24 -88 H24 L21 -42 11 -52 1 -34 -9 -51 -20 -40 Z');
          path(light,'M-26 -91 H26 V-85 H-26 Z M-12 -76 L0 -64 12 -76 12 -68 0 -55 -12 -68 Z');
          break;
        case 'bonfire':
          // The glow is a flat halo, like the fireflies: fire here never needs the animation clock.
          oval(light+'20',0,-24,46,38);oval(light+'2c',0,-22,29,28);
          path(light+'d8','M-18 0 Q-25 -20 -14 -31 Q-14 -23 -9 -21 Q-13 -41 1 -56 Q0 -41 9 -34 Q13 -38 12 -43 Q25 -24 18 0');
          path('#ffe59fd8','M-9 0 Q-14 -14 -6 -22 Q-3 -17 0 -17 Q-1 -28 3 -35 Q4 -24 10 -18 Q13 -10 8 0');
          path(dark,'M-32 -1 L-29 -9 26 1 23 6 Z M32 -1 L29 -9 -26 1 -23 6 Z M-36 4 L-32 -5 -24 -7 -17 4 Z M17 4 L23 -7 32 -5 37 4 Z');
          path(mid,'M-28 -7 L-5 -3 -7 0 -29 -4 Z M28 -7 L29 -4 7 0 5 -3 Z');
          break;
        case 'shard':
          for(const a of [-.53,.42,0]){
            c.save();c.rotate(a);c.scale(1,a?.62:1);
            path(dark,'M-17 0 V-87 L-3 -118 17 -92 V0');
            path(mid,'M-17 0 V-87 L-3 -118 4 -84 -4 0');
            path(light,'M-17 -87 L-3 -118 17 -92 4 -84 -3 -108');
            path('#ffffff88','M-17 -87 L4 -84 -17 -51');
            c.restore();
          }
      }
    });
    hills(.63,ground-9,6,bank);
    if(night){
      // Leave the walking surface, weather and combat silhouettes clear.
      const dusk=c.createLinearGradient(0,0,0,ground);
      dusk.addColorStop(0,'#0a061b88');dusk.addColorStop(.62,'#210d30b0');dusk.addColorStop(1,'#090718ce');
      c.save();c.globalAlpha=night;rect(dusk,0,0,w,ground);c.restore();
    }
    layer('weather',(part,r,p,step,i,scale)=>{
      const fall=part==='flakes',size=.9+1.7*r;
      const drift={embers:-29,flakes:27,rain:174,petals:16,leaves:26}[part]??8;
      const y=(((r*ground+time*drift)%ground+ground)%ground-ground)/scale;
      const x=Math.sin(time*1.3+r*50)*10;
      if(part==='rain'){
        c.save();c.translate(x,y);c.rotate(.25);
        oval('#c3ecff80',0,0,.58,8+size*3);
        c.restore();
      }else if(part==='petals'||part==='leaves'){
        c.save();c.translate(x,y);c.rotate(time*1.4+r*35);
        oval('#'+p[7]+'db',0,0,size*1.6,size*.65);
        c.restore();
      }else if(part==='embers'||part==='fireflies'){
        const color=part==='embers'?'#ff7440':'#d1f282';
        oval(color+'35',x,y,size*3);oval(color,x,y,size*.75,size);
      }else if(part==='dust')oval('#fff4b599',x,y,size*4,.8);
      else if(part==='sparks'){
        oval('#83ffff45',x,y,size*3);oval('#ecffff',x,y,size);
      }else oval(fall?'#ffffffcf':'#fffbacbc',x,y,size);
    });
    layer('edge',(part,r)=>{
      if(part==='footprint'){
        // A sunken heel and three toes break the ridge behind the lane.
        oval(stone,0,-9,59,14);oval(deep,0,-8,54,11);
        for(const [x,y,r] of [[13,-22,10],[34,-21,9],[51,-17,7]]){
          oval(stone,x,y,r+2,6);oval(deep,x,y+1,r,4);
        }
        path(lip,'M-59 -8 L-45 -15 -36 -15 -30 -11 -45 -12 Z M-21 -18 L-5 -20 4 -18 -5 -16 Z');
      }else if(part==='pebbles'){
        oval(deep,0,-3,11,6);oval(stone,-1,-6,8,4);
      }else if(part==='bones'){
        path('#cdbb8b','M-14 1 L-13 -4 -4 -3 3 -6 7 -4 4 -1 -4 1 Z');
        path('#e9dcb4','M-1 -4 Q-3 -14 6 -15 Q15 -15 14 -5 L11 -1 H3 Z');
        path(deep,'M2 -9 H6 V-5 H2 Z M8 -9 H12 V-5 H8 Z');
      }else if(part==='slag'){
        path(deep,'M-18 1 L-10 -8 -6 -17 1 -12 6 -19 17 1');
        path(lip,'M-10 -8 L-6 -17 -2 -8 6 -19 10 -10 3 -8 -3 -2');
      }else if(part==='ice'){
        path(cap,'M-10 1 L-13 -10 -5 -6 0 -21 5 -5 12 -9 9 1');
      }else{
        path(lip,'M-9 1 L-14 -13 -4 -6 -1 -18 4 -6 12 -13 8 1');
        if(part==='flowers'){
          oval(r<.5?'#fffbe7':'#ffaf76',-2,-15,5);oval('#f8bb39',-2,-15,2);
        }
      }
    });
    // One continuous backing prevents subpixel cracks between tile edges.
    rect(deep,0,ground,w,h-ground);
    for(let row=0;row*25<h-ground;row++){
      layer('body',(part,r,p,step,i)=>{
        // Neighbours share a jittered joint, keeping the band continuous.
        const joint=j=>(noise(j+row*317,seed)-.5)*step*.48;
        const left=joint(i)-step/2+1,width=step/2+joint(i+1)-left-1;
        c.translate(left,10+row*25);
        c.scale(width/50,1);
        if(part==='soil'){
          rect(stone,-1,0,54,26);
          oval('#40223566',13+r*24,13,4+r*8,3+r*4);
          oval('#fff1ad40',12+r*24,10,3+r*4,1.5);
          oval('#40223555',9,20,4,2);
          if(!row&&r>.5)path('#61382e','M11 2 H20 L25 13 39 19 24 16 21 24 18 13');
        }else{
          c.beginPath();c.roundRect(0,0,50,24,part==='basalt'||part==='fissured'?7:3);
          c.fillStyle=stone;c.fill();
          rect('#ffffff30',6,3,9+20*r,2);
          if(part==='sandstone')rect('#ffcc823f',1,13,48,4);
          else if(part==='slate')path('#acf3ff40','M10 1 H19 L6 22 H0');
          else if(part==='fissured'){
            path('#'+p[7]+(row?'38':'83'),'M8 1 L18 8 26 7 39 16 46 16 40 19 25 10 19 12 21 24 16 15 16 10');
          }else path('#90cfff55','M29 7 L37 4 35 14 27 19');
        }
      },row);
    }
    const shade=c.createLinearGradient(0,ground+10,0,h);
    shade.addColorStop(0,'#1b0a2360');shade.addColorStop(.25,'#1b0a2312');shade.addColorStop(1,'#10092295');
    rect(shade,0,ground+10,w,h-ground-10);
    if(!hidden.surface){
      rect(lip,0,ground,w,15);rect(cap,0,ground,w,6);
      layer('surface',(part,r,p)=>{
        if(part==='crust'){
          path(cap,'M-13 1 H13 L10 9 6 16 -3 12 -8 15 -13 8');
          path('#'+p[7]+'9c','M-9 5 L-3 7 2 5 8 9 4 10 2 7 -4 9');
          return;
        }
        if(part==='snow'||part==='sod'){
          oval(lip,0,13,10,5+7*r);oval(cap,0,5,10,4+4*r);
          if(part==='snow')path(lip,'M4 13 L8 34 12 13');
        }else if(part==='moss'){
          path(lip,'M-12 11 L-6 27 0 17 6 30 12 12');
          oval(cap,1,5,12,5);
        }else oval(cap,0,6,14,2+2*r);
        rect('#ffffff85',-8,1,4+14*r,2);
      });
    }
    // Graves are route props on the walking line. The caller gives each x, since only it knows where the hero stands.
    for(const x of opt.graves||[]){
      if(x<-60||x>w+60)continue;
      c.save();c.translate(x,ground);
      const ink='#22132e';
      oval('#1b0e2640',2,3,44,6);
      // Planted sword, tilted behind the stone: this is where the gear lies.
      c.save();c.translate(29,-3);c.rotate(.2);
      path(ink,'M-6 4 V-37 H-14 V-46 H-5 V-58 Q0 -65 5 -58 V-46 H14 V-37 H6 V4 Z');
      path('#dfe9f2','M-3 4 V-38 H0 V4 Z');path('#93a5bb','M0 4 V-38 H3 V4 Z');
      path('#f0b93f','M-11 -43 H11 V-40 H-11 Z');path('#8a4a35','M-2.5 -46 V-56 H2.5 V-46 Z');
      oval('#ffd968',0,-59,3);
      c.restore();
      // Slab: ink, shaded side, face, then the lit rim.
      path(ink,'M-29 4 L-30 -48 Q-29 -76 -3 -77 Q26 -77 27 -48 L28 4 Z');
      path('#6d6a86','M-25 2 L-26 -48 Q-25 -72 -3 -73 Q22 -73 23 -48 L24 2 Z');
      path('#a9a9bd','M-25 2 L-26 -48 Q-25 -72 -5 -73 Q15 -72 15 -48 L16 2 Z');
      path('#dcdce6','M-25 -20 L-26 -48 Q-25 -72 -5 -73 Q3 -73 8 -68 Q-20 -72 -21 -46 L-21 -20 Z');
      // Carved skull, with a lit lower edge so it reads as cut into the stone.
      path('#d2d2de','M-17 -45 Q-17 -57 -5 -57 Q7 -57 7 -45 Q7 -38 2 -36 V-29 H-12 V-36 Q-17 -38 -17 -45 Z');
      path('#4d4766','M-17 -47 Q-17 -59 -5 -59 Q7 -59 7 -47 Q7 -40 2 -38 V-31 H-12 V-38 Q-17 -40 -17 -47 Z');
      oval('#c3c3d2',-10,-47,3.2,3.6);oval('#c3c3d2',0,-47,3.2,3.6);
      path('#c3c3d2','M-5 -43 L-3 -39 H-7 Z M-8.5 -36 H-6.5 V-31 H-8.5 Z M-3.5 -36 H-1.5 V-31 H-3.5 Z');
      // Chipped corner and crack.
      path(ink,'M23 -57 L15 -53 18 -48 11 -40 14 -39 21 -47 18 -52 24 -53 Z');
      path('#7c7994','M-20 -24 H9 V-21 H-20 Z');
      // Moss on the shoulder, then turned earth over the foot.
      path('#5f9a45','M-27 -46 Q-28 -58 -21 -65 Q-15 -65 -17 -58 Q-20 -57 -19 -51 Q-23 -51 -22 -44 Z');
      path('#93c85a','M-26 -52 Q-25 -60 -20 -64 Q-17 -63 -19 -60 Q-23 -58 -23 -52 Z');
      path(ink,'M-43 6 Q-40 -7 -28 -9 Q-20 -18 -7 -14 Q4 -20 15 -13 Q28 -15 33 -6 Q43 -4 45 6 Z');
      path('#6b4231','M-38 4 Q-36 -4 -26 -5 Q-18 -14 -7 -10 Q4 -16 14 -9 Q26 -11 30 -3 Q39 -1 40 4 Z');
      path('#9a6544','M-34 0 Q-32 -4 -24 -5 Q-17 -13 -7 -9 Q4 -15 13 -8 Q3 -10 -5 -5 Q-16 -8 -21 -1 Z');
      oval('#c9b79c',-14,0,4,2.4);oval('#c9b79c',20,-2,3.2,2);
      c.restore();
    }
  }
  return {draw,dread,area,biome,middle,loopFrom};
})();
