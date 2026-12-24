"use strict";

/* ============ save/state ============ */
const KEY="onward_v1";
const practice=new URLSearchParams(location.search).get("practice");
let S;
// default hero look (rig character ids); declared here because fresh() runs before the rig section
const RIG_DEFAULT={body:"samurai",head:"samurai",weapon:"samurai",shield:null,helmet:null,armour:null,accessory:null};
// Only victories advance the chapter. Distance alone never awards a milestone.
// The cleared prefix identifies both the next encounter and all prior milestones.
// It follows region 9 (owner, 2026-12-22). Before REG-17 it began at 14.5 km: a save from then keeps its wins, and a boss it
// left standing there is still fought there. The next slot then waits for the chapter's own road.
const CHAPTER_START=25500,OLD_CHAPTER_START=14500,CHAPTER_WORLDS=[1,2,3,4,5,9],CHAPTER_SLOTS=4*CHAPTER_WORLDS.length; // 9 is the finale. 6 to 8 are in the backlog (owner, 2026-12-23)
function chapterState(raw){
  const cleared=Number.isSafeInteger(raw?.cleared)&&raw.cleared>=0?raw.cleared:0;
  const last=raw?.last;
  const at=raw?.pending;
  const marks=Number.isSafeInteger(raw?.marks)&&raw.marks>=0?raw.marks:0;
  const endless=Number.isSafeInteger(raw?.endless)&&raw.endless>=0?raw.endless:0;
  const pickups=Array.isArray(raw?.pickups)?raw.pickups.filter(k=>typeof k==="string").slice(0,2):[];
  const finale=[1,2].includes(raw?.finale)?raw.finale:0; // 1: won, but its ending has not been read to the end. 2: read
  return {cleared,endless,marks,pickups,finale,last:cleared&&Number.isSafeInteger(last)&&last>=OLD_CHAPTER_START&&last%500===0?last:0,pending:Number.isSafeInteger(at)&&at>=OLD_CHAPTER_START&&at%500===0?at:0};
}
// The endless road (owner, 2026-12-23): after the finale the chapter's fights return in order for good. `endless` counts the wins
// there, and chapter.cleared stops at the last first meeting, so a boss added later is met before the loop goes on.
function chapterProgress(){
  const {cleared,endless}=S.chapter,n=chapterLength();
  return cleared<n?{cycle:0,slot:cleared}:{cycle:1+Math.floor(endless/n),slot:endless%n};
}
// Until END-01 the road began again from 0 m in ranks, and `road` held the metres walked before that. Such a hero moves to the
// same metre of the endless road, which is about as strong, and to the fight that belongs to its block.
function leaveRank(j){
  const whole=v=>Number.isSafeInteger(v)&&v>=0?v:0,c=j.chapter,road=whole(j.rank?.n)&&Math.floor(whole(j.rank.road)/500)*500;
  delete j.rank;
  if(!road)return;
  j.dist=(+j.dist||0)+road;
  for(const g of j.graves)g.dist+=road;
  if(c.last)c.last+=road;
  if(c.pending)c.pending+=road;
  const next=c.pending||Math.max((Math.floor(j.dist/500)+1)*500,c.last+500);
  if(c.cleared>=CHAPTER_SLOTS)c.endless=Math.max(0,(next-CHAPTER_START)/500-CHAPTER_SLOTS);
}
function beginChapterSlot(at){
  if(practice||resetting||S.chapter.pending||at<CHAPTER_START||at>G.dist||!Number.isSafeInteger(at)||at%500)return false;
  S.chapter.pending=at;
  S.dist=G.dist;
  save();
  return true;
}
// The caller records victory and Bestiary credit together in the same save.
function finishChapterSlot(at){
  if(practice||resetting||!at||S.chapter.pending!==at)return false;
  if(!S.chapter.finale&&chapterEncounter(chapterProgress())==="W9")S.chapter.finale=1;
  S.chapter.last=at;
  S.chapter.pending=0;
  if(chapterProgress().cycle)S.chapter.endless++;
  else S.chapter.cleared++;
  return true;
}
// Graves only reserve gear: S.own keeps every piece, so a dropped grave entry (or a build without graves) gives it back.
function graveState(raw,own){
  const held=new Set(),out=[];
  for(const g of Array.isArray(raw)?raw:[]){
    if(!Number.isSafeInteger(g?.id)||g.id<1||out.some(o=>o.id===g.id)||!Number.isFinite(g.dist)||g.dist<0||!Array.isArray(g.gear))continue;
    const gear=g.gear.filter(k=>typeof k==="string"&&own[k]&&!held.has(k)&&held.add(k));
    if(gear.length)out.push({id:g.id,dist:g.dist,gear});
  }
  return out;
}
function fresh(){return{lvl:1,xp:0,dist:0,stats:{},order:[],openingKills:0,look:{...RIG_DEFAULT},own:{},fresh:{},beast:{},chapter:chapterState(),graves:[],graveId:0,backup:{},uncapped:false}}
// A save that cannot be read moves aside before the new hero's autosave overwrites it. An earlier copy is never replaced.
function keepBroken(text){
  let key=KEY+"_broken",n=1;
  while(![null,text].includes(localStorage.getItem(key)))key=KEY+"_broken"+ ++n;
  localStorage.setItem(key,text);
}
function load(){let text=null;try{text=localStorage.getItem(KEY);const j=JSON.parse(text);if(j&&j.stats){if(!j.look||typeof j.look!=="object")delete j.look;
  if(!j.fresh||typeof j.fresh!=="object")j.fresh={};
  if(!j.beast||typeof j.beast!=="object")j.beast={};
  if(!j.own||typeof j.own!=="object"){j.own={};for(const[k,v]of Object.entries(j.look||{}))if(v)j.own[k+"|"+v]=1} // old saves keep what they wear
  j.chapter=chapterState(j.chapter);
  j.graves=graveState(j.graves,j.own);
  leaveRank(j);
  j.graveId=Math.max(Number.isSafeInteger(j.graveId)?j.graveId:0,0,...j.graves.map(g=>g.id)); // last id issued, never reused
  if(!j.backup||typeof j.backup!=="object")j.backup={}; // piece ids are checked against the manifest when it is worn
  j.uncapped=j.uncapped===true;
  return Object.assign(fresh(),j)}}catch(e){}
  if(text!==null)try{keepBroken(text)}catch(e){}
  return fresh()}
