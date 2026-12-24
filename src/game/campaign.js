"use strict";

function addXp(n){
  if(practice)return;
  S.xp+=n;
  while(S.xp>=xpNeed(S.lvl)){S.xp-=xpNeed(S.lvl);S.lvl++;stats=calc();G.hp=stats.maxHp;G.xpShow=0;G.lvlFlash=.6;toast("LEVEL "+S.lvl+"! +1 stat point","#ffd95a");burst(HX,GY-30,"#ffd95a",20);renderStats()}
}
function die(){
  const from=G.dist;
  G.form=G.choir=G.royal=G.dawn=G.flurry=null;G.iceT=G.webT=G.trenchT=0;lootFlush();const grave=buryGear();G.dead=2;G.chainT=0;burst(HX,GY-40,"#cfeeff",16);G.enemies.length=0;G.shots.length=0;G.atkAnim=0;G.hitDone=false;G.hs="home";G.hx=HX;
  if(practice){toast("Try again","#ffb04a");return}
  const zone=Math.floor(from/500);G.fails=zone===G.failZone?(G.fails||0)+1:1;G.failZone=zone; // repeated deaths in one 500 m stretch mean the build is stuck
  G.nextSpawn=G.dist+18;G.waveLeft=G.waveDelay=0;G.nextBoss=nextBossAt(G.dist);
  let n=free();
  if(n>0){ // a hero with unspent points is the usual cause of an early wall, so the first fall spends them on the basics (respec stays free)
    for(let i=0;n>0&&i<200;i++){const s=STAT[["str","vit","luck"][i%3]];if(S.stats[s.id]<capOf(s)){S.stats[s.id]++;n--}}
    stats=calc();G.hp=stats.maxHp;renderStats();save();
    toast(grave?"Gear left at "+Math.floor(roadMetre(grave.dist))+" m. Points spent: see STATS":"You fell! Points spent: see STATS","#ff8a7a");G.toastT=4;n=-1;
  }else
  toast(grave?"You fell! Gear left at "+Math.floor(roadMetre(grave.dist))+" m":n>0?"You fell! "+n+" unspent point"+(n>1?"s":"")+": spend them in STATS":G.fails>1?"Stuck? Rebuild your stats (respec is free)":"You fell! -"+Math.round(from-G.dist)+" m","#ff8a7a");
  if(grave)G.toastT=4;
  if(G.fails>1||n>0){G.toastT=4;const t=$(".tab[data-p=stats]");t.classList.remove("hint");void t.offsetWidth;t.classList.add("hint")}
}

const MAX_LIVE=6; // was 4: room for a full pile plus shooters
// Swarms (difficulty plan step 3): some waves are eight weak copies of one quick foe. Each hit can only kill
// one, so single-target builds feel slow here and area specials shine; a stacked hero still mows them down.
// Blood Moon: once regions switch it on, a timer counts down in game seconds (first one MOON_FIRST s after that metre,
// then a random MOON_GAP after each moon sets). It waits while a boss is alive, sets early for a chapter boss, never runs in Practice and is not saved.
function setMoon(){G.moon=0;G.moonIn=rnd(...MOON_GAP);toast("The blood moon sets","#ffb3b3");G.toastT=2.5}
function moonUpdate(dt){
  G.moonA=(G.moonA||0)+((G.moon?1:0)-(G.moonA||0))*Math.min(1,dt*1.5);
  if(practice||G.dead>0)return;
  if(G.moon){
    if((G.moon-=dt)<=0)setMoon();
    return;
  }
  if(!effectOn("moon"))return;
  if(G.moonIn==null)G.moonIn=MOON_FIRST;
  if(G.enemies.some(e=>e.boss)||G.dist>=G.nextBoss&&chapterBoss(G.nextBoss))return;
  if((G.moonIn-=dt)<=0){G.moon=MOON_LEN;sfx("roar");toast("BLOOD MOON RISES! Drops x2","#ff5a5a");G.toastT=3.5;if(!reducedEffects)G.shake=Math.max(G.shake,6)}
}
const SWARM_RIGS=["goblin_scout","ghoul","dire_wolf","fire_wisp"],SWARM_CHANCE=.15,SWARM_N=8,SWARM_HP=.3,SWARM_DMG=.45;
const swarmRigs=()=>(regionPool()?.swarm||SWARM_RIGS).filter(id=>RIG.chars[id]&&RIG.manifest.combat[id]?.unlock<=G.dist);
// Introduce each silhouette alone before random packs start forming.
const OPENING_FOES=["burrhog","bandit_raider","briar_warden"];
// Register complete blocks in order at release. Missing entries leave the
// normal rotation intact, including for saves ahead of the current rollout.
const CHAPTER_RIGS={L1:"iron_behemoth",L2:"stone_giant",W1:"the_colossus",
  L3:"frost_wyrm",L4:"infernal_titan",W2:"world_serpent",
  L5:"abyssal_spider",L6:"mountain_troll",W3:"living_mountain",
  L7:"thunder_golem",L8:"drowned_idol",W4:"eternal_king",
  L9:"solar_sphinx",L10:"hollow_moon",W5:"abyssal_one",W9:"first_being"};
