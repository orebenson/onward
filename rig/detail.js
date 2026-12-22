// Secondary rig layers. Sockets are expressed on the 224 × 208 rest canvas.
// Each row describes a parent, cutout, material, pivot, angle and scale.
// Repeated joints add a count, step (x,y), fan angle and taper per joint.
const RigDetail=(()=>{
  const ink="#190f26",palettes={
    brass:["#874126","#f4a633","#fff2a1"],bone:["#b08373","#ffe6bf","#fffcf4"],
    silver:["#645882","#acb9d9","#f4fcff"],ice:["#276779","#60d9da","#d2ffff"],
    indigo:["#3b214e","#815da7","#e0b2f4"],leaf:["#346033","#89b634","#eeff89"],
    ruby:["#81102b","#eb4254","#ffb66d"],amber:["#ad3514","#ff851e","#fff39c"],
    dusk:["#48182f","#a5324c","#fa8463"],pearl:["#9885ba","#eee2ef","#fffced"]
  };
  // Rasterize once at the same 4× texture density as the parent sprites.
  const cache=new Map();
  function part(kind,key){
    const id=kind+key;
    if(cache.has(id))return cache.get(id);
    const im=document.createElement("canvas"),g=im.getContext("2d");
    const [shadow,fill,light]=palettes[key];
    im.width=160;im.height=256;g.scale(4,4);g.translate(20,12);g.lineJoin="round";
    function shape(color,path,width=0){
      const p=new Path2D(path);g.fillStyle=color;g.fill(p);
      if(width){g.lineWidth=width;g.strokeStyle=ink;g.stroke(p)}
    }
    if(kind==="plate"){
      shape(shadow,"M-11 0L0 -6 11 0 9 12 0 22 -9 12Z",3.5);
      shape(fill,"M-9 1L0 -4 9 1 6 9 0 14 -7 8Z");
      shape(light,"M-9 1L0 -4 8 1 0 -1 -7 5Z");
      shape(ink,"M-2 5L0 3 2 5 0 8Z");
    }else if(kind==="plume"){
      shape(shadow,"M-8 2Q0 -9 8 1Q13 22 -3 43L-4 25 -9 29Z",3.5);
      shape(fill,"M-6 3Q0 -5 6 2L0 28 -1 15 -7 20Z");
      shape(light,"M-6 4Q-4 0 2 0L-4 12Z");
    }else if(kind==="horn"){
      shape(shadow,"M-10 2Q-6 -6 10 -1Q12 18 -14 36Q-2 13 -10 2Z",3.5);
      shape(fill,"M-6 2L7 1Q8 13 -7 26Q0 12 -6 2");
      shape(light,"M-5 2L3 2 -2 10Z");
      shape(ink,"M-3 9L8 6 8 8 -3 11Z");
    }else if(kind==="pendant"){
      shape(shadow,"M-4 -2L4 -2 2 9 9 19 0 34 -9 19 -2 9Z",3.5);
      shape(fill,"M0 10L7 19 0 28 -7 19Z");
      shape(light,"M0 11L0 19 -6 19Z M-2 0L2 0 1 5 -1 5Z");
    }else if(kind==="eye"){
      shape(shadow,"M-16 -4Q-2 -12 15 -3Q4 15 -9 8Z",3.5);
      shape(fill,"M-13 -3Q0 -9 12 -3Q1 11 -9 5Z");
      shape(ink,"M0 -6L4 0 1 7 -3 0Z");
      shape(light,"M-8 -3L-4 -4 -5 0 -8 0Z");
    }
    cache.set(id,im);return im;
  }
  const mounts={
    hollow_gaze:[
      ["diadem","horn","indigo",83,55,146,.72,4,16,-2,20,.03],
      ["shell","eye","amber",59,79,-21,.78],
      ["shell","eye","ruby",72,58,-14,.58],
      ["shell","eye","amber",75,105,-10,.47],
      ["hook","plate","pearl",170,130,-37,.69,3,9,-10,-8,-.07],
      ["fang","plate","pearl",65,124,32,.61,3,11,5,-8,-.05],
      ["siphon","pendant","indigo",69,138,30,.8],
      ["coil","eye","ruby",114,137,14,.7]
    ],
    veiled_seraph:[
      ["pinion_far","plume","brass",148,94,-124,.91,5,6,-2,12,-.04],
      ["quills_far","plume","pearl",153,118,-93,.96,5,4,0,13,-.04],
      ["quills","plume","pearl",81,119,98,.96,5,-4,0,-12,-.04],
      ["pinion","plume","brass",77,96,138,1,5,-5,-2,-13,-.05],
      ["halo","pendant","brass",74,63,6,.79],
      ["halo","pendant","brass",149,63,-6,.79],
      ["halo","plate","brass",86,26,-52,.46],
      ["halo","plate","brass",138,26,52,.46],
      ["robe","plate","indigo",98,142,12,.8,4,9,-3,-11,-.04],
      ["pauldron","pendant","brass",94,123,18,.85,3,10,3,-15,.08],
      ["glaive","eye","ruby",131,113,0,.53]
    ]
  };
  // Fan overlapping plates from the load-bearing part, not a screen position.
  // Related anatomies share sockets but carry different crests and materials.
  for(const id of ["abyss_leviathan","dune_serpent","cinder_basilisk","tempest_hydra"]){
    const key={abyss_leviathan:"indigo",dune_serpent:"brass",cinder_basilisk:"amber",tempest_hydra:"ice"}[id];
    mounts[id]=[
      ["hood","plate",key,70,73,61,.86,5,4,11,-6,-.05],
      ["hood","horn",key,93,52,142,.71,3,11,-3,8,-.08],
      ["jaw","horn","bone",127,100,19,.43,2,8,0,-13,-.06]
    ];
    if(id==="abyss_leviathan"||id==="dune_serpent")mounts[id].push(["coil","plate",key,56,158,21,.7,5,14,3,-9,0]);
  }
  for(const id of ["amber_stag","frost_harrow"]){
    const key=id==="amber_stag"?"brass":"ice";
    mounts[id]=[
      ["elytra","plate",key,41,106,62,.85,4,11,-9,-4,.04],
      ["elytra","plate",key,53,125,69,.65,4,11,-9,-6,.02],
      ["pronotum","horn",key,103,55,134,.74,3,12,1,12,-.05],
      [id==="amber_stag"?"near_jaw":"pincer","plate",key,167,132,-52,.7,3,10,-11,7,-.05]
    ];
  }
  for(const id of ["storm_roc","gale_chimera","blood_harbinger"]){
    const key={storm_roc:"silver",gale_chimera:"ice",blood_harbinger:"dusk"}[id];
    mounts[id]=[
      ["pinion","plume",key,80,107,158,1.08,5,-7,5,-14,-.05],
      ["pinion","plume",key,91,116,144,.82,4,-6,4,-13,-.06],
      ["pinion","plate","brass",93,115,126,.68,3,-8,6,-15,-.05]
    ];
  }
  for(const id of ["bone_colossus","thunder_revenant"]){
    const key=id==="bone_colossus"?"brass":"ice";
    mounts[id]=[
      ["skull","horn",key,106,57,135,.88,2,13,-9,13,-.12],
      ["skull","pendant",key,105,76,4,.72],
      [id==="bone_colossus"?"gauntlet":"anchor_fist","plate",key,64,140,25,.77,3,13,0,-13,0],
      [id==="bone_colossus"?"ribcage":"chest","plate",key,112,117,4,.96]
    ];
  }
  for(const id of ["ogre_brute","eclipse_devourer"]){
    const key=id==="ogre_brute"?"leaf":"indigo";
    mounts[id]=[
      ["crags","plume",key,69,91,147,.74,4,7,-7,8,-.04],
      ["chest","pendant","brass",93,129,16,.72,3,14,4,-16,.03],
      [id==="ogre_brute"?"anchor_fist":"claw","plate",key,48,148,38,.74,3,12,-5,-21,.03]
    ];
  }
  for(const id of ["orc_warchief","sunbreaker"]){
    const key=id==="orc_warchief"?"ruby":"amber";
    mounts[id]=[
      ["standard","plume",key,70,71,142,1.1,4,11,-5,7,-.09],
      ["spiked_guard","plate","brass",40,116,26,.74,3,15,3,-17,0],
      ["cuirass","pendant","brass",113,151,-5,.73],
      ["axe_arm","pendant",key,173,71,8,.7,2,-8,3,13,-.2]
    ];
  }
  for(const id of ["prism_scorpion","rift_manticore"]){
    const key=id==="prism_scorpion"?"silver":"ruby";
    mounts[id]=[
      ["metasoma","horn",key,50,80,120,.7,4,13,-12,20,-.05],
      ["carapace","plate",key,66,112,35,.92,4,14,-3,-11,-.04],
      ["carapace","plate",key,60,133,34,.66,4,12,-3,-9,-.02]
    ];
  }
  Object.assign(mounts,{
    ember_drake:[["sail","plume","amber",82,81,132,.88,4,-9,5,-12,-.04],["breast","plate","dusk",91,125,32,.91,4,13,-3,-10,-.04],["snout","horn","bone",129,61,145,.74]],
    iron_boar:[["mane","plume","amber",82,89,145,1,5,-5,10,-11,-.04],["helm","plate","silver",109,96,34,.82,3,1,13,-8,-.08],["helm","pendant","brass",112,139,7,.68]],
    mire_king:[["crown","plume","leaf",76,76,130,.85,3,6,-4,14,0],["jaw","pendant","brass",120,145,12,.62,3,12,-2,-12,.03],["web","plate","leaf",73,153,18,.77,3,9,-6,-7,-.05]],
    reef_tyrant:[["carapace","horn","amber",83,112,133,.81,4,13,-6,19,-.04],["pincer","plate","ruby",59,130,38,.71,3,-11,-7,8,.05],["claw","plate","ruby",160,127,-30,.85,4,8,-11,-4,-.08]],
    siege_tortoise:[["shell","plate","leaf",58,98,41,1,4,12,-13,-11,.06],["shell","plate","leaf",139,81,-20,.99,3,12,14,-9,-.06],["shell","pendant","brass",101,144,12,.72,3,12,-2,-13,.04]],
    sky_manta:[["wing","plume","ice",83,100,125,.84,4,-9,-3,7,-.05],["disc","eye","ice",120,97,7,.72],["disc","plume","indigo",115,112,50,.77,4,-9,-1,7,-.07]],
    dire_wolf:[["mane","plume","silver",102,123,32,.65,3,-7,-8,17,.05],["mane","pendant","brass",139,146,2,.66]],
    fire_wisp:[["flame","plume","amber",84,98,156,.79,3,15,-9,21,.12],["core","pendant","ruby",100,151,2,.62]]
  });
  // The wyrm and knight already have full bespoke secondary cutouts. Give
  // their hinged parts (and the other creatures' trailing anatomy) some lag.
  const lag={wing:.48,wing_far:.91,plume:.92,plumes:.93,chain:1.4,cloak:1.2,tail:1.12,
    halo:.85,mandible:.39,diadem:.54,tendril:.93,siphon:1.3,metasoma:.9,pinion:.5,pinion_far:.86,
    quills:.93,quills_far:1.2,sail:.49,crest:.62,standard:1.1,mane:.84,far_fin:.84};
  function motion(k,clip,t,amp){
    const phase=lag[k];
    if(!phase||clip==="still")return amp;
    // Keep the full windup and exact impact pose. Flexible extremities trail
    // the parent through the swing and settle on the way back to neutral.
    if(clip==="strike")return amp>0?amp-.12*phase*Math.sin(amp*Math.PI):amp;
    return Math.sin(t*(clip==="walk"?6.8:3.1)-phase);
  }
  // Creature joints. rig.json bones are absolute rest positions. An optional
  // parents map makes a bone inherit its parent's motion. Unlisted bones stay
  // independent. Returns root-first [offset x, offset y, bone] steps.
  function chain(c,k){
    const out=[],seen=new Set();
    for(let p;k!=null;k=p){
      if(seen.has(k))throw new Error(c.id+" joint cycle at "+k);
      if(!c.bones[k])throw new Error(c.id+" unknown joint "+k);
      seen.add(k);p=c.parents?.[k];
      const [x,y]=c.bones[k],[px,py]=c.bones[p]||[0,0];
      out.unshift([x-px,y-py,k]);
    }
    return out;
  }
  // Degrees a creature bone turns about its own pivot. Depends only on the
  // arguments, so equal inputs give equal poses. wind is the amplitude at which
  // the caller's wind-up reaches the full prepare angle. turns supplies a
  // finished pose instead, in degrees per bone.
  function angle(c,k,o){
    if(o.turns)return o.turns[k]||0;
    if(c.acts)return keyedPose(c,k,o,"turn");
    const {clip,t=0,amp,detailed,wind=1,unwind,restBone}=o;
    if(unwind&&k==="tail")return -26*unwind;
    if(k===restBone)return 0;
    if(clip==="strike"&&amp<0&&c.prepare?.[k]!=null)return c.prepare[k]*(-amp/wind);
    return (detailed?motion(k,clip,t,amp):amp)*(c.motion[k][["idle","walk","strike"].indexOf(clip)]||0);
  }
  // Keyed poses, the optional rig.json "acts" map (see AGENTS.md "Keyed poses"). Tracks pass through their keys
  // without overshooting them, so an authored contact angle is exact.
  function keyed(at,v,t){
    if(!v)return 0;
    const n=at.length-1,slope=i=>(v[i+1]-v[i])/(at[i+1]-at[i]);
    if(t<=at[0])return v[0];
    if(t>=at[n])return v[n];
    const ease=i=>{if(!i||i===n)return 0;const p=slope(i-1),q=slope(i);return p*q>0?2*p*q/(p+q):0};
    const i=at.findIndex((x,j)=>j<n&&t<at[j+1]),h=at[i+1]-at[i],q=(t-at[i])/h;
    return v[i]+(v[i+1]-v[i])*q*q*(3-2*q)+h*q*(1-q)*(ease(i)*(1-q)-ease(i+1)*q);
  }
  // The attack in progress: which act, and its time. 0 to 1 is the windup, 1 the contact, 1 to 2 the recovery.
  // Callers that only know the swing amplitude get the same poses at rest, full windup and contact.
  function acting(c,o){
    if(o.clip!=="strike")return null;
    const list=Object.values(c.acts).filter(a=>a.rests),beat=o.beat??(o.amp<0?.7*Math.min(1,-o.amp/(o.wind||1)):2-o.amp);
    return {act:list.find(a=>a.rests===o.restBone)||list[(o.turn||0)%list.length],beat,hold:o.hold??1,idle:Math.max(1-(o.hold??1),clamp01(Math.max(1-beat/.3,(beat-1.6)/.4)))};
  }
  const clamp01=n=>Math.max(0,Math.min(1,n));
  function keyedPose(c,k,o,part){
    const {idle,stagger,defeat}=c.acts,now=acting(c,o),turn=part==="turn",base=turn?0:1;
    const wave=o.clip==="still"?0:Math.sin((o.t||0)*(o.clip==="walk"?6.8:3.1)-(idle.lag[k]||0));
    let v=wave*(turn?c.motion[k][o.clip==="walk"?1:0]:idle.breath[k]||0)*(now?now.idle:1);
    const add=(a,t)=>a[part][k]?keyed(a.at,a[part][k],t)-base:0;
    if(turn&&o.aim)v+=o.aim*((idle.track[k]||0)*(now?now.idle:1)+(now?.act.track[k]||0)*(1-(now?now.idle:1)));
    if(now)v+=add(now.act,now.beat)*now.hold;
    // A blow never bends the neck away from its own contact.
    if(o.stagger!=null)v+=add(stagger,o.stagger)*(now?.7*clamp01(Math.abs(now.beat-1)*3-.6):.7);
    if(o.fall!=null)v=v*clamp01(1-o.fall*4)+add(defeat,o.fall);
    return base+v;
  }
  // Size of a part about its own pivot, for breathing membranes. Children keep their size.
  const swell=(c,k,o)=>c.acts?keyedPose(c,k,o,"swell"):1;
  // Map the authored string from its nock to the moving bow tip.
  // A rigid shaft uses the same aim correction but keeps its own length.
  function tension(c,k,o){
    const link=c.tension?.[k];
    if(!link)return null;
    const [x,y]=c.bones[k],a=point(c,k,[x,y],o),b=point(c,link.bone,link.tip,o);
    const [dx,dy]=[link.tip[0]-x,link.tip[1]-y],rest=Math.atan2(dy,dx);
    const rotation=chain(c,k).reduce((r,[,,b])=>r+angle(c,b,o),0);
    const aim=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI-rotation;
    const stretch=link.rigid?1:Math.hypot(b[0]-a[0],b[1]-a[1])/Math.hypot(dx,dy);
    return new DOMMatrix().rotate(aim).scale(stretch,1).rotate(-rest*180/Math.PI);
  }
  // A crossing neck passes in front for part of its act.
  function order(c,o){
    const now=c.acts&&acting(c,o),over=now?.act.over;
    if(now?.act.release&&now.beat>=1&&now.beat<1.85)return c.draw_order.filter(k=>k!==now.act.release);
    if(!over||now.beat<over.from||now.beat>over.until||o.fall!=null)return c.draw_order;
    const rest=c.draw_order.filter(k=>!over.slots.includes(k));
    rest.splice(rest.indexOf(over.before),0,...over.slots);
    return rest;
  }
  // A giant's light attack (rig.json "light"): joint offsets [degrees, dx, dy] for the full windup and for contact, on
  // the same swing amplitude as the shared strike (-0.45 pulled back, 0 at rest, 1 contact).
  function light(c,amp,wind=.45){
    const out={},key=amp<0?c.light.wind:c.light.hit,u=amp<0?-amp/wind:amp;
    for(const k in key)out[k]=key[k].map(n=>n*u);
    return out;
  }
  // Where a rest-canvas point fixed to a bone lands in a sampled pose, in the
  // same logical units as manifest.points.
  function point(c,k,[x,y],pose){
    const [bx,by]=c.bones[k];x-=bx;y-=by;
    for(const [dx,dy,b] of chain(c,k).reverse()){
      const [turn=0,jx=0,jy=0,grow=0]=pose.joints?.[b]||[];
      const r=(angle(c,b,pose)+turn)*Math.PI/180,s=Math.sin(r),n=Math.cos(r);x*=1+grow;y*=1+grow;
      [x,y]=[dx+jx+x*n-y*s,dy+jy+x*s+y*n];
    }
    return [x,y];
  }
  // One frame of a staged move. track is [[q, {bone:[degrees,dx,dy,growth,toward]}], ...] and a bone a key leaves out
  // rests there. In a blow the key at q 1 is the contact, so the limb is still accelerating when it lands.
  function sample(track,q,blow){
    let i=0;while(i<track.length-2&&q>=track[i+1][0])i++;
    const [t0,a]=track[i],[t1,b]=track[i+1]||track[i],u=t1>t0?Math.min(1,Math.max(0,(q-t0)/(t1-t0))):1;
    return blend(a,b,blow&&t1===1?u**3:u*u*(3-2*u));
  }
  function blend(a,b,u){
    const out={};
    for(const k of new Set([...Object.keys(a),...Object.keys(b)]))out[k]=[0,1,2,3,4].map(i=>(a[k]?.[i]||0)*(1-u)+(b[k]?.[i]||0)*u);
    return out;
  }
  // Turn authored values into joint offsets. The end of a limb (rig.json limbs: end -> [upper, lower]) is placed on the
  // canvas and its two joints are solved from there: a planted foot stays planted while the hips move, and a travelling
  // fist can never leave its wrist. slack is how far the hero stands from the authored spot, followed by "toward".
  function solve(c,key,slack=0){
    const joints={},put=k=>key[k]||[0,0,0,0,0],deg=180/Math.PI;
    for(const k in key){const [r,x,y,s,w=0]=key[k];joints[k]=[r,x+w*slack,y,s]}
    for(const [end,[up,low]] of Object.entries(c.limbs||{})){
      const base=c.parents[up],[r,dx,dy,,w=0]=put(end),pose={clip:"still",amp:0,joints},[ux,uy]=point(c,base,c.bones[up],pose);
      let turn=0;for(const [,,b] of chain(c,base))turn+=joints[b]?.[0]||0;
      const A=c.bones[up],B=c.bones[low],E=c.bones[end],a=Math.hypot(B[0]-A[0],B[1]-A[1]),b=Math.hypot(E[0]-B[0],E[1]-B[1]);
      const tx=E[0]+dx+w*slack-ux,ty=E[1]+dy-uy,d=Math.min(a+b-.01,Math.max(Math.abs(a-b)+.01,Math.hypot(tx,ty)));
      const side=Math.sign((B[0]-A[0])*(E[1]-A[1])-(B[1]-A[1])*(E[0]-A[0]))||1; // joints keep the bend they are drawn with
      const aim=Math.atan2(ty,tx)-side*Math.acos((a*a+d*d-b*b)/(2*a*d)),ex=a*Math.cos(aim),ey=a*Math.sin(aim),n=d/Math.hypot(tx,ty);
      const u=(aim-Math.atan2(B[1]-A[1],B[0]-A[0]))*deg,l=(Math.atan2(ty*n-ey,tx*n-ex)-Math.atan2(E[1]-B[1],E[0]-B[0]))*deg;
      joints[up]=[u-turn,0,0,0];joints[low]=[l-u,0,0,0];joints[end]=[r-l,0,0,0];
    }
    return joints;
  }
  for(const [id,color] of Object.entries({
    ash_reaver:"ruby",bandit_raider:"brass",bandit_assassin:"ruby",frost_seer:"ice",
    ghoul:"leaf",goblin_archer:"amber",goblin_scout:"leaf",goblin_shaman:"indigo",
    moon_duelist:"pearl",orc_warrior:"brass",salt_imp:"ice",skeleton_guard:"silver",
    sun_knight:"brass",thorn_sentinel:"leaf",rime_archer:"silver",rime_guard:"ice"
  })){
    const wild=id==="ghoul"||id==="salt_imp",crest=id.startsWith("rime_")?"helmet":"head";
    mounts[id]=[
      [crest,wild?"horn":"plume",color,67,84,130,.77,3,-3,6,-23,-.05],
      [crest,"plate",color,67,85,36,.65],
      [wild?"torso":"armour","pendant",color,105,161,-6,.59]
    ];
  }
  // Parent matrices already contain the body and slot rotations. These
  // child matrices share their parent's transform and add a local hinge.
  function attach(layers,c,slot,base,clip,t,amp){
    const rows=mounts[c.id];if(!rows)return;
    for(const [parent,kind,key,x,y,angle,size,n=1,dx=0,dy=0,fan=0,taper=0] of rows){
      if(slot!==parent)continue;
      const [bx,by]=c.bones[c.parts[parent].bone],im=part(kind,key);
      for(let i=0;i<n;i++){
        const phase=t*(clip==="walk"?6.8:3.1)+x*.07-i*.72;
        const swing=clip==="still"?0:Math.sin(phase)+(clip==="strike"?amp*1.85:0);
        const rotation=angle+i*fan+swing*({plume:7,plate:3,horn:3,pendant:12,eye:2})[kind];
        const scale=size+taper*i;
        const blink=kind==="eye"&&clip!=="still"?1-.9*Math.max(0,Math.cos(phase*.65))**42:1;
        const tr=base.translate(x+dx*i-bx,y+dy*i-by).rotate(rotation).scale(scale,scale*blink);
        layers.push([im,{anchor:[20,12],size:[40,64]},tr]);
      }
    }
  }
  return {attach,motion,chain,angle,point,swell,tension,order,sample,blend,solve,light};
})();
