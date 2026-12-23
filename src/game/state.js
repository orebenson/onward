"use strict";

/* ============ game state ============ */
const HX=95; // hero screen x
const WALK=110; // base walk speed in world units/s (was 70: felt like a stroll)
const STAMINA_MAX=120,ATTACK_COST=20,STAMINA_DELAY=.4,STAMINA_RATE=44;
const FIGHT_REGEN=.1; // share of the walking HP regen a hero keeps while not walking (GAME-11)
function nextBossAt(distance){
  return S.chapter.pending||Math.max(bossAfter(distance),S.chapter.last+500);
}
// Metres walked in all ranks together: what the player reads and what S.best keeps. Everything else uses the rank's own metres.
const roadMetre=(at=G.dist)=>S.rank.road+at;
const G={stamina:STAMINA_MAX,cd:{},chainT:0,lastTap:-9,dodgeT:-9,dodgeLen:.4,inv:0,buff:0,hp:0,enemies:[],atkT:0,atkAnim:0,hurt:0,dist:S.dist,nextSpawn:S.dist+18,intro:S.dist===0&&!S.rank.n?0:null,waveLeft:0,waveDelay:0,nextBoss:nextBossAt(S.dist),
  shots:[],floats:[],loot:[],parts:[],t:0,dead:0,toastT:0,regen:0,walk:true,lift:0,shake:0,
  hx:-50,hs:"enter",combo:0,swT:0,fx:[],stop:0,slowT:0,slowK:1,pullback:0,pan:0,zoom:0,zx:0,zy:0,impactFrame:null,nextImpactFrame:0,meteorCast:null,xpShow:0,lvlFlash:0,lines:[],dustT:0,lineT:0,bestStart:S.best||0,recordDone:false,nextMile:(Math.floor(S.dist/100)+1)*100};
let stats;
// The distance a save keeps. A crossing whose boss still stands is not passed yet, so a reload meets that boss again.
function safeDist(){
  const due=G.enemies.find(e=>e.boss&&!e.dead)?.crossing??G.nextBoss;
  return G.dist<due?G.dist:due-1;
}
function toast(msg,col){const el=$("#toast");el.textContent=msg;el.style.color=col||"#fff";el.style.opacity=1;G.toastT=2.2}
// Combat text stacks (owner, 2026-12-19: they like it and want more): each pop near still-fresh ones starts a row higher,
// zigzagging, so a busy fight builds a tower of numbers up the screen instead of hiding them.
function floatText(x,y,txt,col,big){
  const near=G.floats.filter(f=>f.t<.6&&Math.abs(f.x0-x)<60).length;
  G.floats.push({x:x+(near%2?12:-12),y:Math.max(30,y-15*near),x0:x,txt,col,t:0,big});
}
function burst(x,y,col,n){n=Math.min(n,160-G.parts.length); // particle cap protects phone frame rate
  for(let i=0;i<n;i++)G.parts.push({x,y,vx:rnd(-80,80),vy:rnd(-140,-20),t:0,l:rnd(.4,.8),col,r:rnd(2,4.5)})}
