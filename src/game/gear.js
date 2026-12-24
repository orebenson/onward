"use strict";

/* ============ UI: look ============ */
// Every region up to the World boss chapter opens at least one by the mini-boss before its gate boss (REG-21).
const RARES={rift_splitter:250,astral_oracle:350,gatebreaker:1000,tide_empress:3000,starfall_glaive:5000,sunfire_archon:8000,glacier_tomb:11000,
  aether_seraph:12000,noonfall:14000,caldera_regent:17000,obsidian_revenant:20000,ivory_ascendant:23000};
const LOOK_SLOTS=[["weapon","Weapon"],["shield","Shield"],["helmet","Helmet"],["armour","Armour"],["body","Body"]];
const LOOK_OPT=["weapon","shield","helmet","armour"];
// Gear drops from kills. Bodies and their own default kits are free; everything else is earned. Distance only decides when a piece
// can enter the drop pool: RARES have their own distance (boss drops). The rest open in manifest order, each slot spread evenly over the
// 1 km areas of the regions, so every area brings about six pieces (placeholder pacing).
const GEAR_DROP=.12,GEAR_PITY=10,GEAR_AREAS=25;
const gearFree=(s,id)=>s==="body"||RIG.manifest.slots.body.includes(id);
const locked=(s,id)=>!gearFree(s,id)&&!S.own[s+"|"+id];
const buried=(s,id)=>!gearFree(s,id)&&S.graves.some(g=>g.gear.includes(s+"|"+id)); // owned, but lying in a grave
// Independent piece IDs. A family is registered before its block is released.
// Each entry specifies world (1..8), ordinal within its slot, tier and release status.
const CHAPTER_GEAR={
  "armour|rootbound":{world:3,ordinal:1,tier:4,released:true,foreshadow:true},
  "armour|mosswing":{world:3,ordinal:2,tier:5,released:true,foreshadow:true},
  "armour|fault_knight":{world:3,ordinal:3,tier:6,released:true,foreshadow:true},
  "armour|cloudpeak":{world:3,ordinal:4,tier:6,released:true},
  "armour|earthshaker":{world:3,ordinal:5,tier:7,released:true},
  "armour|living_fortress":{world:3,ordinal:6,tier:8,released:true},
  "armour|deepwatch":{world:5,ordinal:1,tier:4,released:true,foreshadow:true},
  "armour|voidwalker":{world:5,ordinal:2,tier:5,released:true,foreshadow:true},
  "armour|leviathan":{world:5,ordinal:3,tier:6,released:true,foreshadow:true},
  "armour|abyssal":{world:5,ordinal:4,tier:6,released:true},
  "armour|trench_warden":{world:5,ordinal:5,tier:7,released:true},
  "armour|void_sovereign":{world:5,ordinal:6,tier:8,released:true},
  "weapon|reef_hook":{world:5,ordinal:1,tier:4,released:true,foreshadow:true},
  "weapon|trench_fork":{world:5,ordinal:2,tier:6,released:true},
  "weapon|undertow_axe":{world:5,ordinal:3,tier:7,released:true},
  "weapon|guard_sword":{world:4,ordinal:1,tier:4,released:true,foreshadow:true},
  "weapon|regent_halberd":{world:4,ordinal:2,tier:6,released:true},
  "weapon|crown_splitter":{world:4,ordinal:3,tier:7,released:true},
  "armour|crown_guard":{world:4,ordinal:1,tier:4,released:true,foreshadow:true},
  "armour|bannerlord":{world:4,ordinal:2,tier:5,released:true,foreshadow:true},
  "armour|thousand_blades":{world:4,ordinal:3,tier:6,released:true,foreshadow:true},
  "armour|undying_king":{world:4,ordinal:4,tier:6,released:true},
  "armour|royal_ascendant":{world:4,ordinal:5,tier:7,released:true},
  "armour|last_dynasty":{world:4,ordinal:6,tier:8,released:true},
  "weapon|bark_maul":{world:3,ordinal:1,tier:4,released:true,foreshadow:true},
  "weapon|thorn_spear":{world:3,ordinal:2,tier:6,released:true},
  "weapon|summit_edge":{world:3,ordinal:3,tier:7,released:true},
  "armour|feathercoil":{world:2,ordinal:1,tier:4,released:true,foreshadow:true},
  "armour|scaleguard":{world:2,ordinal:2,tier:5,released:true,foreshadow:true},
  "armour|gale_viper":{world:2,ordinal:3,tier:6,released:true,foreshadow:true},
  "armour|coil_knight":{world:2,ordinal:4,tier:6,released:true},
  "armour|sky_leviathan":{world:2,ordinal:5,tier:7,released:true},
  "armour|ouroboros":{world:2,ordinal:6,tier:8,released:true},
  "weapon|scale_knife":{world:2,ordinal:1,tier:4,released:true,foreshadow:true},
  "weapon|fang_pike":{world:2,ordinal:2,tier:6,released:true},
  "weapon|coil_saber":{world:2,ordinal:3,tier:7,released:true},
  "armour|titan":{world:1,ordinal:1,tier:4,released:true,foreshadow:true},
  "armour|ancient_titan":{world:1,ordinal:2,tier:5,released:true,foreshadow:true},
  "armour|runic_ascendant":{world:1,ordinal:3,tier:6,released:true,foreshadow:true},
  "armour|stonewing":{world:1,ordinal:4,tier:6,released:true},
  "armour|worldbreaker":{world:1,ordinal:5,tier:7,released:true},
  "armour|primordial_giant":{world:1,ordinal:6,tier:8,released:true},
  "weapon|quarry_blade":{world:1,ordinal:1,tier:4,released:true,foreshadow:true},
  "weapon|pillar_lance":{world:1,ordinal:2,tier:6,released:true},
  "weapon|fault_axe":{world:1,ordinal:3,tier:7,released:true}
};
const chapterPiece=(slot,id)=>CHAPTER_GEAR[slot+"|"+id];
let GATE=null,GEAR_RANK=null; // rank is the place in the slot's order, which sets the rarity
function gate(s,id){
  if(!GATE){GATE={};GEAR_RANK={};for(const sl of LOOK_OPT){
    const ids=[...RIG.manifest.slots[sl]||[]].sort().filter(g=>!gearFree(sl,g)&&!chapterPiece(sl,g)),plain=ids.filter(g=>!Object.hasOwn(RARES,g));
    for(const g of ids)GATE[sl+"|"+g]=RARES[g];
    plain.forEach((g,i)=>{GATE[sl+"|"+g]=1000*Math.floor(i*GEAR_AREAS/plain.length);GEAR_RANK[sl+"|"+g]=i});
  }}
  return chapterPiece(s,id)?Infinity:GATE[s+"|"+id]??0; // after the fill: a save wearing a chapter piece asks for its rank first
}
// Gear stats (owner, 2026-12-19): weapon, armour, helmet and shield pieces each have a rarity and 1 to 3 stats from the
// stat tree's own effects. Rarity follows the order pieces unlock in (boss rares are Legendary); which stats a piece has
// is fixed per piece (picked from its slot's pool by a hash of its id), so a piece always means the same thing.
const RARITY=[{n:"Common",c:"#c9b79a",m:1,k:1},{n:"Rare",c:"#5aaeff",m:1.6,k:2},{n:"Epic",c:"#c07bff",m:2.3,k:2},{n:"Legendary",c:"#ffb43a",m:3.2,k:3},
  {n:"Mythical",c:"#4debd9",m:3.5,k:3},
  {n:"Ascended",c:"#94eb62",m:3.8,k:3},
  {n:"Divine",c:"#fff3b0",m:4.1,k:3},
  {n:"Primordial",c:"#ff785d",m:4.4,k:3},
  {n:"Transcendent",c:"#ff94d9",m:4.7,k:3}];
