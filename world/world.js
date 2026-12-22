// Local coordinates for every part start at its bottom-centre anchor.
const World=(()=>{
  // Finished areas wait here until their region's ticket moves them to the opening. Open the Studio or the game with ?held to walk them.
  if(new URLSearchParams(globalThis.location?.search).has('held')){
    const {route,biomes,opening,held,waiting}=worldRig;
    for(const id in waiting){route.push(id);biomes.push(waiting[id])}
    opening.push(...held);
  }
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
  // A long area changes halfway: its rig's later palette and parts take over, blended like a boundary.
  const LONG=500,halves=new WeakMap();
  function stretch(m){
    const a=area(m),b=biomes[a.index],mid=(a.start+a.end)/2;
    if(!b.later||a.end-a.start<LONG)return {start:a.start,rig:b};
    if(m<mid)return {start:a.start,rig:b};
    if(!halves.has(b))halves.set(b,{...b,...b.later,slots:{...b.slots,...b.later.slots}});
    return {start:mid,rig:halves.get(b)};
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
    const from=stretch(m-blend/2),next=stretch(m+blend/2);
    const u=next.start>from.start?(m+blend/2-next.start)/blend:0;
    return [from.rig,next.rig,u*u*(3-2*u)];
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
  // How many grove cells i stands from its area's landmark, or false when it is clear of one.
  function landmark(at,i,step,speed,w){
    const a=area(at);
    if(!biomes[a.index].landmark||a.end-a.start<LONG)return false;
    const n=i-Math.round(((a.start+a.end)*3*speed+w/2)/step);
    return Math.abs(n)<2&&n;
  }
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
    function ring(color,x,y,a,b,line,turn=0){
      c.strokeStyle=color;c.lineWidth=line;c.beginPath();c.ellipse(x,y,a,b,turn,0,Math.PI*2);c.stroke();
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
        const rig=cloudRig??stretch(at).rig,slot=rig.slots[key];
        // One landmark stands alone in the middle of a long area.
        const mark=key==='grove'&&landmark(at,i,step,speed,w);
        if(mark===0){
          c.save();c.translate(anchor-off,ground*(1-lift));c.scale(1.2,1.2);
          paint(rig.landmark,r,rig.palette,step,i,1.2);
          c.restore();
        }
        if(mark!==false)continue;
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
      }else if(part==='cathedral'){
        // A gutted cathedral: one spire whole, one snapped, moonlight through the rose window.
        path(far,'M-142 0 L-124 -14 -120 -58 -108 -74 -96 -58 -92 -40 -78 -44 -74 -104 -78 -106 -58 -172 -56 -184 H-54 L-52 -172 -32 -106 -36 -104 -34 -84 0 -118 30 -86 32 -112 26 -116 32 -128 40 -122 46 -138 52 -124 62 -130 60 -112 64 -56 78 -62 88 -78 98 -62 100 -30 118 -16 142 0');
        path(shadow,'M-54 -172 L-32 -106 -36 -104 -34 -84 -36 0 H-52 V-104 L-46 -108 Z M0 -118 L30 -86 32 -112 40 -108 42 0 H22 L20 -70 Z M88 -78 L98 -62 100 -30 118 -16 H92 Z M-108 -74 L-96 -58 -92 -40 -94 -8 H-106 V-58 Z M-88 -30 L-74 -46 -72 -36 -86 -14 Z');
        path(rim,'M-78 -106 L-58 -172 -56 -160 -68 -106 Z M-34 -84 L0 -118 2 -110 -32 -76 Z M-120 -58 L-108 -74 -106 -68 -116 -54 Z M32 -128 L40 -122 38 -112 32 -114 Z');
        path('#'+p[7]+'b8','M-16 -62 A15 15 0 1 1 14 -62 A15 15 0 1 1 -16 -62 M-1 -75 V-49 M-60 -96 Q-55 -106 -50 -96 V-76 H-60 Z M-60 -60 Q-55 -70 -50 -60 V-40 H-60 Z M48 -92 Q53 -100 57 -92 V-74 H48 Z M-10 0 V-22 Q-1 -38 8 -22 V0 Z');
        path(far,'M-3 -78 H1 V-46 H-3 Z M-17 -64 H15 V-60 H-17 Z');
      }else if(part==='catacomb'){
        // Burial tiers cut into a cliff, a few niches still lit.
        path(far,'M-148 0 L-140 -52 -126 -58 -122 -96 -104 -102 -98 -134 -66 -140 -58 -154 -28 -150 -14 -168 24 -160 34 -140 66 -138 74 -108 100 -104 108 -66 130 -58 148 0');
        path(shadow,'M24 -160 L34 -140 66 -138 74 -108 100 -104 108 -66 130 -58 148 0 H88 L84 -58 62 -62 58 -100 30 -104 Z M-122 -58 H84 V-52 H-124 Z M-100 -102 H58 V-96 H-102 Z M-110 -14 V-34 Q-100 -50 -90 -34 V-14 Z M-34 -14 V-34 Q-24 -50 -14 -34 V-14 Z M42 -14 V-34 Q52 -50 62 -34 V-14 Z M-52 -64 V-80 Q-43 -94 -34 -80 V-64 Z M22 -64 V-80 Q31 -94 40 -80 V-64 Z M-50 -110 V-124 Q-42 -136 -34 -124 V-110 Z');
        path(rim,'M-126 -58 L-122 -96 -104 -102 -108 -92 -116 -88 Z M-98 -134 L-66 -140 -58 -154 -28 -150 -14 -168 0 -165 -10 -158 -24 -142 -54 -144 -64 -132 -96 -126 Z');
        path('#'+p[7]+'cc','M-72 -14 V-34 Q-62 -50 -52 -34 V-14 Z M4 -14 V-34 Q14 -50 24 -34 V-14 Z M-88 -64 V-80 Q-79 -94 -70 -80 V-64 Z M-14 -64 V-80 Q-5 -94 4 -80 V-64 Z M-10 -110 V-126 Q0 -140 10 -126 V-110 Z');
        path(far,'M-65 -14 V-28 A4 4 0 1 1 -59 -28 V-14 Z M11 -14 V-28 A4 4 0 1 1 17 -28 V-14 Z M-82 -64 V-74 A3.5 3.5 0 1 1 -76 -74 V-64 Z M-3 -110 V-120 A4 4 0 1 1 3 -120 V-110 Z');
      }else if(part==='capridge'){
        path(far,'M-126-62c1-5 1-11 4-15 4-6 12-13 18-16 6-3 12-3 18-3 6 0 14 1 20 4 6 3 13 11 17 16 3 5 2 10 3 14-6 1-13 3-20 4-7 1-13 2-20 2-7 0-13-1-20-2-7-1-14-3-20-4Z M-94 -62 L-97 36 H-74 L-78 -62 Z M-66-122c2-7 1-16 6-22 5-8 17-19 26-24 8-5 17-4 26-4 9 0 20 1 29 6 9 5 20 17 24 24 5 6 4 14 5 20-9 2-19 5-29 6-10 2-19 2-29 2-10 0-19 0-29-2-10-1-20-4-29-6Z M-20 -122 L-23 36 H8 L4 -122 Z M28-78c1-5 1-12 5-17 4-6 13-14 20-18 7-3 14-3 21-3 7 0 16 1 23 5 7 3 15 12 19 18 4 5 3 10 4 15-7 1-15 4-23 5-8 1-15 1-23 1-8 0-15 0-23-1-8-1-16-4-23-5Z M65 -78 L62 36 H87 L83 -78 Z M94-34c1-3 0-7 3-10 2-3 7-8 11-10 4-2 8-2 12-2 4 0 9 0 13 3 4 2 9 7 11 10 2 3 1 6 2 9-4 1-9 2-13 3-4 0-9 1-13 1-4 0-9-1-13-1-4-1-9-2-13-3Z M114 -34 L111 36 H130 L126 -34 Z M-156-26c1-3 0-6 2-9 3-3 8-8 11-9 4-2 7-2 11-2 4 0 8 0 12 2 4 2 8 7 10 10 2 2 1 6 2 8-4 1-8 2-12 3-4 0-8 0-12 0-4 0-8 0-12 0-4-1-8-2-12-3Z M-137 -26 L-140 36 H-123 L-127 -26 Z M-152 36 Q-80 -22 -10 -14 Q70 -26 152 36 Z');
        path(shadow,'M-82-96c5 1 11 1 16 4 5 3 13 11 17 16 3 5 2 10 3 14-6 1-14 4-20 4-6 1-11 1-16 1 4-4 13-9 13-15 0-7-9-17-13-24Z M-2-172c7 2 16 1 23 6 8 5 20 17 24 24 5 6 4 14 5 20-9 2-20 5-29 6-8 2-16 2-23 2 5-7 18-13 18-23 0-10-13-25-18-35Z M79-116c5 1 12 1 18 5 6 3 15 12 19 18 4 5 3 10 4 15-7 1-16 4-23 5-7 1-13 1-18 1 4-5 14-10 14-17 0-8-10-19-14-27Z M4 -116 L7 30 H-4 L-2 -116 Z M83 -74 L86 20 H76 L78 -74 Z M-78 -58 L-76 10 H-84 L-82 -58 Z');
        path(rim,'M-116-74c4-4 9-11 13-14 5-3 11-2 15-3-3 2-7 5-10 8-3 3-7 9-10 11-2 1-5-1-8-2Z M-51-139c6-6 12-17 19-21 6-4 15-4 21-5-4 4-10 7-14 12-5 5-11 14-15 16-4 2-8-1-11-2Z M40-91c4-5 9-13 15-16 5-3 12-3 17-4-4 3-8 6-12 9-4 4-8 11-11 13-3 1-6-1-9-2Z');
        path('#'+p[7]+'a0','M-19-150c1-1 3-4 5-5 2-1 6 0 8 1 1 2 2 4 1 6-1 1-4 3-6 3-2 0-5-1-7-1-1-1-2-3-1-4Z M13-138c0-1 2-4 3-5 2-1 5 0 6 1 1 2 2 4 1 6-1 1-3 3-5 3-1 0-3-1-4-1-1-1-1-3-1-4Z M-41-132c0-1 2-4 3-4 2 0 5 0 6 1 1 1 2 3 1 4-1 1-3 3-5 3-1 0-3-1-4-1-1-1-1-2-1-3Z M65-96c0-1 2-4 3-4 2 0 5 0 6 1 1 1 2 3 1 4-1 1-3 3-5 3-1 0-3-1-4-1-1-1-1-2-1-3Z M-88-78c0-1 2-3 3-3 1 0 3 0 4 1 1 1 1 2 1 3 0 1-2 2-4 2-1 0-2 0-3-1-1 0-1-1-1-2Z');
      }else if(part==='thorncrown'){
        path(far,'M-136 32l3-11 5-15 6-18 7-18 3-7-6-22 15 4 4-4 10-13 11-11 12-10 12-7 13-4 13-2 13 0 12 1 7 2 14-7-6 11 5 4 6 9 6 10 3 8 3 5-2 2-4-5-5-8-6-7-7-7-7-3-9-1-10-1-11 2-11 2-2 2 5 12-18-6-2 4-9 9-8 10-7 12-6 12-6 14-4 17-4 17-3 15-3 11Z M100 37l0-12 1-17 0-20-1-18 0-6-20-13 14-8-1-3-6-15-8-13-8-13-8-10-9-9-10-7-10-6-11-5-5-2-11 12 2-13-5 0-11 3-10 4-10 4-7 3 0-2 6-4 8-6 11-6 11-5 12-1 13 1 12 3 13 6 13 7 6 4 11-9 0 20 6 5 10 13 10 15 8 16 7 16 5 19 3 21 2 20 2 17 1 12Z M-33 34l3-9 3-14 3-16 4-15 3-7-5-15 10 2 4-4 6-9 7-8 8-6 9-4 10-2 10 1 10 3 8 2 6 2 0 2-6 0-9-1-9 0-9 1-3 0 4 9-12-5-1 2-6 6-5 7-4 8-4 9-3 12-2 14-2 16-1 14-1 9Z M-152 36c16-10 30-26 52-34 22-8 52-11 80-12 28-1 61 0 90 8 29 8 57 27 82 38-91 0-213 0-304 0Z');
        path(shadow,'M-125 35l5-14 5-21 7-22 9-20 10-16 12-14 12-13 14-9 15-4 17-1 15 2 10 1 0 1-10 1-15 0-16 3-12 5-11 9-11 12-10 14-9 15-7 19-5 21-5 21-3 14Z M105 37l0-16 0-23-1-24-3-21-7-18-8-18-10-17-11-13-12-11-15-9-14-7-10-5 0-1 11 3 15 5 17 8 15 10 12 14 12 17 10 18 8 20 4 23 3 25 1 23 1 16Z M-24 35l3-12 3-18 4-20 6-16 8-12 9-10 9-8 6-5 1 1-5 6-7 9-8 11-5 12-4 15-3 19-2 18-2 13Z');
        path(rim,'M-97-41l7-11 10-16 13-17 14-13 17-4 17 1 15 2 10 2 0 1-10-1-15-1-17 0-15 5-13 11-13 16-11 15-8 11Z M110-50l-6-13-10-20-11-20-12-16-15-10-16-8-15-5-11-4 0-1 11 3 16 4 17 7 17 10 11 18 11 21 9 20 5 13Z');
      }else if(part==='iceberg'){
        // Two bergs with the sea ice cut back under them, so they read as floating, not as hills.
        path(far,'M-140 0 L-128 -12 -116 -58 -98 -74 -84 -66 -70 -112 -48 -128 -34 -96 -22 -90 -14 -30 0 -14 14 -26 24 -66 46 -84 58 -78 72 -104 92 -110 104 -62 118 -48 126 -12 140 0');
        path(shadow,'M-48 -128 L-34 -96 -22 -90 -14 -30 0 -14 -6 0 H-64 L-56 -36 -66 -62 -52 -84 Z M92 -110 L104 -62 118 -48 126 -12 140 0 H78 L84 -34 72 -58 86 -76 Z');
        path('#ffffff9c','M-116 -58 L-98 -74 -84 -66 -70 -112 -48 -128 -56 -100 -70 -86 -80 -48 -98 -56 Z M24 -66 L46 -84 58 -78 72 -104 92 -110 82 -88 68 -78 58 -54 44 -62 Z');
        path(rim,'M-122 -10 L-62 -16 -20 -10 -58 -7 Z M20 -10 L72 -16 118 -10 76 -7 Z');
      }else if(part==='jotunfort'){
        // Stave halls stacked up a crag, each gable ending in crossed dragon heads.
        path(far,'M-140 0 L-112 -26 -100 -58 -88 -62 V-84 L-98 -82 -66 -122 -70 -132 -62 -127 -54 -132 -58 -122 -28 -84 -36 -86 V-70 L-24 -74 V-118 L-38 -115 0 -168 -5 -181 4 -175 13 -181 8 -168 46 -115 32 -118 V-78 L44 -72 V-88 L36 -86 66 -120 62 -129 70 -125 78 -129 74 -120 102 -86 94 -88 V-58 L108 -46 118 -20 140 0');
        path(shadow,'M4 -168 L46 -115 32 -118 V-78 L44 -72 V-88 L70 -118 102 -86 94 -88 V-58 L108 -46 118 -20 140 0 H40 L48 -30 26 -52 12 -50 V-120 Z M-62 -122 L-28 -84 -36 -86 V-70 L-48 -58 -56 -84 Z');
        path('#ffffff8c','M-98 -82 L-62 -124 -28 -84 -36 -87 -62 -114 -88 -84 Z M-38 -115 L4 -172 46 -115 34 -120 4 -160 -24 -120 Z M36 -86 L70 -122 102 -86 92 -90 70 -112 46 -90 Z');
        path('#'+p[7]+'d8','M-66 -78 H-58 V-66 H-66 Z M-8 -92 Q4 -110 16 -92 V-72 H-8 Z M66 -82 H74 V-70 H66 Z');
      }else if(part==='sleepers'){
        // The hills are giants lying on their backs, faces to the sky and hands folded.
        path(far,'M-142 0 V-26 Q-130 -34 -122 -50 Q-112 -78 -94 -80 Q-84 -82 -80 -72 L-74 -76 -66 -102 -58 -106 -52 -78 -46 -76 -42 -84 -34 -82 -36 -74 -28 -78 -22 -70 -28 -62 Q-14 -66 -10 -50 Q-6 -34 10 -36 Q24 -78 52 -80 L58 -92 64 -80 70 -94 76 -79 82 -91 88 -76 Q108 -70 116 -44 Q130 -34 142 -26 V0 Z');
        path(shadow,'M-58 -106 L-52 -78 -46 -76 -42 -84 -34 -82 -36 -74 -28 -78 -22 -70 -28 -62 Q-14 -66 -10 -50 Q-6 -34 10 -36 L4 0 H-60 Q-34 -26 -42 -46 L-58 -58 Z M88 -76 Q108 -70 116 -44 Q130 -34 142 -26 V0 H70 Q96 -30 84 -54 L52 -62 82 -68 Z');
        path(rim,'M-120 -50 Q-110 -74 -94 -77 Q-86 -78 -82 -70 L-88 -68 Q-104 -68 -116 -48 Z M-70 -80 L-64 -100 -60 -102 -64 -76 Z M18 -48 Q30 -74 52 -77 L56 -70 Q36 -66 22 -46 Z');
        path(shadow,'M-98 -68 Q-90 -62 -80 -66 L-81 -62 Q-91 -57 -100 -64 Z');
      }else if(part==='pandemonium'){
        // Every tower in the devils' city was built by someone who hated the one next door.
        path(far,'M-142 0 V-36 L-128 -48 V-86 L-134 -100 -122 -92 -118 -112 -114 -92 -102 -100 -108 -86 V-60 L-92 -66 -84 -126 -94 -138 -90 -156 -82 -142 H-66 L-58 -156 -54 -138 -64 -126 -58 -60 -46 -56 V-78 L-32 -98 -18 -78 V-62 L-10 -66 -4 -134 -16 -140 -22 -166 -8 -152 L4 -178 16 -152 30 -166 24 -140 12 -134 18 -58 32 -50 V-88 L26 -96 H38 L46 -116 54 -96 H66 L60 -88 V-56 L78 -64 86 -104 78 -118 90 -112 98 -128 104 -110 116 -116 108 -100 112 -50 128 -40 142 -30 V0 Z');
        path(shadow,'M-118 -112 L-114 -92 -102 -100 -108 -86 V-60 L-100 -30 -116 0 H-122 V-84 Z M-66 -142 L-58 -156 -54 -138 -64 -126 -58 -60 -50 0 H-76 L-74 -126 Z M4 -178 L16 -152 30 -166 24 -140 12 -134 18 -58 32 -50 26 0 H4 Z M46 -116 L54 -96 H66 L60 -88 V-56 L56 0 H48 Z M98 -128 L104 -110 116 -116 108 -100 112 -50 128 -40 142 -30 V0 H100 Z');
        path('#'+p[7]+'d8','M-82 -118 H-77 V-104 H-82 Z M-72 -96 H-67 V-82 H-72 Z M-84 -74 H-79 V-60 H-84 Z M-2 -124 H3 V-108 H-2 Z M7 -98 H12 V-84 H7 Z M-3 -76 H2 V-62 H-3 Z M-36 -70 H-29 V-56 H-36 Z M42 -80 H47 V-66 H42 Z M92 -98 H97 V-84 H92 Z M100 -72 H105 V-60 H100 Z M-122 -78 H-117 V-66 H-122 Z');
        path(rim,'M-90 -152 L-82 -140 H-78 L-84 -128 -90 -138 Z M-20 -160 L-8 -149 3 -172 -2 -138 -14 -142 Z M-46 -78 L-32 -96 -36 -76 V-60 H-44 Z');
      }else if(part==='sunpalace'){
        // The court itself, a stair of domes standing on nothing but cloud.
        path(far,'M-142 0 Q-138 -20 -118 -20 Q-112 -34 -96 -32 V-74 H-101 V-80 H-96 Q-95 -100 -78 -104 L-76 -122 -74 -104 Q-57 -100 -56 -80 H-51 V-74 H-56 V-62 H-42 V-112 H-48 V-119 H-41 Q-38 -148 -4 -154 L0 -184 4 -154 Q38 -148 41 -119 H48 V-112 H42 V-62 H56 V-88 H51 V-94 H56 Q57 -114 74 -118 L76 -138 78 -118 Q95 -114 96 -94 H101 V-88 H96 V-34 Q114 -36 120 -20 Q138 -20 142 0 Z');
        path(shadow,'M4 -154 Q38 -148 41 -119 H48 V-112 H42 V-62 H56 V-30 H14 V-112 H20 Q22 -140 4 -154 Z M78 -118 Q95 -114 96 -94 H101 V-88 H96 V-34 H82 V-88 Q86 -108 78 -118 Z M-74 -104 Q-57 -100 -56 -80 H-51 V-74 H-56 V-30 H-68 V-76 Q-66 -96 -74 -104 Z');
        path('#'+p[7]+'c4','M-101 -80 H-51 V-75 H-101 Z M-48 -119 H48 V-113 H-48 Z M51 -94 H101 V-89 H51 Z M-2 -156 L0 -184 2 -156 Z M-78 -106 L-76 -122 -74 -106 Z M74 -120 L76 -138 78 -120 Z M-30 -40 V-88 Q-23 -100 -16 -88 V-40 Z M-7 -40 V-92 Q0 -106 7 -92 V-40 Z M16 -40 V-88 Q23 -100 30 -88 V-40 Z M-82 -40 V-58 Q-76 -68 -70 -58 V-40 Z M70 -46 V-68 Q76 -78 82 -68 V-46 Z');
        path(rim,'M-37 -121 Q-32 -144 -8 -150 Q-24 -138 -26 -121 Z M-92 -82 Q-90 -96 -80 -101 Q-86 -92 -86 -82 Z M60 -96 Q62 -110 72 -115 Q66 -106 66 -96 Z M-128 -8 Q-118 -20 -104 -14 Q-92 -34 -70 -22 Q-44 -42 -18 -24 Q12 -42 38 -24 Q64 -40 86 -22 Q110 -28 126 -8 Q0 6 -128 -8 Z');
      }else if(part==='observatory'){
        // Star-watchers' domes on a ridge, slits open, under a planet far too close to be safe.
        c.save();c.translate(58,-134);c.globalAlpha*=.8;oval(far,0,0,30);path('#'+p[7]+'70','M-26 -14 Q-8 -36 16 -26 Q-10 -20 -18 8 Q-28 0 -26 -14 Z');ring('#'+p[7]+'b0',0,0,50,11,4,-.32);path(far,'M-28 -8 Q0 -14 28 -16 Q30 -30 0 -31 Q-26 -28 -28 -8 Z');c.restore();
        path(far,'M-142 0 L-126 -22 -112 -26 V-62 H-117 V-69 H-112 Q-108 -100 -76 -102 Q-44 -100 -40 -69 H-35 V-62 H-40 V-34 L-24 -40 V-96 H-28 V-102 H-24 Q-22 -118 -8 -119 Q6 -118 8 -102 H12 V-96 H8 V-42 L34 -32 V-52 H29 V-58 H34 Q38 -84 66 -86 Q94 -84 98 -58 H103 V-52 H98 V-26 L122 -18 142 0 Z');
        path(shadow,'M-66 -101 Q-44 -98 -40 -69 H-35 V-62 H-40 V-34 L-46 -14 H-62 V-62 H-56 Q-54 -88 -66 -101 Z M-2 -118 Q6 -115 8 -102 H12 V-96 H8 V-42 L4 -14 H-6 V-100 Q-2 -108 -2 -118 Z M76 -85 Q94 -82 98 -58 H103 V-52 H98 V-26 L94 -8 H80 V-54 Q86 -74 76 -85 Z');
        path('#'+p[7]+'d0','M-92 -71 Q-92 -90 -82 -99 L-74 -101 Q-84 -90 -83 -71 Z M50 -60 Q50 -76 58 -84 L66 -85 Q58 -76 58 -60 Z M-117 -68 H-35 V-64 H-117 Z M-28 -101 H12 V-98 H-28 Z M29 -57 H103 V-54 H29 Z M-14 -84 H-6 V-70 H-14 Z M-14 -58 H-6 V-44 H-14 Z');
        path('#'+p[7]+'e0','M-84 -88 L-112 -116 -106 -121 -78 -93 Z');
        path(rim,'M-107 -71 Q-104 -90 -90 -96 Q-98 -86 -98 -71 Z M39 -60 Q42 -76 54 -82 Q46 -72 46 -60 Z M-108 -58 H-102 V-28 H-108 Z');
      }else if(part==='foundry'){
        // Blast furnaces shoulder to shoulder, joined by a covered hoist.
        path(far,'M-142 0 V-30 L-124 -38 V-64 H-116 L-112 -132 H-116 V-140 H-90 V-132 H-94 L-90 -66 -66 -72 V-88 H-58 L-52 -164 H-57 V-173 H-25 V-164 H-30 L-24 -88 H-14 L26 -58 V-70 L42 -84 58 -70 V-52 H66 L72 -118 H67 V-126 H95 V-118 H90 L97 -50 H112 V-34 L142 -22 V0');
        path(shadow,'M-101 -132 H-94 L-90 -66 -66 -72 V0 H-88 L-92 -60 Z M-38 -164 H-30 L-24 -88 H-14 L26 -58 V0 H-18 L-30 -80 Z M82 -118 H90 L97 -50 H112 V-34 L142 -22 V0 H92 L88 -48 Z');
        path('#'+p[7]+'d8','M-116 -140 H-90 V-136 H-116 Z M-57 -173 H-25 V-168 H-57 Z M67 -126 H95 V-122 H67 Z M-112 -26 Q-104 -42 -96 -26 V-12 H-112 Z M-52 -30 Q-41 -52 -30 -30 V-10 H-52 Z M36 -58 H48 V-44 H36 Z M74 -28 Q81 -40 88 -28 V-14 H74 Z');
        path(rim,'M-110 -128 H-106 L-110 -66 H-115 Z M-50 -160 H-45 L-51 -88 H-56 Z M74 -114 H78 L72 -54 H67 Z M-14 -88 L26 -58 V-52 L-14 -81 Z');
      }else if(part==='wreckline'){
        // A wave-cut sea arch with a galleon broken across it. The masts lean, so it never reads as a town.
        path(far,'M-140 0 L-128 -30 -120 -78 -98 -94 -72 -90 -52 -102 -30 -84 -20 -44 -8 0 H-44 Q-46 -46 -70 -50 Q-92 -46 -92 0 Z M-4 0 L6 -26 26 -20 30 -22 14 -128 20 -129 36 -24 62 -26 54 -150 60 -151 70 -30 92 -40 114 -66 122 -62 116 -36 128 -32 140 0 Z M-8 -104 L48 -114 V-108 L-7 -98 Z M30 -126 L88 -132 V-126 L31 -120 Z');
        path(shadow,'M-52 -102 L-30 -84 -20 -44 -8 0 H-44 Q-46 -46 -70 -50 L-60 -76 Z M36 -24 L70 -30 92 -40 114 -66 122 -62 116 -36 128 -32 140 0 H56 L48 -14 Z');
        path('#'+p[7]+'66','M0 -100 L42 -108 44 -66 34 -74 26 -58 16 -70 6 -60 Z M36 -122 L82 -127 84 -78 74 -88 66 -70 56 -86 46 -76 Z');
        path(rim,'M-120 -78 L-98 -94 -72 -90 -52 -102 -58 -90 -76 -80 -98 -82 -112 -66 Z M6 -26 L26 -20 62 -26 92 -40 114 -66 102 -44 70 -22 26 -13 8 -18 Z');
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
      const [dark,mid,light]=p.slice(5,8).map(v=>'#'+v),gold='#ffc84a';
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
        case 'headstones':
          // Three leaning slabs in one plot. The near one is cracked and mossy.
          path(dark,'M-50 4 L-55 -40 Q-54 -58 -40 -60 Q-26 -60 -24 -42 L-22 4 Z M16 4 L20 -52 H10 V-66 H22 L23 -82 H37 L36 -65 H49 V-51 H35 L32 4 Z M-22 4 L-20 -30 Q-18 -46 -1 -46 Q17 -45 18 -28 L20 4 Z');
          path(mid,'M-47 2 L-51 -40 Q-50 -54 -40 -56 Q-34 -56 -31 -50 L-30 2 Z M20 2 L24 -55 H14 V-62 H26 L27 -78 H31 L29 2 Z M-18 2 L-16 -30 Q-14 -42 -1 -42 Q8 -42 11 -34 L12 2 Z');
          path(light+'b8','M-51 -38 Q-50 -54 -40 -56 Q-44 -50 -46 -36 L-45 -12 H-48 Z M14 -62 H26 L27 -78 H30 L29 -59 H14 Z M-16 -28 Q-14 -42 -1 -42 Q-10 -36 -12 -26 L-13 -10 H-17 Z');
          path(dark,'M-44 -40 H-32 V-36 H-44 Z M-43 -31 H-33 V-28 H-43 Z M-7 -30 H7 V-27 H-7 Z M-6 -22 H5 V-19 H-6 Z M12 -38 L4 -34 8 -24 2 -14 5 -13 12 -24 8 -33 14 -36 Z');
          path('#6d9a58','M-55 4 Q-48 -8 -38 -4 Q-28 -10 -18 -3 Q-6 -10 6 -3 Q18 -9 28 -3 Q40 -8 47 4 Z');
          break;
        case 'mausoleum':
          path(dark,'M-60 4 V-10 H-54 V-68 H-62 V-80 L0 -116 62 -80 V-68 H54 V-10 H60 V4 Z M-5 -112 V-126 H-13 V-134 H-5 V-144 H5 V-134 H13 V-126 H5 V-112 Z');
          path(mid,'M-56 0 V-6 H56 V0 Z M-50 -10 V-68 H-38 V-10 Z M-31 -10 V-68 H-20 V-10 Z M20 -10 V-68 H31 V-10 Z M38 -10 V-68 H50 V-10 Z M-56 -72 V-78 L0 -110 56 -78 V-72 Z');
          path(light+'b0','M-50 -10 V-68 H-46 V-10 Z M-31 -10 V-68 H-27 V-10 Z M20 -10 V-68 H24 V-10 Z M38 -10 V-68 H42 V-10 Z M-56 -78 L0 -110 6 -107 -44 -78 Z');
          path(dark,'M-30 -78 L0 -97 30 -78 Z M-17 -4 V-48 Q0 -66 17 -48 V-4 Z');
          path('#d9f7a8','M-8 -80 Q-8 -90 0 -90 Q8 -90 8 -80 L5 -78 H-5 Z');path(dark,'M-5 -84 H-1 V-80 H-5 Z M2 -84 H6 V-80 H2 Z');
          path(light,'M-13 -4 V-46 Q0 -60 13 -46 V-4 Z');
          path(dark,'M-9 -4 V-52 H-6 V-4 Z M-2 -4 V-56 H1 V-4 Z M6 -4 V-52 H9 V-4 Z M-14 -32 H14 V-29 H-14 Z');
          break;
        case 'gravefence':
          // Wider than a cell, so neighbours join into one railing.
          path(dark,'M-54 4 V-46 L-51 -56 -48 -46 V4 Z M-41 4 V-46 L-38 -56 -35 -46 V4 Z M-28 4 V-46 L-25 -56 -22 -46 V4 Z M22 4 V-46 L25 -56 28 -46 V4 Z M35 4 V-40 L40 -49 41 -39 V4 Z M49 4 L53 -44 58 -53 59 -43 55 4 Z M-58 -40 H60 V-34 H-58 Z M-58 -12 H60 V-6 H-58 Z M-14 4 V-68 H-18 V-76 H18 V-68 H14 V4 Z');
          path(mid,'M-10 2 V-66 H4 V2 Z M-15 -72 H14 V-70 H-15 Z M-53 0 V-45 H-51 V0 Z M-40 0 V-45 H-38 V0 Z M-27 0 V-45 H-25 V0 Z M23 0 V-45 H25 V0 Z');
          path(light+'9c','M-10 2 V-66 H-6 V2 Z M-58 -40 H-14 V-38 H-58 Z M14 -40 H60 V-38 H14 Z');
          path(dark,'M-10 -76 V-94 L0 -104 10 -94 V-76 Z M-3 -102 V-108 H3 V-102 Z');
          oval(light+'30',0,-86,24);path(light,'M-6 -79 V-92 L0 -98 6 -92 V-79 Z');path('#f6ffd8','M-3 -80 Q-3 -88 0 -93 Q3 -88 3 -80 Z');
          break;
        case 'mourner':
          // A veiled stone angel, one wing broken off.
          path(dark,'M-30 4 V-20 H-24 V-30 H-17 Q-22 -60 -13 -80 Q-34 -84 -46 -112 Q-54 -132 -50 -148 Q-30 -136 -16 -112 Q-17 -130 0 -132 Q16 -130 15 -112 L13 -98 26 -108 34 -102 28 -90 18 -80 Q22 -56 18 -30 H24 V-20 H30 V4 Z');
          path(mid,'M-26 0 V-16 H22 V0 Z M-20 -20 V-26 H16 V-20 Z M-13 -30 Q-18 -60 -9 -78 L-4 -84 8 -78 Q4 -54 6 -30 Z M-18 -88 Q-34 -92 -42 -114 Q-48 -128 -46 -140 Q-30 -128 -18 -106 Z M-12 -112 Q-12 -127 0 -128 Q8 -127 10 -118 L2 -112 -2 -98 -8 -96 Z');
          path(light+'c0','M-46 -140 Q-30 -128 -18 -106 L-20 -102 Q-32 -120 -44 -130 Z M-42 -118 Q-32 -108 -20 -99 L-20 -95 Q-34 -102 -41 -113 Z M-12 -112 Q-12 -127 0 -128 Q-7 -122 -7 -108 L-8 -98 Z M-13 -32 Q-17 -60 -8 -78 L-4 -80 Q-12 -58 -8 -32 Z M-26 -16 H-20 V0 H-26 Z');
          path(dark,'M0 -112 L10 -114 8 -102 2 -100 Z M2 -92 L12 -88 8 -72 Z M-3 -74 L0 -74 1 -34 -3 -34 Z M8 -72 L11 -72 12 -36 9 -36 Z');
          path('#6d9a58','M-33 4 Q-30 -8 -20 -5 Q-14 -12 -6 -4 L-4 4 Z M12 -30 Q14 -42 18 -40 L18 -28 24 -20 14 -20 Z');
          break;
        case 'ribarch':
          // The road runs past something huge that was buried here.
          path(dark,'M-64 4 Q-80 -50 -56 -96 Q-38 -128 -8 -134 L-10 -122 Q-32 -112 -44 -88 Q-60 -48 -44 4 Z M-34 4 Q-46 -46 -28 -84 Q-18 -108 -2 -116 L4 -106 Q-10 -96 -16 -78 Q-28 -44 -18 4 Z M64 4 Q80 -50 56 -96 Q38 -128 8 -134 L10 -122 Q32 -112 44 -88 Q60 -48 44 4 Z M34 4 Q46 -46 28 -84 Q18 -108 2 -116 L-4 -106 Q10 -96 16 -78 Q28 -44 18 4 Z M-16 -112 L-20 -130 -10 -142 -6 -156 0 -144 6 -156 10 -142 20 -130 16 -112 0 -102 Z');
          path('#a88c72','M-60 0 Q-76 -50 -52 -94 Q-36 -122 -13 -130 L-14 -125 Q-36 -114 -48 -90 Q-64 -48 -49 0 Z M-31 0 Q-42 -46 -25 -82 Q-16 -102 -4 -110 L0 -106 Q-14 -96 -20 -80 Q-32 -44 -23 0 Z M60 0 Q76 -50 52 -94 Q36 -122 13 -130 L14 -125 Q36 -114 48 -90 Q64 -48 49 0 Z M31 0 Q42 -46 25 -82 Q16 -102 4 -110 L0 -106 Q14 -96 20 -80 Q32 -44 23 0 Z M-12 -114 L-15 -129 -7 -139 0 -136 7 -139 15 -129 12 -114 0 -107 Z');
          path('#e6d3ab','M-60 -2 Q-76 -50 -52 -94 Q-36 -122 -13 -130 Q-36 -114 -52 -84 Q-68 -46 -57 -2 Z M-31 -2 Q-42 -46 -25 -82 Q-16 -102 -4 -110 Q-18 -94 -26 -72 Q-36 -40 -28 -2 Z M52 -94 Q36 -122 13 -130 L14 -127 Q34 -116 46 -92 L52 -80 Z M25 -82 Q16 -102 4 -110 L2 -107 Q14 -98 22 -78 Z M-12 -116 L-15 -129 -7 -139 0 -136 -8 -128 -8 -116 Z');
          break;
        case 'skullwall':
          // Bricked tiers of skulls and long bones, one eye pair still burning.
          path(dark,'M-54 4 V-70 L-46 -78 V-90 H-28 V-80 H-14 V-98 H10 V-86 H24 L30 -76 H46 L54 -64 V4 Z');
          path(mid,'M-50 0 V-6 H50 V0 Z M-50 -36 H50 V-31 H-50 Z M-50 -69 L-42 -74 H-14 V-68 H26 L30 -72 H44 L50 -63 H-50 Z');
          for(const [x,y] of [[-37,-9],[-13,-9],[12,-9],[36,-9],[-37,-39],[-12,-39],[13,-39],[37,-39],[-35,-74],[-2,-72]]){
            const lit=x===13&&y===-39;
            path('#a88c72',`M${x-10} ${y-12} Q${x-10} ${y-23} ${x} ${y-23} Q${x+10} ${y-23} ${x+10} ${y-12} L${x+6} ${y-7} ${x+5} ${y} H${x-5} L${x-6} ${y-7} Z`);
            path('#e6d3ab',`M${x-10} ${y-12} Q${x-10} ${y-23} ${x} ${y-23} Q${x+5} ${y-23} ${x+7} ${y-19} L${x+4} ${y-8} ${x+2} ${y} H${x-5} L${x-6} ${y-7} Z`);
            path(lit?light:dark,`M${x-7} ${y-14} H${x-1} V${y-8} H${x-6} Z M${x+2} ${y-14} H${x+8} L${x+6} ${y-8} H${x+2} Z`);
          }
          break;
        case 'coffin':
          // Stood upright against a slab with its lid ajar, green light spilling out.
          oval(light+'28',2,-52,44,58);
          path(dark,'M-38 4 V-8 H-30 L-34 -84 -20 -112 14 -114 30 -84 24 -8 H46 V4 Z');
          path(mid,'M-26 -6 L-29 -83 -17 -107 11 -109 25 -83 19 -6 Z');
          path(light,'M-6 -8 L-9 -80 1 -100 9 -102 18 -81 13 -8 Z');
          path('#f6ffd8a0','M0 -8 L-2 -80 5 -94 10 -80 6 -8 Z');
          path(dark,'M16 0 L22 -84 38 -104 54 -78 44 0 Z');
          path(mid,'M21 -4 L26 -82 37 -97 40 -92 34 -4 Z');
          path('#e6d3ab','M34 -74 V-82 H39 V-74 H46 V-69 H39 L36 -42 H31 L34 -69 H28 V-74 Z');
          path('#e6d3ab','M-5 -52 Q-16 -58 -13 -46 L-20 -42 -11 -40 -18 -34 -9 -35 -4 -40 Z');
          break;
        case 'candelabra':
          oval(light+'22',0,-94,50,38);
          path(dark,'M-24 4 L-18 -8 -5 -12 V-62 Q-36 -58 -38 -84 H-46 V-91 H-24 V-84 H-30 Q-28 -70 -5 -72 V-104 H-11 V-111 H11 V-104 H5 V-72 Q28 -70 30 -84 H24 V-91 H46 V-84 H38 Q36 -58 5 -62 V-12 L18 -8 24 4 Z');
          path(mid,'M-17 0 L-13 -5 -2 -9 V-102 H1 V-9 L6 -5 9 0 Z M-34 -82 Q-32 -64 -5 -66 L-5 -69 Q-28 -67 -31 -82 Z');
          for(const [x,y,h] of [[-35,-91,18],[0,-111,22],[35,-91,13]]){
            path(dark,`M${x-7} ${y+1} V${y-h} H${x+7} V${y+1} Z`);path('#e6d3ab',`M${x-4} ${y} V${y-h+3} H${x+4} V${y+5} L${x+2} ${y+10} ${x} ${y} Z`);
            oval(light+'50',x,y-h-9,13);path(light,`M${x-5} ${y-h-3} Q${x-6} ${y-h-11} ${x} ${y-h-21} Q${x+7} ${y-h-11} ${x+5} ${y-h-3} Z`);path('#fff8d8',`M${x-2} ${y-h-3} Q${x-2} ${y-h-9} ${x} ${y-h-13} Q${x+3} ${y-h-9} ${x+2} ${y-h-3} Z`);
          }
          break;
        case 'whaleribs':
          // A picked-clean flank: near ribs in light bone, the far side behind them in shade.
          path(dark,'M-60 4 Q-72 -62 -30 -96 L-24 -92 Q-56 -58 -46 4 Z M-30 4 Q-44 -80 2 -112 L8 -107 Q-26 -74 -15 4 Z M4 4 Q-8 -78 36 -106 L41 -100 Q10 -70 18 4 Z M36 4 Q28 -62 62 -86 L67 -80 Q44 -54 49 4 Z');
          path(mid,'M-36 -97 L-26 -103 8 -118 40 -112 70 -92 66 -80 38 -98 6 -104 -28 -88 Z');
          path('#e9dcb4','M-57 2 Q-68 -60 -29 -93 L-26 -91 Q-62 -60 -51 2 Z M-27 2 Q-40 -78 3 -109 L6 -106 Q-33 -76 -20 2 Z M7 2 Q-4 -76 37 -103 L39 -100 Q3 -72 13 2 Z M39 2 Q32 -60 63 -83 L65 -80 Q38 -56 44 2 Z');
          path(light,'M-34 -98 L-26 -104 8 -118 40 -112 58 -101 38 -106 8 -111 -26 -97 Z M-66 4 L-54 -8 -40 -4 -26 -10 -10 -3 6 -9 22 -3 36 -9 54 -4 62 4 Z');
          break;
        case 'longship':
          // Raised by the ice at the bow. The dragon still looks out to sea.
          path(dark,'M-66 4 L-70 -22 -78 -34 -62 -32 -50 -24 L-12 -22 24 -30 44 -52 48 -84 42 -98 28 -96 20 -104 36 -112 44 -122 52 -112 62 -106 66 -92 64 -58 52 -20 38 4 Z M-14 -22 L-10 -142 H-4 L-2 -24 Z M-44 -128 L32 -136 V-130 L-44 -122 Z');
          path('#9c3b2e','M-40 -122 L-12 -125 -13 -58 -22 -70 -30 -56 -36 -72 -42 -64 Z M-2 -126 L28 -129 30 -84 20 -74 14 -90 4 -70 -2 -76 Z');
          path('#e9dcb4','M-30 -123 L-21 -124 -22 -72 -29 -60 Z M10 -127 L19 -128 20 -76 14 -88 10 -82 Z');
          path(mid,'M-62 -8 L-64 -20 -50 -16 -10 -14 28 -22 48 -46 50 -54 58 -54 48 -22 36 -4 Z M48 -60 L52 -84 46 -100 34 -100 28 -104 38 -108 45 -117 50 -108 58 -103 61 -92 59 -60 Z');
          path(light,'M40 -106 L47 -106 45 -101 39 -102 Z M-60 -10 L-10 -6 30 -14 44 -26 38 -10 28 -4 -10 2 -60 -4 Z');
          for(const [x,y,k] of [[-44,-22,1],[-26,-21,0],[-7,-21,1],[12,-26,0]]){
            oval(dark,x,y,9);oval(k?'#9c3b2e':'#e9dcb4',x,y,6.8);oval(dark,x,y,2.6);
          }
          path('#ffffffd8','M-80 4 L-70 -8 -54 -4 -44 -12 -28 -3 L10 -5 28 -14 40 -6 56 -18 72 4 Z');
          break;
        case 'floe':
          // Pressure ridge: slabs of sea ice shoved upright.
          path(dark,'M-54 4 L-60 -30 -34 -46 -26 -30 -28 -72 -4 -98 14 -78 16 -44 34 -62 56 -40 50 4 Z');
          path(mid,'M-50 2 L-55 -28 -35 -40 -28 -8 -24 2 Z M-22 2 L-24 -70 -4 -92 2 -60 -2 2 Z M18 2 L20 -42 34 -56 40 -30 36 2 Z');
          path(light,'M-55 -28 L-35 -40 -31 -22 -46 -16 Z M-24 -70 L-4 -92 9 -76 4 -58 -10 -54 Z M20 -42 L34 -56 51 -38 46 -26 34 -34 Z');
          path('#ffffffb0','M-24 -70 L-4 -92 -2 -84 -18 -64 Z M20 -42 L34 -56 36 -49 25 -36 Z M-55 -28 L-35 -40 -34 -34 -50 -22 Z');
          break;
        case 'fishrack':
          path(dark,'M-50 4 L-34 -78 -44 -92 -38 -96 -28 -84 -20 -97 -14 -93 -24 -78 -40 4 Z M50 4 L34 -78 44 -92 38 -96 28 -84 20 -97 14 -93 24 -78 40 4 Z M-46 -84 H46 V-77 H-46 Z M-40 -46 H40 V-40 H-40 Z');
          path(light,'M-48 -86 Q-24 -92 0 -87 Q26 -92 48 -86 L46 -82 H-46 Z');
          for(const [x,y,l] of [[-16,-78,28],[-4,-78,24],[9,-78,30],[21,-78,25],[-22,-41,24],[-8,-41,28],[7,-41,23],[20,-41,27]]){
            c.save();c.translate(x,y);c.scale(1,l/28);
            path(dark,'M-1 -1 H1 V3 Q7 8 5 18 L7 29 0 25 -7 29 -5 18 Q-7 8 -1 3 Z');path('#8fb4c9','M-1 5 Q-5 10 -3 18 L-4 24 0 21 V5 Z');
            c.restore();
          }
          break;
        case 'leviathanskull':
          // The bay's one landmark: a whale's skull with a lantern hung in the eye.
          path(dark,'M-88 4 L-92 -30 -80 -66 -52 -92 -14 -100 8 -90 30 -62 66 -40 104 -30 112 -20 96 -12 60 -16 34 -14 20 4 Z M-84 -58 L-104 -76 -98 -92 -70 -84 Z');
          path('#e9dcb4','M-82 0 L-86 -30 -75 -62 -49 -86 -15 -94 4 -85 26 -57 63 -35 100 -26 60 -24 30 -26 14 0 Z');
          path(mid+'8c','M-82 0 L-85 -22 -62 -14 -40 -20 -20 -12 8 -24 30 -26 14 0 Z M0 -84 L26 -57 63 -35 100 -26 60 -28 24 -42 4 -62 Z');
          path(dark,'M-58 -52 Q-50 -72 -28 -68 Q-12 -60 -20 -42 Q-32 -28 -50 -34 Q-60 -40 -58 -52 Z M2 -50 L14 -42 10 -34 -2 -40 Z M-72 -20 L-66 -30 -62 -18 Z');
          oval('#ffcf6a40',-37,-48,17,15);oval('#ffcf6a',-37,-46,6,7);oval('#fff6cf',-37,-46,3,4);
          path(dark,'M-38 -66 H-36 V-54 H-38 Z M-44 -55 H-30 L-32 -51 H-42 Z');
          path(light,'M-75 -62 L-49 -86 -15 -94 4 -85 -14 -86 -44 -78 -66 -58 Z');
          path('#ffffffd8','M-104 4 L-90 -10 -72 -4 -50 -10 -24 -2 10 -8 40 -2 60 4 Z');
          break;
        case 'stavehall':
          path(dark,'M-52 4 V-44 L-68 -40 -34 -82 L-36 -88 -20 -86 0 -124 L-8 -140 -18 -144 -8 -152 0 -142 8 -152 18 -144 8 -140 0 -124 20 -86 36 -88 34 -82 68 -40 52 -44 V4 Z');
          path(mid,'M-46 0 V-46 L-26 -70 -22 -70 V0 Z M-14 0 V-66 H-6 V0 Z M-20 -78 L0 -116 6 -104 -8 -78 Z');
          path(light,'M-66 -42 L-32 -82 32 -82 66 -42 44 -52 28 -70 H-28 L-44 -52 Z M-20 -86 L0 -126 20 -86 8 -92 0 -108 -8 -92 Z');
          path('#ffb84d','M-12 4 V-34 Q0 -52 12 -34 V4 Z');path('#fff0a8','M-6 4 V-28 Q0 -40 6 -28 V4 Z');
          path('#ffb84d','M-40 -38 H-30 V-26 H-40 Z M30 -38 H40 V-26 H30 Z');
          path(dark,'M-36 -38 H-34 V-26 H-36 Z M34 -38 H36 V-26 H34 Z M-1 -36 H1 V4 H-1 Z');
          for(const x of [-22,22]){oval(dark,x,-52,8);oval('#9c3b2e',x,-52,6);oval('#e9dcb4',x,-52,2.4)}
          break;
        case 'runestone':
          path(dark,'M-30 4 L-34 -20 -28 -92 -10 -114 14 -108 28 -84 32 -16 28 4 Z');
          path(mid,'M-27 0 L-30 -20 -24 -90 -9 -108 2 -105 -6 -88 -12 -20 -8 0 Z');
          path(light+'38','M-22 -10 L-18 -90 H22 L26 -10 Z');
          path(light,'M-12 -86 L-8 -87 -9 -70 1 -80 3 -76 -9 -65 -8 -52 -12 -52 Z M10 -86 L14 -86 15 -52 11 -52 11 -64 3 -58 2 -62 11 -70 Z M-13 -44 L-9 -44 1 -30 11 -44 15 -44 4 -26 14 -8 10 -8 1 -20 -8 -8 -12 -8 -2 -26 Z');
          path('#ffffffd8','M-31 -92 L-10 -118 16 -111 30 -84 20 -91 12 -99 -8 -104 -20 -88 Z M-44 4 L-32 -9 -14 -4 6 -10 26 -5 42 4 Z');
          break;
        case 'coldfire':
          // Blue flame in an iron basket. The glow is a flat halo, so it never needs the animation clock.
          oval('#7fe9ff20',0,-74,44,42);oval('#7fe9ff30',0,-72,28,28);
          path(dark,'M-3 -40 H3 V-4 L18 0 20 5 H-20 L-18 0 -3 -4 Z M-22 -60 H22 L14 -40 H-14 Z M-26 -66 H26 V-59 H-26 Z');
          path('#5fd4f5','M-18 -66 Q-26 -84 -14 -94 Q-13 -86 -8 -84 Q-12 -102 2 -116 Q1 -102 9 -96 Q14 -99 13 -105 Q25 -86 17 -66 Z');
          path('#eaffff','M-9 -66 Q-13 -78 -5 -86 Q-3 -80 1 -80 Q0 -90 4 -97 Q6 -87 10 -82 Q13 -74 8 -66 Z');
          path(mid,'M-14 -57 H-6 L-7 -43 H-10 Z M0 -57 H8 L6 -43 H1 Z');
          break;
        case 'jotunhead':
          // A toppled statue, buried to the beard.
          path(dark,'M-56 4 L-50 -34 -58 -52 -76 -60 -84 -84 -64 -78 -50 -72 -40 -98 -12 -114 20 -110 42 -92 50 -70 66 -78 84 -88 78 -62 60 -50 54 -28 60 4 Z');
          path(mid,'M-50 0 L-45 -34 -53 -55 -38 -94 -11 -110 19 -106 38 -90 47 -64 49 -30 54 0 Z');
          path(dark+'90','M4 -108 L19 -106 38 -90 47 -64 49 -30 54 0 H18 L28 -30 14 -62 Z');
          path(light+'50','M-46 0 L-42 -36 -48 -56 -36 -92 -12 -107 0 -106 -6 -80 -10 -62 -22 -56 -18 -40 -28 -20 -26 0 Z M-54 -58 L-72 -66 -77 -76 -62 -71 -50 -66 Z M52 -58 L68 -66 76 -78 54 -70 Z');
          path(light+'70','M-40 -72 L-4 -76 40 -72 42 -64 -4 -67 -42 -63 Z M-6 -76 L-10 -108 H6 L2 -76 Z');
          path(dark,'M-32 -58 L-10 -55 -12 -46 -28 -46 Z M10 -55 L32 -58 28 -46 12 -46 Z M-20 -24 L0 -30 20 -24 16 -20 0 -24 -16 -20 Z');
          path('#8ff4ff','M-26 -54 L-14 -52 -16 -49 -24 -49 Z M14 -52 L26 -54 24 -49 16 -49 Z');
          path(mid,'M-5 -54 L4 -54 8 -36 0 -32 -8 -36 Z');
          path('#ffffffd8','M-42 -92 L-12 -118 20 -114 44 -92 30 -96 16 -102 -10 -105 -28 -94 Z M-72 4 L-54 -14 -34 -6 -20 -14 0 -5 22 -13 40 -6 56 -12 74 4 Z');
          break;
        case 'jotunking':
          // The hold's one landmark: a stone king leaning on his sword, still standing guard.
          path(dark,'M-66 4 L-62 -14 -50 -18 -56 -74 -70 -84 -66 -112 -40 -126 -22 -130 -24 -152 -40 -166 -46 -188 -30 -176 -20 -172 -14 -184 0 -190 14 -184 20 -172 30 -176 46 -188 40 -166 24 -152 22 -130 40 -126 66 -112 70 -84 56 -74 50 -18 62 -14 66 4 Z');
          path(mid,'M-60 0 L-57 -11 -44 -16 -51 -76 -64 -87 -61 -109 -38 -121 -18 -126 -20 -154 -34 -165 -40 -178 -28 -171 -16 -168 -11 -180 0 -185 11 -180 16 -168 28 -171 40 -178 34 -165 20 -154 18 -126 38 -121 61 -109 64 -87 51 -76 44 -16 57 -11 60 0 Z');
          path(dark+'90','M4 -186 L11 -180 16 -168 28 -171 40 -178 34 -165 20 -154 18 -126 38 -121 61 -109 64 -87 51 -76 44 -16 57 -11 60 0 H20 L26 -78 34 -104 8 -112 Z M-40 -76 L-18 -72 -22 -10 -34 -14 Z');
          path(light+'60','M-46 -18 L-51 -76 -62 -86 -59 -108 -38 -119 -20 -122 -10 -96 -14 -60 -22 -18 Z M-18 -152 L-16 -170 -10 -179 0 -184 -2 -162 -8 -150 -4 -132 -14 -130 Z M54 -88 L60 -104 62 -90 Z');
          path(light+'78','M-62 -108 L-40 -120 -22 -114 -24 -100 -44 -98 -60 -88 Z M62 -108 L40 -120 22 -114 24 -100 44 -98 60 -88 Z');
          path(dark,'M-18 -160 L-4 -157 -6 -151 -15 -152 Z M18 -160 L4 -157 6 -151 15 -152 Z M-16 -142 L0 -148 16 -142 13 -112 0 -92 -13 -112 Z');
          path('#8ff4ff','M-15 -158 L-6 -156 -7 -153 -13 -154 Z M15 -158 L6 -156 7 -153 13 -154 Z');
          path(mid,'M-11 -139 L0 -143 -2 -100 -9 -112 Z');
          path(dark,'M-11 -80 H11 V0 L0 6 -11 0 Z M-30 -92 H30 V-78 H-30 Z M-6 -108 H6 V-90 H-6 Z');
          path(light,'M-7 -76 H0 V0 L-7 -3 Z M-26 -88 H26 V-84 H-26 Z');
          path('#8ff4ffd0','M2 -70 L6 -66 2 -60 6 -54 2 -48 V-42 L6 -38 2 -32 6 -26 2 -20 Z');
          path(mid,'M-24 -100 L-8 -98 -4 -90 -12 -84 -26 -88 Z M24 -100 L8 -98 4 -90 12 -84 26 -88 Z');
          path('#ffffffd8','M-68 -110 L-40 -129 -20 -132 -26 -122 -42 -118 -58 -106 Z M68 -110 L40 -129 20 -132 26 -122 42 -118 58 -106 Z M-14 -184 L0 -194 14 -184 0 -187 Z M-84 4 L-66 -14 -46 -6 -24 -14 0 -4 26 -13 48 -6 64 -12 84 4 Z');
          break;
        case 'asphodel':
          // The flower the dead are given to eat, grown as tall as an oak.
          path(dark,'M-42 4 Q-32 -46 -40 -84 L-34 -86 Q-22 -46 -32 4 Z M-5 4 Q4 -66 -4 -130 L4 -131 Q14 -66 6 4 Z M32 4 Q28 -40 42 -72 L48 -70 Q36 -38 42 4 Z M-20 4 Q-60 -20 -76 -56 Q-40 -42 -10 2 Z M12 4 Q44 -14 70 -48 Q36 -42 4 0 Z');
          path(mid,'M-26 -4 Q-54 -22 -66 -44 Q-40 -34 -18 -6 Z M18 -2 Q42 -14 58 -36 Q36 -32 12 -6 Z M-1 0 Q7 -66 0 -126 L3 -126 Q9 -66 2 0 Z');
          for(const [x,y,r,a] of [[-36,-92,15,.2],[-48,-66,10,.7],[-28,-58,9,0],[0,-140,19,.3],[-15,-112,12,.8],[15,-106,12,.1],[-8,-86,9,.5],[46,-78,14,.5],[33,-54,9,.1],[54,-54,9,.7]]){
            c.save();c.translate(x,y);c.rotate(a);oval(dark,0,0,r*.62,r*.62);
            for(let i=0;i<6;i++){c.rotate(Math.PI/3);path(dark,`M${-r*.4} 0 Q${-r*.5} ${-r*.8} 0 ${-r*1.24} Q${r*.5} ${-r*.8} ${r*.4} 0 Z`)}
            for(let i=0;i<6;i++){c.rotate(Math.PI/3);path(light,`M${-r*.24} ${-r*.1} Q${-r*.32} ${-r*.7} 0 ${-r*1.02} Q${r*.32} ${-r*.7} ${r*.24} ${-r*.1} Z`)}
            oval('#e0527a',0,0,r*.24,r*.24);c.restore();
          }
          break;
        case 'weepinghead':
          // A fallen colossus, cheek to the ground. It has not stopped crying.
          path(dark,'M-60 4 Q-72 -44 -48 -80 Q-26 -112 14 -106 Q42 -102 48 -78 L52 -62 68 -42 54 -34 58 -22 50 -16 52 4 Z');
          path(mid,'M-52 0 Q-62 -42 -42 -74 Q-22 -102 12 -99 Q30 -96 36 -84 Q8 -86 -4 -66 Q-16 -40 -8 0 Z');
          path(light+'58','M-46 -8 Q-52 -50 -32 -74 Q-12 -96 12 -94 L34 -88 Q46 -80 44 -66 L62 -43 48 -39 50 -24 44 -16 46 0 H-6 Q-14 -30 -34 -30 Z');path(dark,'M-6 -78 Q18 -86 46 -76 L45 -68 Q20 -76 -2 -68 Z');
          path(dark,'M-58 -52 L-34 -58 -36 -50 -57 -44 Z M-46 -82 L-22 -80 -26 -73 -50 -75 Z M-22 -103 L-6 -92 -14 -88 -32 -97 Z');
          path(dark,'M26 -24 L52 -27 50 -21 40 -20 48 -13 26 -16 Z');
          path(dark,'M14 -58 Q26 -66 40 -58 Q28 -50 14 -58 Z');
          path(light,'M18 -56 Q26 -52 34 -56 L31 -34 34 4 H18 L23 -32 Z M8 1 Q26 -6 46 1 L58 5 H-2 Z');
          break;
        case 'handtree':
          // Something under the field is still reaching.
          path(dark,'M-20 4 Q-8 -28 -14 -58 Q-34 -66 -46 -88 L-60 -92 -64 -100 -50 -98 -58 -116 -51 -119 -42 -101 -42 -124 -34 -124 -33 -102 -24 -118 -17 -114 -27 -92 Q-20 -76 -6 -74 L-8 -108 -24 -120 -28 -130 -13 -124 -20 -146 -12 -149 -3 -127 0 -154 8 -154 8 -127 18 -146 25 -142 17 -120 30 -126 32 -118 12 -104 L10 -70 Q26 -74 32 -88 L20 -98 20 -106 32 -100 30 -118 38 -119 42 -102 52 -118 59 -114 51 -98 64 -102 66 -94 48 -84 Q40 -60 14 -52 Q10 -24 24 4 Z');
          path(mid,'M-10 0 Q-2 -28 -7 -60 Q-26 -68 -38 -88 L-34 -92 Q-22 -72 -2 -68 L-3 -112 4 -116 5 -62 Q26 -64 38 -88 L43 -88 Q34 -64 8 -56 Q4 -26 12 0 Z');
          path(light+'78','M-7 -4 Q1 -28 -4 -58 L0 -58 Q5 -28 -2 -4 Z M-1 -72 L1 -112 4 -112 3 -72 Z M-12 -146 L-9 -147 -2 -128 -5 -127 Z M-41 -122 H-37 L-36 -104 -39 -104 Z M51 -115 L55 -113 47 -99 44 -100 Z');
          break;
        case 'veilstones':
          // Two standing stones and the curtain between them. Nobody lifts it from this side.
          path(dark,'M-56 4 L-52 -98 -40 -112 -28 -100 -28 4 Z M28 4 L30 -112 42 -124 54 -108 58 4 Z M-60 -104 L60 -120 62 -110 -58 -94 Z');
          path(mid,'M-50 0 L-47 -96 -40 -104 -37 0 Z M34 0 L36 -110 42 -116 44 0 Z');
          path(light+'dd','M-34 -102 Q0 -84 36 -112 L34 -60 38 -12 28 -20 20 -4 10 -18 0 0 -10 -14 -20 -2 -26 -16 -36 -8 -31 -56 Z');
          path(mid+'c0','M-22 -95 L-20 -52 -24 -20 -15 -10 -13 -52 -15 -93 Z M2 -93 L6 -50 2 -10 10 -20 14 -52 11 -96 Z M24 -102 L26 -58 26 -22 30 -20 31 -106 Z');
          oval(dark,-41,-70,5,8);oval(dark,43,-80,5,8);
          break;
        case 'gatehound':
          // The field's one landmark: the hound that lets everyone in, in stone, with real chains.
          path(dark,'M-78 4 V-14 H-64 Q-70 -66 -40 -84 L-70 -92 -92 -98 -96 -108 -76 -116 -74 -136 -60 -124 -46 -120 -34 -100 -24 -118 -34 -138 -26 -140 -22 -164 -8 -150 H8 L22 -164 26 -140 34 -138 24 -118 34 -100 46 -120 60 -124 74 -136 76 -116 96 -108 92 -98 70 -92 40 -84 Q70 -66 64 -14 H78 V4 Z');
          path(mid,'M-54 -14 Q-60 -60 -32 -80 L-18 -84 Q-32 -50 -26 -14 Z M-84 -102 L-68 -110 -66 -124 -56 -116 -46 -111 -38 -94 -62 -98 Z M-18 -130 L-18 -152 -8 -143 H2 L-6 -122 0 -104 -12 -104 Z M8 -14 Q14 -50 8 -78 L24 -82 Q46 -60 40 -14 Z M40 -98 L50 -112 62 -116 68 -124 70 -112 60 -104 Z');
          path(light+'66','M-52 -16 Q-58 -60 -32 -78 L-20 -82 Q-34 -50 -30 -16 Z M52 -16 Q58 -60 32 -78 L26 -80 Q44 -54 42 -16 Z M-20 -126 L-19 -152 -8 -143 H8 L19 -152 20 -126 12 -118 H-12 Z M-86 -104 L-66 -112 -64 -124 -50 -114 -42 -98 -66 -98 Z M86 -104 L66 -112 64 -124 50 -114 42 -98 66 -98 Z');path(light+'60','M-14 -128 L-15 -146 -8 -139 -10 -124 Z M-78 -103 L-64 -108 -62 -118 -56 -112 -62 -103 Z');
          path(dark,'M-17 -136 L-1 -129 -13 -123 Z M17 -136 L1 -129 13 -123 Z M-73 -114 L-54 -106 -69 -101 Z M73 -114 L54 -106 69 -101 Z');path('#ff5a78','M-13 -132 L-3 -128 -12 -126 Z M13 -132 L3 -128 12 -126 Z M-68 -110 L-58 -106 -67 -104 Z M68 -110 L58 -106 67 -104 Z');
          path(dark,'M-12 -116 H12 L8 -108 5 -113 0 -106 -5 -113 -8 -108 Z');
          path(light+'c0','M-44 -86 Q0 -56 44 -86 L46 -78 Q0 -46 -46 -78 Z');oval(dark,0,-60,12,13);oval(light,0,-60,8,9);path(dark,'M-3 -64 H3 L2 -53 H-2 Z');
          path(mid,'M-74 -10 H74 V-4 H-74 Z');
          break;
        case 'hangcages':
          // One gallows, three cages, no vacancies.
          path(dark,'M-9 4 L-6 -140 L-62 -132 -64 -142 4 -154 64 -138 62 -128 6 -140 10 4 Z M-6 -110 L-34 -138 -26 -140 -4 -120 Z M-54 -134 H-50 V-104 H-54 Z M52 -132 H56 V-84 H52 Z M25 -136 H29 V-116 H25 Z');
          path(mid,'M-4 0 L-1 -144 L3 -144 4 0 Z M-58 -138 L2 -149 6 -145 -58 -134 Z');
          for(const [x,y,k] of [[-52,-106,1],[54,-86,1.1],[27,-118,.66]]){
            c.save();c.translate(x,y);c.scale(k,k);
            path(dark,'M-18 14 Q-16 -6 0 -8 Q16 -6 18 14 V46 L0 58 -18 46 Z');path(light+'40','M-13 14 Q-11 0 0 -2 Q11 0 13 14 V42 H-13 Z');
            path(light,'M-7 42 V24 Q-7 12 0 12 Q7 12 7 24 V42 Z');oval(dark,-2.6,24,1.6,2.6);oval(dark,3,24,1.6,2.6);
            path(dark,'M-11 6 H-8 V46 H-11 Z M-1.5 -4 H1.5 V46 H-1.5 Z M8 6 H11 V46 H8 Z M-19 16 H19 V20 H-19 Z M-20 42 H20 V48 H-20 Z');c.restore();
          }
          break;
        case 'soulscales':
          // The great balance. The heavy pan has never been the one on the right.
          path(dark,'M-28 4 L-20 -12 H-8 L-6 -128 H6 L8 -12 H20 L28 4 Z M-66 -96 L-4 -134 60 -146 64 -138 4 -122 -60 -86 Z');
          path(mid,'M-20 0 L-15 -8 H-3 L-2 -122 H1 L2 0 Z M-58 -94 L-3 -128 52 -140 2 -124 Z');
          path(light,'M-12 -138 Q-14 -152 -22 -156 Q-6 -160 0 -146 Q6 -160 22 -156 Q14 -152 12 -138 Q8 -124 0 -122 Q-8 -124 -12 -138 Z');oval(dark,-4,-137,2.4,3);oval(dark,5,-137,2.4,3);
          path(dark,'M-64 -92 H-60 L-40 -40 H-46 L-62 -82 -78 -40 H-84 Z M60 -142 H64 L82 -92 H76 L62 -130 48 -92 H42 Z M-90 -42 H-34 Q-40 -22 -62 -22 Q-84 -22 -90 -42 Z M36 -94 H88 Q82 -76 62 -76 Q42 -76 36 -94 Z');
          path(light+'88','M-84 -39 H-52 Q-60 -28 -70 -29 Q-80 -31 -84 -39 Z M42 -91 H70 Q64 -82 56 -82 Q46 -84 42 -91 Z');
          path(mid,'M-82 -43 Q-80 -60 -66 -58 Q-60 -70 -50 -60 Q-40 -58 -42 -43 Z');path(light,'M58 -96 Q50 -106 62 -120 Q74 -106 66 -96 Z');
          break;
        case 'devilgate':
          // A gate carved as a mouth. The tongue is the carpet.
          path(dark,'M-58 4 V-70 L-72 -100 -76 -132 -56 -108 Q-30 -124 0 -118 Q30 -124 56 -108 L76 -132 72 -100 58 -70 V4 Z');
          path(mid,'M-52 0 V-70 L-64 -98 -68 -116 -52 -98 Q-28 -114 0 -110 L0 -92 Q-32 -90 -38 -62 L-40 0 Z M44 0 V-64 L56 -90 60 -76 52 -66 V0 Z');
          path(light+'60','M-49 -4 V-70 L-60 -96 -50 -88 -44 -70 -45 -4 Z M-46 -98 Q-26 -108 -4 -106 L-4 -102 Q-28 -102 -44 -92 Z');
          path(dark,'M-40 4 V-44 Q-34 -68 0 -68 Q34 -68 40 -44 V4 Z');path(light+'b0','M-32 4 V-40 Q-28 -58 0 -58 Q28 -58 32 -40 V4 Z');
          path('#d8365c','M-14 4 Q-12 -26 0 -28 Q12 -26 16 4 Z');
          path(dark,'M-34 -62 L-25 -34 -17 -64 Z M-14 -66 L-6 -44 3 -67 Z M6 -67 L14 -44 20 -64 Z M20 -64 L28 -34 36 -58 Z');
          path('#fff1cf','M-30 -61 L-25 -42 -20 -63 Z M-11 -64 L-6 -50 0 -65 Z M9 -65 L14 -50 18 -63 Z M23 -62 L28 -42 33 -58 Z');
          path(dark,'M-42 -92 L-8 -80 -14 -72 -34 -76 Z M42 -92 L8 -80 14 -72 34 -76 Z');path(light,'M-33 -84 L-14 -78 -18 -75 -31 -78 Z M33 -84 L14 -78 18 -75 31 -78 Z');
          break;
        case 'brasstower':
          // Crooked, spiked and lit all night, so nobody in it sleeps.
          path(dark,'M-32 4 L-22 -48 -30 -52 -28 -62 -16 -62 -18 -112 -28 -118 -32 -140 -16 -128 L-2 -166 12 -128 28 -140 24 -118 14 -112 20 -62 32 -62 34 -52 24 -48 34 4 Z M-24 -90 L-46 -98 -22 -80 Z M18 -90 L42 -98 20 -80 Z M-24 -26 L-50 -34 -28 -14 Z M26 -26 L52 -34 30 -14 Z');
          path(mid,'M-24 0 L-14 -50 -9 -62 -11 -112 -4 -122 -4 -62 -10 0 Z M-12 -128 L-2 -152 -2 -126 Z');
          path(light+'78','M-20 -4 L-11 -50 -7 -50 -14 -4 Z M-26 -59 H28 V-55 H-26 Z M-8 -108 H-5 L-4 -66 -7 -66 Z');
          path(light,'M-4 -108 Q0 -116 5 -108 V-92 H-4 Z M4 -82 Q8 -90 12 -82 V-70 H4 Z M-6 -42 Q0 -52 7 -42 V-22 H-6 Z M12 -22 Q16 -30 20 -22 V-10 H12 Z');
          path(dark,'M-1 -112 H2 V-92 H-1 Z M-1 -46 H2 V-22 H-1 Z M-6 -34 H7 V-31 H-6 Z');
          break;
        case 'spikewheel':
          // The wheel turns for exactly one reason, and it is off shift.
          path(dark,'M-30 4 L-6 -72 H6 L32 4 H20 L0 -56 -18 4 Z');path(mid,'M-23 0 L-4 -62 0 -62 -18 0 Z');
          c.save();c.translate(0,-74);
          for(let i=0;i<10;i++){c.rotate(Math.PI/5);path(dark,'M-9 -40 L0 -66 9 -40 Z');path(light+'90','M-4 -44 L0 -60 1 -44 Z')}
          c.beginPath();c.arc(0,0,40,0,Math.PI*2);c.lineWidth=14;c.strokeStyle=dark;c.stroke();c.lineWidth=5;c.strokeStyle=mid;c.stroke();
          for(let i=0;i<6;i++){c.rotate(Math.PI/3);path(dark,'M-4 -40 H4 V0 H-4 Z')}
          oval(dark,0,0,14,14);oval(light,0,0,8,8);oval(dark,0,0,3,3);c.restore();
          break;
        case 'hornedthrone':
          // The city's one landmark: the throne at its heart. The seat is empty and still warm.
          oval(light+'1c',0,-96,96,86);
          path(dark,'M-84 4 V-12 H-66 V-28 H-50 L-54 -118 Q-88 -124 -92 -172 Q-72 -146 -40 -146 Q-26 -166 0 -166 Q26 -166 40 -146 Q72 -146 92 -172 Q88 -124 54 -118 L50 -28 H66 V-12 H84 V4 Z');
          path(mid,'M-76 0 V-8 H-60 V-24 H-42 L-46 -122 Q-74 -126 -84 -152 Q-66 -138 -38 -138 Q-24 -158 0 -158 Q6 -158 12 -156 Q-28 -146 -32 -112 L-30 -24 H-16 V0 Z');
          path(light+'78','M-44 -30 L-49 -124 Q-68 -128 -78 -144 Q-62 -134 -38 -134 L-40 -110 -38 -30 Z M-72 -7 H72 V-4 H-72 Z M-56 -23 H56 V-20 H-56 Z');
          path(dark,'M-30 -46 V-106 Q-26 -124 0 -124 Q26 -124 30 -106 V-46 Z');path('#a81e4a','M-24 -48 V-104 Q-20 -117 0 -117 Q20 -117 24 -104 V-48 Z');path('#e0446a','M-20 -52 V-102 Q-16 -112 -6 -113 V-52 Z');
          path(dark,'M-58 -60 H-26 V-28 H-58 Z M26 -60 H58 V-28 H26 Z M-32 -46 H32 V-28 H-32 Z');path(light,'M-54 -56 H-30 V-50 H-54 Z M30 -56 H54 V-50 H30 Z M-26 -42 H26 V-38 H-26 Z');
          path(light,'M-26 -146 L-6 -138 -10 -132 -22 -136 Z M26 -146 L6 -138 10 -132 22 -136 Z');path('#d8365c','M-12 -28 H12 L20 4 H-20 Z');
          path(light,'M-70 -28 Q-76 -38 -68 -50 Q-60 -38 -66 -28 Z M70 -28 Q64 -38 72 -50 Q80 -38 74 -28 Z');
          break;
        case 'haloarch':
          // A gate with its own halo. It is polite about it.
          for(let i=0;i<9;i++){c.save();c.translate(0,-128);c.rotate((i-4)*.36);path(dark,'M-6 -26 L0 -54 6 -26 Z');path(gold,'M-2.6 -30 L0 -47 2.6 -30 Z');c.restore()}
          ring(dark,0,-128,26,26,11);ring(gold,0,-128,26,26,5);
          path(dark,'M-52 4 V-6 H-46 V-74 H-52 V-84 Q-42 -116 0 -118 Q42 -116 52 -84 V-74 H46 V-6 H52 V4 H18 V-6 H24 V-66 Q22 -84 0 -84 Q-22 -84 -24 -66 V-6 H-18 V4 Z');
          path(mid,'M-47 0 V-3 H-41 V-76 H-46 V-83 Q-36 -110 0 -112 Q36 -110 46 -83 V-76 H41 V-3 H47 V0 H23 V-3 H29 V-68 Q24 -90 0 -90 Q-24 -90 -29 -68 V-3 H-23 V0 Z');
          path(light,'M-39 -4 V-74 H-34 V-4 Z M31 -4 V-74 H36 V-4 Z M-43 -84 Q-32 -107 0 -109 Q14 -109 24 -105 Q-22 -104 -34 -82 Z');
          path(gold,'M-49 -80 H-27 V-75 H-49 Z M27 -80 H49 V-75 H27 Z M-48 -9 H-22 V-5 H-48 Z M22 -9 H48 V-5 H22 Z');
          path(dark,'M-9 -112 L0 -122 9 -112 0 -78 Z');path(gold,'M-5 -111 L0 -117 5 -111 0 -88 Z');
          break;
        case 'wingedguard':
          // Marble, hooded, wings half open. The sword is a promise.
          path(dark,'M-26 4 V-12 H-20 L-14 -66 Q-34 -58 -50 -32 L-52 -50 -62 -44 -60 -64 -72 -62 -64 -84 -76 -88 Q-60 -122 -12 -100 Q-14 -126 0 -132 Q14 -126 12 -100 Q60 -122 76 -88 L64 -84 72 -62 60 -64 62 -44 52 -50 50 -32 Q34 -58 14 -66 L20 -12 H26 V4 Z');
          path(mid,'M-68 -88 Q-52 -110 -14 -92 L-16 -72 Q-36 -66 -47 -44 L-47 -58 -56 -53 -53 -70 -64 -69 -56 -86 Z M68 -88 Q52 -110 14 -92 L16 -72 Q36 -66 47 -44 L47 -58 56 -53 53 -70 64 -69 56 -86 Z');
          path(light,'M-62 -90 Q-46 -104 -16 -90 L-17 -82 Q-42 -92 -62 -90 Z M-48 -72 Q-34 -80 -18 -78 L-18 -72 Q-34 -72 -44 -62 Z M62 -90 Q46 -104 16 -90 L17 -82 Q42 -92 62 -90 Z M48 -72 Q34 -80 18 -78 L18 -72 Q34 -72 44 -62 Z');
          path(light,'M-15 -12 L-9 -92 Q-10 -118 0 -126 Q10 -118 9 -92 L15 -12 Z');path(mid,'M3 -96 L9 -92 15 -12 H4 Z M-9 -60 L-5 -60 -8 -12 H-13 Z');
          path(dark,'M-6 -98 Q-7 -114 0 -118 Q7 -114 6 -98 Q0 -92 -6 -98 Z');path(gold,'M-4 -108 H-1 V-105 H-4 Z M1 -108 H4 V-105 H1 Z');
          path(dark,'M-13 -80 H13 V-72 H5 V-20 L0 -8 -5 -20 V-72 H-13 Z');path(gold,'M-10 -78 H10 V-74 H-10 Z M-2 -72 H2 V-20 L0 -14 -2 -20 Z');
          path(gold,'M-23 -8 H23 V-3 H-23 Z');ring(dark,0,-139,16,5,6);ring(gold,0,-139,16,5,3);
          break;
        case 'sundial':
          // It has been noon here for some time.
          path(dark,'M-34 4 L-26 -10 H-16 L-12 -34 H12 L16 -10 H26 L34 4 Z');path(mid,'M-26 0 L-21 -6 H-11 L-7 -34 H7 L11 -6 H21 L26 0 Z');path(light,'M-24 0 L-20 -5 H-10 L-6 -34 H-1 L-4 0 Z');
          c.save();c.translate(0,-70);c.rotate(-.16);
          oval(dark,0,0,58,44);oval(gold,0,0,52,38);oval(dark,0,0,45,32);oval(light,0,0,42,29);path(mid,'M42 0 A42 29 0 0 1 -30 20 Q18 22 42 0 Z');
          for(let i=0;i<12;i++){const a=i*Math.PI/6;c.save();c.translate(Math.cos(a)*34,Math.sin(a)*23);oval(i%3?mid:dark,0,0,i%3?2.4:3.6);c.restore()}
          path(dark,'M-6 4 L4 -62 14 6 Z');path(gold,'M0 1 L4 -48 6 2 Z');path(dark+'70','M6 4 L36 12 14 7 Z');c.restore();
          break;
        case 'cloudtree':
          // Its leaves are weather. The fruit is not for you.
          path(dark,'M-20 4 Q-6 -10 -9 -40 L-30 -62 -24 -66 -7 -52 -5 -92 H5 L6 -46 28 -72 34 -66 10 -34 Q8 -10 22 4 Z');path(gold,'M-9 0 Q-1 -14 -4 -42 L-1 -84 H1 L2 -36 Q2 -12 6 0 Z');
          for(const [x,y,k] of [[-34,-68,.8],[36,-76,.86],[0,-108,1.16]]){
            c.save();c.translate(x,y);c.scale(k,k);
            path(dark,'M-38 10 Q-50 -4 -36 -14 Q-34 -32 -16 -30 Q-2 -48 16 -32 Q34 -34 34 -16 Q50 -6 38 10 Q20 18 0 12 Q-20 18 -38 10 Z');path(mid,'M-34 6 Q-43 -4 -31 -11 Q-29 -26 -14 -25 Q-2 -41 14 -27 Q29 -28 29 -13 Q43 -4 34 6 Q18 12 0 7 Q-18 12 -34 6 Z');
            path(light,'M-31 -2 Q-36 -8 -28 -11 Q-26 -24 -13 -23 Q-2 -38 13 -25 Q25 -26 26 -14 Q12 -20 4 -8 Q-8 -16 -14 -4 Q-24 -10 -31 -2 Z');
            oval(dark,-16,12,6.4);oval(gold,-16,12,4);oval(dark,18,12,6.4);oval(gold,18,12,4);c.restore();
          }
          break;
        case 'suncolumns':
          // Three pillars for one small sun. The middle one is only there to help.
          path(dark,'M-52 4 V-8 H-46 V-70 H-52 V-80 H-20 V-70 H-26 V-8 H-20 V4 Z M20 4 V-8 H26 V-44 L32 -52 38 -46 46 -58 V-8 H52 V4 Z M-20 4 V-8 H-13 V-96 H-20 V-106 H20 V-96 H13 V-8 H20 V4 Z');
          path(mid,'M-42 -4 V-74 H-30 V-4 Z M30 -4 V-42 L33 -46 38 -40 42 -45 V-4 Z M-9 -4 V-100 H9 V-4 Z');path(light,'M-41 -6 V-70 H-37 V-6 Z M31 -6 V-41 H34 V-6 Z M-8 -6 V-96 H-3 V-6 Z M1 -6 V-96 H4 V-6 Z');
          path(gold,'M-49 -77 H-23 V-73 H-49 Z M-17 -103 H17 V-99 H-17 Z M-49 -4 H-23 V0 H-49 Z M-17 -4 H17 V0 H-17 Z M23 -4 H49 V0 H23 Z');
          oval(gold+'38',0,-134,40);c.save();c.translate(0,-134);
          for(let i=0;i<10;i++){c.rotate(Math.PI/5);path(dark,'M-8 -17 L0 -36 8 -17 Z');path(gold,'M-3.6 -18 L0 -29 3.6 -18 Z')}
          oval(dark,0,0,20);oval(gold,0,0,16);oval('#fff6cf',-3,-4,9);c.restore();
          break;
        case 'dawnbell':
          // The court's one landmark: the bell that rings the day in, carried by its own wings.
          oval(gold+'22',0,-98,104,90);
          path(dark,'M-80 4 V-10 H-70 L-62 -120 H-68 V-132 H-44 V-120 H-48 L-44 -10 H-34 V4 Z M80 4 V-10 H70 L62 -120 H68 V-132 H44 V-120 H48 L44 -10 H34 V4 Z M-66 -128 Q0 -176 66 -128 V-142 Q0 -190 -66 -142 Z');
          path(mid,'M-74 0 V-6 H-65 L-57 -122 H-53 L-49 -6 H-40 V0 Z M74 0 V-6 H65 L57 -122 H53 L49 -6 H40 V0 Z M-61 -134 Q0 -178 61 -134 V-139 Q0 -184 -61 -139 Z');path(light,'M-64 -6 L-57 -120 H-55 L-58 -6 Z M50 -6 L53 -120 H55 L56 -6 Z');path(gold,'M-66 -130 H-46 V-125 H-66 Z M46 -130 H66 V-125 H46 Z M-77 -8 H-37 V-4 H-77 Z M37 -8 H77 V-4 H37 Z');
          path(dark,'M-20 -124 Q-54 -152 -104 -142 L-92 -130 -108 -124 -92 -114 -100 -104 -82 -100 -84 -88 -62 -90 Q-40 -92 -18 -104 Z M20 -124 Q54 -152 104 -142 L92 -130 108 -124 92 -114 100 -104 82 -100 84 -88 62 -90 Q40 -92 18 -104 Z');
          path(light,'M-22 -119 Q-54 -144 -92 -138 L-82 -130 Q-52 -132 -22 -113 Z M-26 -109 Q-56 -126 -95 -123 L-84 -115 Q-56 -116 -28 -105 Z M-32 -102 Q-58 -111 -88 -106 L-76 -101 -77 -95 Q-54 -94 -32 -102 Z M22 -119 Q54 -144 92 -138 L82 -130 Q52 -132 22 -113 Z M26 -109 Q56 -126 95 -123 L84 -115 Q56 -116 28 -105 Z M32 -102 Q58 -111 88 -106 L76 -101 77 -95 Q54 -94 32 -102 Z');
          path(dark,'M-7 -160 H7 V-134 Q28 -128 30 -96 Q32 -62 48 -46 V-36 H-48 V-46 Q-32 -62 -30 -96 Q-28 -128 -7 -134 Z');path('#d98a2b','M-3 -156 H3 V-129 Q23 -124 25 -94 Q27 -60 42 -45 V-41 H-42 V-45 Q-27 -60 -25 -94 Q-23 -124 -3 -129 Z');path(gold,'M-3 -129 Q8 -126 4 -94 Q2 -60 8 -45 H-41 Q-27 -60 -25 -94 Q-23 -124 -3 -129 Z');path('#fff6cf','M-8 -122 Q-18 -112 -18 -90 Q-19 -66 -28 -52 H-22 Q-13 -68 -12 -92 Q-12 -110 -8 -122 Z');
          path(dark,'M-28 -78 H28 L29 -72 H-29 Z M-43 -51 H43 V-47 H-43 Z');c.save();c.translate(0,-97);for(let i=0;i<8;i++){c.rotate(Math.PI/4);path(dark,'M-3 -7 L0 -17 3 -7 Z')}oval(dark,0,0,8);oval('#fff6cf',0,0,4.6);c.restore();
          oval(dark,0,-28,10);oval(gold,-1,-29,6);
          break;
        case 'armillary':
          // Rings inside rings. Whoever reads it aloud loses the afternoon.
          path(dark,'M-32 4 L-24 -10 -8 -14 -6 -40 H6 L8 -14 24 -10 32 4 Z');path(mid,'M-24 0 L-19 -6 -4 -10 -2 -38 H2 L4 -10 19 -6 24 0 Z');path(gold,'M-22 -7 L-4 -11 4 -11 22 -7 22 -4 H-22 Z');
          c.save();c.translate(0,-84);oval(light+'18',0,0,46);
          ring(dark,0,0,46,46,10);ring(gold,0,0,46,46,4);ring(dark,0,0,46,15,9,-.42);ring(light,0,0,46,15,4,-.42);ring(dark,0,0,18,46,9,.3);ring(mid,0,0,18,46,4,.3);
          c.rotate(.42);path(dark,'M-3.6 -64 H3.6 V64 H-3.6 Z');path(gold,'M-1.4 -60 H1.4 V60 H-1.4 Z');path(dark,'M-9 -54 L0 -76 9 -54 Z');path(gold,'M-4 -57 L0 -68 4 -57 Z');
          oval(dark,0,0,14);oval(light,0,0,10);path(mid,'M10 0 A10 10 0 0 1 -6 8 Q6 6 10 0 Z');c.restore();
          break;
        case 'moongate':
          // Walk through on the right night and you come out on the moon.
          path(dark,'M-64 4 V-12 H-48 Q-66 -34 -62 -66 A62 62 0 0 1 62 -66 Q66 -34 48 -12 H64 V4 H22 V-14 Q42 -30 42 -64 A42 42 0 0 0 -42 -64 Q-42 -30 -22 -14 V4 Z');
          path(mid,'M-57 0 V-7 H-36 Q-60 -32 -56 -66 A56 56 0 0 1 56 -66 Q60 -32 36 -7 H57 V0 H28 V-11 Q48 -30 48 -64 A48 48 0 0 0 -48 -64 Q-48 -30 -28 -11 V0 Z');
          path(light,'M-54 -58 Q-54 -110 -8 -120 L-7 -115 Q-47 -106 -50 -58 Z M-54 -5 H-34 V-2 H-54 Z M34 -5 H54 V-2 H34 Z');
          path(light+'24','M0 -106 A42 42 0 0 1 22 -14 V0 H-22 V-14 A42 42 0 0 1 0 -106 Z');
          for(const a of [-1.15,-.58,.58,1.15]){c.save();c.translate(0,-64);c.rotate(a);path(dark,'M-6 -52 L0 -62 6 -52 0 -43 Z');path(gold,'M-3 -52 L0 -57 3 -52 0 -47 Z');c.restore()}
          path(dark,'M-20 -130 Q-24 -106 0 -102 Q24 -106 20 -130 Q32 -100 0 -92 Q-32 -100 -20 -130 Z M0 -138 L5 -126 17 -122 5 -118 0 -108 -5 -118 -17 -122 -5 -126 Z');path(gold,'M-21 -119 Q-20 -102 0 -99 Q20 -102 21 -119 Q24 -100 0 -95 Q-24 -100 -21 -119 Z M0 -131 L3 -124 10 -122 3 -120 0 -113 -3 -120 -10 -122 -3 -124 Z');
          break;
        case 'stargazer':
          // A telescope with nobody at it. Something at the other end is still looking.
          path(dark,'M-34 4 L-6 -56 H6 L36 4 H24 L4 -36 V4 H-6 V-34 L-22 4 Z');path(mid,'M-27 1 L-3 -52 H0 L-20 1 Z M4 -48 L29 1 H25 L2 -42 Z');path(gold,'M-16 -24 H18 V-20 H-16 Z');
          c.save();c.translate(0,-62);c.rotate(-.62);
          path(dark,'M-62 -9 H-40 V-14 H-8 V-18 H36 V-23 H66 V23 H36 V18 H-8 V14 H-40 V9 H-62 Z');path(mid,'M-58 -5 H-36 V-10 H-4 V-14 H40 V-18 H60 V18 H40 V14 H-4 V10 H-36 V5 H-58 Z');path(light,'M-57 -4 H-36 V-8 H-4 V-11 H40 V-15 H60 V-8 H40 V-5 H-4 V-3 H-36 V-1 H-57 Z');
          path(gold,'M-42 -11 H-37 V11 H-42 Z M-10 -15 H-4 V15 H-10 Z M34 -20 H41 V20 H34 Z');oval(dark,64,0,9,24);oval(light,65,0,5.4,19);oval('#ffffff',64,-7,2.4,6);c.restore();
          oval(dark,0,-60,12);oval(gold,0,-60,8);oval(dark,0,-60,3);
          break;
        case 'starchart':
          // A map of a sky nobody has seen yet.
          path(dark,'M-44 4 V-8 H-37 L-40 -104 Q-36 -132 0 -138 Q36 -132 40 -104 L37 -8 H44 V4 Z');path(mid,'M-39 0 V-4 H-31 L-34 -103 Q-30 -126 0 -132 Q30 -126 34 -103 L31 -4 H39 V0 Z');path(dark,'M-25 -14 L-28 -100 Q-24 -118 0 -124 Q24 -118 28 -100 L25 -14 Z');path(light,'M-34 -102 Q-30 -125 0 -131 L0 -128 Q-27 -122 -31 -101 L-28 -6 H-31 Z');
          c.beginPath();for(const [x,y] of [[-17,-34],[-8,-58],[-18,-86],[4,-104],[17,-82],[8,-60],[16,-30]])c.lineTo(x,y);c.moveTo(-8,-58);c.lineTo(8,-60);c.lineWidth=2.4;c.strokeStyle=light+'a0';c.stroke();
          for(const [x,y,s] of [[-17,-34,1],[-8,-58,.8],[-18,-86,.9],[4,-104,1.4],[17,-82,.9],[8,-60,.8],[16,-30,1.1]]){c.save();c.translate(x,y);c.scale(s,s);path(gold,'M0 -9 L2.4 -2.4 9 0 2.4 2.4 0 9 -2.4 2.4 -9 0 -2.4 -2.4 Z');c.restore()}
          break;
        case 'moonlamp':
          // Someone hung the old moon up here, to save on oil.
          path(dark,'M-22 4 L-14 -8 H-6 L-8 -110 Q-8 -152 34 -150 Q48 -148 50 -132 H42 Q40 -141 30 -141 Q4 -142 4 -108 L6 -8 H14 L22 4 Z');path(mid,'M-15 0 L-11 -4 H-2 L-4 -110 Q-3 -146 32 -146 Q4 -142 1 -110 L2 -4 H11 L15 0 Z');path(gold,'M-11 -80 H7 V-75 H-11 Z M-10 -30 H8 V-25 H-10 Z');
          oval(gold+'2c',42,-94,44);path(dark,'M44 -134 H48 V-124 H44 Z M48 -130 A36 36 0 1 0 74 -72 A28 28 0 0 1 48 -130 Z');path(gold,'M37 -122 A30 30 0 1 0 60 -69 A32 32 0 0 1 37 -122 Z');path('#fff6cf','M30 -115 A28 28 0 0 0 36 -70 A34 34 0 0 1 30 -115 Z');
          for(const [x,y,l] of [[-24,-96,22],[-24,-96,0]])if(l){path(dark,'M-25 -124 L-6 -126 V-120 L-22 -119 V-102 H-25 Z');c.save();c.translate(x,y);path(dark,'M0 -14 L5 -5 14 0 5 5 0 14 -5 5 -14 0 -5 -5 Z');path(gold,'M0 -8 L3 -3 8 0 3 3 0 8 -3 3 -8 0 -3 -3 Z');c.restore()}
          break;
        case 'skybearer':
          // The heights' one landmark: a kneeling titan with the whole orrery on his back, and no relief in sight.
          oval(light+'1e',0,-140,92,70);
          path(dark,'M-84 4 V-10 H-60 Q-62 -34 -40 -40 L-30 -44 Q-40 -72 -28 -88 L-46 -106 -52 -132 -40 -138 -30 -114 -14 -100 Q-14 -116 0 -118 Q14 -116 14 -100 L30 -114 40 -138 52 -132 46 -106 28 -88 Q38 -68 30 -46 Q50 -44 50 -20 L48 -10 H84 V4 Z');
          path(mid,'M-54 -10 Q-54 -30 -36 -34 L-24 -38 Q-34 -70 -22 -88 L-40 -108 -46 -129 -43 -131 -34 -110 -14 -93 H14 L34 -110 43 -131 46 -129 40 -108 22 -88 Q32 -66 24 -42 Q44 -38 44 -20 L42 -10 H16 L18 -26 -8 -28 -16 -10 Z');
          path(light,'M-43 -128 L-34 -108 -14 -90 2 -88 Q-6 -72 -20 -74 Q-26 -84 -20 -88 L-38 -108 Z M-20 -66 Q-10 -62 -2 -66 L-4 -58 Q-12 -56 -19 -59 Z M-18 -52 Q-10 -49 -4 -52 L-6 -45 Q-12 -43 -17 -46 Z M-49 -14 Q-48 -28 -34 -30 L-12 -34 Q-22 -26 -24 -14 Z M20 -36 Q38 -34 38 -20 L36 -14 H30 Q32 -28 20 -36 Z M43 -128 L37 -110 24 -96 28 -104 Z');
          path(dark,'M-9 -96 Q-10 -110 0 -112 Q10 -110 9 -96 L6 -80 0 -74 -6 -80 Z');path(light,'M-6 -98 Q-6 -107 0 -108 Q6 -107 6 -98 L0 -94 Z');path(mid,'M-6 -93 L0 -90 6 -93 4 -81 0 -77 -4 -81 Z');path(gold,'M-26 -44 H26 L28 -36 H-26 Z');
          path(gold,'M-80 -7 H80 V-3 H-80 Z');
          c.save();c.translate(0,-158);ring(dark,0,0,88,25,10,-.14);ring(gold,0,0,88,25,4.4,-.14);ring(dark,0,0,64,46,8,.36);ring(light,0,0,64,46,3,.36);
          oval(dark,0,0,35);oval(mid,0,0,30);path(light,'M-26 -14 Q-10 -36 14 -26 Q28 -18 28 -8 Q10 -18 -4 -8 Q-18 0 -28 -2 Z M-24 12 Q-6 2 12 8 L26 6 Q22 20 10 26 Q0 14 -24 12 Z');
          for(const [x,y,s,hue] of [[-86,12,11,gold],[84,-14,9,'#ff9f7a'],[-46,-46,8,light],[52,44,7,gold]]){oval(dark,x,y,s+3.6);oval(hue,x,y,s);oval('#ffffff90',x-s*.3,y-s*.35,s*.35)}
          c.restore();
          break;
        case 'smelter':
          // A banded furnace with its mouth open. The glow is a flat halo, like the bonfire's.
          oval(light+'22',0,-24,56,42);
          path(dark,'M-46 4 L-42 -48 -30 -62 -24 -112 H-30 V-122 H22 V-112 H16 L24 -62 38 -48 44 4 Z M36 4 V-56 L54 -62 60 -56 V4 Z');
          path(mid,'M-40 0 L-36 -45 -25 -58 -19 -112 H-6 L-10 -56 -18 0 Z M-26 -119 H18 V-115 H-26 Z M41 0 V-52 L50 -55 V0 Z');
          path(light+'58','M-36 -8 L-33 -43 -22 -56 -16 -110 -11 -110 -16 -55 -27 -40 -29 -8 Z');
          path(dark,'M-32 -72 H26 V-64 H-32 Z M-28 -96 H20 V-90 H-28 Z M-22 2 V-26 Q0 -52 22 -26 V2 Z');
          path(light,'M-16 2 V-24 Q0 -42 16 -24 V2 Z M-22 -124 Q-20 -136 -10 -144 Q-10 -135 -4 -133 Q-4 -146 6 -154 Q5 -140 12 -136 Q16 -130 14 -124 Z');
          path('#fff6cf','M-9 2 V-18 Q0 -30 9 -18 V2 Z M-10 -124 Q-8 -130 -4 -127 Q-2 -136 3 -140 Q4 -130 7 -124 Z');
          path(light,'M-12 0 H12 L20 5 H-34 Z');
          break;
        case 'pourgantry':
          // A ladle of melt hung from a crane, tipped over its mould.
          path(dark,'M-58 4 L-50 -108 H-62 V-120 H62 V-108 H50 L58 4 H46 L40 -106 H-40 L-46 4 Z M-52 -58 L-42 -68 -14 -106 -22 -108 Z M-6 -110 H0 V-86 H-6 Z');
          path(mid,'M-54 0 L-46 -106 H-42 L-49 0 Z M48 0 L42 -106 H45 L54 0 Z M-58 -117 H58 V-113 H-58 Z');
          path(dark,'M-32 -82 L20 -90 26 -82 16 -54 -14 -48 -28 -60 Z M4 4 L8 -14 H46 L42 4 Z');
          path(mid,'M-27 -77 L-4 -80 -8 -53 -14 -52 -24 -62 Z');
          path(light,'M-29 -84 L20 -92 27 -85 22 -80 -26 -76 Z M20 -86 Q34 -82 31 -56 L30 -12 H22 L23 -56 Q24 -72 17 -76 Z M10 -14 L14 -20 38 -20 44 -14 Z');
          path('#fff6cf','M22 -82 Q30 -76 28 -56 L27 -12 H25 L26 -56 Q27 -72 21 -78 Z M-20 -83 L16 -88 18 -85 -18 -80 Z');
          break;
        case 'anvilstone':
          // An anvil the size of a cottage, still scored from its last blade.
          path(dark,'M-58 -66 H26 L68 -60 44 -42 24 -38 18 -22 34 -10 38 4 H-44 L-40 -10 -24 -22 -30 -38 -58 -44 Z');
          path(mid,'M-54 -58 H34 L54 -57 40 -46 20 -42 12 -20 26 -8 28 0 H-14 L-8 -24 -14 -44 -54 -48 Z');
          path(light+'80','M-54 -63 H26 L58 -58 34 -56 H-54 Z M-34 -4 L-32 -9 -18 -20 -23 -38 -18 -38 -12 -20 -26 -7 -28 0 Z');
          path(dark,'M-20 -66 L-14 -104 -20 -106 -18 -114 -10 -112 -9 -122 H-3 L-3 -110 6 -108 4 -100 -3 -102 -6 -66 Z');
          path(light,'M-15 -66 L-10 -102 -6 -101 -10 -66 Z');
          break;
        case 'chainpylon':
          // Links as thick as a man, running from a leaning pylon into the ground.
          path(dark,'M-46 4 L-26 -118 -34 -122 -30 -134 -4 -130 -4 -118 -12 -116 -14 4 Z');
          path(mid,'M-40 0 L-21 -116 -16 -115 -26 0 Z M-28 -130 L-8 -127 -8 -122 -29 -125 Z');
          path(light+'60','M-38 -14 L-21 -114 -19 -114 -33 -14 Z');
          for(const [x,y,r] of [[2,-110,38],[17,-91,66],[29,-68,50],[41,-45,72],[49,-20,58]]){
            c.save();c.translate(x,y);c.rotate(r*Math.PI/180);
            path(dark,'M-17 0 Q-17 -9 -8 -9 H8 Q17 -9 17 0 Q17 9 8 9 H-8 Q-17 9 -17 0 Z M-8 0 Q-8 3 -5 3 H5 Q8 3 8 0 Q8 -3 5 -3 H-5 Q-8 -3 -8 0 Z');
            path(light+'70','M-13 -2 Q-12 -6 -7 -6 H7 L5 -4 H-7 Q-10 -4 -11 0 Z');c.restore();
          }
          path(dark,'M30 4 L38 -10 54 -14 66 4 Z');
          break;
        case 'slagheap':
          // Cooled glass thrown out in slabs, with a seam still running.
          path(dark,'M-66 4 L-54 -22 -38 -26 -32 -52 -12 -44 2 -74 18 -54 26 -58 36 -28 54 -22 66 4 Z');
          path(mid,'M-58 0 L-50 -18 -35 -22 -28 -44 -14 -38 -22 0 Z M-4 0 L0 -62 14 -46 8 0 Z M26 0 L28 -46 32 -26 42 -20 40 0 Z');
          path(light+'78','M-50 -18 L-35 -22 -32 -14 -44 -10 Z M-28 -44 L-14 -38 -18 -28 -26 -32 Z M0 -62 L14 -46 10 -38 0 -44 Z');
          path(light,'M-12 -42 L-7 -38 -10 -24 2 -14 -4 4 H-16 L-7 -12 -17 -22 Z');path('#fff6cf','M-10 -34 L-13 -22 -2 -13 -8 2 H-10 L-5 -13 -15 -22 Z');
          break;
        case 'greatcrucible':
          // The works' one landmark: the great crucible, held between two iron smiths and never let go cold.
          oval(light+'20',0,-126,92,60);
          path(dark,'M-92 4 L-88 -20 -80 -26 -84 -78 -94 -92 -88 -112 -78 -116 -80 -132 -70 -142 -58 -138 -56 -120 -44 -128 -40 -116 -56 -98 -54 -26 -44 -18 -42 4 Z M92 4 L88 -20 80 -26 84 -78 94 -92 88 -112 78 -116 80 -132 70 -142 58 -138 56 -120 44 -128 40 -116 56 -98 54 -26 44 -18 42 4 Z');
          path(mid,'M-86 0 L-83 -17 -75 -23 -79 -80 -88 -92 -83 -108 -73 -112 -75 -130 -69 -137 -62 -134 -64 -100 -66 -24 -62 0 Z M50 0 L53 -16 60 -22 62 -100 58 -112 62 -134 69 -137 72 -128 68 -108 72 -80 68 -20 70 0 Z');
          path(light+'70','M-82 -8 L-79 -16 -71 -22 -75 -80 -84 -92 -80 -104 -76 -94 -69 -80 -66 -20 -74 -8 Z M52 -4 L55 -15 60 -20 62 -90 65 -84 64 -18 60 -4 Z');
          path(light,'M-73 -130 H-63 V-125 H-73 Z M63 -130 H73 V-125 H63 Z');
          path(dark,'M-60 -128 H60 L56 -112 50 -112 Q48 -66 22 -52 L10 -48 H-10 L-22 -52 Q-48 -66 -50 -112 L-56 -112 Z');
          path(mid,'M-54 -124 H54 L52 -117 H-52 Z M-44 -110 H-14 Q-18 -76 -8 -54 L-20 -57 Q-42 -70 -44 -110 Z');
          path(light+'78','M-40 -108 H-32 Q-32 -80 -20 -62 Q-38 -74 -40 -108 Z');
          path(light,'M-50 -128 Q-44 -146 -30 -152 Q-32 -140 -22 -138 Q-24 -160 -6 -176 Q-8 -156 4 -150 Q12 -156 12 -164 Q28 -150 26 -138 Q34 -140 36 -148 Q48 -138 50 -128 Z M-6 -50 H7 L9 -10 24 4 H-24 L-8 -10 Z');
          path('#fff6cf','M-30 -128 Q-26 -138 -18 -136 Q-14 -134 -12 -130 Q-14 -144 -6 -154 Q-2 -142 8 -138 Q14 -134 16 -128 Z M-2 -50 H3 L4 -8 12 3 H-12 L-3 -8 Z');
          path(dark,'M-2 -104 L10 -92 4 -92 4 -76 -8 -76 -8 -92 -14 -92 Z');path(light,'M-2 -99 L4 -93 1 -93 1 -79 -5 -79 -5 -93 -8 -93 Z');
          break;
        case 'fancoral':
          // A sea fan: fingers spread flat from one root, each with a side bud and a pale tip. A stubby branch coral in front.
          for(const [ink,tone] of [[1,0],[0,'#8f2560'],[0,'#d9467c']])for(const [i,[a,l]] of [[-1.12,62],[-.74,88],[-.36,104],[.02,98],[.4,108],[.78,84],[1.14,58]].entries()){
            if(!ink&&(i%2?'#8f2560':'#d9467c')!==tone)continue;
            c.save();c.translate(-8,-8);c.rotate(a);const w=ink?4:0,k=i%2?1:-1;
            path(ink?dark:tone,`M${-3-w} 8 L${-6-w} ${-l*.6} Q${-9-w} ${-l-w} 0 ${-l-6-w} Q${9+w} ${-l-w} ${6+w} ${-l*.6} L${3+w} 8 Z M0 ${-l*.42+w} L${k*(13+w)} ${-l*.7+w} Q${k*(20+w)} ${-l*.86-w} ${k*(11-w*.4)} ${-l*.82-w} L0 ${-l*.6-w} Z`);
            if(!ink){path('#ff9db4',`M-5 ${-l*.62} Q-7 ${-l+1} 0 ${-l-4} Q2 ${-l} -1 ${-l*.62} Z`);oval(light,-1,-l-1,3,2.4)}
            c.restore();
          }
          path(dark,'M-24 5 Q-12 -16 -4 -18 Q8 -12 16 5 Z');path('#8f2560','M-18 2 Q-10 -12 -4 -14 Q4 -9 10 2 Z');
          path(dark,'M16 4 V-20 L6 -34 14 -40 22 -28 25 -50 34 -49 33 -28 46 -42 53 -35 38 -18 V4 Z');
          path('#ff9a4d','M20 1 V-20 L11 -34 14 -36 24 -22 28 -46 31 -46 30 -20 47 -37 49 -35 34 -18 V1 Z');
          path(light,'M12 -34 L14 -36 18 -30 16 -28 Z M27 -40 L28 -46 31 -46 30 -39 Z M43 -33 L47 -37 49 -35 45 -30 Z');
          break;
        case 'tubecoral':
          // Organ pipes of tube coral behind a brain coral boulder.
          for(const [x,h,w,a] of [[-30,72,9,-.14],[-12,100,11,-.04],[10,84,10,.08],[29,56,8,.2]]){
            c.save();c.translate(x*.6,2);c.rotate(a);c.translate(x*.4,0);
            path(dark,`M${-w} 4 L${-w-2} ${-h} H${w+2} L${w} 4 Z`);path('#7a55c4',`M${3.5-w} 0 L${2-w} ${-h+2} H${w-2} L${w-3.5} 0 Z`);
            path('#4d3391',`M${w*.2} 0 V${-h+2} H${w-2} L${w-3.5} 0 Z`);path('#c0a2ff',`M${3.5-w} -4 L${2-w} ${-h+4} H${5-w} L${6-w} -4 Z`);
            oval(dark,0,-h,w+4,6);oval(light,0,-h-.5,w+1,3.6);oval('#2a1548',0,-h+.4,w-2,2.2);
            c.restore();
          }
          oval(dark,6,-10,37,25);oval('#e0a03c',6,-10,33,21);path('#a8652a','M10 11 Q36 8 39 -10 Q38 -22 30 -26 Q30 -4 -4 3 L-8 9 Z');
          path('#8f4f22','M-20 -12 Q-12 -24 -4 -16 Q2 -10 10 -18 Q18 -26 26 -17 L23 -14 Q18 -20 12 -14 Q3 -5 -6 -12 Q-12 -17 -17 -9 Z M-16 0 Q-8 -8 2 -2 Q12 4 22 -6 L25 -3 Q14 9 1 3 Q-8 -3 -13 4 Z');
          path('#ffdc86','M-24 -14 Q-20 -28 -4 -30 L8 -30 Q-10 -26 -18 -14 Z');
          path(dark,'M-60 4 H58 L46 -2 H-48 Z');
          break;
        case 'galleon':
          // The stern of a galleon, sat down hard on the reef with its cabin lamps still lit.
          path(dark,'M-62 4 L-56 -22 -66 -84 -58 -92 -18 -84 4 -88 6 -58 30 -50 34 -34 52 -40 48 -22 60 -16 54 4 Z M-30 -84 L-40 -140 -34 -141 -22 -84 Z M-66 -122 L-14 -130 V-124 L-65 -116 Z M-62 -88 L-70 -104 -64 -106 -54 -90 Z');
          path('#8a4b33','M-56 0 L-51 -22 -60 -82 -20 -78 0 -82 2 -54 26 -46 30 -28 46 -34 43 -20 54 -13 49 0 Z');
          path('#5b2c2c','M-52 -26 L-10 -20 44 -24 43 -20 54 -13 49 0 H-56 Z');
          path('#c9824a','M-60 -82 L-57 -86 -20 -79 0 -82 0 -76 -20 -72 -59 -76 Z M-53 -34 L2 -30 28 -33 30 -28 2 -24 -52 -28 Z');
          path(dark,'M-52 -68 L-40 -66 -38 -42 -48 -43 Z M-34 -65 L-22 -63 -22 -40 -33 -41 Z M-16 -63 L-5 -64 -5 -41 -16 -40 Z M10 -20 L26 -22 30 -8 18 -4 8 -10 Z');
          path('#ffc85a','M-49 -64 L-43 -63 -42 -46 -46 -46 Z M-31 -61 L-25 -60 -25 -44 -30 -44 Z M-13 -59 L-8 -60 -8 -45 -13 -44 Z');
          path('#e8dcc4','M-62 -118 L-18 -125 -20 -92 -27 -102 -34 -88 -42 -104 -50 -92 Z');path('#b9a08e','M-34 -122 L-18 -125 -20 -92 -27 -102 -33 -90 Z');
          path('#d9467c','M36 4 L34 -12 26 -20 31 -24 38 -17 41 -30 47 -29 45 -15 55 -22 58 -17 48 -6 48 4 Z M-68 4 L-70 -8 -76 -14 -72 -18 -66 -13 -64 -24 -59 -23 -60 -8 -54 4 Z');
          path(light,'M-59 -20 L-50 -10 -36 -18 -26 -8 -10 -16 4 -6 18 -12 8 -2 -14 -6 -28 0 -40 -10 -52 -2 Z');
          break;
        case 'anchor':
          c.rotate(.24);
          path(dark,'M-7 -92 V-74 H-28 V-60 H-7 V-14 Q-30 -20 -34 -40 L-44 -34 -42 -62 -20 -48 -27 -44 Q-22 -32 -7 -28 M7 -92 V-74 H28 V-60 H7 V-28 Q22 -32 27 -44 L20 -48 42 -62 44 -34 34 -40 Q30 -14 0 -4 Q-30 -14 -34 -40 L-7 -28 V-92 Z');
          oval(dark,0,-102,16,16);oval(mid,0,-102,12,12);oval(dark,0,-102,7,7);
          path(mid,'M-4 -90 H4 V-71 H25 V-63 H4 V-23 Q26 -27 32 -45 L27 -48 39 -56 40 -40 34 -44 Q28 -18 0 -8 Q-28 -18 -34 -44 L-40 -40 -39 -56 -27 -48 -32 -45 Q-26 -27 -4 -23 V-63 H-25 V-71 H-4 Z');
          path(light+'a0','M-4 -90 H0 V-24 L-4 -23 V-63 H-25 V-67 H-4 Z M-34 -44 L-32 -45 Q-26 -27 -6 -21 Q-28 -24 -34 -44 Z M-12 -102 Q-11 -112 0 -114 V-110 Q-7 -109 -8 -101 Z');
          for(const [x,y] of [[10,-94],[20,-84],[27,-72]]){oval(dark,x+6,y,8,6);oval(light,x+6,y,4.6,3);oval(dark,x+6,y,2.4,1.4)}
          path('#ff9a4d','M-7 -30 L-16 -38 -12 -41 -6 -36 -5 -47 0 -46 0 -35 8 -41 11 -37 2 -28 Z');
          path(dark,'M-42 14 Q-30 -10 0 -10 Q26 -12 38 -4 L34 4 Z');path(mid,'M-32 8 Q-22 -5 0 -6 Q20 -7 30 -2 Z');
          break;
        case 'pearlclam':
          // The shallows' one landmark: a clam as big as a cottage, holding a pearl that lights the reef.
          oval('#fff2c81e',4,-58,88,72);oval('#fff2c830',4,-56,60,50);
          path(dark,'M-76 -26 L-92 -66 -78 -92 -66 -88 -54 -120 -38 -112 -20 -140 -4 -126 16 -142 30 -122 52 -126 60 -102 78 -98 76 -70 88 -56 72 -22 Z');
          path('#6b3fa8','M-71 -30 L-86 -66 -75 -85 -62 -80 -51 -112 -36 -104 -19 -132 -4 -118 15 -134 28 -114 48 -119 55 -96 72 -92 70 -68 81 -55 67 -26 Z');
          path('#a878e8','M-62 -30 L-75 -85 -62 -80 -44 -30 Z M-34 -30 L-51 -112 -36 -104 -20 -30 Z M-8 -30 L-19 -132 -4 -118 6 -30 Z M20 -30 L15 -134 28 -114 32 -30 Z M42 -30 L48 -119 55 -96 52 -30 Z');
          path('#ff8fb0','M-60 -26 Q-54 -72 -8 -80 Q46 -78 60 -26 Z');path('#ffc4cf','M-50 -30 Q-42 -66 -8 -72 Q18 -70 30 -60 Q-20 -64 -38 -28 Z');
          oval(dark,2,-48,29,29);oval('#d9c3e6',2,-48,25,25);oval('#fff3dc',-2,-52,20,20);oval('#ffffff',-9,-60,7,5);
          path(dark,'M-84 4 L-94 -20 -78 -36 -62 -24 -46 -38 -28 -24 -10 -38 8 -24 26 -38 44 -24 62 -36 86 -22 78 4 Z');
          path('#8a5cc8','M-79 0 L-87 -19 -77 -29 -62 -17 -46 -31 -28 -17 -10 -31 8 -17 26 -31 44 -17 62 -29 79 -19 72 0 Z');
          path('#5a3596','M-79 0 L-83 -10 -40 -6 20 -5 76 -11 72 0 Z');
          path('#d8b8ff','M-87 -19 L-77 -29 -62 -17 -46 -31 -28 -17 -10 -31 8 -17 26 -31 44 -17 62 -29 79 -19 62 -23 44 -11 26 -24 8 -11 -10 -24 -28 -11 -46 -24 -62 -11 -77 -23 Z');
          path('#ff9a4d','M66 4 L64 -10 54 -20 60 -25 69 -16 72 -38 79 -37 77 -17 90 -28 95 -23 82 -8 80 4 Z');
          path('#d9467c','M-86 4 L-88 -14 -100 -22 -96 -28 -87 -21 -84 -34 -78 -33 -80 -10 -74 4 Z');
          break;
        case 'toadstool':
          path(dark,'M23 3l0-2 1-2 1-4 1-3 1-3 1-3 1-3 0-2 1-3 0-3 0-3 0-2 8 0 0 2-1 3 0 4 0 3 0 3 0 3-1 3 0 2 0 3 1 4 0 2 0 3Z M9-34c1-3 0-7 3-10 2-3 9-8 14-10 4-2 8-2 12-2 4 0 8 0 12 3 3 2 5 7 7 10 1 3 1 6 2 9-4 1-8 2-13 3-4 0-8 1-12 1-4 0-8-1-12-1-5-1-9-2-13-3Z');
          path('#b39a8c','M25 2l0-2 1-3 1-3 0-3 1-3 1-3 1-2 1-3 0-2 0-3 0-3 1-2 4 0 0 2 0 3 0 3 0 3-1 3 0 3 0 2 0 3 0 3 0 3 0 2 0 2Z');
          path('#f3e3c6','M26 1l1-2 0-3 1-3 0-3 1-2 1-3 0-2 1-3 0-3 0-3 1-2 0-2 2 0 0 2 0 3-1 3 0 2 0 3-1 3 0 2-1 3 0 3 0 3 0 2 0 2Z');
          path(mid,'M12-36c1-3 0-6 3-8 2-3 9-8 13-9 3-2 7-2 10-1 3 0 5 0 7 1 2 2 3 6 3 9 1 2-1 6-1 8-5 1-12 2-18 2-6 0-12-2-17-2Z');
          path(light,'M12-34c7 0 15 1 22 1 7 0 15-1 22-1-4 0-7 1-11 2-3 0-7 1-11 1-4 0-8-1-11-1-4-1-7-2-11-2Z M16-42c3-3 7-8 10-10 4-1 7-1 10-2-2 2-4 3-6 5-3 2-7 6-10 7-1 1-3 0-4 0Z');
          path('#f3e3c6','M32-47c0-1 1-3 2-3 1 0 3 0 4 1 1 1 1 2 0 3 0 0-2 1-3 1-1 1-2 0-3 0 0-1-1-2 0-2Z M41-43c0-1 1-3 2-3 1 0 3 0 3 1 1 0 1 2 1 3-1 0-2 1-3 2-1 0-2-1-2-1-1-1-1-2-1-2Z M18-38c1-1 2-2 2-2 1-1 2 0 3 0 1 1 1 2 1 2-1 1-2 1-3 2-1 0-2-1-2-1 0 0-1-1-1-1Z M35-38c0-1 1-2 1-2 1 0 2 0 3 1 0 0 0 1 0 1 0 0-1 1-2 1 0 0-1 0-2 0 0-1 0-1 0-1Z');
          path(dark,'M-38 5l0-2 1-1 0-2 0-2-1-2 0-2 0-2-1-2 0-2-1-2 0-2 0-2 6 0 0 1 0 2 1 2 0 2 1 1 1 2 1 1 1 3 1 2 1 2 0 2 1 1Z M-57-22c1-2 1-5 2-8 1-3 4-7 7-9 3-1 5-1 8-1 4 0 8 0 11 2 3 2 8 6 10 9 2 2 2 5 2 7-3 1-7 2-10 2-3 1-7 1-10 1-3 0-7 0-10-1-3 0-7-1-10-2Z');
          path('#b39a8c','M-36 3l0-2 0-1 0-2 0-2 0-1-1-2 0-2-1-2 0-2-1-2 0-2 0-1 4 0 0 1 0 2 1 1 0 2 1 1 1 2 1 2 1 1 0 2 1 2 1 2 0 1Z');
          path('#f3e3c6','M-35 1l0-1 0-1 0-2 0-2-1-1-1-2 0-2-1-1 0-2-1-2 0-2 0-1 2 0 0 1 0 2 0 1 1 2 1 2 0 1 1 2 1 1 1 2 0 2 0 2 1 1Z');
          path(mid,'M-54-24c0-2 0-4 1-7 2-2 4-6 6-7 3-1 5-1 7-1 3 0 5 0 7 2 3 1 6 4 7 6 1 3 0 5-1 7-4 1-9 2-14 2-4 0-9-2-13-2Z');
          path(light,'M-54-22c5 0 11 1 17 1 6 0 12-1 17-1-2 0-5 1-8 2-3 0-6 0-9 0-3 0-6 0-9 0-3-1-6-2-8-2Z M-52-29c2-2 3-6 5-8 2-1 5-1 7-1-2 1-4 2-5 4-1 2-2 5-3 6-1 0-3-1-4-1Z');
          path('#f3e3c6','M-43-33c0 0 1-2 2-2 0 0 2 0 3 1 0 0 1 1 0 2 0 0-1 1-2 1-1 1-2 0-3 0 0-1-1-1 0-2Z M-31-30c0 0 1-2 1-2 1 0 2 0 3 1 0 0 0 1 0 2 0 1-1 2-2 2 0 0-1-1-2-1 0 0 0-1 0-2Z M-49-26c0 0 0-1 1-1 1 0 2 0 2 0 1 1 1 1 1 2-1 0-2 1-2 1-1 0-2 0-2 0 0-1-1-1 0-2Z M-36-26c0 0 0-1 1-1 0 0 1 0 2 1 0 0 0 0 0 1 0 0-1 1-1 1-1 0-2-1-2-1 0 0 0 0 0-1Z');
          path(dark,'M-13 4l0-4 1-7 1-7 1-7 0-6 0-7 1-6 0-6 0-7 0-8 0-6 0-5 12 0 0 4 0 7 1 7 0 7 1 6 0 7 1 6 1 6 1 7 1 8 1 6 1 5Z M-45-76c1-5 1-12 4-18 3-6 10-15 15-19 6-3 11-3 18-3 6 0 15 1 22 5 7 4 17 13 22 19 3 5 2 11 3 16-6 2-14 4-21 5-7 1-14 2-21 2-7 0-14-1-21-2-7-1-15-3-21-5Z');
          path('#b39a8c','M-10 2l1-4 0-7 1-7 0-6 0-7 1-6 0-6 0-6 0-7 0-7 0-7 0-4 8 0 0 4 0 7 0 7 1 7 0 6 1 6 1 6 1 6 1 7 0 7 1 6 1 5Z');
          path('#f3e3c6','M-7 1l0-4 0-7 1-7 0-6 0-6 0-6-1-6 0-7 0-6 0-7 0-7 0-4 4 0 0 4 0 7 0 7 0 6 1 6 0 6 1 6 0 7 1 6 0 7 0 7 1 4Z');
          path(mid,'M-40-79c1-5 2-10 4-15 3-5 8-13 13-16 5-3 10-3 15-2 5 0 10 0 15 3 4 3 12 10 14 15 2 5-1 11-2 16-9 1-20 3-30 3-10-1-20-3-29-4Z');
          path(light,'M-39-77c11 1 24 2 36 2 12 0 25-1 36-2-5 2-11 4-17 5-6 1-13 1-19 1-6 0-13 0-19-1-6-1-12-3-17-5Z M-34-91c3-5 5-13 9-16 5-4 11-3 16-4-3 2-8 5-11 9-2 4-4 11-6 13-2 2-6-1-8-2Z');
          path('#f3e3c6','M-16-100c0-1 2-4 4-5 2 0 5 1 6 2 2 1 2 3 2 4-1 2-4 3-6 4-2 0-4-1-5-2-1 0-2-2-1-3Z M9-93c1-1 2-4 3-5 2-1 4 0 6 2 0 1 1 3 0 5 0 1-2 3-4 3-1 1-3 0-4-1-1-1-1-2-1-4Z M-29-84c0-1 2-3 3-4 1 0 4 1 5 1 0 1 1 3 0 4 0 1-2 2-3 3-2 0-3-1-4-1-1-1-1-2-1-3Z M-1-84c0-1 1-2 2-3 1 0 3 0 4 1 0 1 1 2 0 3 0 1-2 2-3 2-1 0-2-1-3-1 0 0-1-1 0-2Z');
          break;
        case 'lampcap':
          path(light+'24','M-57-69c2-7 11-21 19-24 8-3 24 2 30 7 6 6 8 17 5 24-3 7-16 15-24 17-8 1-20-3-25-7-5-4-7-11-5-17Z');
          path(light+'24','M-24-102c3-10 15-30 25-34 11-4 32 3 40 10 7 8 11 25 7 34-4 10-22 22-32 24-11 2-26-5-33-10-6-6-9-15-7-24Z');
          path(light+'24','M14-54c2-6 10-18 17-20 7-3 21 1 26 6 5 4 8 14 5 20-3 6-14 13-22 14-7 2-17-2-21-6-4-3-7-9-5-14Z');
          path(light+'24','M-27-44c2-4 8-13 13-15 6-2 17 1 21 5 4 3 6 11 4 15-2 4-12 10-17 11-6 1-14-2-17-5-3-2-5-7-4-11Z');
          path(dark,'M-16 5l-2-8-2-12-3-13-2-11-2-11-2-10-2-9-1-6 4-2 2 7 2 9 2 10 3 10 3 12 3 12 3 12 2 8Z M-46-72c1-3 1-7 3-11 3-4 7-12 11-12 4 0 10 7 13 11 3 3 4 8 5 12-2-1-5-3-8-3-3 0-5 4-8 4-3 0-5-4-8-4-3 0-6 2-8 3Z');
          path('#b39a8c','M-14 4l-2-8-2-11-3-13-2-12-3-10-2-10-2-9-1-7 2 0 2 6 2 9 2 10 2 11 3 11 3 13 3 12 2 8Z');
          path(mid,'M-43-75c1-2 1-5 3-8 2-3 5-9 8-9 3 0 7 6 8 9 1 2 0 4 0 6-3 0-7 0-11 0-3 0-6 1-8 2Z');
          path(light,'M-44-72c2-1 4-3 6-3 2 0 5 4 8 4 3 0 6-4 8-4 2 0 4 2 6 3-2 1-5 2-8 3-2 1-4 2-6 2-2 0-4-1-6-2-3-1-6-2-8-3Z M-40-81c2-3 5-6 7-9-1 3-1 8-2 10-1 1-3-1-5-1Z');
          path(dark,'M2 4l-1-12 0-17-1-18 1-17 2-15 2-15 3-13 2-9 4 0-1 10-2 12-3 15-1 15 0 17 1 18 2 17 0 12Z M-9-108c1-4 1-9 4-14 3-5 10-17 15-17 5 0 13 10 17 15 3 5 4 11 6 16-3-1-7-3-11-3-3 0-6 4-10 4-4 0-7-4-10-4-4 0-8 2-11 3Z');
          path('#b39a8c','M4 4l0-12-1-17-1-18 1-17 1-15 3-15 2-13 2-9 2 0-1 9-3 13-2 15-2 15 0 17 1 18 1 17 1 12Z');
          path(mid,'M-6-111c2-3 2-7 5-11 2-4 7-13 10-13 4 0 10 9 11 13 2 3 0 6 0 9-4 0-10 0-14 0-5 0-8 1-12 2Z');
          path(light,'M-7-108c3-1 5-3 9-3 3 0 6 4 10 4 4 0 7-4 10-4 4 0 6 2 9 3-3 1-7 2-11 3-3 1-5 2-8 2-3 0-5-1-8-2-4-1-8-2-11-3Z M-1-119c3-4 6-9 9-13-1 4-1 12-2 14-2 2-5-1-7-1Z');
          path(dark,'M12 2l4-6 5-9 6-9 4-9 2-8 1-8 1-8 1-5 4 0 0 5 0 8-1 9-2 9-4 10-5 10-5 9-3 6Z M24-56c1-3 1-7 3-10 2-3 6-10 10-10 3 0 8 5 11 9 2 3 3 8 4 11-2-1-5-3-7-3-2 0-5 4-7 4-2 0-5-4-7-4-2 0-5 2-7 3Z');
          path('#b39a8c','M14 3l4-6 5-9 6-10 4-8 2-9 1-8 0-8 1-5 2 0 0 5-1 8-1 9-2 8-4 10-5 10-5 9-3 6Z');
          path(mid,'M26-59c1-2 1-5 3-7 2-2 5-8 7-8 3 0 6 6 8 8 1 2 0 4 0 5-3 0-7 0-10 0-3 0-5 1-8 2Z');
          path(light,'M25-56c2-1 4-3 6-3 2 0 5 4 7 4 2 0 5-4 7-4 2 0 4 2 6 3-3 1-5 2-7 3-2 1-4 2-6 2-2 0-4-1-6-2-2-1-4-2-7-3Z M30-64c1-3 4-6 5-8 0 3 0 7-1 8-1 2-3 0-4 0Z');
          path(dark,'M-8 5l-1-5-2-8-1-8-1-8 0-7 1-7 1-6 1-4 4 0 0 5-1 6 0 6 0 7 1 7 3 8 2 7 1 5Z M-19-44c1-3 1-6 2-8 2-3 5-8 8-8 3 0 7 4 9 7 2 2 2 6 3 9-2-1-4-3-5-3-2 0-4 4-6 4-2 0-4-4-6-4-1 0-3 2-5 3Z');
          path('#b39a8c','M-6 4l-1-5-2-7-1-8-1-8 0-7 0-7 1-6 1-4 2 0 0 4-1 6-1 7 0 7 2 7 1 8 3 7 1 6Z');
          path(mid,'M-17-47c0-2 1-4 2-5 1-2 4-6 6-6 2 0 4 4 5 6 1 1 0 2 0 3-2 0-5 0-7 0-3 0-4 1-6 2Z');
          path(light,'M-18-44c1-1 3-3 4-3 2 0 4 4 6 4 2 0 4-4 6-4 1 0 3 2 4 3-2 1-4 2-6 3-1 1-3 2-4 2-1 0-3-1-4-2-2-1-4-2-6-3Z M-15-51c2-2 3-4 5-6-1 2-1 5-1 6-1 1-3 0-4 0Z');
          break;
        case 'rootarch':
          path(dark,'M-44 5l1-6 0-9 2-11 3-10 4-9 6-7 6-7 7-6 7-5 7-4 7-3 6-3 8-5 7-5 8-5 6-5 5-6 4-7 4-6 3-4 2 0-2 6-2 7-3 8-5 8-6 7-7 6-7 6-7 5-7 5-7 4-6 4-5 4-5 5-5 6-4 6-3 6-1 7-1 9 0 9 0 7Z M-77 4l2-9 3-14 3-16 6-14 8-13 9-11 11-10 12-7 14-3 14 1 12 4 11 6 10 8 8 10 6 11 5 11 6 12 4 13 4 12 3 8-28 6-1-8-1-12-2-12-3-11-5-9-6-8-6-7-6-4-7-3-9-2-7 0-6 1-7 4-8 6-7 9-6 8-3 11-2 13-1 13 0 10Z');
          path(stone,'M-42 6l1-7 0-9 2-10 3-10 4-9 6-7 6-7 6-5 7-5 7-4 7-3 7-4 7-4 8-5 7-6 6-5 5-6 4-7 4-7 2-4 1 0-2 5-2 7-4 8-5 7-6 6-7 6-8 6-7 5-6 4-7 4-6 4-6 4-5 6-6 6-4 7-4 6-1 8-1 10-1 9 0 6Z M-74 4l2-9 2-14 4-15 5-14 8-12 9-12 11-9 11-7 13-2 13 1 12 4 11 5 9 8 8 10 6 10 5 11 5 12 5 13 3 12 3 8-17 3-1-8-2-12-3-12-4-11-5-10-6-9-7-7-7-6-8-4-9-2-10-1-8 2-8 5-9 7-8 10-6 9-4 12-2 14-2 13 0 10Z');
          path(cap,'M-56-20l1-7 2-9 2-10 4-10 6-8 8-8 7-8 8-6 8-2 9 0 6 1 5 1-5 2-6 0-7 2-6 4-7 4-7 7-8 7-5 8-5 8-4 9-3 9-3 6Z M22-84l5 2 6 4 7 5 6 5 4 7 2 6 2 7 0 4-3-4-2-5-4-6-3-5-5-5-6-6-5-5-4-4Z');
          path(dark,'M-48 0l0-6 1-10 2-10 2-9 5-8 7-7 6-6 5-4-3 5-6 7-6 7-4 8-3 8-3 10-1 9-2 6Z M6-68l5 1 7 1 7 3 6 4 5 6 4 8 3 8 1 5-3-5-4-7-4-7-4-6-6-3-6-3-7-3-4-2Z M48-22l1 2 2 3 1 3 1 4 1 3 0 3 0 2-1 2-1-2 0-2-1-3 0-3-1-3-1-3-1-4 0-2Z');
          path(dark,'M-26-92c0-2 0-4 1-6 1-2 4-5 6-6 2-1 4-1 6-1 2 0 5 0 7 2 1 1 4 4 5 6 1 1 1 3 1 5-2 1-4 1-6 2-3 0-5 0-7 0-2 0-4 0-7 0-2-1-4-1-6-2Z M-16-81l0-2 0-3 0-4 0-2 6 0 0 2 0 4 0 3 0 2Z');
          path('#f3e3c6','M-14-83l0-2 0-3 0-2 0-2 2 0 0 2 0 2 0 3 0 2Z');
          path(light,'M-24-94c1-1 0-3 1-4 1-1 4-4 5-5 2 0 4 0 5 0 1 0 3 0 4 1 1 1 3 3 3 4 0 2 0 3-1 5-2 0-5 1-8 0-3 0-6 0-9-1Z');
          path(dark,'M-2-95c0-1 0-3 1-5 1-1 3-3 4-4 1-1 3-1 4-1 1 0 3 0 5 1 1 1 3 4 3 5 1 1 1 3 1 4-1 0-3 1-4 1-2 1-4 1-5 1-1 0-3 0-5-1-1 0-3-1-4-1Z M4-84l0-2 0-4 0-3 0-2 6 0 0 2 0 3 0 4 0 2Z');
          path('#f3e3c6','M6-86l0-2 0-2 0-3 0-2 2 0 0 2 0 3 0 2 0 2Z');
          path(light,'M0-97c0-1 0-2 0-3 1-1 3-3 4-3 1-1 2-1 3-1 1 0 2 0 3 1 1 1 2 2 2 3 0 1 0 3-1 4-1 0-4 0-6 0-2 0-4 0-5-1Z');
          path(dark,'M35-65c0-1 0-3 1-4 1-1 3-3 4-4 1-1 3-1 4-1 1 0 3 0 4 1 2 1 4 3 4 4 1 2 1 3 1 4-1 0-3 1-5 1-1 0-2 1-4 1-2 0-3-1-4-1-2 0-4-1-5-1Z M40-54l1-2 0-4 0-3 0-2 6 0 0 2 0 3 0 4 1 2Z');
          path('#f3e3c6','M42-56l0-2 0-2 0-3 0-2 4 0 0 2 0 3 0 2 0 2Z');
          path(light,'M37-66c0-1 0-3 0-3 1-1 3-3 4-4 1 0 2 0 3 0 1 0 2 0 3 1 1 0 2 2 2 3 0 1 0 2-1 3-1 0-4 0-6 0-2 0-4 0-5 0Z');
          break;
        case 'shelfstump':
          path(dark,'M-46 5 L-30 -12 -29 -48 -38 -76 -26 -66 -20 -90 -10 -70 0 -98 9 -72 22 -84 24 -62 34 -66 29 -40 32 -12 48 5 Z');
          path(stone,'M-36 1 L-23 -12 -22 -50 -28 -64 -19 -58 -17 -76 -9 -62 -1 -84 3 -62 8 -58 4 -34 7 -10 14 1 Z');
          path(dark,'M-12 -2 Q-14 -30 -2 -40 Q10 -30 8 -2 Z M-18 -52 L-15 -40 -17 -20 -20 -34 Z');
          path(light+'b0','M-7 -2 Q-8 -22 -2 -31 Q4 -22 4 -2 Z');
          path(dark,'M-22-30c-2-4-2-11-5-12-4-2-13-1-17 1-4 2-5 6-7 9 4 2 9 5 14 5 4 0 10-2 15-3Z');
          path(light,'M-26-34c-1-2-2-4-5-5-2-1-9 0-11 1-3 0-4 3-6 5 7 0 16-1 22-1Z');
          path('#f3e3c6','M-26-31c-7 0-15 0-21 0 3 0 6 2 10 2 3 0 7-2 11-2Z');
          path(dark,'M-23-48c-1-3-1-8-3-10-3-2-9 0-12 1-3 1-4 5-5 7 3 1 6 3 10 3 3 0 7-1 10-1Z');
          path(light,'M-25-52c-1-1-2-3-4-4-2 0-6 0-8 1-2 1-3 3-4 4 5 0 11-1 16-1Z');
          path('#f3e3c6','M-26-49c-4 0-10 0-14 0 2 0 4 0 7 0 2 0 5 0 7 0Z');
          path(dark,'M20-20c2-4 2-11 6-13 4-2 14 0 18 1 4 2 5 7 7 10-4 2-9 5-14 6-5 0-12-3-17-4Z');
          path(light,'M24-24c2-2 3-5 5-5 3-1 10-1 13 0 3 1 4 4 5 6-7 0-16-1-23-1Z');
          path('#f3e3c6','M25-21c7 0 15 0 22 0-3 1-7 2-10 2-4 0-9-1-12-2Z');
          path(dark,'M21-40c1-3 1-9 4-11 3-2 11 0 14 1 4 2 4 6 6 8-3 1-7 4-11 4-4 0-9-1-13-2Z');
          path(light,'M24-44c1-1 2-4 4-4 3-1 8-1 10 0 2 1 3 4 4 5-5 0-13-1-18-1Z');
          path('#f3e3c6','M25-41c5 0 12 0 17 0-3 0-5 1-8 1-3 0-7-1-9-1Z');
          break;
        case 'witchcap':
          path(light+'22','M-74-34c6-14 30-44 52-50 22-6 65 4 81 15 16 11 24 36 15 50-9 14-44 32-67 35-22 3-53-7-66-15-12-7-21-22-15-35Z');
          path(dark,'M-42 5c2-7 6-16 8-25 2-10 4-27 4-38 0-10-3-18-4-26 20 0 48 0 68 0-2 8-5 16-5 26 0 11 3 28 5 38 2 10 7 18 10 25-26 0-60 0-86 0Z M-98-66c2-11-1-26 6-38 8-13 28-29 40-38 10-8 22-9 30-18 8-9 14-27 20-36 5-8 13-13 18-18 1 9-2 20 2 30 4 11 12 23 22 34 11 11 34 21 44 34 10 13 10 32 14 46-14 5-30 13-46 16-16 3-35 4-52 4-17 0-36-1-52-4-16-3-32-8-46-12Z M30 -146 V-184 H26 V-192 H50 V-184 H47 V-128 Z');
          path('#b39a8c','M-34 2c2-7 6-14 7-22 2-10-6-30 3-36 9-6 36 0 52 0-1 5-4 10-4 16 0 7 2 17 4 24 2 7 6 13 8 18-21 0-49 0-70 0Z');
          path('#f3e3c6','M-32 2c2-7 6-14 7-22 2-9 2-24 3-34 8 0 18 0 26 0-1 7-3 15-2 24 1 9 4 22 6 32-12 0-28 0-40 0Z');
          path(mid,'M-88-72c2-10-1-22 6-32 7-11 25-24 36-32 10-8 22-9 30-18 8-9 14-28 18-36 2-4 6-7 8-10-1 9-3 20-2 30 1 10 4 20 10 30 6 10 19 20 24 32 5 12 4 27 6 38-14 2-30 8-48 8-23 0-62-7-88-10Z');
          path(light,'M-90-68c13 2 29 6 44 8 15 2 31 4 46 4 15 0 31-2 46-4 15-2 31-7 44-10-13 6-29 16-44 20-15 4-31 5-46 5-15 0-31-1-46-5-15-4-31-13-44-18Z M-74-96c9-9 20-22 30-30 9-8 20-13 28-18-5 10-10 23-18 32-8 9-21 21-28 24-5 2-8-6-12-8Z');
          path('#f3e3c6','M-21-112c1-3 5-10 9-11 4-1 12 1 14 3 3 3 5 8 3 11-2 3-8 7-12 8-4 1-9-1-11-3-3-2-4-5-3-8Z M18-104c1-3 4-11 7-12 3-1 9 1 11 4 2 2 3 8 2 12-1 3-6 7-9 8-3 1-7-2-9-4-2-2-3-5-2-8Z M-59-88c1-2 4-7 6-8 3-1 8 1 10 2 2 2 3 6 2 8-1 3-5 5-8 6-3 1-7-1-8-2-2-2-3-4-2-6Z M48-86c1-2 4-7 7-8 3-1 9 1 11 2 2 2 3 6 2 8-1 3-6 5-9 6-3 1-7-1-9-2-2-2-3-4-2-6Z M0-164c0-2 2-6 4-7 2-1 6 1 7 2 1 2 2 5 1 7-1 2-4 5-5 5-2 0-5-1-6-2-1-1-1-3-1-5Z M7-80c1-1 3-4 5-5 2-1 6 0 8 1 1 2 2 4 1 6-1 1-4 3-6 3-2 0-5-1-7-1-1-1-2-3-1-4Z');
          path(dark,'M-18 5 V-24 Q-16 -42 -4 -42 Q8 -42 10 -24 V5 Z M14 -34 Q14 -46 22 -46 Q29 -46 29 -34 Q29 -24 22 -24 Q14 -24 14 -34 Z');
          path('#ffe59f','M-13 5 V-23 Q-12 -37 -4 -37 Q4 -37 5 -23 V5 Z M17 -36 Q18 -42 21 -42 V-36 Z M24 -42 Q27 -41 27 -36 H24 Z M17 -33 H21 V-27 Q18 -28 17 -33 Z M24 -33 H27 Q26 -28 24 -27 Z');
          path(dark,'M-5 -40 H-3 V4 H-5 Z M-9 -18 H-6 V-14 H-9 Z');
          path(dark,'M-75-14c1-2 0-5 2-8 2-2 6-6 8-8 3-1 6-1 9-1 3 0 7 0 10 2 2 2 6 6 7 8 2 2 2 5 2 7-3 1-6 2-9 2-4 1-7 1-10 1-3 0-6 0-10-1-3 0-6-1-9-2Z M-61 4l0-1 1-1 0-2 0-1 1-2 0-1 0-1 0-2 0-1 0-2 0-1 0-1 6 0 0 1 0 1 0 2 0 1 0 2 0 1 0 1 1 2 0 1 0 2 1 1 0 1Z');
          path('#f3e3c6','M-58 2l0-1 0-1 0-1 0-2 1-1 0-1 0-1 0-1 0-2 0-1 0-1 0-1 2 0 0 1 0 1 0 1 0 2 0 1 0 1 0 1 1 1 0 2 0 1 0 1 0 1Z');
          path(mid,'M-72-16c0-2 0-4 2-6 1-2 5-5 7-6 2-1 5-1 7-1 2 0 4 0 6 1 2 1 4 4 5 6 0 2-1 5-1 7-4 0-9 1-14 1-4 0-8-1-12-2Z');
          path(light,'M-72-14c5 0 11 1 16 1 5 0 11-1 16-1-2 0-5 1-7 2-3 0-6 0-9 0-3 0-6 0-9 0-2-1-5-2-7-2Z M-70-20c2-2 4-5 6-7 2-1 5-1 7-2-1 2-3 3-5 4-1 2-3 5-4 6-2 1-3-1-4-1Z');
          path(dark,'M43-10c0-2 0-4 1-6 2-2 5-5 7-6 2-1 5-1 7-1 2 0 5 0 8 2 2 1 5 4 6 6 1 1 1 3 1 5-2 1-5 1-7 2-3 0-6 0-8 0-2 0-5 0-8 0-2-1-5-1-7-2Z M53 4l0-1 1-1 0-1 0-1 1-1 0-1 0-1 0-1 0-1 0-1 0-1 0-1 6 0 0 1 0 1 0 1 0 1 0 1 0 1 0 1 1 1 0 1 0 1 1 1 0 1Z');
          path('#f3e3c6','M56 2l0-1 0-1 0-1 1-1 0-1 0-1 0-1 0-1 0-1 0-1 2 0 0 1 0 1 0 1 0 1 0 1 0 1 1 1 0 1 0 1 0 1Z');
          path(mid,'M45-12c1-1 1-3 2-4 1-2 4-4 5-5 2-1 4-1 6-1 2 0 3 0 5 1 1 1 3 3 3 5 1 1 0 3 0 5-3 0-7 1-11 0-3 0-7 0-10-1Z');
          path(light,'M45-10c4 0 9 0 13 0 4 0 9 0 13 0-2 0-4 1-6 1-2 0-5 1-7 1-2 0-5-1-7-1-2 0-4-1-6-1Z M47-14c1-2 3-5 5-6 1-1 4-1 5-1-1 1-2 2-3 3-2 1-3 3-4 4-1 1-2 0-3 0Z');
          break;
        case 'bramble':
          path(dark,'M24 7l-1-7 0-8 0-6-12-6 10-2-2-6-5-12-6-13-8-12-7-10-8-6-8-5-6-2-7 7 2-8-3 0-5 2-4 5-4 6-3 4-2 0 2-5 3-7 5-7 6-4 9 0 10 2 10 5 9 7 7 7 7-6-3 12 6 10 7 14 6 12 3 12 2 10 2 9 0 6Z');
          path(mid,'M26 6l-1-6 0-9-1-10-3-10-5-12-7-13-7-13-8-9-8-6-9-5-9-2-6-2 0-1 6 1 9 2 11 4 9 6 8 10 8 13 7 13 5 12 4 11 2 11 0 9 1 6Z');
          path(dark,'M-26 4l5-11 6-15 7-16 8-15 8-11 9-11 9-9 10-4 9 3 6 6 11 0-8 4 4 7 3 9-1 9-3 8-3 8-3 4-2 0 2-6 2-5-8-2 9-3 1-5 0-6-3-8-5-8-6-6-5-1-5 3-5 5 8 6-13 0-5 7-8 12-6 13-7 16-6 15-3 11Z');
          path(mid,'M-24 5l5-11 6-15 7-17 7-14 8-11 9-11 9-8 9-4 8 3 6 9 5 9 4 7-1 0-4-6-6-9-6-7-6-3-7 4-8 8-8 10-8 12-7 13-6 17-6 15-4 11Z');
          path(dark,'M-64 5l1-8 1-13 3-14 2-9-4-12 8 5 5-6 9-9 10-7 11-2 11 2 10 6 9 8 4 5 11 3-8 3 0 7-1 9-4 9-4 6-7 2-7-1-7-2-3-2-9 0 6-4 0-3 1-6 2-5 1-3 2 0-1 4-1 5 0 5 1 3 3 2 6 2 6 0 1 0-6-5 10 2 1-3 2-7 1-8-2-6-4-6-8-7-9-5-3-2 1 9-8-8-3 2-8 6-8 7-5 8-3 11-2 12-1 13-1 9Z');
          path(mid,'M-62 6l1-9 1-13 2-14 5-12 7-9 8-9 10-6 10-3 10 2 10 6 8 8 6 8 2 9-2 9-3 8-4 6-6 2-7-2-6-3-4-1 0-1 4 1 7 2 6 2 5-2 3-5 2-8 2-8-2-8-5-6-8-7-10-6-8-2-8 3-9 6-7 8-6 9-4 11-2 13-1 12-1 9Z');
          path(dark,'M25-85c-1 1-1 4-2 5-2 1-5 1-7 1-2 0-5 0-6-1-2-1-2-3-3-5-1-2-2-4-1-6 0-2 3-3 4-4 2-1 4-3 6-3 2 0 4 2 5 3 2 1 5 2 5 4 1 1 0 4-1 6Z');
          path(light,'M23-86c0 2 0 4-2 5-1 0-3 0-5 0-2 0-4 1-5 0-1-1-2-3-2-5-1-1-2-3-2-4 1-2 3-3 4-4 2-1 3-2 5-2 1 0 3 1 4 2 2 1 4 2 5 3 0 2-1 4-2 5Z');
          path(dark,'M22-87l-1 1-1 2-1 1-1 0-2 1-1-1-2 0-1-1-1-1 0-2 0-1 0-1 1 0 0 1 0 1 0 1 1 1 1 1 1 0 1 0 1 0 2 0 1-1 0-1 1-1Z M10-90l0-1 1-1 2-1 1-1 2 0 1 0 2 1 1 1 1 1 0 1 0 2-1 1 0-1 0-1-1-1 0-1-1-1-1 0-1 0-2 0-1 0-1 1-1 1-1 1Z M17-86l-1 0-1 0-1 0 0-1 0-1 0-1 1-1 1 0 1 1 0 1-1 0 0-1-1 1 0 1 1 0 1 1Z');
          path('#ffffff50','M9-91l0-1 1-1 1-1 1-1 1 0 2-1 1 0 1 0 1 1 1 0 1 0-1 1-1 0-1 0-1 0-1 0-1 0-1 0-1 1-1 1-1 1Z');
          path(dark,'M-45-64c0 1-1 4-2 4-1 1-3 1-5 1-2 0-4 0-5-1-1 0-1-2-2-4 0-1-2-3-1-4 0-2 2-2 4-3 1-1 2-3 4-3 1 0 3 2 4 2 2 1 4 2 4 3 1 2 0 4-1 5Z');
          path(light,'M-46-64c-1 1-1 3-2 3-1 1-3 1-4 1-1 0-3 0-4-1-1 0-1-2-2-3 0-1-1-3-1-4 1-1 2-2 3-2 1-1 3-2 4-2 1 0 2 1 3 1 2 1 3 2 4 3 0 1-1 2-1 4Z');
          path(dark,'M-47-65l-1 1 0 1-1 1-2 0-1 0-1 0-1 0-1-1-1-1 0-1 0-1 0-1 1 0 0 1 0 1 0 1 1 0 0 1 1 0 1 0 1 0 1 0 1-1 0-1 1 0Z M-57-67l1-1 0-1 1-1 2 0 1 0 1 0 1 0 1 1 1 1 0 1 0 1-1 0 0-1 0-1-1 0-1-1-1 0-1 0-1 0-1 1-1 1Z M-51-64l-1 0-1 0 0-1-1 0 0-1 0-1 1 0 1 0 1 0-1 1-1 0 0 1 1 0 1 0Z');
          path('#ffffff50','M-58-69l1 0 0-1 1-1 1 0 1-1 1 0 1 0 1 0 1 1 1 0 0 1-1 0-1-1-1 0-1 0-1 0 0 1-1 0-1 1-1 0 0 1Z');
          break;
        case 'giantrose':
          path(dark,'M-2 9l-3-8-5-12-3-8-12-7 10-2 0-8 3-12 7-9 5-9 4-7 0-8-2-8-2-8-2-6 8-2 2 5 2 9 2 10 0 10-2 7 8 4-11 2-5 6-5 9-2 7 2 10 4 11 6 11 3 7Z M-6-34c-7 2-17 8-24 5-6-2-12-15-17-22 9-1 21-6 28-3 7 2 9 14 13 20Z M4-58c3-6 5-18 11-21 6-3 19 2 27 3-5 7-9 19-15 22-6 3-16-3-23-4Z');
          path(mid,'M0 8l-3-8-4-12-4-12-2-12 3-11 6-9 6-9 3-8 1-8-2-9-2-8-2-5 3-1 2 5 2 8 2 10 0 9-3 9-6 9-6 9-3 9 2 11 5 12 5 11 3 7Z M-9-35c-5 1-13 5-18 2-5-2-10-11-14-15 6-1 15-4 21-1 5 2 8 10 11 14Z M8-60c3-4 5-12 10-15 5-2 14 0 21 0-4 5-8 14-13 16-5 3-13-1-18-1Z');
          path(dark,'M-10-34l-6-2-9-4-9-4-6-3 7 2 9 3 9 3 7 3Z M7-61l7-3 10-4 9-5 7-2-6 4-10 4-9 5-6 3Z M2-98c-3 5-4 13-8 16-5 3-15 1-21 2 3-6 6-15 11-18 5-3 13 0 18 0Z M2-98c5 0 13-3 18-1 5 3 8 12 12 17-6 0-16 2-21-1-5-2-6-10-9-15Z');
          path(dark,'M32-113c-2 6-3 15-8 18-5 3-14 2-22 2-7 0-16 2-21-1-5-4-6-12-9-19-2-6-7-14-5-19 2-5 10-9 16-13 6-4 12-11 18-11 7 0 13 7 19 10 6 4 15 8 17 13 2 6-3 13-5 20Z');
          path(light,'M27-115c-2 5-3 12-7 15-4 3-12 2-18 2-6 0-13 1-17-1-4-3-6-10-7-15-2-5-6-12-5-16 2-5 9-8 14-11 4-3 10-9 15-9 5 0 10 5 15 9 5 3 12 6 13 10 2 5-2 11-3 16Z');
          path(dark,'M21-118l-2 3-3 5-3 4-5 2-5 1-6-1-4-2-5-3-2-4-1-5 0-5 1-3 1 0 0 3 1 5 1 3 3 2 3 3 4 1 4 1 4-1 4-1 3-2 3-4 3-3Z M-18-127l2-3 3-5 4-4 5-2 5 0 5 1 4 1 4 3 3 4 1 4 0 5-1 3-1 0 0-3-1-4-2-3-2-2-3-2-3-2-4 0-4 0-4 1-4 2-4 4-2 3Z M5-115l-2 0-4 0-3-1-2-2 0-3 0-3 2-2 2-2 3 0 2 1 1 1 1 2-1 0-1 0-1-1-1 1-1 0-1 1 0 1-1 1 1 1 0 1 1 1 3 1 2 1Z');
          path('#ffffff50','M-21-133l1-2 2-3 2-3 3-3 3-1 4-2 3 0 4-1 3 1 4 1 4 2 2 1 0 1-3 0-4-1-3 0-3 0-3 1-3 0-3 1-2 2-3 1-3 2-2 2-2 2Z');
          break;
        case 'briargate':
          path(dark,'M-50 4 V-10 H-45 V-84 H-52 V-98 L-40 -94 -32 -104 -22 -96 V-84 H-26 V-10 H-20 V4 Z M22 4 V-10 H27 V-58 L34 -70 40 -60 48 -66 V-10 H54 V4 Z');
          path(stone,'M-46 0 V-7 H-41 V-87 H-48 V-93 L-40 -90 -33 -98 V-7 H-30 V0 Z M26 0 V-7 H31 V-56 L35 -63 38 -55 V-7 H41 V0 Z');
          path(dark,'M-63 2l9-6 13-7 12-8 4-2-8-9 9 2-3 0-10-7-11-8-6-10 2-11 6-11 9-9 5-5 1-12 5 7 6-4 10-6 10-4 10-1 10 2 10 5 9 7 4 4 10 5-8 2-1 6-5 9-4 7-1 5 4 5 8 5 9 7 4 6 8 6-7 1-2 8-6 11-6 10-4 6-8-4 5-7 6-10 5-9 2-7-3-5-8-6-9-7-5-5-7 2 5-8 2-7 5-9 3-7 1-4-4-4-7-5-8-4-3-1-1 8-7-8-4 1-8 3-9 5-8 5-8 8-8 8-5 8-2 3 9-3-8 10 3 2 11 7 10 7 5 12-7 11-13 9-13 8-8 5Z');
          path(mid,'M-61 4l8-6 13-7 12-9 5-6-3-6-10-7-10-7-7-9 3-11 6-9 8-10 8-7 9-6 9-6 10-4 10-1 10 2 9 5 8 6 5 7 0 9-4 8-5 7-1 6 5 6 8 6 8 6 5 9-2 10-5 11-7 10-4 6-3-2 4-6 7-10 5-10 2-9-4-6-8-6-9-6-5-8 1-8 4-8 4-8 1-6-5-5-7-6-9-4-8-1-8 1-10 3-9 5-8 6-8 7-8 9-6 9-2 8 5 7 11 7 10 8 4 8-6 9-12 9-13 8-9 5Z');
          path(dark,'M19-100c-1 2-1 6-3 7-2 1-5 1-8 1-2 0-6 0-8-1-2-1-2-4-3-7-1-2-2-5-2-7 1-2 4-3 6-5 2-1 5-3 7-3 2 0 4 2 7 3 2 2 5 3 6 5 0 2-1 5-2 7Z');
          path(light,'M17-100c-1 1-1 4-2 5-2 1-5 1-7 1-2 0-5 0-6-1-2-1-2-3-3-5-1-2-2-4-2-6 1-2 4-3 5-4 2-1 4-3 6-3 2 0 4 2 5 3 2 1 5 2 5 4 1 1 0 4-1 6Z');
          path(dark,'M15-101l-1 1-1 1-1 2-2 1-2 0-2 0-1-1-2-1-1-2 0-1 0-2 0-1 1 0 0 1 0 1 0 2 1 0 1 1 2 1 1 0 2 0 1-1 1-1 1-1 1-1Z M0-105l1-1 1-2 2-1 2-1 2 0 1 0 2 1 2 1 1 1 0 2 0 2 0 1-1 0 0-1 0-2-1-1-1-1-1 0-1-1-1 0-2 0-1 0-2 1-1 2-1 1Z M9-100l-1 0-1 0-1-1-1-1 0-1 0-1 1-1 1 0 1 0 1 0 0 1 0 1-1-1-1 0 0 1 0 1 1 1 1 0Z');
          path('#ffffff50','M-1-107l1-1 1-1 0-1 1-1 2-1 1 0 1 0 2 0 1 0 1 0 2 1 0 1-1 0-1-1-1 0-1 0-2 1-1 0-1 0-1 1-1 0 0 1-1 1-1 1Z');
          path(dark,'M-39-50c0 1-1 4-2 4-1 1-3 1-5 1-2 0-4 0-5-1-1 0-1-2-2-4 0-1-2-3-1-4 0-2 2-2 4-3 1-1 2-3 4-3 1 0 3 2 4 2 2 1 4 2 4 3 1 2 0 4-1 5Z');
          path(light,'M-40-50c-1 1-1 3-2 3-1 1-3 1-4 1-1 0-3 0-4-1-1 0-1-2-2-3 0-1-1-3-1-4 1-1 2-2 3-2 1-1 3-2 4-2 1 0 2 1 3 1 2 1 3 2 4 3 0 1-1 2-1 4Z');
          path(dark,'M-41-51l-1 1 0 1-1 1-2 0-1 0-1 0-1 0-1-1-1-1 0-1 0-1 0-1 1 0 0 1 0 1 0 1 1 0 0 1 1 0 1 0 1 0 1 0 1-1 0-1 1 0Z M-51-53l1-1 0-1 1-1 2 0 1 0 1 0 1 0 1 1 1 1 0 1 0 1-1 0 0-1 0-1-1 0-1-1-1 0-1 0-1 0-1 1-1 1Z M-45-50l-1 0-1 0 0-1-1 0 0-1 0-1 1 0 1 0 1 0-1 1-1 0 0 1 1 0 1 0Z');
          path('#ffffff50','M-52-55l1 0 0-1 1-1 1 0 1-1 1 0 1 0 1 0 1 1 1 0 0 1-1 0-1-1-1 0-1 0-1 0 0 1-1 0-1 1-1 0 0 1Z');
          path(dark,'M53-40c0 1-1 4-2 4-1 1-3 1-5 1-2 0-4 0-5-1-1 0-1-2-2-4 0-1-2-3-1-4 0-2 2-2 4-3 1-1 2-3 4-3 1 0 3 2 4 2 2 1 4 2 4 3 1 2 0 4-1 5Z');
          path(light,'M52-40c-1 1-1 3-2 3-1 1-3 1-4 1-1 0-3 0-4-1-1 0-1-2-2-3 0-1-1-3-1-4 1-1 2-2 3-2 1-1 3-2 4-2 1 0 2 1 3 1 2 1 3 2 4 3 0 1-1 2-1 4Z');
          path(dark,'M51-41l-1 1 0 1-1 1-2 0-1 0-1 0-1 0-1-1-1-1 0-1 0-1 0-1 1 0 0 1 0 1 0 1 1 0 0 1 1 0 1 0 1 0 1 0 1-1 0-1 1 0Z M41-43l1-1 0-1 1-1 2 0 1 0 1 0 1 0 1 1 1 1 0 1 0 1-1 0 0-1 0-1-1 0-1-1-1 0-1 0-1 0-1 1-1 1Z M47-40l-1 0-1 0 0-1-1 0 0-1 0-1 1 0 1 0 1 0-1 1-1 0 0 1 1 0 1 0Z');
          path('#ffffff50','M40-45l1 0 0-1 1-1 1 0 1-1 1 0 1 0 1 0 1 1 1 0 0 1-1 0-1-1-1 0-1 0-1 0 0 1-1 0-1 1-1 0 0 1Z');
          break;
        case 'hearttree':
          path(light+'1e','M-92-72c8-24 37-74 64-84 28-10 82 7 102 25 20 18 29 60 18 84-11 24-55 53-83 59-27 6-66-11-83-25-16-14-25-37-18-59Z');
          path(dark,'M-29-86l-5-7-8-9-9-8-7-6 1-1-10 6-3-7-1 0-9 0-10-3-8-7-7-8-5-8-3-5 2-2 5 4 5 5 4-4-1 8 6 4 6 3 6 0 8-1 10-2 12 2 11 6 11 8 10 8 7 4Z M-21-104l-4-10-6-14-7-16-2-8-9-8 6-5 1-6 4-10 2-8 1-6-2-7-6-7-6-7-4-5 2-2 5 4 7 6 6 4 5-3-1 8 4 7 1 10-2 9-1 8 1 8 5 11 8 14 8 12 6 9Z M-1-111l4-9 5-14 3-8-3-13 8-1 5-7 10-9 11-6 10-5 6-5 3-8 1-11 0-10 1-7 2 0 1 7 2 10 1 12-1 8 5 4-9 3-5 6-9 7-9 7-6 7-4 11-3 14-2 13-1 10Z M16-103l8-2 11-2 11-4 9-4 7-6 7-10 8-10 8-7 10-3 10 1 8 2 5 1 0 2-6 1-7 0-8 1-6 3-2 3 4 5-10 2-3 7-6 11-9 11-11 7-12 6-11 4-7 3Z M-61-122l-3-7-3-10-4-11-2-9 0-8 2-6 3-4 2-3 0 4 0 2 6 1-8 4 1 3 0 5 3 8 5 11 5 9 3 7Z M61-115l6 1 9 2 9 2 8 3 6 4 4 5 3 5 2 3-3-2-4-3-3-2-3 5-1-8-3-1-7-2-10-1-9 0-6-1Z M-84 6c10-5 26-8 34-16 8-8 11-22 12-34 1-12-6-27-4-40 2-13 9-29 16-36 7-7 17-9 26-8 9 1 23 4 30 12 7 8 11 22 12 34 1 12-8 26-6 38 2 12 8 26 16 34 8 8 24 11 34 16-14-2-35-6-46-6-7 0-11 8-18 8-7 0-14-8-22-8-8 0-17 8-24 8-7 0-12-8-20-8-10 0-28 4-40 6Z');
          path(stone,'M-25-91l-6-6-8-9-9-8-8-6-8-3-9-1-9-1-6 0 0-1 6-1 9-1 10 0 10 2 10 6 10 8 9 8 6 5Z M-16-107l-4-9-7-14-6-16-5-13 0-12 2-11 3-8 2-6 1 0-1 6-1 9-1 10 1 11 5 12 7 14 8 13 5 9Z M5-110l3-9 5-14 5-14 7-13 9-9 11-8 10-6 7-4 0 1-6 5-9 7-10 8-7 9-6 12-4 14-3 14-2 10Z M18-98l8-2 11-3 11-3 10-5 8-7 9-10 7-10 5-6 1 0-4 7-7 11-7 11-9 8-10 7-12 5-11 3-7 3Z M-59-123l-2-8-4-10-3-11-3-8 1 0 3 7 5 11 4 10 3 8Z M60-113l7 2 9 2 10 3 6 1 0 1-7-1-9-1-10-2-6-1Z M-66 1c7-4 18-5 24-13 6-8 10-20 11-32 1-12-6-27-4-38 2-11 11-24 15-30 3-4 8-3 12-4-5 10-14 20-16 32-2 12 3 28 2 40-1 12-4 27-6 34-1 4-4 6-6 9-10 1-22 1-32 2Z M24 -100 Q34 -82 28 -52 Q30 -20 46 -2 Q18 -14 20 -46 Q28 -76 24 -100 Z');
          path(dark,'M0-34c-8-7-21-15-26-24-5-9-4-22-2-28 2-6 11-10 16-10 5 0 8 12 12 12 4 0 7-12 12-12 5 0 14 4 16 10 2 6 3 19-2 28-5 9-18 17-26 24Z');
          path(light,'M0-41c-6-6-16-13-20-20-4-7-2-17-1-22 1-4 7-7 10-6 3 1 8 9 11 13 3-4 8-12 11-13 3-1 9 2 10 6 1 5 3 15-1 22-4 7-14 14-20 20Z');
          path('#ffe9d8b0','M-15-66c-1-2-2-11-1-14 1-3 6-5 7-3 1 2 0 10-1 13-1 2-4 6-5 4Z');
          path(dark,'M0-76l2 1 2 3 2 3 0 3-1 3-2 3-2 2-2 2 0 3 1 3 1 4 0 2-1-2-2-3-1-4 0-3 1-4 3-2 2-2 1-2-1-2-1-3-1-3-1-2Z M5-67l2 0 2-1 3 0 2 0-2 1-2 1-3 0-2 1Z');
          path(dark,'M-81 1l8-5 13-8 11-6 2-13 4 9 12-4 15-4 16-1 14-2 11-2 5-4 3-4 2-6 2-3 2 0-1 4 0 6-3 7-8 6-8 3 2 9-8-8-12 1-16 3-14 3-12 7-14 8-11 8-9 6Z');
          path(mid,'M-80 3l9-5 12-8 14-8 14-7 15-3 17-2 15-2 10-1 0 1-10 2-15 2-16 3-15 4-13 7-14 8-12 8-8 5Z');
          path(dark,'M76 10l-6-6-9-9-9-9-6-5-11 7 4-9-6 0-13 1-13 1-12-2-11-8-11-10-8-11-6-7 2-2 6 7 10 9 10 10 8 5 2-9 3 11 7 0 13-2 13-2 12 2 13 6 11 9 9 9 6 6Z');
          path(mid,'M78 8l-6-6-9-9-10-9-10-5-11-3-14 0-13 0-9 1 0-1 9-1 13-2 14 0 12 2 11 6 11 9 9 9 6 6Z');
          path(dark,'M-75-130c-1 2-1 6-3 8-3 1-7 1-10 1-3 0-7 0-9-1-2-1-3-5-4-8-1-3-3-6-2-8 1-3 4-4 7-6 2-2 5-5 8-5 2 0 5 3 8 5 2 1 6 3 7 5 1 3-1 6-2 9Z');
          path(light,'M-77-131c-1 2-1 5-3 7-2 1-5 0-8 0-2 0-6 1-7 0-2-1-3-4-4-7 0-2-2-5-1-7 0-1 3-3 5-4 2-2 5-4 7-4 2 0 4 2 6 4 3 1 6 2 6 4 1 2-1 5-1 7Z');
          path(dark,'M-80-132l0 1-2 2-1 2-2 1-3 0-2 0-2-1-2-1-1-2-1-2 0-2 1-2 1 0 0 2 0 2 1 1 1 1 1 1 2 1 1 0 2 0 2-1 1-1 1-2 1-1Z M-97-136l1-2 1-2 2-1 2-1 3 0 2 0 2 1 1 1 2 2 0 2 0 1 0 2-1 0 0-1-1-2 0-1-1-1-1-1-2-1-1 0-2 0-2 0-1 1-2 2-1 1Z M-87-131l-1 0-1 0-2 0 0-1 0-2 0-1 0-1 1-1 2 0 1 1 1 1-1 0-1 0-1 0 0 1-1 0 1 1 0 1 1 0 1 0Z');
          path('#ffffff50','M-98-139l0-1 1-1 1-1 1-1 2-1 1-1 2 0 1 0 2 0 2 1 1 0 1 1 0 1-1-1-2 0-1 0-1 0-2 0-1 0-1 1-1 1-2 0-1 1-1 1 0 1Z');
          path(dark,'M-26-186c-1 3-1 7-4 9-2 1-6 0-10 1-3 0-7 0-10-1-2-2-3-6-4-9-1-3-3-6-2-9 1-2 5-4 7-6 3-2 6-5 9-5 3 0 6 3 8 5 3 2 7 3 8 6 1 2-1 6-2 9Z');
          path(light,'M-28-187c-1 3-2 6-4 7-2 2-5 1-8 1-3 0-6 1-8 0-2-2-3-5-3-7-1-3-3-6-2-8 0-2 4-3 6-5 2-1 4-4 7-4 2 0 5 2 7 4 2 1 5 3 6 5 1 2-1 5-1 7Z');
          path(dark,'M-31-188l-1 1-1 3-2 1-2 1-3 1-2-1-2 0-2-2-2-2 0-2 0-2 0-2 1 0 0 2 0 2 1 1 1 1 2 2 1 0 2 0 2 0 2 0 2-2 1-1 1-2Z M-50-193l1-1 2-2 2-2 2-1 3 0 2 0 2 1 2 2 1 1 1 2 0 2-1 2-1 0 0-2 0-1-1-2-1-1-1-1-2 0-2-1-1 1-2 0-2 1-2 2-1 1Z M-39-186l-1 0-1-1-2 0-1-1 0-2 0-1 1-1 1-1 2 0 1 1 1 1-1 0-1 0-1 0 0 1-1 0 0 1 1 0 0 1 1 0 1 1Z');
          path('#ffffff50','M-51-195l1-1 1-2 1-1 1-1 1-1 2 0 2-1 1 0 2 0 2 1 2 0 1 1-1 1-1 0-2-1-1 0-1 0-2 1-1 0-2 0-1 1-1 1-1 1-1 1-1 1Z');
          path(dark,'M77-192c-1 3-2 8-4 9-3 2-7 1-11 1-3 1-8 1-11 0-2-2-3-6-4-9-1-3-3-7-2-10 0-3 5-5 8-7 2-2 6-5 9-5 3 0 6 3 9 5 3 2 7 4 8 7 1 2-1 6-2 9Z');
          path(light,'M74-192c-1 2-1 6-3 7-2 1-6 1-9 1-3 0-7 1-9-1-2-1-2-5-3-7-1-3-3-6-2-8 0-2 4-4 6-6 3-1 5-4 8-4 2 0 5 3 7 4 3 2 6 3 7 6 1 2-1 5-2 8Z');
          path(dark,'M72-194l-1 2-2 2-2 2-2 1-3 0-2 0-3-1-2-1-1-2-1-3 0-2 1-2 1 0 0 2 0 2 1 2 1 1 2 1 1 1 2 0 2 0 2-1 2-1 2-2 1-2Z M52-199l1-1 1-3 2-1 3-1 2-1 3 1 2 1 2 1 2 2 0 2 0 2 0 2-1 0 0-2-1-1 0-2-2-1-1-1-2-1-2 0-2 0-2 1-1 1-2 2-1 1Z M63-192l-1 0-1 0-2-1-1-1 0-2 0-1 1-1 1-1 1 0 2 0 0 1 1 1-1 0-1 0-1 0 0 1-1 0 0 1 0 1 1 0 1 1 2 0Z');
          path('#ffffff50','M50-201l1-2 1-1 1-2 1-1 2-1 2 0 2-1 1 0 2 0 2 1 2 1 1 0 0 1-2 0-1 0-2 0-2 0-1 0-2 0-1 1-1 0-2 1-1 1-1 1-1 1Z');
          path(dark,'M111-142c-1 2-1 6-3 8-3 1-7 1-10 1-3 0-7 0-9-1-2-1-3-5-4-8-1-3-3-6-2-8 1-3 4-4 7-6 2-2 5-5 8-5 2 0 5 3 8 5 2 1 6 3 7 5 1 3-1 6-2 9Z');
          path(light,'M109-143c-1 2-1 5-3 7-2 1-5 0-8 0-2 0-6 1-7 0-2-1-3-4-4-7 0-2-2-5-1-7 0-1 3-3 5-4 2-2 5-4 7-4 2 0 4 2 6 4 3 1 6 2 6 4 1 2-1 5-1 7Z');
          path(dark,'M106-144l0 1-2 2-1 2-2 1-3 0-2 0-2-1-2-1-1-2-1-2 0-2 1-2 1 0 0 2 0 2 1 1 1 1 1 1 2 1 1 0 2 0 2-1 1-1 1-2 1-1Z M89-148l1-2 1-2 2-1 2-1 3 0 2 0 2 1 1 1 2 2 0 2 0 1 0 2-1 0 0-1-1-2 0-1-1-1-1-1-2-1-1 0-2 0-2 0-1 1-2 2-1 1Z M99-143l-1 0-1 0-2 0 0-1 0-2 0-1 0-1 1-1 2 0 1 1 1 1-1 0-1 0-1 0 0 1-1 0 1 1 0 1 1 0 1 0Z');
          path('#ffffff50','M88-151l0-1 1-1 1-1 1-1 2-1 1-1 2 0 1 0 2 0 2 1 1 0 1 1 0 1-1-1-2 0-1 0-1 0-2 0-1 0-1 1-1 1-2 0-1 1-1 1 0 1Z');
          path(dark,'M16-135c-1 3-1 6-3 8-2 1-6 1-9 1-3 0-6 0-8-1-2-1-3-5-4-7-1-3-3-6-2-8 1-2 4-4 6-5 3-2 5-4 8-4 2-1 5 2 7 4 3 1 6 3 7 5 1 2-1 5-2 7Z');
          path(light,'M14-135c-1 2-1 5-3 6-1 1-5 0-7 0-2 1-5 1-7 0-2-1-2-4-3-6-1-2-2-4-1-6 0-2 3-3 5-5 2-1 4-3 6-3 2 0 4 2 6 3 2 1 5 3 5 4 1 2 0 5-1 7Z');
          path(dark,'M12-136l-1 1-1 2-2 1-2 1-2 0-2 0-2-1-1-1-2-1 0-2 0-2 0-2 1 0 0 2 0 1 1 2 1 1 1 1 2 0 1 0 2 0 1 0 2-1 1-2 1-1Z M-4-140l1-1 1-2 2-2 1 0 3-1 2 1 1 0 2 2 1 1 1 2 0 1-1 2-1 0 0-1 0-2 0-1-1-1-2-1-1 0-1-1-2 1-2 0-1 1-1 1-1 1Z M5-135l-1 0-1 0-1-1-1-1 0-1 0-1 1-1 1 0 1 0 1 0 0 1 0 1-1-1-1 0 0 1 0 1 0 1 1 0 1 0Z');
          path('#ffffff50','M-5-142l0-1 1-2 1-1 1-1 1 0 2-1 1 0 2 0 1 0 2 0 1 1 1 0 0 1-1 0-2 0-1 0-1 0-2 0-1 0-1 1-1 0-1 1-1 0-1 1-1 1Z');
          path(dark,'M-53-3c-1 1-1 4-2 5-2 1-5 1-7 1-2 0-5 0-6-1-2-1-2-3-3-5-1-2-2-4-1-6 0-2 3-3 4-4 2-1 4-3 6-3 2 0 4 2 5 3 2 1 5 2 5 4 1 1 0 4-1 6Z');
          path(light,'M-55-4c0 2 0 4-2 5-1 0-3 0-5 0-2 0-4 1-5 0-1-1-2-3-2-5-1-1-2-3-2-4 1-2 3-3 4-4 2-1 3-2 5-2 1 0 3 1 4 2 2 1 4 2 5 3 0 2-1 4-2 5Z');
          path(dark,'M-56-5l-1 1-1 2-1 1-1 0-2 1-1-1-2 0-1-1-1-1 0-2 0-1 0-1 1 0 0 1 0 1 0 1 1 1 1 1 1 0 1 0 1 0 2 0 1-1 0-1 1-1Z M-68-8l0-1 1-1 2-1 1-1 2 0 1 0 2 1 1 1 1 1 0 1 0 2-1 1 0-1 0-1-1-1 0-1-1-1-1 0-1 0-2 0-1 0-1 1-1 1-1 1Z M-61-4l-1 0-1 0-1 0 0-1 0-1 0-1 1-1 1 0 1 1 0 1-1 0 0-1-1 1 0 1 1 0 1 1Z');
          path('#ffffff50','M-69-9l0-1 1-1 1-1 1-1 1 0 2-1 1 0 1 0 1 1 1 0 1 0-1 1-1 0-1 0-1 0-1 0-1 0-1 0-1 1-1 1-1 1Z');
          path(dark,'M77-5c-1 1-1 4-2 5-2 1-5 1-7 1-2 0-5 0-6-1-2-1-2-3-3-5-1-2-2-4-1-6 0-2 3-3 4-4 2-1 4-3 6-3 2 0 4 2 5 3 2 1 5 2 5 4 1 1 0 4-1 6Z');
          path(light,'M75-6c0 2 0 4-2 5-1 0-3 0-5 0-2 0-4 1-5 0-1-1-2-3-2-5-1-1-2-3-2-4 1-2 3-3 4-4 2-1 3-2 5-2 1 0 3 1 4 2 2 1 4 2 5 3 0 2-1 4-2 5Z');
          path(dark,'M74-7l-1 1-1 2-1 1-1 0-2 1-1-1-2 0-1-1-1-1 0-2 0-1 0-1 1 0 0 1 0 1 0 1 1 1 1 1 1 0 1 0 1 0 2 0 1-1 0-1 1-1Z M62-10l0-1 1-1 2-1 1-1 2 0 1 0 2 1 1 1 1 1 0 1 0 2-1 1 0-1 0-1-1-1 0-1-1-1-1 0-1 0-2 0-1 0-1 1-1 1-1 1Z M69-6l-1 0-1 0-1 0 0-1 0-1 0-1 1-1 1 0 1 1 0 1-1 0 0-1-1 1 0 1 1 0 1 1Z');
          path('#ffffff50','M61-11l0-1 1-1 1-1 1-1 1 0 2-1 1 0 1 0 1 1 1 0 1 0-1 1-1 0-1 0-1 0-1 0-1 0-1 0-1 1-1 1-1 1Z');
          path(dark,'M-58-166c-1 2-1 4-2 5-1 1-4 1-6 1-2 0-4 0-6-1-1-1-1-3-2-5-1-1-2-3-1-5 0-1 2-2 4-3 1-1 3-3 5-3 2 0 3 2 5 3 1 1 4 2 4 3 1 2 0 4-1 5Z');
          path(light,'M-59-166c-1 1-1 3-2 4-1 1-3 0-5 0-1 0-4 1-5 0-1-1-1-3-2-4 0-1-1-3-1-4 1-1 3-2 4-3 1-1 3-2 4-2 1 0 3 1 4 2 1 1 3 1 4 3 0 1-1 2-1 4Z');
          path(dark,'M-61-167l0 1-1 1-1 1-1 1-2 0-1 0-1-1-2 0 0-2-1-1 0-1 0-1 1 0 0 1 0 1 1 1 0 1 1 0 1 1 1 0 1-1 1 0 1-1 1-1Z M-72-170l1 0 1-2 1-1 1 0 2 0 1 0 1 1 1 0 1 1 0 1 0 2-1 0 0-1 0-1-1-1-1-1-1 0-1 0-1 1-1 0-1 1-1 1Z M-65-166l-1 0-1 0-1 0 0-1 0-1 0-1 1-1 1 0 1 1-1 1 0-1 0 1-1 0 0 1 1 0 1 0Z');
          path('#ffffff50','M-72-171l0-1 1 0 0-1 1-1 1 0 1-1 1 0 1 0 1 0 1 0 1 1 0 1-1 0-1 0 0-1-1 1-1 0-1 0-1 0-1 1-1 0 0 1-1 1Z');
          path(dark,'M114-92c-1 2-1 4-2 5-1 1-4 1-6 1-2 0-4 0-6-1-1-1-1-3-2-5-1-1-2-3-1-5 0-1 2-2 4-3 1-1 3-3 5-3 2 0 3 2 5 3 1 1 4 2 4 3 1 2 0 4-1 5Z');
          path(light,'M113-92c-1 1-1 3-2 4-1 1-3 0-5 0-1 0-4 1-5 0-1-1-1-3-2-4 0-1-1-3-1-4 1-1 3-2 4-3 1-1 3-2 4-2 1 0 3 1 4 2 1 1 3 1 4 3 0 1-1 2-1 4Z');
          path(dark,'M111-93l0 1-1 1-1 1-1 1-2 0-1 0-1-1-2 0 0-2-1-1 0-1 0-1 1 0 0 1 0 1 1 1 0 1 1 0 1 1 1 0 1-1 1 0 1-1 1-1Z M100-96l1 0 1-2 1-1 1 0 2 0 1 0 1 1 1 0 1 1 0 1 0 2-1 0 0-1 0-1-1-1-1-1-1 0-1 0-1 1-1 0-1 1-1 1Z M107-92l-1 0-1 0-1 0 0-1 0-1 0-1 1-1 1 0 1 1-1 1 0-1 0 1-1 0 0 1 1 0 1 0Z');
          path('#ffffff50','M100-97l0-1 1 0 0-1 1-1 1 0 1-1 1 0 1 0 1 0 1 0 1 1 0 1-1 0-1 0 0-1-1 1-1 0-1 0-1 0-1 1-1 0 0 1-1 1Z');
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
    layer('edge',(part,r,p)=>{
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
      }else if(part==='candles'){
        oval('#'+p[7]+'2e',0,-16,20,14);
        for(const [x,h] of [[-8,8],[0,14],[8,5]]){
          path('#22172c',`M${x-4.5} 1 V${-h-2} H${x+4.5} V1 Z`);path('#e6d3ab',`M${x-2.5} 0 V${-h} H${x+2.5} V0 Z`);
          path('#'+p[7],`M${x-2.5} ${-h-2} Q${x-3} ${-h-6} ${x} ${-h-11} Q${x+3.5} ${-h-6} ${x+2.5} ${-h-2} Z`);
        }
      }else if(part==='shrooms'){
        path('#b39a8c','M-9 1 L-8 -9 H-4 L-3 1 Z M5 1 L6 -5 H9 L10 1 Z');
        path(deep,'M-17 -7 Q-15 -19 -6 -19 Q4 -18 5 -7 Q-6 -4 -17 -7 Z M0 -4 Q1 -12 8 -12 Q15 -11 16 -4 Q8 -2 0 -4 Z');
        path('#'+p[7],'M-14 -8 Q-12 -16 -6 -16 Q0 -16 1 -8 Z M3 -5 Q4 -10 8 -10 Q12 -10 13 -5 Z');
      }else if(part==='shells'){
        if(r<.5){
          path(deep,'M0 -20 L6 -11 17 -10 9 -3 12 4 0 1 -12 4 -9 -3 -17 -10 -6 -11 Z');path('#ff8a5c','M0 -15 L4 -9 11 -8 6 -3 7 0 0 -2 -7 0 -6 -3 -11 -8 -4 -9 Z');
        }else{
          path(deep,'M-5 2 L-15 -8 Q-13 -19 0 -20 Q13 -19 15 -8 L5 2 Z');path('#ffd9d0','M-3 -1 L-12 -8 Q-9 -16 0 -17 Q9 -16 12 -8 L3 -1 Z');path('#e07f98','M-1 -2 L-7 -13 H-4 L0 -2 Z M1 -2 L4 -14 H7 L3 -2 Z');
        }
      }else if(part==='thorns'){
        path(deep,'M-20 2 Q-14 -13 -2 -11 L-1 -19 4 -11 Q12 -11 14 -4 L20 -9 18 2 H12 Q8 -6 0 -6 L-6 -5 -13 -12 -11 -2 -13 2 Z');
        path('#'+p[7],'M4 -14 Q9 -20 14 -14 Q17 -8 10 -7 Q4 -8 4 -14 Z');
      }else if(part==='asphodels'){
        path(deep,'M-13 2 L-12 -13 H-10 L-9 2 Z M4 2 L6 -20 H8 L8 2 Z M-3 2 Q-8 -8 -4 -12 L1 2 Z');
        for(const [x,y,r] of [[-11,-15,5],[7,-22,6.4]]){for(let i=0;i<5;i++){const a=i*Math.PI*.4-Math.PI/2;oval('#'+p[7],x+Math.cos(a)*r*.7,y+Math.sin(a)*r*.7,r*.5)}oval('#e0527a',x,y,r*.36)}
      }else if(part==='laurels'){
        path(deep,'M-18 2 Q-16 -14 -4 -23 L-1 -19 Q-10 -10 -11 2 Z M18 2 Q16 -14 4 -23 L1 -19 Q10 -10 11 2 Z');
        for(const [x,y] of [[-15,-5],[-11,-13],[-4,-20]])for(const k of [1,-1]){c.save();c.translate(x*k,y);c.rotate(-.7*k);oval('#ffc84a',0,0,3,6);c.restore()}
        oval('#'+p[7],0,-3,4.6);
      }else if(part==='fallenstars'){
        // Small ones land point down and stay lit until morning, which is not coming.
        c.save();c.rotate(.24);path(deep,'M0 -26 L5 -13 18 -9 6 -4 3 4 H-4 L-6 -4 -18 -9 -5 -13 Z');path('#ffd86a','M0 -20 L3 -10 12 -8 3 -5 0 2 -3 -5 -12 -8 -3 -10 Z');path('#fffbe0','M0 -14 L1.4 -9 0 -5 -1.4 -9 Z');c.restore();
      }else if(part==='spikes'){
        path(deep,'M-19 2 L-16 -14 -11 -4 -5 -24 1 -4 7 -17 12 -3 17 -11 19 2 Z');path('#'+p[7],'M-16 -14 L-13 -7 -17 -6 Z M-5 -24 L-2 -13 -7 -13 Z M7 -17 L10 -9 5 -9 Z');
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