// How many slots of the chapter exist: whole blocks in release order, the finale last.
function chapterLength(){
  let blocks=0;
  while(CHAPTER_RIGS["W"+CHAPTER_WORLDS[blocks]])blocks++;
  return 4*blocks;
}
const chapterEnd=()=>CHAPTER_START+500*chapterLength(); // the crossing after its last boss
// A rank begins once the chapter is won, never by distance alone. A hero already in a rank stays there when the chapter grows.
const rankDue=at=>at>=CHAPTER_START&&!S.chapter.pending&&chapterProgress().slot>=chapterLength();
const TURN_T=2.4,TURN_AT=.6; // seconds the screen covers the jump back to region 1, and when it happens
function startRank(at){
  Object.assign(S.rank,{n:S.rank.n+1,road:roadMetre(at),slot:0});
  S.chapter.last=0;
  for(const g of S.graves)g.dist=Math.max(0,g.dist-at);
  Object.assign(G,{dist:Math.max(0,G.dist-at),greaterBand:null,signatureBand:null,waveLeft:0,nextMile:100});
  G.nextSpawn=G.dist+18;G.nextBoss=nextBossAt(G.dist);
  S.dist=safeDist();S.best=Math.max(S.best||0,roadMetre());
  sfx("record");save();
}
// The story ending (R9), once per save. It follows the First Being's reveal, or the next start if the game closed before its last line.
const ENDING_T=11;
const endingDue=()=>S.chapter.finale===1&&!practice&&G.hs==="home"&&G.dead<=0&&!G.enemies.length;
function endingUpdate(dt){
  G.ending+=dt/speed; // reading time, so fast play does not shorten it
  G.walk=true;G.dist=Math.min(G.dist+WALK*dt/speed/6,G.nextBoss-1);
  updateFx(dt);
  if(G.ending>=ENDING_T){G.ending=0;S.chapter.finale=2;G.nextSpawn=G.dist+18}
  S.dist=safeDist();
  if(!G.ending)save();
}
function chapterEncounter({cycle,slot}){
  const block=Math.floor(slot/4);
  if(slot%4===3)return "W"+CHAPTER_WORLDS[block];
  if(slot%4===1)return "legacy";
  return "L"+(1+(cycle*2*CHAPTER_WORLDS.length+block*2+slot%4/2)%10);
}
function chapterBoss(at){
  if(practice||at<CHAPTER_START&&S.chapter.pending!==at)return null; // an older save may still have a boss due on the old road
  const progress=chapterProgress(),key=chapterEncounter(progress);
  if(progress.slot>=chapterLength())return null;
  if(key==="legacy"){
    // Replacing three out of four crossings must not consume three old bosses.
    return roadBoss(at,3*Math.floor(progress.slot/4)+1);
  }
  const id=CHAPTER_RIGS[key];
  return id&&RIG.chars[id]?id:null;
}
// One solitary greater foe per 100 m stretch, after boss priority and
// before choosing pack size. No extra random draws on earlier routes.
// They belong to regions (owner, 2026-12-22), never to chapter wins. A stretch without any keeps the area's large foe.
// The chapter brings them all.
const GREATER_FOES=[
  {from:4000,foes:["root_ox","thorn_elder"]},
  {from:7000,foes:[]},
  {from:13000,foes:["reed_hydra","coil_archer","reef_widow","lantern_eel"]},
  {from:16000,foes:["cinder_drake"]},
  {from:19000,foes:[]},
  {from:22000,foes:["quarry_guard","bell_knight","bronze_herald","crown_sentinel","astral_ram"]},
  {from:CHAPTER_ROAD,foes:["quarry_guard","reed_hydra","thorn_elder","reef_widow","bell_knight","coil_archer","crown_sentinel","lantern_eel","cinder_drake","root_ox","bronze_herald","astral_ram"]}];