const GEAR_POOL={weapon:[["dmgP",.06],["crit",.03],["critX",.15],["fin",.08],["leech",.02]],armour:[["hpP",.08],["guard",.04],["regen",.002]],
  helmet:[["crit",.02],["guard",.03],["xp",.06],["move",.04]],shield:[["guard",.05],["hpP",.06],["regen",.002]]};
const GEAR_CHIP={dmgP:"DMG",crit:"CRIT",critX:"CRIT DMG",fin:"FINISHER",leech:"LEECH",hpP:"HP",guard:"GUARD",regen:"REGEN",xp:"XP",move:"COOLDOWN"};
const gearCache={};
let gearOn=false;
function gearStats(slot,id){
  const key=slot+"|"+id;if(gearCache[key])return gearCache[key];
  const pool=GEAR_POOL[slot];if(!pool||!id||!RIG.manifest)return null;
  const piece=chapterPiece(slot,id);
  const own=RIG.manifest.gear_stats?.[id]; // authored in equipment/<id>/rig.json "stats": {rarity, fx}; else picked below
  if(!piece&&own){const r=Math.max(0,RARITY.findIndex(q=>q.n===own.rarity));return gearCache[key]={r,fx:{...own.fx}}}
  gate(slot,id); // fills GEAR_RANK
  const n=GEAR_RANK[key]??0,r=piece?.tier??(Object.hasOwn(RARES,id)?3:n<2?0:n<8?1:2),R=RARITY[r];
  let h=0;for(const ch of key)h=(h*31+ch.charCodeAt(0))>>>0;
  const left=[...pool],fx={};
  for(let i=0;i<Math.min(R.k,piece?pool.length:left.length);i++){const[k,v]=left.splice(h%left.length,1)[0];h=Math.floor(h/7)+13*i;fx[k]=v*R.m}
  if(slot==="armour"&&id==="titan")fx.hpP+=.06;
  if(slot==="armour"&&id==="ancient_titan")fx.guard+=.025;
  if(slot==="armour"&&id==="rootbound")fx.regen+=.003;
  return gearCache[key]={r,fx};
}
function gearFx(){
  const t={};if(!gearOn||!S.look)return t;
  for(const slot in GEAR_POOL){const st=gearStats(slot,S.look[slot]);if(st)for(const k in st.fx)t[k]=(t[k]||0)+st.fx[k]}
  return t;
}
// Card compare against what is worn: how many stats go up and down if this piece is put on.
function cmpLabel(gs,worn){
  const a=gs.fx,b=worn?worn.fx:{};let up=0,dn=0;
  for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const d=(a[k]||0)-(b[k]||0);if(d>1e-9)up++;else if(d<-1e-9)dn++}
  return up||dn?`<small class="cmp">${up?`<i class="up">▲${up}</i>`:""}${dn?`<i class="dn">▼${dn}</i>`:""}</small>`:"";
}
const chipText=(k,v)=>"+"+(k==="regen"?+(v*100).toFixed(1):Math.round(v*100))+"% "+GEAR_CHIP[k];
const OPENING_WEAPON="thorn_lance";
function openingReward(e){
  if(e.boss||e.elite||Math.max(S.best||0,G.dist)>=250||S.openingKills>=2||!locked("weapon",OPENING_WEAPON))return false;
  if(!RIG.manifest.slots.weapon.includes(OPENING_WEAPON)||RIG.failed[OPENING_WEAPON])return false;
  S.openingKills=(S.openingKills||0)+1;
  impactFrame("blade",e.x,GY-50*Math.min(e.size,1.6));
  if(S.openingKills===2)awardGear("weapon",OPENING_WEAPON);
  else save();
  return true;
}
// The first family shows up 2.5 km before the chapter. A hero who already won in it keeps seeing it wherever they stand.
const FORESHADOW_FROM=23000,foreshadowed=()=>S.chapter.cleared>0||Math.max(S.best||0,G.dist)>=FORESHADOW_FROM;
function chapterVisible(slot,id){
  const piece=chapterPiece(slot,id);
  if(!piece)return true;
  if(!piece.released||practice)return false;
  if(!locked(slot,id))return true;
  if(piece.foreshadow)return piece.world===1?foreshadowed():S.chapter.cleared>=(piece.world-1)*4;
  return S.chapter.cleared>=piece.world*4;
}
function dropGear(boss,x=HX+120){
  const best=Math.max(S.best||0,G.dist),pool=[];
  for(const s of LOOK_OPT)for(const id of RIG.manifest.slots[s]||[])if(locked(s,id)&&!RIG.failed[id]&&(gate(s,id)<=best||chapterPiece(s,id)?.foreshadow&&chapterVisible(s,id))&&!G.loot.some(l=>l.s===s&&l.id===id))pool.push([s,id]);
  // rare pieces only come from bosses, and a boss prefers one
  const rare=pool.filter(([,id])=>Object.hasOwn(RARES,id)),pick=boss&&rare.length?rare:pool.filter(([,id])=>!Object.hasOwn(RARES,id));
  const p=pick.length?pick:boss?pool:[];if(!p.length)return;
  const[s,id]=p[Math.floor(Math.random()*p.length)];
  lootSpawn(s,id,x,boss);
}
// Ground drops (plan step 3, owner: Borderlands style): the piece pops out of the foe, lands with a rarity light column, then
// magnets to the hero and is awarded on pickup. Nothing changes in the drop rules or the save; the award is just delayed
// by about a second. Pending pieces are awarded at once on death or page close, so a drop is never lost.
function lootSpawn(s,id,x,boss){
  const img=new Image();img.dataset.slot=s;img.dataset.id=id;lookDrawIcon(img);
  const r=gearStats(s,id)?.r??0;
  G.pity=0; // the roll is spent; the piece is excluded from the pool while it lies on the ground
  G.loot.push({s,id,img,x,y:GY-40,vx:rnd(-30,50),t:0,col:RARITY[r].c,r,big:!!boss});
}
function lootUpdate(dt){
  const sp=G.walk?WALK*stats.walk:0;
  for(const l of G.loot){
    l.t+=dt;l.x-=sp*dt;
    if(l.t<.5){const q=l.t/.5;l.x+=l.vx*dt;l.y=GY-8-70*Math.sin(Math.PI*q)*(l.big?1.3:1)}
    else if(l.t<.9)l.y=GY-8;
    else{ // magnet: accelerates toward the hero's chest
      const k=Math.min(1,dt*(5+(l.t-.9)*14)),tx=G.hx+10,ty=GY-heroLift()-45;
      l.x+=(tx-l.x)*k;l.y+=(ty-l.y)*k;
      if(Math.hypot(tx-l.x,ty-l.y)<14){l.done=true;lootGet(l)}
    }
  }
  G.loot=G.loot.filter(l=>!l.done);
}
function lootGet(l){
  if(l.receipt){
    S.chapter.pickups=S.chapter.pickups.filter(k=>k!==l.receipt);
    save();
  }else awardGear(l.s,l.id);
  floatText(G.hx,GY-heroLift()-110,l.id.replaceAll("_"," ").toUpperCase(),l.col,true);burst(G.hx+10,GY-heroLift()-45,l.col,14);
}
function lootFlush(){const a=G.loot;G.loot=[];for(const l of a)if(!l.receipt)awardGear(l.s,l.id)}
addEventListener("pagehide",lootFlush);
function drawLoot(c){
  for(const l of G.loot){
    const on=l.t>=.5?Math.min(1,(l.t-.5)*4):0,magnet=l.t>=.9;
    c.save();c.translate(l.x,l.y);
    if(l.r>=4&&on>0&&!magnet){
      // One through five rays distinguish the new drops without relying on hue.
      c.save();c.strokeStyle=l.col;c.lineWidth=2;
      c.globalAlpha=reducedEffects?.8:on;
      for(let i=0;i<l.r-3;i++){
        const dx=i-(l.r-4)/2,h=(reducedEffects?66:88+l.r*9)-Math.abs(dx)*12;
        c.beginPath();c.moveTo(dx*5,-14);c.lineTo(dx*13,-h);c.stroke();
      }
      c.restore();
    }
    if(!reducedEffects&&on>0&&!magnet){ // light column rising from the ground, brighter for rarer pieces
      c.globalCompositeOperation="lighter";const h=60+l.r*25,g=c.createLinearGradient(0,0,0,-h);
      g.addColorStop(0,l.col);g.addColorStop(1,"#0000");c.globalAlpha=Math.min(.9,.35+.1*l.r)*on*(.8+.2*Math.sin(G.t*6));c.fillStyle=g;c.fillRect(-9-l.r*2,-h,18+l.r*4,h+8);
      c.globalAlpha=.5*on;c.beginPath();c.ellipse(0,8,16,5,0,0,TAU);c.fill();c.globalCompositeOperation="source-over";
    }
    const bob=l.r>=4&&reducedEffects?-10:l.t>=.5&&!magnet?Math.sin(G.t*5+l.x)*2.5-10:0,sz=44*(magnet?Math.max(.4,1-(l.t-.9)*.8):1);
    // The piece itself, no frame: a rarity-coloured glow follows the art's outline.
    c.globalAlpha=1;if(!reducedEffects){c.shadowColor=l.col;c.shadowBlur=14}
    if(l.img.complete&&l.img.naturalWidth){const w=sz*1.1,h=w*156/132;c.drawImage(l.img,-w/2,bob-h/2,w,h)}
    c.restore();
  }
}
function awardGear(s,id){
  if(!locked(s,id))return;
  S.own[s+"|"+id]=1;S.fresh[s+"|"+id]=1;G.pity=0;save();renderLook();
  toast("New "+s+" • "+id.replaceAll("_"," "),Object.hasOwn(RARES,id)?"#ffdc92":"#fff");sfx("crit");
}
// Unknown or failed ids fall back to the default (or none) so a stale save never leaves the player with a missing look.
function lookSanitize(L){
  const man=RIG.manifest.slots,o={};
  for(const s in RIG_DEFAULT){
    if(s==="accessory"){o[s]=null;continue} // no accessory picker: clear any earlier saved pick
    const ok=id=>typeof id==="string"&&!!man[s]&&man[s].includes(id)&&!locked(s,id)&&!buried(s,id)&&!RIG.failed[id],raw=L&&typeof L==="object"?L[s]:undefined;
    const v=typeof raw==="string"?raw.replace(/^\d+_/,""):raw;
    o[s]=v===null&&LOOK_OPT.includes(s)?null:ok(v)?v:ok(RIG_DEFAULT[s])?RIG_DEFAULT[s]:null;
  }
  o.head=o.body; // head and body are one pick (the character); no mixing
  return o;
}
function lookFix(){
  if(!RIG.manifest)return;
  const a=JSON.stringify(S.look);S.look=lookSanitize(S.look);
  if(JSON.stringify(S.look)!==a){save();renderLook()}
}
const SETBACK=200; // metres a death costs (owner, 2026-12-23)
// Moves the worn gear into a grave and the hero back SETBACK in one save. Free kit pieces stay on, so a starter-only hero leaves
// no grave. Each emptied slot takes the last piece swapped out of it, else the starter gear. Returns the new grave, if any.
// Call it before the lane is cleared: a death to a boss, or to a foe
// just past a crossing whose boss is still due, is marked at the crossing, which the hero reaches before the boss.
function buryGear(){
  if(practice)return;
  const at=Math.min(G.dist,G.enemies.some(e=>e.boss)?S.chapter.pending||Math.floor(G.dist/500)*500:G.nextBoss);
  const slots=LOOK_OPT.filter(s=>S.look[s]&&!gearFree(s,S.look[s]));
  let grave;
  if(slots.length){
    S.graves.push(grave={id:++S.graveId,dist:at,gear:slots.map(s=>s+"|"+S.look[s])});
    S.look=lookSanitize({...S.look,...Object.fromEntries(slots.map(s=>[s,S.backup[s]||undefined]))});
  }
  S.dist=G.dist=Math.max(0,at-SETBACK);
  save();renderLook();
  return grave;
}
// Opens every grave the hero has reached, in one save. Dropping the grave is what returns the gear, so nothing can be paid
// twice. The backup stays on; recovered pieces are marked NEW in GEAR so the player chooses when to put them back on.
function recoverGraves(){
  const found=S.graves.filter(g=>g.dist<=G.dist);
  if(practice||!found.length)return;
  S.graves=S.graves.filter(g=>g.dist>G.dist);
  for(const g of found)for(const k of g.gear)S.fresh[k]=1;
  S.dist=safeDist();save();renderLook();
  toast("Gear recovered! Put it back on in GEAR","#ffdc92");G.toastT=4;sfx("crit");
}
const lookIcons={};let lookIO=null;
// Thumbnail loadout: each card shows only the part it changes (body = whole character with head but no weapon/shield, weapon, shield, helmet, armour);
// non-body parts sit on the current body so they get its bones, so they are cached per body.
function lookIconL(slot,id){
  const b=slot==="body"?id:S.look.body,only=slot==="body"?["body","head"]:[slot];
  return{k:[slot,id,slot==="body"?"":b].join("|"),only,L:{body:b,head:slot==="body"?b:null,weapon:null,shield:null,helmet:null,armour:null,accessory:null,
    ...(slot==="accessory"&&RIG.manifest.slots.helmet.includes(id)?{helmet:id}:{}),...(slot==="body"?{}:{[slot]:id})}};
}
function lookDrawIcon(img){
  const{k,L,only}=lookIconL(img.dataset.slot,img.dataset.id);
  if(lookIcons[k]){img.src=lookIcons[k];return}
  Promise.all([...new Set(Object.values(L).filter(Boolean))].map(rigLoad)).then(()=>{
    const o={only:img.dataset.slot==="accessory"&&L.helmet?["helmet","accessory"]:only},e=rigExtent(L,o);if(!e)return;
    const cvs=document.createElement("canvas");cvs.width=132;cvs.height=156;
    const w=e[2]-e[0],h=e[3]-e[1],sc=Math.min(116/w,140/h),g=RIG.master.ground;
    rigDraw(cvs.getContext("2d"),(132-w*sc)/2+(g[0]-e[0])*sc,(156-h*sc)/2+(g[1]-e[1])*sc,sc,L,{clip:"idle",t:0,...o});
    img.src=lookIcons[k]=cvs.toDataURL();
  }).catch(()=>{});
}
function gearBadge(){
  const n=Object.keys(S.fresh).length,t=$("#gearTab");
  t.classList.toggle("nw",n>0&&!t.classList.contains("on"));
  t.innerHTML="GEAR"+(t.classList.contains("nw")?`<span>${n}</span>`:"");
}
function chapterPrice(slot,id){
  const p=chapterPiece(slot,id);
  if(!p?.released||practice||!chapterAvailable(slot+"|"+id))return 0;
  const open=p.world===1?foreshadowed():S.chapter.cleared>=(p.world-1)*4;
  if(!open)return 0;
  if(slot==="weapon")return p.ordinal===1?6:0;
  return slot==="armour"?[0,4,6,8][p.ordinal]||0:0;
}
function buyChapterGear(slot,id){
  const price=chapterPrice(slot,id);
  if(!price||price>S.chapter.marks)return false;
  S.chapter.marks-=price;
  awardGear(slot,id);
  return true;
}
function renderLook(){
  stats=calc();G.hp=Math.min(G.hp,stats.maxHp); // gear changed or became known: its stats count at once
  gearBadge();
  const pg=$("#look");if(!RIG.manifest){return}
  const keep=pg.scrollTop,sl={};pg.querySelectorAll(".strip").forEach(s=>sl[s.dataset.slot]=s.scrollLeft);
  let h="";
  for(const[slot,name]of LOOK_SLOTS){
    const ids=(RIG.manifest.slots[slot]||[]).filter(id=>!RIG.failed[id]&&chapterVisible(slot,id));if(!ids.length)continue;
    const cur=S.look[slot],profiles=slot==="weapon"?WEAPON_COMBAT:slot==="armour"?ARMOUR_COMBAT:null;
    const note=profiles?.[cur]?.note;
    const worn=gearStats(slot,cur),wr=worn?RARITY[worn.r]:null;
    h+=`<div class="grow"><h4>${name}<span>${wr?`<em style="color:${wr.c}">${wr.n}</em> `:""}${cur?cur.replaceAll("_"," ").replace(/\b\w/g,c=>c.toUpperCase()):"None"}</span></h4>${worn?`<p class="gear-stats">${Object.entries(worn.fx).map(([k,v])=>`<b style="border-color:${wr.c}">${chipText(k,v)}</b>`).join("")}</p>`:""}${note?`<p class="gear-note">${note}</p>`:""}<div class="strip" data-slot="${slot}">`;
    if(LOOK_OPT.includes(slot))h+=`<button class="card none ${cur?"":"on"}" data-slot="${slot}" data-id="">✕</button>`;
    ids.sort((a,b)=>locked(slot,a)-locked(slot,b)||gate(slot,a)-gate(slot,b)); // owned first, then locked by distance
    const best=S.best||0;
    for(const id of ids){
      const rare=Object.hasOwn(RARES,id),lk=locked(slot,id),gv=buried(slot,id),g=gate(slot,id),gs=gearStats(slot,id);
      const piece=chapterPiece(slot,id);
      const tier=piece?RARITY[gs.r].n:"";
      const cost=piece?chapterPrice(slot,id):0;
      if(cost){
        const label=id.replaceAll("_"," ");
        h+=`<button class="card st offer ${tier}" style="--rc:${RARITY[gs.r].c}" data-slot="${slot}" data-id="${id}" aria-label="Buy ${label} for ${cost} marks" ${cost>S.chapter.marks?"disabled":""}><img data-slot="${slot}" data-id="${id}" alt="${label}"><b class="tier">${tier}</b><small>W${piece.world} · ${cost} marks</small></button>`;
        continue;
      }
      // a locked card hides its name and design; the label says what it takes (distance, then a boss or a plain drop)
      h+=`<button class="card ${tier} ${rare?"rare":""} ${lk?"lk":""} ${gs?"st":""} ${S.fresh[slot+"|"+id]?"nw":""} ${cur===id?"on":""}" ${lk||gv?"disabled":""} data-slot="${slot}" data-id="${id}"${gs?` style="--rc:${RARITY[gs.r].c}"`:""}${!lk&&profiles?.[id]?.note?` title="${profiles[id].note}"`:""}><img data-slot="${slot}" data-id="${id}" alt="${lk?"locked":id.replaceAll('_',' ')}">${tier?`<b class="tier">${tier}</b>`:""}${lk?`<small>${piece?"W"+piece.world:g>best?g+" m":rare?"BOSS":"DROP"}</small>`:gv?"<small>GRAVE</small>":rare?`<small>${slot==="armour"&&RIG.manifest.flight.includes(id)?"★ FLIGHT":"★ RARE"}</small>`:gs&&cur!==id?cmpLabel(gs,worn):""}</button>`;
    }
    h+="</div>";
    if(!practice&&ids.some(id=>chapterPiece(slot,id)))h+=`<p class="gear-note">Balance · ${S.chapter.marks} marks. Tap an offer to review.</p>`;
    h+="</div>";
  }
  pg.innerHTML=h;pg.scrollTop=keep;pg.querySelectorAll(".strip").forEach(s=>s.scrollLeft=sl[s.dataset.slot]||0);
  if(lookIO)lookIO.disconnect();
  lookIO=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){lookIO.unobserve(en.target);lookDrawIcon(en.target)}}),{rootMargin:"0px 100px"});
  pg.querySelectorAll(".card img").forEach(i=>lookIO.observe(i));
}
$("#look").addEventListener("click",e=>{
  const b=e.target.closest(".card");if(!b||b.disabled)return;
  if(b.classList.contains("offer")){
    const {slot,id}=b.dataset,price=chapterPrice(slot,id);
    if(!price||price>S.chapter.marks)return;
    const st=gearStats(slot,id),details=Object.entries(st.fx).map(([k,v])=>chipText(k,v)).join(" · ");
    if(confirm(`Buy ${id.replaceAll("_"," ")} for ${price} marks?\n${RARITY[st.r].n} · World ${chapterPiece(slot,id).world}\n${details}\nBalance after purchase · ${S.chapter.marks-price}`))buyChapterGear(slot,id);
    return;
  }
  delete S.fresh[b.dataset.slot+"|"+b.dataset.id]; // seeing and tapping a piece clears its NEW
  const old=S.look[b.dataset.slot];
  if(old!==(b.dataset.id||null)){G.form=null;if(old&&LOOK_OPT.includes(b.dataset.slot))S.backup[b.dataset.slot]=old}
  S.look[b.dataset.slot]=b.dataset.id||null;if(b.dataset.slot==="body")S.look.head=S.look.body;save();renderLook();
});

