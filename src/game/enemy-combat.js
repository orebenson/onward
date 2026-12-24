"use strict";

// A dodge that actually avoids a hit hands back one swing of stamina (owner, 2026-12-20): a reward for good timing, never a refill.
function dodgeRefund(){
  G.counterT=COUNTER_WINDOW;
  const before=G.stamina,form=G.form;
  const coil=form?.armour==="ouroboros"&&form.charged;
  if(coil){form.charged=false;form.venom=true}
  G.stamina=Math.min(STAMINA_MAX,G.stamina+ATTACK_COST*(coil?2:1)+(S.look.armour==="voidwalker"?10:0));
  if(G.stamina>before)floatText(G.hx+26,GY-heroLift()-100,"+STAMINA","#7dffda");
  floatText(G.hx+26,GY-heroLift()-118,"COUNTER READY","#9fdcff");
}
// Living Fortress: the first heavy hit that lands during the form spends the ward once, even in a pack.
// The source, or the nearest living foe for a heavy projectile, takes a single shockwave back.
function bastion(dmg,src){
  G.form.charged=false;
  const back=G.enemies.includes(src)&&!src.dead?src:G.enemies.find(e=>!e.dead);
  floatText(G.hx,GY-heroLift()-95,"BASTION","#5ff0c0",true);
  if(back){
    const d=Math.max(1,Math.round(stats.dmg*2));
    back.hp-=worldHide(back,back.plate>0?plateHit(back,d):d);back.hurt=.15;
    const p=partImpact(back),x=p?.x??back.x,y=p?.y??GY-45;
    if(!reducedEffects)G.fx.push({k:"fracture",x,y:GY,t:0,life:.45});
    impact(x,y,1.2);floatText(x,y-20,d,"#5ff0c0",true);
    if(back.hp<=0)killEnemy(back);
  }
  return Math.max(1,Math.round(dmg*.4));
}
// One tell and one refund per dodge, however many blows it slips.
function dodgeSuccess(heavy){
  if(G.dodged)return;
  G.dodged=true;G.dodgeFlash=DODGE_FLASH;
  floatText(G.hx,GY-heroLift()-80,heavy?"PERFECT DODGE":"DODGE",heavy?"#ffd95a":"#9fdcff",true);
  if(heavy)sfx("crit");
  dodgeRefund();
}
function hitHero(amount,src){
  if(G.dead>0)return;
  G.struck=true;
  if(G.hs==="dodge"){dodgeSuccess(!!src?.heavy);return} // the visible hop is the whole protection window
  if(src?.heavy){ // only a dodge avoids it; other invulnerability, guard and armour do not help
    let dmg=Math.max(1,Math.round(stats.maxHp*(src.boss?HEAVY_PCT:HEAVY_ELITE_PCT)/(src.pulses||1)));
    if(S.look.armour==="deepwatch")dmg=Math.max(1,Math.round(dmg*.85));
    dmg=Math.max(1,Math.round(dmg*(ARMOUR_COMBAT[S.look.armour]?.heavyTaken??1))); // GAME-06b trial hook: set only by the bot fixture
    if(G.form?.armour==="living_fortress"&&G.form.charged)dmg=bastion(dmg,src);
    G.hp=Math.max(0,G.hp-dmg);G.streakT=0;G.hurt=.3;G.shake=Math.max(G.shake,9);floatText(G.hx,GY-heroLift()-70,"-"+dmg,"#ff4df5",true);
    burst(G.hx+10,GY-heroLift()-35,"#ff4df5",10);sfx("hurt");
    if(!G.hp)die();return;
  }
  if(G.iceT>0&&G.inv<=0&&amount>0){
    G.iceT=0;
    floatText(G.hx,GY-heroLift()-90,"ABSORBED","#9fefff",true);
    burst(G.hx,GY-heroLift()-42,"#9fefff",10);
    return;
  }
  if(G.royal&&G.inv<=0&&amount>0){royalCounter(src);return}
  if(src?.pct)amount=Math.max(amount,src.pct*stats.maxHp); // bruisers: a share of max HP when that beats their flat hit
  if(src?.vampiric&&src.hp>0&&G.inv<=0&&!(src.fed>=src.maxHp)){ // heals on every landed hit, but one full bar in all: without a limit a fight could never end
    const heal=Math.min(src.maxHp*.03,src.maxHp-src.hp,src.maxHp-(src.fed||0));
    src.hp+=heal;src.fed=(src.fed||0)+heal;floatText(src.x,GY-80*Math.min(src.size,1.6),"+","#7dff8a");
  }
  if(G.inv>0)return;
  if(S.look.armour==="coil_knight"&&S.look.shield&&stats.guard>0&&Math.round(amount*stats.guard)>0){
    G.counterT=COUNTER_WINDOW;
    floatText(G.hx,GY-heroLift()-110,"BLOCK · COUNTER","#9fdcff");
  }
  if(G.trenchT>0){amount*=.5;G.trenchT=0;floatText(G.hx,GY-heroLift()-120,"ANCHORED","#4ad8ff")}
  const parry=WEAPON_COMBAT[S.look.weapon]?.parry;
  if(parry){amount*=parry;G.counterT=COUNTER_WINDOW;floatText(G.hx,GY-heroLift()-110,"PARRY · COUNTER","#9fdcff")}
  let dmg=Math.max(1,Math.round(amount*(1-stats.guard)*(src?.boss?1-stats.bossGuard:1)*(ARMOUR_COMBAT[S.look.armour]?.taken??1)));
  if(G.dawn?.guard>=1){
    // Guard soaks the hit first. Soaked damage heals nothing and builds no guard back.
    const soak=Math.min(Math.floor(G.dawn.guard),dmg);G.dawn.guard-=soak;dmg-=soak;
    floatText(G.hx,GY-heroLift()-96,"GUARD "+soak,"#ffcf6a");
    if(dmg<=0){burst(G.hx+16,GY-heroLift()-40,"#ffcf6a",8);sfx("block");return}
  }
  G.hp=Math.max(0,G.hp-dmg);G.streakT=0;G.hurt=.2;G.shake=Math.max(G.shake,Math.min(8,3+dmg/stats.maxHp*25));floatText(G.hx,GY-heroLift()-(src?.boss?105:70),"-"+dmg,"#ff6a5a",!!src?.boss); // a boss covers the hero: its number is large and above the head
  burst(G.hx+10,GY-heroLift()-35,"#ff6a5a",5);sfx("hurt");
  if(!G.hp)die();
}
// Alternate a compulsory dodge sequence with an interruptible cast. Each interval
// exceeds the full dodge + rest, even when the second phase adds a final beat.
const HORROR_CASTS={
  lash:[["meteor",1.4],["storm",1.84]],
  limbs:[["meteor",1.3,1],["meteor",1.8,1.06]],
  whirl:[["shockwave",1.3],["blackhole",1.86]],
  cut:[["guillotine",1.4],["guillotine",1.8]],
  decree:[["storm",1.4],["storm",1.86]],
  bow:[["meteor",1.3,1.72],["meteor",1.84,1.78]],
  shard:[["meteor",1.42],["meteor",1.82]],
  eclipse:[["blackhole",1.3,1.06],["blackhole",1.84,1.1]],
  paw:[["guillotine",1.6],["guillotine",1.9]],
  beam:[["storm",1.3,1.04],["storm",1.84,1.1]],
  discharge:[["storm",1.36],["storm",1.8]],
  arcs:[["barrage",1.28,.98],["barrage",1.8,1.02]],
  anchor:[["meteor",1.42],["meteor",1.82]],
  tide:[["shockwave",1.3,1.06],["shockwave",1.84,1.1]],
  touch:[["meteor",1.4,1.1],["meteor",1.8]],
  focus:[["storm",1.45,1.25],["bloodrite",1.9]],
  creation:[["guillotine",2],["cataclysm",1.6,1.2]],
  slab:[["meteor",1.42],["meteor",1.82]],
  fissure:[["cataclysm",1.36],["cataclysm",1.86]],
  collapse:[["guillotine",1.4,1.1],["guillotine",1.84,1.16]],
  club:[["meteor",1.38],["meteor",1.8]],
  backswing:[["guillotine",1.22,1.08],["guillotine",1.78,1.12]],
  needle:[["guillotine",1.4],["guillotine",1.78]],
  bite:[["barrage",1.3,.95],["barrage",1.82,1.02]],
  rattle:[["guillotine",1.37,1.16],["guillotine",1.85,1.12]],
  venom:[["bloodrite",1.6],["bloodrite",2.04]],
  snap:[["guillotine",1.78],["guillotine",1.44,.91]],
  emberheel:[["meteor",1.52],["meteor",1.8]],
  magma:[["cataclysm",1.22,1.46],["cataclysm",1.85,1.55]],
  rake:[["guillotine",1.25],["guillotine",1.76]],
  frost:[["storm",1.31,.98],["storm",1.95,1.1]],
  quake:[["meteor",1.4,1.06],["guillotine",1.66]],
  sweep:[["shockwave",1.24],["barrage",1.72,.89,1.05]],
  gaze:[["storm",1.52],["guillotine",1.8]],
  pulse:[["shockwave",1.18,1.08],["guillotine",2.03]],
  boulder:[["meteor",1.48],["meteor",1.85]],
  fingers:[["guillotine",1.08,.97],["guillotine",1.6,1.14]],
  piston:[["meteor",1.28],["meteor",1.65]],
  hammer:[["guillotine",1.16,.92],["guillotine",1.72,1.04]],
  knight:[["guillotine",1.2,.86],["tempest",1.68,1.12,.88]],
  dragon:[["meteor",1.05],["cataclysm",1.65,.96]],
  eye:[["barrage",.95,1.22],["blackhole",1.55,.84]],
  angel:[["guillotine",.88,.82,1.24],["storm",1.5,1.16,.83]]
};
// A heavy takes the same share of max HP from everyone, and late heroes heal that at once. So World bosses alternate: the sequence
// that cannot be interrupted is an ordinary blow, where their damage and the hero's HP and guard count (BUG-31).
const worldBoss=p=>!!p.chapter?.startsWith("W");
// The First Being lights one more seal with every attack, and its chord gains that voice.
const litSeals=e=>Math.min(8,e.attack||0);
function horrorCast(e){
  const turn=lightRig(e)?(e.cycle+1)/2:e.cycle; // every other attack of a giant is a light one
  const [id,wind,...gaps]=HORROR_CASTS[e.horror||'angel'][(turn-1)%2];
  if(e.p.chapter==="W2"){
    e.warnings=e.phase===1?["TAIL SLAP","RETURN"]:e.phase===2?["VENOM"]:gaps.length?["SNAP","SNAP"]:["SLOW SLAP"];
    e.rattles=0;
  }
  if(e.p.chapter==="W4"){
    e.warnings=e.phase===1?["DOWNWARD CUT"]:e.phase===2?["DECREE"]:["GAUNTLET","BACKSWING"];
    if(e.phase===1)sfx("bell");
  }
  if(e.p.chapter==="W5"){
    e.warnings=e.phase===1?[e.cycle%2?"LASH":"INK JET"]:e.phase===2?["FIRST LIMB","SECOND LIMB"]:[e.cycle%2?"SURGE":"WHIRLPOOL"];
    e.inked=false;sfx("sonar");
  }
  if(e.p.chapter==="W3"){
    e.warnings=e.phase===1?["FALLING SLAB"]:e.phase===2?[e.cycle%2?"ERUPTION":"FISSURE"]:["ROCK","ROCK"];
    e.pebbles=0;sfx("choir");
    // The ridge wakes: wind stops and birds scatter once per encounter.
    if(e.cycle===1&&!reducedEffects)for(const x of [W*.55,W*.75,W*.9])burst(x,GY-260,"#2a2236",5);
  }
  if(e.p.chapter==="W9"){
    e.warnings={touch:[["STOMP","QUAKE"],["FINGERFALL"]],focus:[["FOCUS","RETURN"],["LENS FLARE"]],
      creation:[["BACKSWING"],["CREATION","CREATION"]]}[e.horror][(e.cycle-1)%2];
    sfx("chord",litSeals(e));
  }
  if(e.p.chapter==="L10")e.warnings=e.phase===1?["FALLING SHARD"]:["ECLIPSE","LENS FLARE"];
  if(e.p.chapter==="L9")e.warnings=e.phase===1?["PAW SWIPE"]:["CHARGE","BEAM"];
  if(e.p.chapter==="L8")e.warnings=e.phase===1?["ANCHOR DROP"]:["CHAIN","TIDE PULSE"];
  if(e.p.chapter==="L7")e.warnings=e.phase===1?["ROD DISCHARGE"]:["ARC","ARC"];
  if(e.p.chapter==="L6")e.warnings=e.phase===1?["CLUB SLAM"]:["ELBOW","BACKSWING"];
  if(e.p.chapter==="L5")e.warnings=e.phase===1?["NEEDLE LEG"]:["BITE","BITE"];
  if(e.p.chapter==="L4")e.warnings=e.phase===1?["HEEL SPARKS"]:["FIST","LAVA BURST"];
  if(e.p.chapter==="L1")e.warnings=e.phase===1?["PISTON STOMP"]:["HAMMER","TWIN HAMMER"];
  if(e.p.chapter==="L2")e.warnings=e.phase===1?["BOULDER TOSS"]:["FINGER SWEEP","RETURN SWEEP"];
  if(e.p.chapter==="L3")e.warnings=e.phase===1?["TAIL RAKE"]:["FROST BREATH","FROST SURGE"];
  if(e.p.chapter==="W1"){
    const names={quake:[["STOMP","QUAKE"],["FIST"]],sweep:[["SWEEP"],["COMBO","COMBO","COMBO"]],
      gaze:[["EYE BEAM"],["CRUSH"]],pulse:[["CORE","CORE"],["DELAYED FIST"]]};
    e.warnings=names[e.horror][(e.cycle-1)%2];
    if(!reducedEffects&&e.warnings[0].includes("FIST"))burst(HX,GY-290,"#edca8a",22);
  }
  e.breakable=turn%2===0;
  e.signature=e.horror?id:e.p.signature||id;e.heavy=!(worldBoss(e.p)&&turn%2); // see worldBoss
  e.wind=wind;e.hits=[wind];
  if(!e.colossal&&e.phase===2)gaps.push(e.horror==="eye"?1.25:.86);
  for(const gap of gaps)e.hits.push(e.hits.at(-1)+gap);
  e.pulses=e.hits.length;
  e.end=e.hits.at(-1)+Math.max(.48,e.p.recovery*e.tempo);
  e.hit=0;e.atk=.0001;e.guarding=false;
}
// Between two heavy sequences a giant throws a light attack: two quick ordinary blows that share one attack's damage, so
// guard, HP and damage-taken gear count (BUG-02). One dodge slips both. The rig's "light" pose names it and moves a limb the heavies do not lead with.
const LIGHT_GAP=.24;
const lightRig=e=>!e.colossal&&e.horror?RIG.chars[e.rig].light:null;
function lightAttack(e){
  e.light=true;e.move="light";e.ritual=e.heavy=e.breakable=e.guarding=false;e.signature=null;
  e.wind=e.p.windup*e.tempo;e.hits=[e.wind,e.wind+LIGHT_GAP];
  e.end=e.hits[1]+e.p.recovery*e.tempo;
  e.hit=0;e.atk=.0001;
}
// The bowing king lifts his gauntlet early between the slam and the real backswing,
// and the sphinx raises its paw before the real swipe.
// The false lift has no ring, no sound and no damage; it only tests patience.
const FEINTS={W4:"BACKSWING",W9:"BACKSWING",L9:"PAW SWIPE"};
function kingFeint(e){
  if(!e.atk||!FEINTS[e.p.chapter]||e.warnings?.[e.hit]!==FEINTS[e.p.chapter])return 0;
  const f=(castProgress(e)-.15)/.4;
  return f>0&&f<1?Math.sin(Math.PI*f):0;
}
// Royal Guard: the caught hit deals nothing and one counter lands on its source.
// Direct damage only, so no heroHit, form echo, counter window or second guard.
function royalCounter(src){
  const d=G.royal.dmg;G.royal=null;
  floatText(G.hx,GY-heroLift()-100,"ROYAL GUARD","#ffd24a",true);burst(G.hx+16,GY-heroLift()-40,"#ffd24a",10);sfx("block");
  if(!src||src.dead||src.hp<=0||!G.enemies.includes(src))return;
  src.hp-=worldHide(src,src.plate>0?plateHit(src,d):d);src.hurt=.15;
  const p=partImpact(src);impact(p?.x??src.x,p?.y??GY-45,1);floatText(p?.x??src.x,(p?.y??GY-60*Math.min(src.size,1.6))-14,d,"#ffd24a",true);
  if(src.hp<=0)killEnemy(src);
}
function castProgress(e,t=e.atk){
  const start=e.hits[e.hit-1]||0;
  return e.hit>=e.hits.length?0:(t-start)/(e.hits[e.hit]-start);
}
function breakCast(e){
  if(staged(e))e.reel={attack:e.attack,from:stageKey(e)};
  if(e.rig==="frost_wyrm")e.broken={t:G.t,frost:wyrmFrost(e)}; // drawing only: the frost a stagger sheds
  e.atk=0;e.signature=null;e.breakable=false;e.staggers=(e.staggers||0)+1;
  e.cd=e.cdMax=1.5;
  floatText(HX,GY-160,"STAGGER","#7dffda",true);sfx("block");
}
// A phase owns an exposed point and a pair of existing ritual sequences.
// The boss stays one actor throughout. No vertical movement or new targeting.
function startColossal(e,phases){
  e.colossal=phases;
  e.phase=1;
  e.style="slam";
  e.moving=false;
  e.unyielding=true;
  focusColossal(e,phases[0]);
  e.x=HX+heroReach(e)-2;
  e.cd=e.cdMax=BOSS_INTRO;
}
function focusColossal(e,phase){
  if(!exposePart(e,phase.point)||!e.p.chapter)return;
  // Lower the selected joint into the strike plane, clipping below the lane.
  e.focusY=(RIG.master.ground[1]-e.contact[1])*foeScale(e)-60;
}
function updateColossal(e){
  if(e.dead)return;
  while(e.phase<e.colossal.length&&e.hp<=e.maxHp*e.colossal[e.phase].at){
    const phase=e.colossal[e.phase++];
    if(e.p.chapter&&!reducedEffects){
      const p=partImpact(e);
      burst(p.x,p.y,"#f6cc83",24);
    }
    focusColossal(e,phase);
    e.atk=e.hit=e.cycle=0;
    e.breakable=e.guarding=false;
    e.signature=null;
    e.cd=e.cdMax=.9;
    if(e.p.chapter!=="W5")G.shots.length=0; // the Abyssal One's ink in flight resolves once through a limb swap
    sfx("slam");
  }
  // A weapon swap must not strand the newly exposed point out of reach.
  e.x=HX+heroReach(e)-2;
}
function beginAttack(e){
  e.attack=(e.attack||0)+1;e.result=null;
  if(e.colossal){
    e.cycle++;
    e.tempo=1;
    e.ritual=true;
    e.horror=e.colossal[e.phase-1].pattern;
    sfx("roar");
    return horrorCast(e);
  }
  const enraged=e.hp<=e.maxHp*.5;
  if((e.horror||e.style==="command"||e.p.secondMove)&&enraged&&e.phase===1){
    e.phase=2;
    if(e.p.secondMove)e.style=e.p.secondMove;
    floatText(e.x,GY-120,"ENRAGED","#ffb84d",true);
  }
  e.move=e.style==="command"?(e.phase===2&&e.cycle%2?"flurry":"slam"):e.style;
  e.cycle++;
  e.tempo=e.phase===2 ? .75 : e.style==="frenzy"&&enraged ? .60 : 1;
  if(e.boss&&!practice&&e.hp<=e.maxHp*.2){e.tempo*=.85;if(!e.last){e.last=true;floatText(e.x,GY-140*Math.min(e.size,1.6),"FINAL STAND!","#ff4a3a",true)}} // low-HP enrage (plan step 2): a little faster
  e.light=false;if(lightRig(e)&&e.cycle%2===0)return lightAttack(e);
  e.ritual=e.horror||(e.boss&&e.p.unlock>=3500&&e.cycle%3===0);
  if(e.rig==="orc_warchief")e.restNeck="axe"; // the overhead chop
  if(e.rig==="thunder_revenant")e.restNeck=e.move==="slam"||e.cycle%3===0?"core":"skull"; // both fists for slams and storms, else the lead one
  if(e.rig==="tempest_hydra")e.restNeck=e.move==="slam"||e.cycle%3===0?"trunk":"anvil_head"; // both heads fall for waves and storms, else bite in turn
  if(e.ritual)return horrorCast(e);
  e.wind=e.p.windup*e.tempo;
  // Every third attack of a boss or elite is a heavy once regions switch them on: a longer, magenta windup that guard and armour do
  // not reduce, avoided only by DODGE (difficulty plan step 4: a stacked hero still has to play).
  e.signature=e.cycle%3===0&&e.p.signature;
  e.heavy=!!e.signature||((e.boss||e.elite)&&!practice&&effectOn("heavies")&&e.cycle%3===0);
  if(e.heavy){e.wind*=HEAVY_WIND;sfx("warn");floatText(e.x,GY-110*Math.min(e.size,1.6),"!","#ff4df5",true)}
  e.hits=e.move==="flurry"&&!e.heavy?[e.wind,e.wind+.22]:[e.wind]; // a heavy is one blow
  if(e.signature){
    // The full sequence fits inside one well-timed dodge. Split the existing heavy damage budget.
    const beats=SIGNATURE_BEATS[e.signature]||[0];
    e.wind=Math.max(1.1,e.wind);
    e.hits=beats.map(t=>e.wind+t);
    e.pulses=beats.length;
  }
  if(e.haste){e.wind*=e.haste;e.hits=e.hits.map(h=>h*e.haste)}
  e.end=e.hits.at(-1)+e.p.recovery*e.tempo*(e.haste||1);
  if(e.rig==="root_ox")e.paws=0;
  if(e.rig==="reed_hydra")e.restNeck=e.cycle%2?"reed_far":"reed_near";
  if(e.rig==="orc_warchief"&&e.hits.length>1)e.restNeck="grip"; // the enraged double cut
  if(e.rig==="bell_knight")e.chimes=0;
  // G3 tells. The bud is open for the whole windup, the feint deals nothing, the shield drops before the bash.
  if(e.rig==="thorn_elder"){e.breakable=true;e.bloomed=false}
  if(e.rig==="crown_sentinel")e.feinted=false;
  // G4 tells. The widow's coils are open to a finisher, the eel flashes once, the ram lowers its horns before the rush.
  if(e.rig==="reef_widow"){e.breakable=true;e.coils=0}
  if(e.rig==="lantern_eel")e.flashed=false;
  if(e.rig==="astral_ram")e.lowered=false;
  e.hit=0;e.atk=.0001;e.guarding=false;
}
// Pose and contact are sampled from the same clock. Each strike reaches full extension at contact.
function attackPose(e,t=e.atk){
  if(!e.atk)return 0;
  // The sentinel's feint: a full false swing in mid windup with no damage frame.
  if(e.rig==="crown_sentinel"&&t<e.wind){const f=(t/e.wind-.35)/.2;if(f>0&&f<1)return .8*Math.sin(Math.PI*f)}
  const next=e.ritual?e.hits[e.hit]:e.wind;
  if(t<next){
    let q=e.ritual?castProgress(e,t):t/e.wind;
    if(e.ritual&&e.hit){
      if(q<.3)return 1-q/.3;
      q=(q-.3)/.7;
    }
    return q<.7?-.45*q/.7:-.45+1.45*(q-.7)/.3;
  }
  if(e.signature&&t<=e.hits.at(-1))return 1;
  if(e.hits.length>1&&t<e.hits[1])return 1-1.25*Math.sin(Math.PI*(t-e.wind)/(e.hits[1]-e.wind)); // haste shortens the gap
  return clamp((e.end-t)/(e.end-e.hits.at(-1)),0,1);
}
// ---- Staged bosses (rig.json "stage") ----
// A staged boss moves its own joints through every blow, flinch, stagger, phase handoff and its defeat. The pose is a pure
// function of the clocks the fight already runs on (e.atk, e.cd, e.revealTime), so it decides nothing.
const staged=e=>e.colossal&&e.p.chapter?RIG.chars[e.rig]?.stage:null;
const reeling=e=>!e.atk&&e.cycle>0&&e.reel?.attack===e.attack&&!!e.reel;
const REVEAL_T=1.8,PULSE={breath:t=>Math.sin(t*1.7),lag:t=>Math.sin(t*1.7-.9),beat:t=>Math.exp(-4*(t*1.15%1))-.25,blink:t=>Math.max(0,Math.cos(t*1.3))**60};
function stageKey(e,atk=e.atk){
  const s=staged(e),{sample,blend}=RigDetail;
  if(e.revealTime!=null)return sample(s.collapse,e.revealTime/REVEAL_T);
  if(!atk){
    const q=e.cdMax>0?1-e.cd/e.cdMax:1;
    if(!e.cycle)return sample(s.enter[e.phase-1],q);
    if(reeling(e)){const u=clamp(q/.2,0,1);return blend(e.reel.from,sample(s.stagger,q),u*u*(3-2*u))}
    return {};
  }
  const n=e.hits.filter(h=>h<=atk).length,last=e.hits.length-1,blow=i=>s.moves[e.warnings[i]],from=e.hits[n-1]||0;
  if(n>last)return sample(blow(last),1+(atk-from)/(e.end-from),true);
  // A follow-up starts from the blow that just landed, not from rest.
  const track=n?[[0,blow(n-1).find(k=>k[0]===1)[1]],...blow(n).slice(1)]:blow(n);
  return sample(track,(atk-from)/(e.hits[n]-from),true);
}
function stageJoints(e,atk=e.atk){
  const s=staged(e);if(!s)return null;
  const key=stageKey(e,atk),add=(pose,w)=>{for(const k in pose){const v=key[k]??=[0,0,0,0,0];key[k]=v.map((n,i)=>n+w*(pose[k][i]||0))}};
  if(!reducedEffects&&e.revealTime==null){
    const t=G.t-(e.atk-atk)+(e.seed||0),calm=atk?Math.max(.3,1-atk/.3,1-(e.end-atk)/.3):1; // breathing never blurs a tell
    for(const [curve,pose] of s.idle)add(pose,calm*PULSE[curve](t));
    if(e.hurt)add(s.flinch,Math.min(1,e.hurt/.15));
  }
  const rest=e.x-foeFront(e);
  return RigDetail.solve(RIG.chars[e.rig],key,(rest-HX)/foeScale(e)-2);
}
// Where a point fixed to a bone is drawn, in lane coordinates.
function stagePoint(e,bone,point){
  const [x,y]=RigDetail.point(RIG.chars[e.rig],bone,point,{clip:"strike",amp:0,joints:stageJoints(e)}),[gx,gy]=RIG.master.ground,k=foeScale(e);
  return {x:e.x+e.ko+(e.step||0)-(x-gx)*k,y:GY+(e.revealTime==null?e.focusY||0:0)+(y-gy)*k};
}
// The light attack's own pose, blended on the shared swing amplitude.
const lightJoints=(e,pose)=>e.light&&e.atk?RigDetail.light(RIG.chars[e.rig],pose):null;
const stageContact=e=>stagePoint(e,staged(e).contact[e.colossal[e.phase-1].point],e.contact);
// ---- Timing contract (GAME-01b) ----
// Everything runs on e.atk, game-time seconds since the windup began. Drawing reads these values and decides nothing.
// attackBeat(e): the beat in progress, or null. at = when the blow is due, from/until = its contact interval, windup = 0..1.
// strikePoint(e,atk): where the drawn weapon tip (or leading limb) is at that moment, in lane coordinates.
// e.result: the one outcome of the latest beat: {beat, time, outcome, x, y}. time is on G.t, outcome is
// "hit", "dodge", "blocked" (no HP lost), "miss", or "launched" until that beat's projectile lands.
const CONTACT_WAIT=.2,CONTACT_STEP=1/120; // a blow may reach the hero this long after its beat; sampled this finely whatever the frame rate
function attackBeat(e){
  if(!e.atk||e.hit>=e.hits.length)return null;
  const at=e.hits[e.hit],start=e.hits[e.hit-1]||0;
  return {beat:e.hit,start,at,from:at,until:spatial(e)?Math.min(at+CONTACT_WAIT,e.end):at,windup:clamp((e.atk-start)/(at-start),0,1)};
}
// Casts, shots, ground slams, explosions and greater foes keep their own fixed contact at the beat.
const spatial=e=>!e.ritual&&!e.signature&&!ranged(e)&&!e.p.greater&&(e.light||e.style!=="slam")&&e.move!=="detonate";
const heroFront=()=>G.hx+(bodyFront(S.look)??30)*RIG_K;
// Drawn movement of the body on top of its lane position, in the foe's mirrored local space. Shared with drawEnemy.
function actorShift(e,pose,t,focused){
  const M=new DOMMatrix(),s=e.size,flight=e.p.airborne||e.p.family==="flying";
  if(flight)M.translateSelf(0,(e.boss?-8:-15)+Math.sin(t*5+e.seed)*5);
  if(e.rig==="astral_ram"&&e.move==="pounce"){
    // Four planted hooves through compression. Only the airborne bound moves
    // forward, landing flat at the same rush distance on the contact frame.
    const bound=Math.max(0,pose);
    M.translateSelf((RAM_RUSH/e.size+14)*bound,-9*Math.sin(Math.PI*bound));
  }else if(e.move==="pounce"||e.move==="dash")M.translateSelf(14*pose,["root_ox","dune_serpent","iron_boar","amber_stag","siege_tortoise","mire_king","gale_chimera","abyss_leviathan","dusk_wyrm"].includes(e.rig)?0:-Math.max(0,pose)*10);
  M.translateSelf(0,-leapNow(e)/s);
  if(e.p.family==="sky_manta")M.translateSelf(0,22*Math.max(0,pose));
  if(!focused&&e.style==="slam"&&!["ogre_brute","bone_colossus","thunder_revenant","tempest_hydra"].includes(e.rig))M.translateSelf(0,Math.min(0,pose)*12);
  if(flight&&e.atk&&!e.boss){const pulse=1+.14*Math.sin(e.atk*22);M.translateSelf(0,-58).scaleSelf(pulse,pulse).translateSelf(0,58)}
  if(e.hurt&&!focused){
    // Keep recoil from throwing an entire wing out of frame on a critical hit.
    const recoil=e.hurt/Math.max(1,s/2);
    M.translateSelf(-recoil*44,0).scaleSelf(1+recoil*.5,1-recoil*.5);
  }
  return M;
}
// Secondary motion bends some joints of detailed foes, so contact must sample the same variant.
const foeDetailed=e=>e.boss||e.size*(RIG.master.ground[1]-rigPt(e.rig,"bar")[1])>RIG.master.ground[1]-rigPt("samurai","bar")[1];
// Drawing inputs for rigs with keyed poses: attack time (0 to 1 over the windup, contact at 1, 2 when recovered), the hit
// reaction, the fall and how far the hero is from where he usually stands, in degrees. Nothing here is read by combat.
const FLINCH_T=.55,LET_GO=.3;
function actPose(e,atk=e.atk){
  if(!RIG.chars[e.rig]?.acts)return null;
  if(e.hurt>(e.hurtSeen||0)&&!(G.t-e.flinchT<.34))e.flinchT=G.t; // a flurry keeps one recoil going instead of restarting it
  e.hurtSeen=e.hurt;
  const flinch=(G.t-e.flinchT)/FLINCH_T,k=foeScale(e),[x,y]=rigPt(e.rig,"look"),[gx,gy]=RIG.master.ground;
  const eye=GY-(gy-y)*k,sight=(ex,hx,hy)=>Math.atan2(hy-eye,ex-(x-gx)*k-hx)*180/Math.PI;
  let beat=atk?atk<e.wind?atk/e.wind:1+clamp((atk-e.wind)/(e.end-e.wind),0,1):undefined,hold=1;
  // An interrupted attack relaxes from where it was cut instead of snapping back to rest.
  if(!atk){hold=e.lastPose?.beat<1.9?clamp(1-(G.t-e.lastPose.t)/LET_GO,0,1):0;hold*=hold*(3-2*hold);if(hold)beat=e.lastPose.beat}
  else if(e.light)beat=undefined; // a light attack moves its own joints and never the heavy's
  else if(atk===e.atk)e.lastPose={beat,neck:e.restNeck,t:G.t};
  return {beat,hold,restBone:atk?e.restNeck:e.lastPose?.neck,
    stagger:flinch<1?flinch:undefined,fall:e.dead>0?Math.min(1,e.dead/.6):undefined,
    aim:clamp(sight(e.x,G.hx,GY-heroLift()-45)-sight(HX+heroReach(e)-2,HX,GY-45),-16,16)};
}
// A rebuilt chapter creature drives its own joints, also while the camera holds one part. Shared by drawing and contact.
const rigPose=(e,atk,t)=>e.rig==="frost_wyrm"?wyrmPose(e,atk,t):null;
function strikePoint(e,atk=e.atk){
  if(!RIG.master||!RIG.chars[e.rig])return null;
  const L=enemyLoadout(e),t=G.t-(e.atk-atk),focused=!!e.colossal&&!!e.p.chapter,pose=attackPose(e,atk),[gx,gy]=RIG.master.ground;
  const ly=rigLayers(L,{...actPose(e,atk),clip:"strike",joints:stageJoints(e,atk)||lightJoints(e,pose),pose:focused||e.light?0:pose,style:e.style,t:t+e.seed,detailed:foeDetailed(e),restBone:e.restNeck,omit:focused?e.colossal[e.phase-1].omit:null,swap:rigPhase(e)?.swap,...rigPose(e,atk,t),only:L.weapon?["weapon"]:null});
  if(!ly)return null;
  const base=new DOMMatrix().translateSelf(e.x+e.ko+(e.step||0),GY+(focused?e.focusY||0:0)).scaleSelf(-e.size,e.size)
    .multiplySelf(actorShift(e,pose,t,focused)).scaleSelf(RIG_K,RIG_K).translateSelf(-gx,-gy);
  let best=null;
  for(const [,v,M] of ly){
    if(!v.bone)continue; // decorative attachments never touch
    const B=base.multiply(M),[ax,ay]=v.anchor,[w,h]=v.size;
    for(const [x,y] of L.weapon?[weaponEnd(v)]:[[-ax,-ay],[w-ax,-ay],[-ax,h-ay],[w-ax,h-ay]]){
      const p=B.transformPoint(new DOMPoint(x,y));
      if(!best||p.x<best.x)best={x:p.x,y:p.y,mid:B.transformPoint(new DOMPoint(w/2-ax,h/2-ay)).y};
    }
  }
  return best;
}
// Some limb rigs stand by a reach their contact pose never shows (the farthest pose is the recoil). Credit the shortfall in
// px, so existing art still connects from its own stance. Weapon rigs need none.
function limbCredit(e){
  const L=enemyLoadout(e);if(L.weapon)return 0;
  const key="c"+e.style+e.rig;
  if(!(key in GEO)){
    const full=strikeFront(L,e.style),ly=full!=null&&rigLayers(L,{clip:"strike",pose:1,style:e.style,detailed:foeDetailed(e)});
    if(!ly)return 0;
    let r=-1e9;
    for(const [,v,M] of ly)if(v.bone)for(const x of [0,v.size[0]])for(const y of [0,v.size[1]])r=Math.max(r,M.transformPoint(new DOMPoint(x-v.anchor[0],y-v.anchor[1])).x);
    GEO[key]=Math.max(0,full-(r-RIG.master.ground[0]));
  }
  return GEO[key]*foeScale(e);
}
// Walk the current beat's contact interval through the time this frame covered. null = still on its way.
function sampleContact(e,from){
  const {at,until}=attackBeat(e);
  // A blow due mid-dodge resolves at once as dodged: waiting could land it after the hero hops back.
  if(G.hs==="dodge"||!spatial(e))return {at,fixed:true};
  const end=Math.min(e.atk,until),p=firstTouch(e,clamp(from,at,end),end);
  if(!p)return {at,fixed:true}; // art not loaded: judge by lane reach
  return p.touched||e.atk>=until?p:null;
}
// The strike point when it first touches the hero between two attack times, or untouched at the end of them.
function firstTouch(e,t,end){
  const front=heroFront()+limbCredit(e);
  for(;;t=Math.min(end,t+CONTACT_STEP)){
    const p=strikePoint(e,t);
    if(!p)return null;
    const touched=p.x<=front;
    if(touched||t>=end)return {at:t,...p,touched};
  }
}
// A flying hero hovers above the blows of most foes, so a melee foe leaps to him for its swing. The leap is only vertical and
// contact is judged on the lane, so it never changes when or whether a blow lands. It lands again if the swing is cut short.
const LEAP_T=.18,LEAP_TO=70; // seconds up or down; px above the ground, the shins of a hovering hero
const liftTo=y=>G.lift*Math.max(0,LEAP_TO-(GY-y)); // how far a blow at y has to rise to reach him
const leapNow=e=>e.leap?e.leapY*Math.sin(e.leap*Math.PI/2):0;
function updateLeap(e,dt){
  const swing=e.atk>0&&e.hit<e.hits.length&&spatial(e)&&e.atk>=e.wind-LEAP_T;
  if(swing&&!e.leap){
    const {at,until}=attackBeat(e),p=firstTouch(e,at,until);
    e.leapY=p?liftTo(enemyLoadout(e).weapon?p.y:Math.max(p.y,p.mid)):0; // a limb is only known by its box, so go by the lower of its corner and its middle
  }
  e.leap=clamp((e.leap||0)+(swing?dt:-dt)/LEAP_T,0,1);
}
// The single place a beat turns into an outcome.
function settle(e,mark,strike){
  const hp=G.hp,shots=G.shots.length;
  G.struck=false;strike();
  const outcome=G.struck?G.hs==="dodge"?"dodge":G.dead||G.hp<hp?"hit":"blocked":G.shots.length>shots?"launched":"miss";
  const old=e.result;
  if(mark.attack!==e.attack||old&&(old.beat>mark.beat||old.beat===mark.beat&&old.outcome!=="launched"))return; // a late shot never overwrites a newer beat
  const gap=e.hits[mark.beat+1]-e.hits[mark.beat];
  if(outcome==="dodge"&&gap<=QUICK_GAP)stretchDodge(e.hits[mark.beat+1]-e.atk+.05); // .05 covers a slow frame
  e.result={beat:mark.beat,time:mark.time,outcome,x:mark.x??null,y:mark.y??null};
}
const SIGNATURE_BEATS={
  whirlwind:[0,.16],storm:[0,.09,.18],barrage:[0,.06,.12,.18],
  tempest:[0,.17],cataclysm:[0,.12,.2]
};
// Greater foes share one contact frame and one damage event. The drake
// breathes to a fixed point on the lane, even if the hero dodges away.
const RAM_RUSH=70;
function fieldPoint(e,key){
  const [x,y]=rigPt(e.rig,key),[gx,gy]=RIG.master.ground,k=foeScale(e);
  return {x:e.x+e.ko+(e.step||0)-(x-gx)*k,y:GY+(y-gy)*k};
}
// The same for a point carried by a joint, wherever the attack has moved it.
function jointPoint(e,bone,at){
  const [x,y]=RigDetail.point(RIG.chars[e.rig],bone,at,{...actPose(e),clip:"strike",t:G.t+e.seed}),[gx,gy]=RIG.master.ground,k=foeScale(e);
  return {x:e.x+e.ko+(e.step||0)-(x-gx)*k,y:GY+(y-gy)*k};
}
// How far from the hero a greater foe's strike still lands. A breath carries past its mark, and the ram's rush carries it a
// body length past its stance, so stepping back alone does not clear it.
function greaterReach(e){
  const strike=e.p.greater&&rigPt(e.rig,"strike");
  return strike?(strike[0]-RIG.master.ground[0])*foeScale(e)+(rigPt(e.rig,"mouth")?114:0)+(e.rig==="astral_ram"?RAM_RUSH:0)+(bodyFront(S.look)??30)*RIG_K:Infinity;
}
function enemyContact(e,touched){
  // Mid-dodge, reach is judged from where the hop began, so backing away still earns the dodge and a true miss does not.
  const heroX=G.hs==="dodge"?G.dodgeX??G.hx:G.hx;
  if(e.p.greater){
    e.breakable=false;
    const end=fieldPoint(e,"strike"),mouth=rigPt(e.rig,"mouth");
    end.y-=liftTo(end.y);
    if(e.rig==="coil_archer"){
      G.fx.push({k:"reedArrow",...fieldPoint(e,"nock"),end,t:0});
      sfx("swing");
    }else if(mouth){
      G.fx.push({k:"breath",...fieldPoint(e,"mouth"),end,t:0});
      sfx("roar");
    }else if(e.rig==="lantern_eel"){
      G.fx.push({k:"pulse",...jointPoint(e,"gill_2",[110,65]),end,t:0});sfx("roar");
    }else{
      impact(end.x,end.y,2);
      sfx(e.rig==="quarry_guard"||e.rig==="bronze_herald"?"slam":"swing");
    }
    if(e.x+e.ko+(e.step||0)-heroX<=greaterReach(e)&&heroX<e.x)hitHero(e.dmg*(e.rig==="coil_archer"&&S.look.armour==="scaleguard"?.8:1),e);
    return;
  }
  if(e.signature){
    if(e.ritual)e.breakable=false;
    if(e.warnings?.[e.hit-1]==="INK JET")return; // the launched ink carries this beat's damage
    if(e.hit===1){sfx("slam");impactFrame("storm",HX,GY-55)}
    burst(HX,GY-55,SPECIAL_INK[e.signature],12);
    const hp=G.hp;
    hitHero(e.heavy?e.dmg:e.dmg/e.pulses,e);
    // A landed needle leaves a web that pauses stamina recovery. It never blocks a dodge.
    if(e.warnings?.[e.hit-1]==="NEEDLE LEG"&&G.hp<hp&&!G.dead)G.webT=1.6;
    if(e.signature==="bloodrite"&&G.hp<hp){
      const heal=Math.min(e.maxHp*.05/e.pulses,e.maxHp-e.hp,e.maxHp*.25-(e.rite||0)); // a quarter bar per fight: unlimited, it outheals a slow weapon for ever
      if(heal>0){
        e.hp+=heal;e.rite=(e.rite||0)+heal;
        floatText(e.x,GY-120,"+"+Math.max(1,Math.round(heal/e.maxHp*100))+"%","#7dff8a");
      }
    }
    return;
  }
  if(ranged(e)){
    if(e.style==="arrow")sfx("swing");
    const muzzle=strikePoint(e,e.hits[e.hit-1])||{x:e.x-foeFront(e),y:GY-34*e.size}; // arrows and spells leave the bow or staff tip as posed on the beat
    G.shots.push({x:muzzle.x,y:muzzle.y,style:e.style,dmg:e.dmg,src:e.heavy?{heavy:1,boss:e.boss}:null,foe:e,attack:e.attack,beat:e.hit-1});
    return;
  }
  if(e.style==="slam"&&!e.light){
    const x=e.x-Math.min(59*e.size,foeFront(e));
    burst(x,GY-3,"#f6cd82",14);G.shake=6;sfx("slam");
    G.shots.push({x,y:GY-3,style:"quake",dmg:e.dmg,src:e.heavy?{heavy:1,boss:e.boss}:null,foe:e,attack:e.attack,beat:e.hit-1});
    return;
  }
  sfx("swing");
  if(e.move==="detonate"){
    if(e.rig==="goblin_sapper"){ // the bomb goes off in front of him, so it is gone when he is thrown back
      const x=e.x-foeFront(e)*.8,y=GY-50*e.size;
      impact(x,y,3);burst(x,y,"#ff8b33",18);burst(x,y,"#4a4558",10);sfx("slam");e.blown=["bomb","spark"];
    }else burst(e.x,GY-44,"#ff8b33",24);
    e.dead=.001;e.hp=0;
  }
  if(touched||e.x-heroX<=meleeRange(e)+6+RANK*Math.max(1,e.rank||0))hitHero(e.dmg*(e.light?1/e.hits.length:e.style==="command"&&e.move==="flurry"?.65:1),e);
}
function updateEnemy(e,dt,scroll,front){
  e.hurt=Math.max(0,e.hurt-dt);
  if(!ranged(e)){const want=e.rank>0&&!(e.atk>0&&e.atk<e.end)?PILE_WAIT:0;e.step=(e.step??want)+(want-(e.step??want))*Math.min(1,dt*14)} // drawn only: the foes behind the front one wait a step back and come in for the swing; the front one stays hittable
  e.ko*=Math.exp(-dt*4); // knockback is a drawn offset only, so it never changes spacing or who gets hit
  if(e.dead>0){e.dead+=dt;return}
  if(e.afterHits?.length){tickAfterHits(e,dt);if(e.dead)return}
  if(e.colossal)updateColossal(e);
  updateLeap(e,dt);
  const changing=!e.colossal&&e.p.secondMove&&e.hp<=e.maxHp*.5;
  const close=e.colossal?heroReach(e)-2:Math.min(meleeRange(e),heroReach(e)-2,greaterReach(e)-2); // a foe that out-reaches the hero still comes into the hero's reach, or the hero could never hit it
  const stop=ranged(e)&&!changing?(e.p.standoff??(e.style==="spell"?260:280)):close;
  // Hold the file on the hero's right even when a faster follower reaches the front.
  // Melee piles onto the hero (owner, 2026-12-19): followers stand almost on the front foe's spot, all overlapping, a few
  // px apart only so they don't read as one sprite. Seeing every body does not matter; drawEnemy steps the attacker in.
  const pack=front&&!ranged(e)&&!ranged(front);
  e.rank=pack?Math.min(3,(front.rank||0)+1):0;
  const gap=pack?2+e.seed%5:28+12*(Math.min(1.6,e.size)+Math.min(1.6,front?.size||0));
  const lane=front?front.x+gap:-Infinity;
  const floor=pack?Math.max(G.hx+20,lane):Math.max(HX+close,G.hx+20,lane); // a piled foe takes the front foe's spot, whatever its own reach
  e.x=Math.max(floor,e.x-scroll*dt);
  // Shooters keep their distance (owner, 2026-12-19): when the hero closes in they hop back, then need a rest before
  // the next hop, so walking at them still catches them and the hero can always hit back.
  e.hopCd=(e.hopCd||0)-dt;
  if(e.hop>0){e.hop=Math.max(0,e.hop-dt);e.x+=HOP_V*dt;return}
  if(ranged(e)&&!changing&&!e.atk&&e.hopCd<=0&&(e.hops||0)<HOP_MAX&&e.x-G.hx<stop*.62){e.hops=(e.hops||0)+1;e.hop=HOP_T;e.hopCd=HOP_REST;e.guarding=false;sfx("swing");burst(e.x,GY-3,"#d9c9a5",6);return}
  if(e.atk>0){
    e.atk+=dt;
    if(e.p.chapter==="W2"&&e.rattles<3&&e.atk>=e.wind*(.15+.19*e.rattles)){
      sfx("rattle");e.rattles++;
    }
    // Loose pebbles are decoration only: particles never reach hitHero.
    if(e.p.chapter==="W3"&&e.warnings?.[e.hit]==="FALLING SLAB"&&e.pebbles<3&&e.atk>=e.wind*(.2+.2*e.pebbles)){
      e.pebbles++;burst(HX+rnd(-20,20),GY-330,"#aab6cc",reducedEffects?2:6);
    }
    // The ink leaves early and is timed to reach the hero on the beat, so the ring and the impact agree.
    if(e.p.chapter==="W5"&&!e.inked&&e.warnings?.[e.hit]==="INK JET"&&castProgress(e)>=.6){
      e.inked=true;const left=e.hits[e.hit]-e.atk;
      G.shots.push({x:G.hx+190*left,y:GY-140,style:"ink",dmg:e.dmg,src:{heavy:1,boss:true},foe:e,attack:e.attack,beat:e.hit});
    }
    if(e.rig==="root_ox"&&e.paws<2&&e.atk>=e.wind*(.22+.35*e.paws)){
      const foot=fieldPoint(e,e.paws?"paw_far":"paw");
      burst(foot.x,foot.y,"#b68656",9);sfx("beat");e.paws++;
    }
    if(e.rig==="thorn_elder"&&e.breakable&&!e.bloomed&&e.atk>=e.wind*.15){
      e.bloomed=true;const b=fieldPoint(e,"bud");
      G.fx.push({k:"bud",...b,r:Math.max(24,9*foeScale(e)),t:0,life:e.wind*.85,foe:e});floatText(b.x,b.y-24,"BUD","#ff7fb8");sfx("bell");
    }
    if(e.rig==="crown_sentinel"&&!e.feinted&&e.atk>=e.wind*.45){
      e.feinted=true;const s=fieldPoint(e,"strike");
      G.fx.push({k:"feint",...s,t:0});sfx("whiff");floatText(s.x,s.y-90,"FEINT","#d8d8d8");
    }
    if(e.rig==="reef_widow"&&e.breakable&&e.coils<2&&e.atk>=e.wind*(.15+.35*e.coils)){
      e.coils++;const h=fieldPoint(e,"hit"),t=fieldPoint(e,"bar"),b={x:(h.x+t.x)/2,y:h.y*.6+t.y*.4};
      G.fx.push({k:"coil",...b,r:(h.y-t.y)*.5/e.coils,t:0,life:.3});floatText(b.x,b.y-40,"COIL","#ff9ec4");sfx("rattle");
    }
    if(e.rig==="lantern_eel"&&!e.flashed&&e.atk>=e.wind*.6){
      e.flashed=true;const l=jointPoint(e,"lantern",[194,37]);
      G.fx.push({k:"flash",...l,t:0});floatText(l.x,l.y-40,"FLASH","#ffe066");sfx("bell");
    }
    if(e.rig==="astral_ram"&&!e.lowered&&e.atk>=e.wind*.3){
      e.lowered=true;const h=fieldPoint(e,"horns");
      burst(h.x,h.y,"#ffd54a",reducedEffects?3:10);floatText(h.x,h.y-60,"HORNS","#ffd54a");sfx("beat");
    }
    if(e.rig==="bronze_herald"){
      const up=e.atk<e.wind*.55;
      if(e.guarding&&!up){sfx("block");floatText(e.x,GY-110,"SHIELD DOWN","#ffd9a0")}
      e.guarding=up&&!e.hit;
    }
    if(e.rig==="bell_knight"&&e.chimes<2&&e.atk>=e.wind*(.15+.38*e.chimes)){
      e.chimes++;sfx("bell");
      // Follow the clapper through both sides of the swing, including a turn of the helm.
      G.fx.push({k:"chime",...jointPoint(e,"clapper",[117,88]),t:0});
    }
    while(e.hit<e.hits.length&&e.atk>=e.hits[e.hit]){
      // Melee damage lands when the weapon tip or limb touches the hero (owner, 2026-12-19); it waits up to CONTACT_WAIT
      // for contact, then whiffs. Sampled from the game clock, never from the last drawn frame.
      const mark=sampleContact(e,e.atk-dt);
      if(!mark)break;
      mark.time=G.t-e.atk+mark.at;mark.attack=e.attack;mark.beat=e.hit++;
      settle(e,mark,()=>{if(mark.fixed||mark.touched)enemyContact(e,mark.touched)});
      if(e.dead||G.dead)return;
    }
    if(e.atk>=e.end){
      e.atk=0;e.signature=null;e.pulses=1;e.cd=e.cdMax=e.p.cooldown*e.tempo;
    }
    return;
  }
  const position=pack?floor:Math.max(HX+stop,floor),inRange=e.x<=HX+stop+.5||(!ranged(e)&&e.x<=position+.5&&e.x-G.hx<=stop+RANK*Math.max(1,e.rank||0)); // a second-rank melee foe reaches past the front one
  e.moving=e.x>position+.5;e.ready=false;
  if(e.moving){
    const speed=e.waveFollower?Math.max(96,e.spd):e.spd;
    e.x=Math.max(position,e.x-speed*dt);e.guarding=false;
  }else if(inRange){
    e.ready=true;if(!(e.cdMax>=e.cd))e.cdMax=e.cd;
    e.cd-=dt;e.guarding=e.style==="block"&&e.cd>.28;
    if(e.cd<=0)beginAttack(e); // enemies no longer take turns: several can swing at once
  }else e.guarding=false;
}
// Dive toward the hit frame (45% of a swing), then climb back to the hover.
function aerialDive(a=G.atkAnim){
  return G.hs==="combo"?G.lift*Math.sin(Math.PI*a):0;
}
function dodgeArc(){
  return G.hs==="dodge"?Math.sin(Math.PI*clamp(G.dodgeT/G.dodgeLen,0,1)):0;
}
function heroLift(a=G.atkAnim){
  if(G.dead>0)return 0;
  const bob=reducedEffects?0:4*Math.sin(G.t*9)+12*dodgeArc();
  return G.lift*(46+bob)-18*aerialDive(a);
}
const shotSpeed=shot=>shot.style==="arrow"?290:190;
// Seconds until this foe's next blow reaches the hero, or null. An arrow, spell or ground wave counts from its arrival, not
// from its launch, so the attack bar flashes when a dodge helps.
function blowDue(e){
  let due=null;
  for(const s of G.shots)if(s.foe===e&&s.style!=="ink"){const left=Math.max(0,(s.x-(G.hs==="dodge"?G.dodgeX:G.hx))/shotSpeed(s));if(due==null||left<due)due=left}
  const launches=!e.signature&&!e.p.greater&&(ranged(e)||e.style==="slam"&&!e.light);
  if(e.atk&&!launches&&e.hit<e.hits.length){const left=Math.max(0,e.hits[e.hit]-e.atk);if(due==null||left<due)due=left}
  return due;
}
const DODGE_CUE=.35; // the attack bar flashes this long before each blow: just inside DODGE_T, so a tap anywhere in the flash is in time
function updateShots(dt){
  for(let i=G.shots.length-1;i>=0;i--){
    const shot=G.shots[i],dx=shotSpeed(shot)*dt;
    if(shot.style==="quake")shot.y=GY-3;
    else shot.y+=(GY-heroLift()-54-shot.y)*Math.min(1,dx/Math.max(1,shot.x-G.hx));
    shot.x-=dx;
    // Ink is timed to the beat's ring, so it resolves where the dodge began rather than chasing the backstep.
    if(shot.x<=(shot.style==="ink"&&G.hs==="dodge"?G.dodgeX:G.hx)){
      G.shots.splice(i,1);
      const strike=()=>hitHero(shot.dmg*(S.look.armour==="scaleguard"&&shot.style!=="quake"?.8:1),shot.src);
      if(shot.foe)settle(shot.foe,{attack:shot.attack,beat:shot.beat,time:G.t,x:shot.x,y:shot.y},strike);else strike();
      if(G.dead)return;
    }
  }
}
function drawShots(c){
  c.save();
  for(const shot of G.shots){
    const {x,y}=shot;
    c.strokeStyle="#1e192b";c.lineWidth=2;
    if(shot.style==="quake"){
      const k=1+2.6*G.lift*clamp(1-(x-G.hx)/70,0,1); // the wave rears up at a flying hero's feet
      c.fillStyle="#ffb832";c.beginPath();c.moveTo(x-6,y);c.lineTo(x,y-22*k);
      c.lineTo(x+6,y-6*k);c.lineTo(x+16,y-13*k);c.lineTo(x+20,y);c.closePath();
    }else if(shot.style==="arrow"){
      c.strokeStyle="#6b4424";c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.lineTo(x+30,y);c.stroke(); // shaft, fletching, head: readable in flight
      c.fillStyle="#e8412c";c.fillRect(x+24,y-4,7,3);c.fillRect(x+24,y+1,7,3);c.strokeStyle="#1e192b";c.lineWidth=2;
      c.fillStyle="#f9efce";c.beginPath();c.moveTo(x-6,y);c.lineTo(x+5,y-5);c.lineTo(x+5,y+5);c.closePath();
    }else if(shot.style==="ink"){
      c.fillStyle="#2a1a4e";c.strokeStyle="#7ff0e0";c.beginPath();c.arc(x,y,13,0,TAU);
    }else{
      c.fillStyle=({slag_slinger:"#ff9d2e",dirge_moth:"#ff5aa8"})[shot.foe?.rig]||"#85ffd2";c.beginPath();c.arc(x,y,6,0,TAU); // molten slag, censer smoke, or magic
    }
    c.fill();c.stroke();
  }
  c.restore();
}
function drawEnemy(c,e,t,noBar,ink){
  if(e.consumed)return;
  const hop=e.hop>0?Math.sin(Math.PI*e.hop/HOP_T)*22:0;
  const dx=e.x+e.ko+(e.step||0);
  // Keep the warning centred through the wrist turn and the bud's independent pulse.
  const bud=e.rig==="thorn_elder"&&e.breakable&&e.bloomed&&G.fx.find(f=>f.k==="bud"&&f.foe===e);
  const toWorld=bud&&c.getTransform().inverse();
  c.save();
  const focused=e.colossal&&e.p.chapter&&!e.dead;
  if(focused){
    c.beginPath();c.rect(-VIEW_W*2,-GY*3,VIEW_W*6,GY*4);c.clip();
    c.translate(0,e.focusY);
  }
  pullIntoVoid(c,e,dx,GY);c.translate(dx,GY-hop);
  const s=e.size;c.scale(-s,s); // face left
  if(e.revealTime!=null){
    c.globalAlpha=clamp((REVEAL_T-e.revealTime)/.35,0,1);
  }else if(e.dead>0&&RIG.chars[e.rig]?.acts?.defeat){ // collapses where it stands
    c.globalAlpha=clamp((1-e.dead/.6)/.3,0,1);
  }else if(e.dead>0){ // launched back, tips over and shrinks away (local x is mirrored: negative = screen right)
    const q=e.dead/.6;c.globalAlpha=clamp(1-q*q,0,1);
    c.translate(-q*(e.boss?20:44),-Math.sin(q*Math.PI)*(e.boss?4:14));c.rotate(-q*(e.boss?.25:.6));c.scale(1-q*.45,1-q*.45);
  }
  const rs=s;
  c.save();
  // no fallback: until the rig art is loaded nothing is drawn (the HP bar below still is)
  if(RIG.master&&e.rig&&RIG.chars[e.rig]){
    const pose=attackPose(e),m=actorShift(e,pose,t,focused);
    c.transform(m.a,m.b,m.c,m.d,m.e,m.f);
    const joints=stageJoints(e),act=actPose(e),clip=joints||act?.hold?"strike":e.dead?"idle":e.atk?"strike":e.moving?"walk":"idle";
    const detailed=foeDetailed(e);
    const unwind=e.p.chapter==="W2"&&!reducedEffects&&e.revealTime!=null?clamp(e.revealTime/1.1,0,1):0;
    rigDraw(c,0,0,RIG_K,enemyLoadout(e),{...act,clip,joints:joints||lightJoints(e,pose),detailed,unwind,restBone:e.atk?e.restNeck:act?.restBone,omit:focused?e.colossal[e.phase-1].omit:e.blown,swap:rigPhase(e)?.swap,...rigPose(e),onPart:e.rig==="frost_wyrm"?(k,x)=>wyrmPart(e,k,x):bud?(k,ctx)=>{
      if(k!=="bud")return;
      const [x,y]=rigPt(e.rig,k),[bx,by]=RIG.chars[e.rig].bones[k];
      const center=toWorld.multiply(ctx.getTransform()).transformPoint(new DOMPoint(x-bx,y-by));
      bud.x=center.x;bud.y=center.y;
    }:null,t:t+e.seed,pose:focused||joints||e.light&&e.atk?0:clip==="strike"?pose:undefined,style:e.style,
      filter:ink|| (focused&&reducedEffects?"none":e.hurt>.06?"brightness(0) invert(1)":e.hurt>0?"brightness(2.2)":e.p2&&e.boss?`sepia(.3) saturate(2) hue-rotate(-22deg) brightness(1.1) drop-shadow(0 0 ${7+3*Math.sin(G.t*6)}px #ff4a1a)`:e.phase===2&&!joints&&e.rig!=="frost_wyrm"?"saturate(1.65) brightness(1.16)":e.guarding?"brightness(1.2)":e.elite?"drop-shadow(0 0 5px #c58cff)":"none")});
  }
  c.restore();
  c.filter="none";c.restore();
  if(focused||noBar||e.dead>0||G.scene?.targets?.includes(e))return;
  const ex=e.colossal?W*.7:dx,bw=e.boss||e.p.greater?96:34*Math.max(1,s*.8),top=rigPt(e.rig,"bar"),by=Math.max((practice?55:42)*VIEW_W/W*(1+G.pullback)-GY*G.pullback,(top?GY-(RIG.master.ground[1]-top[1])*RIG_K*rs-14:GY-(e.boss?146:127)*rs-12)-(e.p.airborne||e.p.family==="flying"?22:0)-leapNow(e));
  c.save();
  if(e.boss||e.p.greater){
    const k=1+G.pullback;
    c.translate(ex,by);c.scale(k,k);c.translate(-ex,-by);
  }
  if(!ranged(e)&&e.rank>0&&!e.atk&&G.pileTop!==e)c.globalAlpha=.4; // foes waiting at the back of the pile: faded bars
  c.fillStyle="#000a";rr(ex-bw/2-1.5,by-1.5,bw+3,8,4);c.fill();
  // Attack bar (owner, 2026-12-19; 2026-12-22): amber fills while the foe gets ready, then the full bar turns red for the windup
  // and flashes only for the last DODGE_CUE seconds before each blow (owner: a long flash did not say when to dodge).
  const due=blowDue(e),wq=e.atk&&e.hit<e.hits.length?(e.ritual?castProgress(e):1):due!=null?1:!e.atk&&e.ready&&e.cdMax>0?clamp(1-e.cd/e.cdMax,0,1):0;
  if(wq>0){
    const live=e.atk||due!=null,flash=due!=null&&due<=DODGE_CUE&&Math.sin((DODGE_CUE-due)*40)>=0; // starts bright
    c.fillStyle="#000c";rr(ex-bw/2-1.5,by+6.5,bw+3,7,3);c.fill();
    c.fillStyle=live?(e.heavy?(flash?"#fff":"#ff4df5"):flash?"#ffd2c8":"#ff4a3a"):"#ffc24a";rr(ex-bw/2,by+8,bw*wq,4,1.5);c.fill();
    c.fillStyle="#fff";c.fillRect(ex+bw/2-1,by+6.5,1.5,7); // the end of the bar: the blow lands here
    c.font="12px system-ui";c.textAlign="right";c.fillStyle="#fff";c.fillText("⚔",ex-bw/2-2,by+14);
    if(!e.ritual&&e.heavy&&e.atk&&e.atk<e.wind){c.fillStyle="#ff4df5";c.font="18px 'Russo One',system-ui";c.textAlign="center";c.fillText(e.signature?(MOVES[e.signature]?.t||"TEMPEST")+" !":"!",ex,by-6)} // heavy: dodge it
  }
  c.fillStyle=e.guarding?"#89dbff":e.boss?"#e0b04a":e.elite?"#b06cff":"#e0554d";rr(ex-bw/2,by,bw*Math.max(0,e.hp/e.maxHp),5,3);c.fill();
  if(e.armor){c.strokeStyle="#c9d3dc";c.lineWidth=1.5;rr(ex-bw/2-1.5,by-1.5,bw+3,8,3);c.stroke()} // steel rim marks armour
  c.globalAlpha=1;
  if(e.elite){c.fillStyle="#d9b8ff";c.font="11px 'Russo One',system-ui";c.textAlign="center";c.fillText(e.affix?.length?e.affix.map(a=>AFFIX_NAME[a]).join(" · "):"ELITE",ex,by-4)} // the label names the abilities
  c.restore();
}