const greaterFoes=()=>GREATER_FOES.findLast(g=>G.dist>=g.from)?.foes||[];
function spawnGreater(){
  const pool=greaterFoes();
  if(!pool.length||G.moon>0)return false;
  const band=Math.floor(G.dist/100);
  if(G.greaterBand===band)return false;
  const id=pool[band%pool.length];
  if(!RIG.chars[id])return false;
  G.greaterBand=band;
  G.swarm=null;
  G.enemies.push(makeEnemy(false,id));
  G.nextSpawn=G.dist+10;
  return true;
}
// The area's large foe takes one ordinary wave per stretch, alone, from the end of the opening, wherever no greater foes live.
const SIGNATURE_FROM=100;
let SIGNATURE_EVERY=100; // shorter than any area past the regions, so each one holds the start of a stretch; the signatures bot also tries 150
const SIGNATURE_REGION=200; // a region's areas are long enough that every 100 m showed the same beast 10 to 20 times
function spawnSignature(){
  const id=AREA_SIGNATURE[biomeName()];
  if(G.dist<SIGNATURE_FROM||greaterFoes().length||G.moon>0||!RIG.chars[id])return false;
  const band=Math.floor((G.dist-SIGNATURE_FROM)/(regionPool()?SIGNATURE_REGION:SIGNATURE_EVERY));
  if(G.signatureBand===band)return false;
  G.signatureBand=band;
  G.swarm=null;
  const foe=makeEnemy(false,id),height=key=>RIG.master.ground[1]-rigPt(key,"bar")[1];
  foe.size=SIGNATURE_HEIGHT*height("samurai")/height(id);
  foe.x+=(rigPt(id,"body")[2]-RIG.master.ground[0])*foeScale(foe); // the whole body starts off screen
  foe.maxHp=foe.hp=foe.maxHp*SIGNATURE_HP;foe.xp*=SIGNATURE_HP;
  G.enemies.push(foe);
  G.nextSpawn=G.dist+10;
  return true;
}
function spawnEncounter(dt){
  if(G.enemies.some(e=>e.boss))return; // bosses get the lane to themselves
  if(G.dist>=G.nextBoss){
    G.waveLeft=0;
    if(G.enemies.length||G.shots.length)return;
    if(rankDue(G.nextBoss)){G.turn=.001;return}
    const rig=chapterBoss(G.nextBoss);
    if(rig&&G.moon>0)setMoon(); // the road past a crossing is empty, so waiting for the moon meant a long walk alone
    const boss=makeEnemy(true,rig||undefined);
    if(!boss)return;
    boss.crossing=G.nextBoss;
    if(rig){
      if(!S.chapter.pending&&!beginChapterSlot(G.nextBoss))return;
      boss.chapterAt=G.nextBoss;
      boss.chapterKey=chapterEncounter(chapterProgress());
      const phases=RIG.chars[rig].colossal;
      if(phases)startColossal(boss,phases);
    }
    G.enemies.push(boss);bossIntro(boss);
    G.nextBoss=rig?Math.max(G.nextBoss+500,(Math.floor(G.dist/500)+1)*500):bossAfter(G.nextBoss);G.nextSpawn=G.dist+20;
    return;
  }

  const live=G.enemies.filter(e=>!e.dead);
  if(!G.waveLeft){
    if(G.dist<G.nextSpawn||live.length)return;
    const opening=G.intro!==null&&G.dist<120&&OPENING_FOES[G.intro];
    if(opening&&RIG.chars[opening]){
      G.enemies.push(makeEnemy(false,opening));
      G.intro++;
      G.nextSpawn=G.dist+8;
      return;
    }
    if(spawnGreater()||spawnSignature())return;
    const roll=Math.random();
    G.swarm=null;
    const sw=effectOn("swarms")&&Math.random()<SWARM_CHANCE&&swarmRigs();
    if(sw?.length){G.swarm=pick(sw);G.waveLeft=SWARM_N;G.waveDelay=0;toast("SWARM","#ffcf7a")}
    else{const at=S.rank.n?Infinity:G.dist;G.waveLeft=at>=800&&roll<.12?6:at>=450&&roll<.22?5:at>=300&&roll<.4?4:at>=150&&roll<.6?3:at>=40&&roll<.85?2:1} // only a new hero gets the slow start
    G.waveDelay=0;
  }
  G.waveDelay-=dt;
  if(G.waveDelay>0||live.length>=(G.swarm?SWARM_N:MAX_LIVE))return;
  const previous=live.at(-1);
  const fodder=!G.swarm&&live.length>0&&regionPool()?.fodder.filter(id=>RIG.chars[id]),weak=fodder?.length>0&&Math.random()<FODDER_CHANCE;
  const foe=G.swarm?makeEnemy(false,G.swarm):weak?makeEnemy(false,pick(fodder)):makeEnemy(false,undefined,effectOn("elites")&&Math.random()<.12);
  if(!foe)return;
  if(G.swarm)swarmify(foe);
  if(previous){
    foe.x=Math.max(W+VIEW_MARGIN+10,previous.x+45);
    foe.waveFollower=true;
  }else foe.x=W+VIEW_MARGIN+15;
  G.enemies.push(foe);
  if(foe.elite&&G.toastT<=0)toast((foe.affix?.map(x=>AFFIX_NAME[x]).join(" ")||"ELITE")+" "+enemyName(foe.rig),"#d9b8ff");
  G.waveLeft--;
  G.waveDelay=0; // a wave arrives together as one group (owner, 2026-12-19), so a full pile forms; the gap comes between waves
  G.nextSpawn=G.dist+rnd(4,9);
}