let resetting=false; // stops the 5 s timer and pagehide from rewriting the save we just cleared
function save(){if(practice||resetting)return;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
S=practice?fresh():load();
if(practice){
  S.lvl=15;Object.assign(S.stats,{str:5,vit:9,luck:3});
  $("#studio").hidden=true;
  $("#refresh").textContent="Back to Sandbox";
}
// Unlimited endgame (owner, 2026-12-21): filling every stat and move once lifts all caps for good. It is saved, so a respec or a stat
// added later never takes it away.
const capOf=s=>S.uncapped?Infinity:s.cap;
// Old saves: keep known stats only, clamped to caps unless the hero has broken them; enforceUnlocks below refunds any whose prerequisites now fail.
S.stats=Object.fromEntries(STATS.map(s=>[s.id,clamp(Math.floor(+S.stats[s.id]||0),0,capOf(s))]));
S.order=Array.isArray(S.order)?S.order.filter(id=>STAT[id]):[];
const earned=()=>3+(S.lvl-1);
const spent=()=>STATS.reduce((a,s)=>a+(S.stats[s.id]||0),0);
const free=()=>earned()-spent();
// Past the level that fills every stat, levels cost ever more: uncapped points multiply each other, and at the old pace a hero left
// every foe behind within 10 km (END-02 bot runs).
const FULL_LEVEL=STATS.reduce((a,s)=>a+s.cap,0)-2,xpNeed=l=>l===1?9:Math.floor(12*Math.pow(l,1.25)*Math.max(1,l/FULL_LEVEL)**3);

// Rises one for one to `knee`, then ever slower towards `limit`, which it never reaches. Each point keeps helping: it cuts what is left.
const taper=(x,knee,limit=1)=>{const u=(x-knee)/(limit-knee);return u>0?limit-(limit-knee)/(1+u):x};
const moveLvl=id=>S.stats[id]||0;
function calc(){
  const t={},moves={};
  for(const s of STATS){
    const v=S.stats[s.id]||0;
    if(s.kind==="move"){if(v)moves[s.id]=v;continue}
    const l=v+(v>=s.cap?1:0); // MAX gives one bonus level
    for(const k in s.fx)t[k]=(t[k]||0)+s.fx[k]*l;
  }
  if(typeof gearFx==="function")for(const[k,v]of Object.entries(gearFx()))t[k]=(t[k]||0)+v; // equipped gear adds to the same effects
  // Per-level and per-point compounding so every upgrade is felt, with diminishing returns past level 50 and on stacked
  // % bonuses: fast tapping snowballs XP, and without the taper a level-180 hero killed 6 km bosses in under 2 s (bot run).
  // Vitality above Strength counts as part Strength for damage: bosses' heavy blows take a share of max HP, so a hero with
  // HP alone lost every long fight. Even builds get nothing from it.
  const str=S.stats.str+STAT.vit.asStr*Math.max(0,S.stats.vit-S.stats.str);
  t.dmg=(t.dmg||0)+STAT.str.fx.dmg*(str-S.stats.str);
  const g=k=>t[k]||0,L=S.lvl-1,lv=1+.04*Math.min(L,50)+.015*Math.max(0,L-50),soft=p=>p/(1+p/4),
    limit=(k,cap)=>S.uncapped?taper(g(k),cap):clamp(g(k),0,cap); // the old caps are where the diminishing returns begin
  // Past the caps a Strength or Vitality level adds its flat share only: compounding on, 50 points would be worth x18.
  // XP bends too, or more levels would buy more XP and the levels would run away.
  return{
    dmg:Math.round((5+g("dmg"))*(1+soft(g("dmgP")))*(1+g("dmgX"))*lv*Math.pow(1.06,Math.min(str,STAT.str.cap))),
    maxHp:Math.round((40+g("hp"))*(1+soft(g("hpP")))*(1+g("hpX"))*lv*Math.pow(1.05,Math.min(S.stats.vit,STAT.vit.cap))),
    fin:g("fin"),rhy:g("rhy"),tempo:g("tempo"),fill:taper(g("fill"),.5), // a finisher's skip is cooldown reduction too
    atkInt:0.28, // seconds one plain swing plays. No stat changes it; weapon, armour and Chill intervals multiply it
    crit:limit("crit",.75),
    critX:2+g("critX"),
    guard:limit("guard",.6),
    leech:g("leech"),
    regen:0.01+g("regen"),
    walk:1+taper(g("walk"),2,4), // the road must stay playable, so the pace never passes x5,
    xp:(1+taper(g("xp"),2.5,5))*(1+taper(g("xpX"),1.5,3)),
    boss:g("boss"),elite:g("elite"),pierce:g("pierce"),bossXp:taper(g("bossXp"),2.5,5),bossGuard:limit("bossGuard",.5),moveX:g("moveX"),
    moveCooldown:3*(1-limit("move",.5)),
    moves,
  };
}
function milestoneMet(s){return !s.after||S.chapter.cleared>=s.after}
function unlocked(s){return milestoneMet(s)&&(!s.req||Object.entries(s.req).every(([k,v])=>(S.stats[k]||0)>=v))}
// One forward pass is enough: rows only depend on earlier rows, so a relock (points refunded) is seen by every dependant after it.
// S.order lists unlocked ids oldest first; the stats list shows it newest first.
function enforceUnlocks(){
  const found=[],lost=[];let broke=false;
  for(const s of STATS){
    const i=S.order.indexOf(s.id);
    if(unlocked(s)){if(i<0){S.order.push(s.id);found.push(s)}}
    else{if(i>=0){S.order.splice(i,1);lost.push(s)}S.stats[s.id]=0}
  }
  if(!S.uncapped&&STATS.every(s=>S.stats[s.id]>=s.cap))S.uncapped=broke=true;
  return{found,lost,broke};
}
enforceUnlocks(); // settle loaded/migrated saves silently