// Touch rows already fling natively; this gives a mouse drag the same release momentum (and stops a drag from picking a card).
let rowDrag=null,fly=0,dragMoved=false;
$("#look").addEventListener("pointerdown",e=>{
  const s=e.target.closest(".strip");if(!s||e.pointerType!=="mouse"||e.button)return;
  cancelAnimationFrame(fly);rowDrag={s,x0:e.clientX,left:s.scrollLeft,lastX:e.clientX,lastT:performance.now(),v:0};dragMoved=false;
});
window.addEventListener("pointermove",e=>{
  if(!rowDrag)return;const now=performance.now(),dt=Math.max(1,now-rowDrag.lastT);
  if(Math.abs(e.clientX-rowDrag.x0)>5)dragMoved=true;
  if(!dragMoved)return;
  rowDrag.s.scrollLeft=rowDrag.left-(e.clientX-rowDrag.x0);
  rowDrag.v=.7*rowDrag.v+.3*(rowDrag.lastX-e.clientX)/dt; // px per ms, smoothed
  rowDrag.lastX=e.clientX;rowDrag.lastT=now;
});
window.addEventListener("pointerup",()=>{
  if(!rowDrag)return;const{s}=rowDrag;let v=performance.now()-rowDrag.lastT>80?0:rowDrag.v;rowDrag=null;
  let prev=performance.now();
  const glide=t=>{const dt=Math.min(32,t-prev);prev=t;s.scrollLeft+=v*dt;v*=Math.exp(-dt/320);
    if(Math.abs(v)>.02&&s.isConnected&&s.scrollLeft>0&&s.scrollLeft<s.scrollWidth-s.clientWidth)fly=requestAnimationFrame(glide)};
  if(Math.abs(v)>.05)fly=requestAnimationFrame(glide);
});
$("#look").addEventListener("click",e=>{if(dragMoved){e.stopPropagation();e.preventDefault();dragMoved=false}},true);

