"use strict";

/* ============ save/state ============ */
const KEY="onward_v1";
const practice=new URLSearchParams(location.search).get("practice");
let S;
// default hero look (rig character ids); declared here because fresh() runs before the rig section
const RIG_DEFAULT={body:"samurai",head:"samurai",weapon:"samurai",shield:null,helmet:null,armour:null,accessory:null};
function fresh(){return{lvl:1,xp:0,dist:0,stats:{},order:[],openingKills:0,look:{...RIG_DEFAULT},own:{},fresh:{},beast:{}}}
function load(){try{const j=JSON.parse(localStorage.getItem(KEY));if(j&&j.stats){if(!j.look||typeof j.look!=="object")delete j.look;
  if(!j.fresh||typeof j.fresh!=="object")j.fresh={};
  if(!j.beast||typeof j.beast!=="object")j.beast={};
  if(!j.own||typeof j.own!=="object"){j.own={};for(const[k,v]of Object.entries(j.look||{}))if(v)j.own[k+"|"+v]=1} // old saves keep what they wear
  return Object.assign(fresh(),j)}}catch(e){}return fresh()}
let resetting=false; // stops the 5 s timer and pagehide from rewriting the save we just cleared
function save(){if(practice||resetting)return;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
S=practice?fresh():load();
if(practice){
  S.lvl=15;Object.assign(S.stats,{str:5,vit:9,luck:3});
  $("#studio").hidden=true;
  $("#refresh").textContent="Back to Character Preview";
}
// Old saves: keep known stats only, clamped to caps; enforceUnlocks below refunds any whose prerequisites now fail.
S.stats=Object.fromEntries(STATS.map(s=>[s.id,clamp(Math.floor(+S.stats[s.id]||0),0,s.cap)]));
S.order=Array.isArray(S.order)?S.order.filter(id=>STAT[id]):[];
const earned=()=>3+(S.lvl-1);
const spent=()=>STATS.reduce((a,s)=>a+(S.stats[s.id]||0),0);
const free=()=>earned()-spent();
const xpNeed=l=>l===1?9:Math.floor(12*Math.pow(l,1.25));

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
  const g=k=>t[k]||0,L=S.lvl-1,lv=1+.04*Math.min(L,50)+.015*Math.max(0,L-50),soft=p=>p/(1+p/4);
  return{
    dmg:Math.round((5+g("dmg"))*(1+soft(g("dmgP")))*(1+g("dmgX"))*lv*Math.pow(1.06,S.stats.str)),
    maxHp:Math.round((40+g("hp"))*(1+soft(g("hpP")))*(1+g("hpX"))*lv*Math.pow(1.05,S.stats.vit)),
    fin:g("fin"),rhy:g("rhy"),tempo:g("tempo"),fill:g("fill"),
    atkInt:0.9, // swing speed is fixed: taps set the pace, so there is no attack-speed stat
    crit:Math.min(0.75,g("crit")),
    critX:2+g("critX"),
    guard:clamp(g("guard"),0,0.6),
    leech:g("leech"),
    regen:0.01+g("regen"),
    walk:1+g("walk"),
    xp:(1+g("xp"))*(1+g("xpX")),
    boss:g("boss"),elite:g("elite"),pierce:g("pierce"),bossXp:g("bossXp"),bossGuard:Math.min(.5,g("bossGuard")),moveX:g("moveX"),
    moveCooldown:3*(1-clamp(g("move"),0,.5)),
    moves,
  };
}
function unlocked(s){return!s.req||Object.entries(s.req).every(([k,v])=>(S.stats[k]||0)>=v)}
// One forward pass is enough: rows only depend on earlier rows, so a relock (points refunded) is seen by every dependant after it.
// S.order lists unlocked ids oldest first; the stats list shows it newest first.
function enforceUnlocks(){
  const found=[],lost=[];
  for(const s of STATS){
    const i=S.order.indexOf(s.id);
    if(unlocked(s)){if(i<0){S.order.push(s.id);found.push(s)}}
    else{if(i>=0){S.order.splice(i,1);lost.push(s)}S.stats[s.id]=0}
  }
  return{found,lost};
}
enforceUnlocks(); // settle loaded/migrated saves silently
