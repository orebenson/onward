"use strict";

/* ============ rig ============ */
// Draws characters from rig/ (JS port of rig/tools/view.html draw()). Parts are composed per slot
// from a loadout, so anything added to the rig shows up via manifest.json.
const RIG={failed:{},ready:false,master:null,manifest:null,chars:{},imgs:{},loading:{}};
const rigUrl=u=>fetch(u,BUST?{cache:"reload"}:undefined);
const rigJson=u=>rigUrl(u).then(r=>{if(!r.ok)throw new Error(u+" "+r.status);return r.json()});
function rigLoad(id){
  if(RIG.loading[id])return RIG.loading[id];
  const dir=(RIG.manifest.equipment?.includes(id)?"rig/equipment/":"rig/characters/")+id+"/";
  return RIG.loading[id]=rigJson(dir+"rig.json").then(j=>(Object.keys(j.parents||{}).forEach(k=>RigDetail.chain(j,k)),Promise.all(Object.keys(j.parts).map(k=>new Promise((res,rej)=>{
    const im=new Image();im.onload=()=>res();im.onerror=()=>rej(new Error(id+"/"+k));
    const u=dir+"parts/"+k+".png";RIG.imgs[id+"/"+k]=im;
    if(BUST)rigUrl(u).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>{im.src=URL.createObjectURL(b)}).catch(()=>{im.src=u}); // refetched under its normal URL, shown from the blob
    else im.src=u;
  })))).then(()=>{RIG.chars[id]=j}))
  .catch(e=>{RIG.failed[id]=1;lookFix();throw e});
}
async function rigInit(){
  try{
    [RIG.manifest,RIG.master]=await Promise.all([rigJson("rig/rig/manifest.json"),rigJson("rig/rig/master.json")]);
    const en=Object.values(RIG.manifest.enemies||{}).flat();
    await Promise.allSettled([...new Set([...Object.values(RIG_DEFAULT),...en].filter(Boolean))].map(rigLoad)); // allSettled: a failed enemy only drops that enemy
    const full=G.hp>=stats.maxHp;gearOn=true;lookFix();renderLook();if(full)G.hp=stats.maxHp;RIG.ready=true;showChapterLoot(); // worn gear can raise max HP once the manifest is known
  }catch(e){RIG.ready=false;RIG.broken=true;console.warn("rig unavailable, nothing drawn",e)}
}
// High-detail layers for the exposed part of one colossal creature (rig.json "close"). Decoded only for the current and
// next phase, within master.close_budget_mb, and released with the encounter. Anything missing falls back to parts/.
const CLOSE={key:"",rig:"",held:{}};
// Damage stays visible in the reveal, so a defeated creature keeps its last phase.
const rigPhase=e=>e.colossal?.[(e.revealTime!=null?e.colossal.length:e.phase)-1];
function closeWanted(c,phases){
  const want=[];let room=RIG.master.close_budget_mb*2**20;
  for(const phase of phases)for(const slot of phase?c.draw_order:[]){
    if(phase.omit?.includes(slot))continue;
    const part=phase.swap?.[slot]||slot;
    for(const [k,v] of Object.entries(c.close)){
      if((v.over||k)!==part||want.includes(k))continue;
      const [w,h]=v.size||c.parts[k].size,bytes=w*h*v.scale**2*4;
      if(bytes<=room){want.push(k);room-=bytes}
    }
  }
  return want;
}
function closeSync(e){
  const c=e&&RIG.chars[e.rig],key=c?.close?e.rig+" "+e.phase:"";
  if(key===CLOSE.key)return;
  const want=key?closeWanted(c,[e.colossal[e.phase-1],e.colossal[e.phase]]):[];
  for(const [k,layer] of Object.entries(CLOSE.held))if(CLOSE.rig!==e?.rig||!want.includes(k)){
    layer.stop.abort();layer.im?.close();delete CLOSE.held[k];
  }
  CLOSE.key=key;CLOSE.rig=key&&e.rig;
  for(const k of want){
    if(CLOSE.held[k])continue;
    const layer=CLOSE.held[k]={stop:new AbortController()};
    fetch("rig/characters/"+e.rig+"/close/"+k+".png",{signal:layer.stop.signal,cache:BUST?"reload":"default"})
      .then(r=>{if(!r.ok)throw new Error(r.status);return r.blob()}).then(b=>createImageBitmap(b))
      .then(im=>{if(CLOSE.held[k]===layer)layer.im=im;else im.close()}) // the phase may have ended while decoding
      .catch(()=>{});
  }
}
// Transform + source image for every layer of a loadout, in draw order. null if a needed character is not loaded yet.
function rigLayers(L,o){
  const m=RIG.master,c=RIG.chars[L.body];if(!m||!c)return null;
  const clip=m.clips[o.clip],amp=o.pose??(clip?Math.sin(2*Math.PI*(o.t||0)/clip.seconds):0);
  const hidden=o.armed===false?m.states.unarmed:[],face=o.face||"open",wid=L.weapon||null;
  for(const id of new Set(Object.values(L)))if(id&&!RIG.chars[id])return null;
  const bone=(k,M)=>{
    if(c.motion){
      for(const [x,y,b] of RigDetail.chain(c,k)){
        const [turn=0,jx=0,jy=0,grow=0]=o.joints?.[b]||[];
        M.translateSelf(x+jx,y+jy).rotateSelf(RigDetail.angle(c,b,at)+turn).scaleSelf(1+grow);
      }
      return;
    }
    const b=m.bones[k],p=b.parent,[x,y]=c.bones[k],q=p?c.bones[p]:[0,0];
    if(p)bone(p,M);
    const strength=o.clip==="strike"&&o.style==="arrow" ? .08 : o.clip==="strike"&&o.style==="spell" ? .42 : 1;
    M.translateSelf(x-q[0],y-q[1]).rotateSelf(strength*amp*(clip?.amplitude_deg[k]||0));
  };
  const held=!hidden.includes("weapon")&&wid&&RIG.chars[wid].parts.weapon&&c.parts.hand_grip;
  const out=[];
  const at={...o,amp,wind:.45};
  for(let slot of c.motion?RigDetail.order(c,at):m.draw_order){
    if(hidden.includes(slot)||RIG.chars[L.helmet]?.full_face&&["head","face","accessory"].includes(slot))continue;
    if(held&&slot==="hand_right")slot="hand_grip";
    const src=c.motion?L.body:/^(pauldron_|greave_|mantle$)/.test(slot)?L.armour:slot==="face"?L.head:["head","weapon","shield","helmet","armour","accessory"].includes(slot)?L[slot]:L.body;
    if(!src||o.omit?.includes(slot))continue;
    if(o.only&&!o.only.includes(slot==="face"?"head":/^(pauldron_|greave_|mantle$)/.test(slot)?"armour":["head","weapon","shield","helmet","armour","accessory"].includes(slot)?slot:"body"))continue;
    if(slot==="accessory"&&RIG.chars[src].crest_requires_helmet&&!L.helmet)continue;
    const swap=o.swap?.[slot],shown=RIG.chars[src].parts[swap]?swap:slot;
    for(const [k,v] of Object.entries(RIG.chars[src].parts)){
      if(k!==shown&&!(slot==="face"&&k.startsWith("face_"+face+"_")))continue;
      const M=new DOMMatrix();bone(v.bone,M);
      if(c.tension?.[k])M.multiplySelf(RigDetail.tension(c,k,at));
      if(o.flex?.[v.bone])M.scaleSelf(...o.flex[v.bone]);
      if(c.acts)M.scaleSelf(RigDetail.swell(c,v.bone,at));
      if(k==="mantle"&&src==="primordial_giant"&&o.orbit)
        M.translateSelf(9*Math.sin(2*o.orbit),6*Math.cos(2*o.orbit));
      if(k==="mantle"&&RIG.chars[src].flight)M.rotateSelf(7*(o.flap||0));
      M.rotateSelf(k==="hand_grip"?v.rotation+(c.parts.weapon?.rotation??RIG.chars[wid].parts.weapon.rotation):k==="weapon"?(c.parts[k]?.rotation??v.rotation):v.rotation);
      if(k.startsWith("hand_")){
        const [w,h]=v.size.map(n=>Math.round(n*2*m.hand_scale)/2);
        M.translateSelf((v.size[0]-w)/2,(v.size[1]-h)/2);
        out.push([RIG.imgs[src+"/"+k],{...v,size:[w,h]},M]);
      }else{
        const im=o.close?.[k]?.im;
        out.push([im||RIG.imgs[src+"/"+k],im?{...v,...c.close[k]}:v,M]);
        if(o.close)for(const [n,d] of Object.entries(c.close))if(d.over===k&&o.close[n]?.im)out.push([o.close[n].im,d,M]);
      }
      if(o.detailed)RigDetail.attach(out,c,k,M,o.clip,o.t,amp);
    }
  }
  return out;
}
// [l,t,r,b] in logical units (union of layer corners and the master canvas), so long weapons or wide helmets are not clipped.
function rigExtent(L,o){
  const ly=rigLayers(L,{clip:"idle",t:0,...o});if(!ly)return null;
  let [x,y]=o&&o.only?[1e9,1e9]:[0,0],[r,b]=o&&o.only?[-1e9,-1e9]:RIG.master.canvas; // parts-only thumbnails fit the parts, not the whole canvas
  for(const [,v,M] of ly)for(const i of [0,v.size[0]])for(const j of [0,v.size[1]]){
    const p=M.transformPoint(new DOMPoint(i-v.anchor[0],j-v.anchor[1]));
    x=Math.min(x,Math.floor(p.x)-1);y=Math.min(y,Math.floor(p.y)-1);r=Math.max(r,Math.ceil(p.x)+1);b=Math.max(b,Math.ceil(p.y)+1);
  }
  return [x,y,r,b];
}
// A part recoloured to one hue with its own shading kept, made once. A canvas filter would do this on every frame, and older
// iPhones have none. The cache holds the parts in play and starts over when a road's worth has piled up.
const TINTS=new Map(),TINT_MAX=400;
function tintedPart(im,col){
  let t=TINTS.get(im);
  if(t?.col===col)return t.cv;
  if(TINTS.size>=TINT_MAX)TINTS.clear();
  const cv=document.createElement("canvas"),c=cv.getContext("2d"),w=cv.width=im.naturalWidth||im.width,h=cv.height=im.naturalHeight||im.height;
  c.drawImage(im,0,0);
  c.globalCompositeOperation="color";c.globalAlpha=.7;c.fillStyle=col;c.fillRect(0,0,w,h);
  c.globalCompositeOperation="destination-in";c.globalAlpha=1;c.drawImage(im,0,0);
  TINTS.set(im,{col,cv});
  return cv;
}
// Ground point at (x,y); 1 logical unit = scale px. Returns false (draws nothing) until the loadout's art is loaded.
function rigDraw(c,x,y,scale,L,o){
  o=o||{};
  if(L.body===CLOSE.rig){ // only where the ordinary texture would be enlarged
    const m=c.getTransform();
    if(Math.hypot(m.a,m.b)*scale>RIG.master.texture_scale)o={...o,close:CLOSE.held};
  }
  const ly=rigLayers(L,o);
  if(!ly){for(const id of new Set(Object.values(L)))if(id&&!RIG.chars[id]&&!RIG.failed[id])rigLoad(id).catch(()=>{});return false}
  const g=RIG.master.ground;
  c.save();if(o.filter)c.filter=o.filter;c.translate(x,y);c.scale(o.flip?-scale:scale,scale);c.translate(-g[0],-g[1]);
  for(const [im,v,M] of ly){
    c.save();c.transform(M.a,M.b,M.c,M.d,M.e,M.f);
    if(o.weaponTip&&im===RIG.imgs[L.weapon+"/weapon"]){
      o.weaponTip(c.getTransform().transformPoint(new DOMPoint(...weaponEnd(v))));
    }
    c.drawImage(o.tint?tintedPart(im,o.tint):im,-v.anchor[0],-v.anchor[1],v.size[0],v.size[1]);if(v.bone)o.onPart?.(v.bone,c);c.restore();
  }
  c.restore();return true;
}
const RIG_K=0.75; // rig logical units -> screen px; tuned so the samurai is about 125px tall on screen