// Bestiary (plan step 6): one card per boss in unlock order. Defeating one in the campaign records it in S.beast (kill count);
// unseen bosses show as black silhouettes with the distance they appear at. Practice never writes it.
const beastIcons={};
function beastBosses(){const m=RIG.manifest;return[...m.enemies.big].filter(id=>RIG.chars[id]&&m.combat[id]&&(!m.combat[id].chapter||CHAPTER_RIGS[m.combat[id].chapter]===id)).sort((a,b)=>m.combat[a].unlock-m.combat[b].unlock)}
function beastIcon(img){
  const id=img.dataset.id;if(beastIcons[id]){img.src=beastIcons[id];return}
  rigLoad(id).then(()=>{
    const L=enemyLoadout({rig:id}),e=rigExtent(L,{});if(!e)return;
    const cvs=document.createElement("canvas");cvs.width=132;cvs.height=96;
    const w=e[2]-e[0],h=e[3]-e[1],sc=Math.min(124/w,90/h),g=RIG.master.ground;
    rigDraw(cvs.getContext("2d"),(132-w*sc)/2+(g[0]-e[0])*sc,(96-h*sc)/2+(g[1]-e[1])*sc,sc,L,{clip:"idle",t:0,detailed:true,pose:Object.values(CHAPTER_RIGS).includes(id)?-1:undefined});
    img.src=beastIcons[id]=cvs.toDataURL();
  }).catch(()=>{});
}
function chapterRecord(id,n){
  const key=Object.keys(CHAPTER_RIGS).find(k=>CHAPTER_RIGS[k]===id);
  if(!key||!n)return "";
  const world=Number(key.slice(1));
  const items=key.startsWith("W")?Object.entries(CHAPTER_GEAR).filter(([,p])=>p.released&&p.world===world):[];
  const signature=items.find(([,p])=>p.ordinal===6);
  let line="";
  if(signature)line=S.own[signature[0]]?"Signature owned" :n>=4?"Signature guaranteed next win":`Signature guaranteed in ${Math.max(1,5-n)} wins or fewer`;
  return `<div class="record"><span>Returns on the endless road</span>
    ${line?`<strong>${line}</strong>`:""}
    ${items.map(([k])=>`<span class="${S.own[k]?"owned":""}">${S.own[k]?"✓":"○"} ${k.split("|")[1].replaceAll("_"," ")}</span>`).join("")}</div>`;
}
function renderBeast(){
  const el=$("#beast");if(!RIG.manifest||!el)return;
  const ids=beastBosses(),got=ids.filter(id=>S.beast[id]).length;
  el.innerHTML=`<div class="bh">BOSSES DEFEATED  ${got} / ${ids.length}</div><div class="bg">`+ids.map(id=>{
    const n=S.beast[id]|0,at=RIG.manifest.combat[id].unlock,m=(at/1000).toFixed(1).replace(/\.0$/,"");
    const region=REGIONS.find(r=>r.bosses[at]===id),where=region?region.name+(at===region.end?" gate":"")+" ·\u00a0"+m+"\u00a0km":"Appears at "+m+" km";
    const record=chapterRecord(id,n);
    const hidden=!n&&Object.values(CHAPTER_RIGS).includes(id);
    return`<div class="bc ${record?"known":""} ${n?"":"lk"}">${hidden?'<div class="mystery">?</div>':`<img data-id="${id}" alt="">`}<b>${n?enemyName(id):"???"}</b><i>${n?"Defeated ×"+n:where}</i>${record}</div>`}).join("")+"</div>";
  el.querySelectorAll("img").forEach(beastIcon);
}
function chapterAvailable(key){
  const [slot,id]=key.split("|");
  return CHAPTER_GEAR[key]?.released&&RIG.manifest.slots[slot]?.includes(id)&&!RIG.failed[id]
    &&locked(slot,id)&&!G.loot.some(l=>l.s===slot&&l.id===id);
}
function chapterReward(e,wins){
  if(practice||!e.chapterKey||e.chapterKey==="legacy")return;
  const c=S.chapter;
  const cycle=e.loop||0; // each loop of the endless road adds a mark to every win
  if(e.chapterKey.startsWith("L")){c.marks+=1+cycle;return}
  const world=Number(e.chapterKey.slice(1));
  c.marks+=3+cycle;
  const family=Object.keys(CHAPTER_GEAR).filter(k=>(world===9||CHAPTER_GEAR[k].world===world)&&chapterAvailable(k));
  const regular=family.filter(k=>CHAPTER_GEAR[k].ordinal!==6);
  const armour=regular.filter(k=>k.startsWith("armour|"));
  const signature=world!==9&&family.find(k=>CHAPTER_GEAR[k].ordinal===6);
  const awards=[];
  if(regular.length)awards.push(pick(wins===1&&armour.length?armour:regular));
  else c.marks++;
  const chance=Math.min(.3,.1+.05*cycle);
  if(signature&&(wins>=5||Math.random()<chance))awards.push(signature);
  // Commit ownership with Bestiary credit. Pickup is only a presentation retry.
  c.pickups=[];
  for(const key of awards){
    S.own[key]=S.fresh[key]=1;
    c.pickups.push(key);
  }
}
function showChapterLoot(){
  if(practice||!S.chapter.pickups.length)return;
  for(const [i,key] of S.chapter.pickups.entries()){
    const [slot,id]=key.split("|");
    if(G.loot.some(l=>l.receipt===key))continue;
    if(!S.own[key]||!chapterPiece(slot,id)?.released||!RIG.manifest.slots[slot]?.includes(id))continue;
    lootSpawn(slot,id,W*.55+70*i,true);
    G.loot.at(-1).receipt=key;
  }
  renderLook();
}
function beastLog(e){
  const first=!S.beast[e.rig];S.beast[e.rig]=(S.beast[e.rig]|0)+1;
  chapterReward(e,S.beast[e.rig]);
  save();
  if(e.chapterKey?.startsWith("W")&&S.chapter.pickups.length)showChapterLoot();
  else if(e.chapterKey)renderLook();
  if(first){toast("BESTIARY: "+enemyName(e.rig),"#ffd95a");G.toastT=3}
  renderBeast();
}