function update(dt){
  G.t+=dt;
  updateForm(dt);
  if(G.turn){
    if(G.turn<TURN_AT&&G.turn+dt>=TURN_AT)startRank(G.nextBoss);
    G.walk=false;updateFx(dt);
    if((G.turn+=dt)>=TURN_T)G.turn=0;
    return;
  }
  if(G.reveal){
    const boss=G.reveal;
    if(boss.p.chapter==="W1"&&!reducedEffects&&boss.revealTime<.96&&boss.revealTime+dt>=.96){
      burst(boss.x,GY,"#dfa76a",32);sfx("heavy");
    }
    // The crown splits as the throne comes into view.
    if(boss.p.chapter==="W4"&&boss.revealTime<.6&&boss.revealTime+dt>=.6){
      const p=fieldPoint(boss,"crown");burst(p.x-14,p.y,"#e8ad3a",reducedEffects?6:18);burst(p.x+14,p.y,"#ffe28a",reducedEffects?6:18);sfx("bell");
    }
    if(boss.p.chapter==="W5"&&boss.revealTime<.2&&boss.revealTime+dt>=.2)sfx("sonar");
    if(boss.p.chapter==="W9"&&boss.revealTime<.9&&boss.revealTime+dt>=.9)sfx("chord",8); // the world is let go
    if(boss.p.chapter==="W2"&&[.09,.26,.55,1.08].some(t=>boss.revealTime<t&&boss.revealTime+dt>=t))sfx("rattle");
    boss.revealTime+=dt;
    G.walk=false;
    updateFx(dt);
    if(boss.revealTime>=REVEAL_T){
      G.enemies=G.enemies.filter(e=>e!==boss);
      G.reveal=null;
      G.pan=G.pullback=0;
      G.nextSpawn=Math.max(G.nextSpawn,G.dist+20);
    }
    return;
  }
  if(!G.ending&&endingDue()){G.ending=.001;G.toastT=0;$("#toast").style.opacity=0} // the lines take the toast's place
  if(G.ending){endingUpdate(dt);return}
  for(const k in G.cd)if(G.cd[k]>0)G.cd[k]=Math.max(0,G.cd[k]-dt);
  // The cooldown waits for the window to end, so landed hits cannot charge the next Flurry during this one.
  if(G.flurry){G.cd.flurry=moveCd("flurry");if((G.flurry.t-=dt)<=0)G.flurry=null}
  if(G.toastT>0){G.toastT-=dt;if(G.toastT<=0)$("#toast").style.opacity=0}
  if(G.dead>0){G.lift=0;G.meteorCast=null;G.dead=Math.max(0,G.dead-dt);if(G.dead===0){G.hp=stats.maxHp;G.stamina=STAMINA_MAX;G.hs="enter";G.hx=-50}
    G.walk=false;updateFx(dt);return}
  // Count only the part of this frame after the recovery delay.
  const recovering=G.webT>0?0:clamp(G.t-G.lastTap-STAMINA_DELAY,0,dt);
  G.stamina=Math.min(STAMINA_MAX,G.stamina+STAMINA_RATE*recovering*(S.look.armour==="runic_ascendant"?1.2:1));
  // target = nearest alive enemy
  let tgt=null;for(const e of G.enemies)if(e.dead<=0&&(!tgt||e.x<tgt.x))tgt=e;
  const reach=tgt?heroReach(tgt):0;
  const inRange=tgt&&tgt.x-HX<=reach;
  const busy=tgt&&(inRange||(G.hs!=="home"&&G.hs!=="enter")); // fighting, out-of-reach dashes included
  if(G.mod==="burn"&&busy&&G.inv<=0){G.hp-=stats.maxHp*.01*dt;if(G.hp<=0){G.hp=0;die();return}} // 1% of max HP per second, guard does not help
  G.walk=!tgt?.colossal&&!inRange&&(G.hs==="home"||G.hs==="enter");
  const altitude=RIG.chars[S.look.armour]?.flight?1:0;
  G.lift+=clamp(altitude-G.lift,-dt*6,dt*3);
  const mod=biomeMod();
  if((mod?.key||null)!==(G.mod||null)){G.mod=mod?.key||null;if(mod){toast(mod.text,"#9fdcff");G.toastT=3}}
  const sp=WALK*stats.walk*(1+.3*G.lift)*(G.mod==="chill"?.8:1);
  if(G.walk){G.dustT-=dt;G.lineT-=dt; // dust stays planted as the world scrolls past; streaks sell the speed
    if(G.lift<.05&&G.dustT<=0){G.dustT=.16/stats.walk;const ft=rigPt(S.look.body,"feet");G.parts.push({x:(ft?G.hx+(rnd(0,1)<.5?ft[0]:ft[1])*RIG_K-RIG.master.ground[0]*RIG_K:G.hx-6)+rnd(-4,4),y:GY-3,vx:rnd(-75,-55),vy:rnd(-30,-10),g:0,t:0,l:.4,col:"#d9c9a5",r:rnd(2,3.5)})}
    if(G.lineT<=0){G.lineT=.12/stats.walk;G.lines.push({x:W+VIEW_MARGIN+10,y:rnd(GY-120,GY-15),vx:-420,t:0,l:.9,len:rnd(24,50)})}}
  if(!practice){ // compare with the best at load: the loop raises S.best every frame
    let rec=false;
    if(!G.recordDone&&G.bestStart>0&&roadMetre()>G.bestStart){G.recordDone=rec=true;toast("NEW RECORD!","#ffd95a");burst(G.hx,GY-60,"#ffd95a",30);sfx("record")}
    if(G.dist>=G.nextMile){const m=G.nextMile;G.nextMile=(Math.floor(G.dist/100)+1)*100;
      if(!rec&&bossAfter(m-1)!==m){toast(roadMetre(m)+" m","#ffe2a0");burst(G.hx,GY-60,"#ffe2a0",10)}} // boss distances already have a boss toast
  }
  if(G.walk)G.dist+=sp*dt/6;
  if((G.regen+=dt)>.5){G.regen=0;G.hp=Math.min(stats.maxHp,G.hp+stats.maxHp*stats.regen*(G.walk?1:FIGHT_REGEN)*(G.mod==="mire"?.5:1)*healGain())}
  G.lunge=Math.max(0,(G.lunge||0)-dt);
  const lunging=!tgt?.colossal&&G.lunge>0&&G.dead<=0&&!practice,scroll=G.walk?sp:lunging?LUNGE_V:0; // the world moves, so the hero stays left
  if(lunging&&!G.walk)G.dist+=LUNGE_V*dt/6;
  if(practice&&RIG.ready&&!G.enemies.length&&!G.shots.length){
    if(!RIG.manifest.combat[practice]?.chapter&&!RIG.manifest.combat[practice]?.greater&&!Object.values(CHAPTER_RIGS).includes(practice)&&Object.hasOwn(RIG.manifest.combat,practice)&&RIG.chars[practice]){
      const boss=RIG.manifest.enemies.big.includes(practice);
      const foe=makeEnemy(boss,practice);
      G.hp=stats.maxHp;G.stamina=STAMINA_MAX;G.atkT=G.atkAnim=0;G.hitDone=false;G.hs="home";G.hx=HX;G.enemies.push(foe);
    }else toast("Enemy unavailable","#ffb04a");
  }
  recoverGraves(); // before a boss at the same crossing locks the lane
  if(!practice&&RIG.ready)spawnEncounter(dt);
  // A shooter queues behind the hindmost melee foe even when it arrived first, so the hero's walk never shoves it into the pile.
  // Only melee foes already ahead of it count: one arriving later walks past instead of teleporting the shooter back.
  const lastMelee=r=>G.enemies.reduce((m,e)=>e!==r&&e.dead<=0&&!ranged(e)&&e.x<r.x&&(!m||e.x>m.x)?e:m,null);
  let front=null,meleeFront=null; // melee only queues behind melee, so a shooter never blocks the pack's way to the hero
  for(const e of G.enemies){
    updateEnemy(e,dt,scroll,ranged(e)?lastMelee(e)||front:meleeFront);
    if(G.dead)break;
    if(!e.dead){front=e;if(!ranged(e))meleeFront=e}
  }
  if(!G.dead)updateShots(dt);
  if(G.dead<=0){
    if(G.meteorCast){
      G.meteorCast.t+=dt;
      if(G.meteorCast.t>=METEOR_WINDUP){
        const {level}=G.meteorCast;G.meteorCast=null;fireMove("meteor",level,true);
      }
    }
    heroCombat(G.pileTop=heroTarget(),dt); // the walk still follows the nearest foe; blows go to the one on top of the pile
  }
  G.enemies=G.enemies.filter(e=>e.dead<.6);
  G.hurt=Math.max(0,G.hurt-dt);G.shake=Math.max(0,G.shake-dt*20);G.dodgeFlash=Math.max(0,(G.dodgeFlash||0)-dt);
  updateFx(dt);
  S.dist=safeDist();
}
