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
  return RIG.loading[id]=rigJson(dir+"rig.json").then(j=>Promise.all(Object.keys(j.parts).map(k=>new Promise((res,rej)=>{
    const im=new Image();im.onload=()=>res();im.onerror=()=>rej(new Error(id+"/"+k));
    const u=dir+"parts/"+k+".png";RIG.imgs[id+"/"+k]=im;
    if(BUST)rigUrl(u).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>{im.src=URL.createObjectURL(b)}).catch(()=>{im.src=u}); // refetched under its normal URL, shown from the blob
    else im.src=u;
  }))).then(()=>{RIG.chars[id]=j}))
  .catch(e=>{RIG.failed[id]=1;lookFix();throw e});
}
async function rigInit(){
  try{
    [RIG.manifest,RIG.master]=await Promise.all([rigJson("rig/rig/manifest.json"),rigJson("rig/rig/master.json")]);
    const en=Object.values(RIG.manifest.enemies||{}).flat();
    await Promise.allSettled([...new Set([...Object.values(RIG_DEFAULT),...en].filter(Boolean))].map(rigLoad)); // allSettled: a failed enemy only drops that enemy
    const full=G.hp>=stats.maxHp;gearOn=true;lookFix();renderLook();if(full)G.hp=stats.maxHp;RIG.ready=true;showChapterLoot(); // worn gear can raise max HP once the manifest is known
  }catch(e){RIG.ready=false;console.warn("rig unavailable, nothing drawn",e)}
}
// Transform + source image for every layer of a loadout, in draw order. null if a needed character is not loaded yet.
function rigLayers(L,o){
  const m=RIG.master,c=RIG.chars[L.body];if(!m||!c)return null;
  const clip=m.clips[o.clip],amp=o.pose??(clip?Math.sin(2*Math.PI*(o.t||0)/clip.seconds):0);
  const hidden=o.armed===false?m.states.unarmed:[],face=o.face||"open",wid=L.weapon||null;
  for(const id of new Set(Object.values(L)))if(id&&!RIG.chars[id])return null;
  const bone=(k,M)=>{
    if(c.motion){
      const [x,y]=c.bones[k],angle=c.motion[k][["idle","walk","strike"].indexOf(o.clip)]||0;
      if(o.unwind&&k==="tail"){M.translateSelf(x,y).rotateSelf(-26*o.unwind);return}
      if(k===o.restBone){M.translateSelf(x,y);return}
      const preparing=o.clip==="strike"&&amp<0&&c.prepare?.[k]!=null;
      const pose=o.detailed?RigDetail.motion(k,o.clip,o.t,amp):amp;
      M.translateSelf(x,y).rotateSelf(preparing ? c.prepare[k]*(-amp/.45) : pose*angle);return;
    }
    const b=m.bones[k],p=b.parent,[x,y]=c.bones[k],q=p?c.bones[p]:[0,0];
    if(p)bone(p,M);
    const strength=o.clip==="strike"&&o.style==="arrow" ? .08 : o.clip==="strike"&&o.style==="spell" ? .42 : 1;
    M.translateSelf(x-q[0],y-q[1]).rotateSelf(strength*amp*(clip?.amplitude_deg[k]||0));
  };
  const held=!hidden.includes("weapon")&&wid&&RIG.chars[wid].parts.weapon&&c.parts.hand_grip;
  const out=[];
  for(let slot of c.draw_order||m.draw_order){
    if(hidden.includes(slot)||RIG.chars[L.helmet]?.full_face&&["head","face","accessory"].includes(slot))continue;
    if(held&&slot==="hand_right")slot="hand_grip";
    const src=c.motion?L.body:/^(pauldron_|greave_|mantle$)/.test(slot)?L.armour:slot==="face"?L.head:["head","weapon","shield","helmet","armour","accessory"].includes(slot)?L[slot]:L.body;
    if(!src||o.omit?.includes(slot))continue;
    if(o.only&&!o.only.includes(slot==="face"?"head":/^(pauldron_|greave_|mantle$)/.test(slot)?"armour":["head","weapon","shield","helmet","armour","accessory"].includes(slot)?slot:"body"))continue;
    if(slot==="accessory"&&RIG.chars[src].crest_requires_helmet&&!L.helmet)continue;
    for(const [k,v] of Object.entries(RIG.chars[src].parts)){
      if(k!==slot&&!(slot==="face"&&k.startsWith("face_"+face+"_")))continue;
      const M=new DOMMatrix();bone(v.bone,M);
      if(k==="mantle"&&src==="primordial_giant"&&o.orbit)
        M.translateSelf(9*Math.sin(2*o.orbit),6*Math.cos(2*o.orbit));
      if(k==="mantle"&&RIG.chars[src].flight)M.rotateSelf(7*(o.flap||0));
      M.rotateSelf(k==="hand_grip"?v.rotation+(c.parts.weapon?.rotation??RIG.chars[wid].parts.weapon.rotation):k==="weapon"?(c.parts[k]?.rotation??v.rotation):v.rotation);
      if(k.startsWith("hand_")){
        const [w,h]=v.size.map(n=>Math.round(n*2*m.hand_scale)/2);
        M.translateSelf((v.size[0]-w)/2,(v.size[1]-h)/2);
        out.push([RIG.imgs[src+"/"+k],{...v,size:[w,h]},M]);
      }else out.push([RIG.imgs[src+"/"+k],v,M]);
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
// Ground point at (x,y); 1 logical unit = scale px. Returns false (draws nothing) until the loadout's art is loaded.
function rigDraw(c,x,y,scale,L,o){
  o=o||{};const ly=rigLayers(L,o);
  if(!ly){for(const id of new Set(Object.values(L)))if(id&&!RIG.chars[id]&&!RIG.failed[id])rigLoad(id).catch(()=>{});return false}
  const g=RIG.master.ground;
  c.save();if(o.filter)c.filter=o.filter;c.translate(x,y);c.scale(o.flip?-scale:scale,scale);c.translate(-g[0],-g[1]);
  for(const [im,v,M] of ly){
    c.save();c.transform(M.a,M.b,M.c,M.d,M.e,M.f);
    if(o.weaponTip&&im===RIG.imgs[L.weapon+"/weapon"]){
      const tipX=v.anchor[0]>v.size[0]/2?-v.anchor[0]:v.size[0]-v.anchor[0];
      o.weaponTip(c.getTransform().transformPoint(new DOMPoint(tipX,0)));
    }
    c.drawImage(im,-v.anchor[0],-v.anchor[1],v.size[0],v.size[1]);c.restore();
  }
  c.restore();return true;
}
const RIG_K=0.75; // rig logical units -> screen px; tuned so the samurai is about 125px tall on screen
