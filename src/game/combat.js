"use strict";

// Hold ground between exchanges while a target is in range. Return to HX for travel.
const DASH=640,BACK=420;
// The choreography changes the picture. Every exchange still attempts two hits and a finisher.
function chooseExchange(tgt){
  const style=WEAPON_COMBAT[S.look.weapon]?.style;
  if(style&&style!=="blade"){
    G.exchangeVariant=1-(G.exchangeVariant??1);
    return weaponExchange(style,G.exchangeVariant);
  }
  const last=G.lastBladeExchange??-1;
  // An incoming enemy near the edge of reach gets a thrust-led opening.
  const atReach=!!tgt&&tgt.x-HX>heroReach(tgt)-10; // no target at all (a swing at thin air) is not at reach
  const next=atReach&&!G.bladeAtReach&&last!==1?1:(last+1)%BLADE_EXCHANGES.length;
  G.lastBladeExchange=next;G.bladeAtReach=atReach;
  return weaponExchange(style,next);
}
const standOff=e=>meleeRange(e)+4+(WEAPON_COMBAT[G.exchangeWeapon??S.look.weapon]?.reach??0); // stop just outside the enemy weapon range so heads never touch; still inside heroReach
// Pile draw order: far before near, attackers over waiters, the newest windup on top. heroTarget hits that top foe.
const pileOrder=(a,b)=>(a.atk>0)-(b.atk>0)||(a.atk>0?b.atk-a.atk:b.x-a.x);
function heroTarget(){
  let near=null,top=null;
  for(const e of G.enemies){if(e.dead>0)continue;if(!near||e.x<near.x)near=e;if(e.atk>0&&!ranged(e)&&e.x-HX<=heroReach(e)&&(!top||e.atk<top.atk))top=e}
  return top||near;
}
function heroCombat(tgt,dt){
  G.atkT-=dt;G.chainT-=dt;G.inv-=dt;G.buff-=dt;
  if(G.iceT>0)G.iceT=Math.max(0,G.iceT-dt);
  if(G.trenchT>0)G.trenchT=Math.max(0,G.trenchT-dt);
  if(G.royal&&(G.royal.t-=dt)<=0)G.royal=null;
  if(G.dawn&&(G.dawn.t-=dt)<=0)G.dawn=null; // unspent guard fades with the dawn
  if(G.webT>0)G.webT=Math.max(0,G.webT-dt);
  if(G.choir&&(G.choir.t-=dt)<=0)choirPulse();
  // The dodge runs before the meteor wait: a cast mid-dodge must not freeze a pose whose protection has run out.
  G.dodgeT-=dt;
  if(G.hs==="dodge"){const p=Math.min(1,1-G.dodgeT/G.dodgeLen);G.hx=G.dodgeX-DODGE_BACK*Math.sin(Math.PI*p);if(p>=1){G.hx=G.dodgeX;G.hs="home"}return}
  if(G.meteorCast)return;
  const live=tgt&&tgt.dead<=0;
  if(G.hs==="enter"){G.hx=Math.min(HX,G.hx+130*dt);if(G.hx>=HX)G.hs="home"}
  if(G.hs==="home"&&G.hx!==HX)G.hx+=clamp(HX-G.hx,-BACK*dt,BACK*dt);
  if(G.hs==="combo"){
    const fin=G.combo===2,d=(G.exchangeInterval??stats.atkInt)*(fin?1.3:1);
    const from=G.swT;
    G.swT+=dt;G.atkAnim=Math.max(.01,Math.min(1,G.swT/d));
    if(live)G.hx+=(Math.min(tgt.x-20,G.plant+(fin?12:6)*Math.sin(Math.PI*G.atkAnim))-G.hx)*Math.min(1,dt*18); // every swing steps into the target, the finisher further
    // the swing lands about a third in, so a tap is felt at once; with nothing in reach it simply whiffs
    // Damage lands when the weapon tip touches the target's body; a swing that passes without touching whiffs.
    // The tip is sampled on the game clock through the whole frame, so slow or skipped drawing changes nothing.
    // Without rig art (and in Rig Studio) it falls back to the reach check a third of the way in.
    if(!G.hitDone&&G.swT>=d*.15){
      const front=live?tgt.x+tgt.ko+(tgt.step||0)-foeFront(tgt):Infinity,end=Math.min(G.swT,d*.75);
      let tip=null,touched=false;
      if(G.stamina!=null)for(let t=clamp(from,d*.15,end);;t=Math.min(end,t+CONTACT_STEP)){
        tip=heroTip(t/d);
        if(!tip||(touched=tip.x>=front)||t>=end)break;
      }
      if(tip?touched:G.swT>=d*.36){G.hitDone=true;if(live&&(tip||tgt.x-G.hx<=heroReach(tgt,G.exchangeWeapon)))heroHit(tgt,G.combo)}
      else if(tip&&G.swT>=d*.75){G.hitDone=true;whiff()}
    }
    if(G.swT>=d+(fin?.1:.06)*swingPace()){G.hs="home";G.atkAnim=0} // pacing now comes from the player's taps, so the swing ends with its animation
  }
}
// Each accepted ATTACK spends one segment, even on a miss. Nothing queues. A tap is taken once the
// previous swing's blow has landed (and TAP_GAP after the last tap, so nobody out-taps the animation). Taps within 0.7 s
// of each other chain into a 3-swing string, the third being the heavy finisher; a longer pause starts a fresh string.
// Attack intervals scale the whole swing and the tap gap (owner, 2026-12-22), so they also set how fast taps are taken.
const swingPace=()=>(G.exchangeInterval??stats.atkInt)/stats.atkInt; // 1 = a plain swing, below 1 is faster
const LUNGE_T=.15,LUNGE_V=380; // out-of-reach tap: a 57 px dash, so tapping closes on a foe (a kiting archer can't stall)
const TAP_GAP=.12,TAP_DMG=.5; // TAP_DMG: per-hit damage scale, since taps are no longer paced by a cooldown
// DODGE: a quick hop back and forward again. Every hit is ignored for as long as the hop shows, and it cancels a swing.
// It can be used again shortly after landing, so it cannot be chained into permanent safety.
const DODGE_T=.4,DODGE_REST=.2,DODGE_BACK=52,DODGE_FLASH=.35; // DODGE_FLASH: how long the success tell stays
// QUICK_GAP: a dodged blow stretches the hop over a follow-up due this soon (flurries, signature moves), since a second dodge
// would not be ready. The hop slows from where it is, so it stays on screen exactly as long as it protects.
const QUICK_GAP=.25;
function stretchDodge(left){
  if(G.hs!=="dodge"||G.dodgeT<=0||left<=G.dodgeT)return;
  G.dodgeLen*=left/G.dodgeT;G.dodgeT=left;G.inv=Math.max(G.inv,left);
}
function dodgeTap(){
  if(G.reveal||G.ending||G.dead>0||G.meteorCast||G.scene?.targets||G.dodgeT>-DODGE_REST)return;
  G.dodgeT=G.dodgeLen=DODGE_T;G.dodgeX=G.hs==="enter"?HX:G.hx;G.inv=Math.max(G.inv,DODGE_T);G.dodged=false;
  G.hs="dodge";G.atkAnim=0;G.hitDone=true;G.chainT=0;sfx("swing");burst(G.hx,GY-4,"#d9c9a5",6);
}
function attackCost(){
  if(G.flurry)return 0; // before the discounts, so none can take the cost below zero
  const opener=G.chainT<=0||G.combo===2;
  const base=opener?WEAPON_COMBAT[S.look.weapon]?.openerCost??ATTACK_COST:ATTACK_COST;
  if(opener&&S.look.armour==="feathercoil")return base-4;
  if(S.look.armour==="gale_viper"){
    const tgt=heroTarget();
    if(!tgt||tgt.x-G.hx>heroReach(tgt))return base-5;
  }
  return base;
}
function attackTap(){
  if(G.reveal||G.ending||G.hs==="enter")return; // finish the walk-in first: a swing started off-screen left the hero stranded at x<0, lunging the world on every tap (bot run)
  if(G.dead>0||G.meteorCast||G.scene?.targets||G.hs==="dodge"||(G.hs==="combo"&&!G.hitDone)||G.t-G.lastTap<TAP_GAP*swingPace())return;
  if(G.stamina!=null){ // Rig Studio rehearses a single exchange without a stamina pool.
    const cost=attackCost();
    if(G.stamina<cost)return;
    G.stamina-=cost;
  }
  const tgt=heroTarget();
  const w=S.look.weapon;
  const interval=stats.atkInt*(WEAPON_COMBAT[w]?.interval??1)*(ARMOUR_COMBAT[S.look.armour]?.interval??1)*(G.mod==="chill"?1.2:1);
  const last=G.hs==="combo"&&G.stamina!=null?heroSwing():null;G.blendPose=last?.pose??null;G.blendRot=last?.rot??null;
  if(G.chainT>0&&G.combo<2)G.combo++;
  else{G.combo=0;G.exchange=chooseExchange(tgt);G.exchangeWeapon=w;G.exchangeInterval=interval}
  if(!tgt||tgt.x-G.hx>heroReach(tgt,w))G.lunge=LUNGE_T; // nothing in reach: the tap also dashes the hero a step forward
  G.chainT=.7+stats.tempo;G.lastTap=G.t;
  G.hs="combo";G.plant=G.hx;G.swT=0;G.atkAnim=.01;G.hitDone=false;sfx("swing");
}
// Miss feedback (owner, 2026-12-19): a softer whoosh, a pale fading streak along the swing and a grey MISS.
const BLEND_T=.09;
// The swing's body transform and weapon pose at progress a (0..1). Render draws it and heroTip measures it.
function heroSwing(a=G.atkAnim){
  const stroke=G.exchange?.[G.combo],swing=stroke?Math.sin(Math.PI*a):0,k=G.combo===2?1.5:1;
  const d=(G.exchangeInterval??stats.atkInt)*(G.combo===2?1.3:1);
  // A chained tap restarts the swing mid-motion; ease from where the blade is instead of snapping back to the wind-up
  // (owner, 2026-12-19: double taps looked broken). BLEND_T is short so the new swing still starts at once.
  const bq=G.blendPose!=null?clamp(Math.min(G.swT,a*d)/(BLEND_T*swingPace()),0,1):1;
  // anticipation then follow-through, stronger on the finisher; pivot on the feet
  let sx=1,sy=1,r=0;
  if(a<.36){const q=a/.36;sx=1+.07*q*k;sy=1-.07*q*k;r=-.1*q*k}else if(a<.62){const q=1-(a-.36)/.26;sx=1-.09*q*k;sy=1+.09*q*k;r=.14*q*k}
  let rot=r+.14*aerialDive(a)+swing*(stroke?.arc??0)*.15,pose=weaponStrokePose(stroke,a);
  if(pose!==undefined)pose=Math.min(pose,WEAPON_COMBAT[G.exchangeWeapon]?.poseMax??pose); // giant blades stop at the ground instead of sinking off screen
  if(bq<1){
    if(G.blendRot!=null)rot=G.blendRot+(rot-G.blendRot)*bq;
    pose=G.blendPose+(pose-G.blendPose)*bq;
  }
  return {sx,sy,rot,pose,x:G.hx-G.hurt*30+swing*(stroke?.lean??0),y:GY-heroLift(a)};
}
// Lane position of the hero's weapon tip at swing progress a, from the same transforms the renderer uses.
function heroTip(a){
  if(!RIG.ready)return null;
  const q=heroSwing(a),ly=rigLayers(S.look,{clip:"strike",t:a*.58,pose:q.pose,only:["weapon"]}),[gx,gy]=RIG.master.ground;
  if(!ly?.length)return null;
  const [,v,M]=ly[0],[x,y]=weaponEnd(v);
  const p=new DOMMatrix().translateSelf(q.x,q.y).rotateSelf(q.rot*180/Math.PI).scaleSelf(q.sx*RIG_K,q.sy*RIG_K).translateSelf(-gx,-gy).multiplySelf(M).transformPoint(new DOMPoint(x,y));
  return {x:p.x,y:p.y};
}
function whiff(){
  sfx("whiff");
  const tp=weaponTrail.at(-1)||{x:G.hx+60,y:GY-70};floatText(tp.x,tp.y-10,"MISS","#d8d8d8");
  for(const p of weaponTrail)G.parts.push({x:p.x,y:p.y,vx:rnd(-10,10),vy:rnd(-12,-4),g:0,t:0,l:.35,col:"#ffffffaa",r:2});
}
const COUNTER_MULT=1.5,COUNTER_WINDOW=6; // owner, 2026-12-20: the attack after a successful dodge hits harder; unused, it fades after COUNTER_WINDOW s
function heroHit(tgt,i){
  const fin=i===2;
  if(fin&&tgt.breakable)breakCast(tgt);
  const weapon=WEAPON_COMBAT[G.exchangeWeapon??S.look.weapon];
  let dmg=Math.round(stats.dmg*TAP_DMG*(1+stats.rhy*i)*(fin?1+stats.fin:1)*(weapon?.damage??1)*(ARMOUR_COMBAT[S.look.armour]?.damage??1)*rnd(.85,1.15));const crit=Math.random()<stats.crit;if(crit)dmg*=G.mod==="eclipse"?1+(stats.critX-1)*.6:stats.critX;if(G.buff>0)dmg*=1.6;dmg*=tgt.boss?1+stats.boss:tgt.elite?1+stats.elite:1;
  if(fin&&weapon?.finisher)dmg*=weapon.finisher;
  if(weapon?.solo&&G.enemies.filter(e=>!e.dead).length===1)dmg*=weapon.solo;
  if(!i&&S.look.armour==="sky_leviathan")dmg*=1.2;
  if(fin&&S.look.armour==="fault_knight")dmg*=1.2;
  if(tgt.elite&&!tgt.boss&&S.look.armour==="cloudpeak")dmg*=1.25;
  if(G.streakT>0&&G.streak>=2&&S.look.armour==="bannerlord")dmg*=1.15;
  if(crit&&S.look.armour==="royal_ascendant")dmg*=1.2;
  if(tgt.boss&&S.look.armour==="leviathan")dmg*=1.15;
  if(G.form?.venom&&G.form.foes.includes(tgt)){
    G.form.venom=false;dmg*=1.35;
    floatText(G.hx,GY-105,"VENOM","#74ff97");
  }
  const counter=G.counterT>0;if(counter){dmg*=S.look.armour==="stonewing"?1.8:COUNTER_MULT;G.counterT=0;floatText(tgt.x,GY-120*Math.min(tgt.size,1.6),"COUNTER!","#9fdcff",true)}dmg=Math.round(dmg);
  const part=partImpact(tgt),low=tgt.boss&&rigPt(tgt.rig,"low"),hp=low||rigPt(tgt.rig,"hit"),k=foeScale(tgt);
  const cx=part?.x??tgt.x+tgt.ko+(tgt.step||0)-(hp?foeFront(tgt)*(low?1:.8):18*tgt.size);
  const cy=part?part.y:hp?GY-(RIG.master.ground[1]-hp[1])*k+(fin?10:0)-(low&&tgt.p.airborne?8*tgt.size:0):GY-(fin?46:56)*Math.min(tgt.size,1.6);
  if(tgt.guarding){dmg=Math.max(1,Math.round(dmg*(weapon?.throughGuard??.35)));floatText(tgt.x,GY-92,"BLOCK","#96e8ff");sfx("block")}
  else sfx(crit?"crit":fin?"heavy":"hit");
  if(tgt.warded&&!crit&&!fin)dmg=Math.max(1,Math.round(dmg*.5)); // warded: only crits and finishers land in full
  let armoured=false;
  if(tgt.armor&&!tgt.guarding){armoured=tgt.armor>dmg*.3;dmg=Math.max(Math.round(dmg*.2),dmg-tgt.armor)} // armour never takes more than 80%
  const pw=(fin?1:.55)*dmg/(stats.dmg*TAP_DMG); // shake, flash and knockback scale with the damage dealt
  if(tgt.plate>0)dmg=plateHit(tgt,dmg,(weapon?.plate??1)+(S.look.armour==="worldbreaker"?.3:0));
  dmg=worldHide(tgt,dmg);
  tgt.hp-=dmg;
  // Dawn Shield turns a share of dealt damage into guard, never into HP.
  if(G.dawn)G.dawn.guard=Math.min(G.dawn.cap,G.dawn.guard+dmg*G.dawn.rate);
  if(tgt.guarding){
    G.fx.push({k:"block",x:cx,y:cy,t:0});
    tgt.ko=Math.min(16,tgt.ko+4*pw/tgt.size);
  }else{
    tgt.hurt=fin||crit?.2:.14;if(!tgt.unyielding)tgt.ko=Math.min(56,tgt.ko+(fin?40:20)*pw/tgt.size);
    impact(cx,cy,pw,G.exchange?.[i]?.arc??[-.5,.6,0][i]);slash(cx,cy,pw,crit,i,G.exchange?.[i]);
  }
  G.streak=(G.streakT>0?G.streak:0)+1;G.streakT=2.5; // combo counter: a pop per landed hit from the third, growing in size and colour
  if(G.streak>=3)floatText(G.hx+34,GY-150,"x"+G.streak+" HIT",G.streak>=10?"#ff8a5a":G.streak>=6?"#ffd95a":"#9fdcff",G.streak>=6);
  floatText(part?.x??tgt.x,part?cy-12:GY-60*tgt.size,(crit?"CRIT ":"")+dmg,crit?"#ffd95a":armoured?"#b9c4cf":"#fff",crit); // steel grey: armour ate a big share
  if(fin&&!tgt.guarding&&!reducedEffects&&RIG.chars[S.look.armour]?.parts.armour&&!RIG.chars[S.look.armour].flight){
    G.fx.push({k:"fracture",x:cx,y:GY,t:0,life:.45});
  }
  if(fin&&crit&&!tgt.guarding)impactFrame(weapon?.style==="lance"?"lance":weapon?.style==="maul"||weapon?.style==="axe"?"maul":"blade",cx,cy);
  if(tgt.guarding)hitstop(.035);
  else if(crit){hitstop(.1);slowmo(.15,.35);zoomPunch(cx,cy,.06)}else if(fin){hitstop(.09);zoomPunch(cx,cy,.035)}else hitstop(.045);
  if(stats.leech>0)G.hp=Math.min(stats.maxHp,G.hp+dmg*stats.leech*(G.mod==="mire"?.5:1)*healGain());
  if(S.look.armour==="abyssal")G.hp=Math.min(stats.maxHp,G.hp+Math.min(dmg*.05,stats.maxHp*.02)*healGain());
  for(const k in G.cd)if(G.cd[k]>0)G.cd[k]=Math.max(0,G.cd[k]-(fin?.5+stats.fill*moveCd(k):.15)); // landed hits charge the special moves
  if(tgt.summoner&&tgt.hp>0&&tgt.hp<tgt.maxHp*.5){tgt.summoner=false;summon(tgt)} // once, at half health
  if(G.form)formStrike(tgt,fin,dmg);
  const extra=weapon?.afterHit;
  if(tgt.hp>0&&extra&&(fin||!extra.finisher)){
    (tgt.afterHits??=[]).push({left:extra.delay,damage:Math.max(1,Math.round(dmg*extra.ratio))});
  }
  if(tgt.hp<=0)killEnemy(tgt);
  if(fin){
    if(weapon?.stagger&&tgt.hp>0&&tgt.atk&&!tgt.heavy&&!tgt.boss&&!tgt.ritual&&!tgt.guarding){
      tgt.atk=0;tgt.cd=tgt.cdMax=weapon.stagger;
      floatText(tgt.x,GY-85,"STAGGER","#bcf462");
    }
    if(weapon?.follow)followThrough(tgt,weapon,G.exchange?.[i]);
    if(weapon?.sweep)sweep(tgt,weapon.sweep);
    if(weapon?.prongs)for(let k=0;k<weapon.prongs.count;k++)bladeStrike(tgt,dmg,weapon.prongs.ratio,"#bdf0f0");
    // The undertow pulls the hero back: ordinary hits miss briefly, heavies still need a dodge.
    if(weapon?.undertow){G.inv=Math.max(G.inv,weapon.undertow);floatText(G.hx-10,GY-heroLift()-110,"UNDERTOW","#4ad8ff")}
    if(S.look.armour==="earthshaker")quakeSplash(tgt,dmg);
    if(S.look.armour==="thousand_blades")bladeStrike(tgt,dmg,.3,"#dfe7f7");
    if(S.look.armour==="trench_warden")G.trenchT=3;
    // GAME-06b trial hook: no shipped armour sets finStamina, only the bot fixture does. One finisher per string bounds it.
    const back=G.flurry||G.stamina==null?0:Math.min(STAMINA_MAX-G.stamina,ARMOUR_COMBAT[S.look.armour]?.finStamina??0);
    if(back>0){G.stamina+=back;floatText(G.hx+26,GY-heroLift()-100,"+"+Math.round(back)+" STAMINA","#7dffda")}
  }
}
// One pulse shared across the living foes: the combined damage never exceeds the cap.
function voidPulse(live,total){
  const each=Math.max(1,Math.floor(total/live.length));
  floatText(G.hx,GY-heroLift()-120,"VOID PULSE","#b49cff",true);
  if(!reducedEffects)G.fx.push({k:"nova",x:G.hx,y:GY-50,t:0,surge:1,boss:false,life:.72});
  for(const e of live){
    e.hp-=e.plate>0?plateHit(e,each):each;e.hurt=.15;
    floatText(e.x,GY-60*Math.min(e.size,1.6),each,"#b49cff");
    if(e.hp<=0)killEnemy(e);
  }
}
// A follow-up blade or spectral soldier: one direct strike on the same foe. Never re-enters heroHit,
// so it adds no combo, charge, life steal or further strikes.
function bladeStrike(tgt,dmg,ratio,col,kill=true){
  if(tgt.dead||tgt.hp<=0||!G.enemies.includes(tgt))return;
  const d=Math.max(1,Math.round(dmg*ratio));
  tgt.hp-=tgt.plate>0?plateHit(tgt,d):d;tgt.hurt=.12;
  const p=partImpact(tgt);
  impact(p?.x??tgt.x,p?.y??GY-45,.6);floatText((p?.x??tgt.x)+14,(p?.y??GY-60*Math.min(tgt.size,1.6))-22,d,col);
  if(kill&&tgt.hp<=0)killEnemy(tgt);
}
// Halberd sweep: one light contact on every other living foe within reach, on either side.
// Direct damage only, so it never re-enters heroHit, combo counting or specials.
function sweep(tgt,{range,damage}){
  if(!reducedEffects)G.fx.push({k:"fracture",x:G.hx+range*.5,y:GY,t:0,life:.3});
  for(const e of G.enemies.filter(e=>e!==tgt&&!e.dead&&Math.abs(e.x-G.hx)<=range+heroReach(e))){
    const d=Math.max(1,Math.round(stats.dmg*damage*(e.guarding?.35:1)));
    e.hp-=e.plate>0?plateHit(e,d):d;e.hurt=.12;
    impact(e.x,GY-40*Math.min(e.size,1.6),.5);floatText(e.x,GY-60*Math.min(e.size,1.6),d,"#ffd6a0");
    if(e.hp<=0)killEnemy(e);
  }
}
// Seismic boots: a finisher shakes nearby foes once. Never re-enters heroHit, so no combo, charge or life steal.
function quakeSplash(tgt,dmg){
  const d=Math.max(1,Math.round(dmg*.35));
  if(!reducedEffects)G.fx.push({k:"fracture",x:tgt.x,y:GY,t:0,life:.45});
  for(const e of G.enemies.filter(e=>e!==tgt&&!e.dead&&Math.abs(e.x-tgt.x)<=140)){
    e.hp-=e.plate>0?plateHit(e,d):d;e.hurt=.12;
    impact(e.x,GY-12,.55);floatText(e.x,GY-60*Math.min(e.size,1.6),d,"#f0b85a");
    if(e.hp<=0)killEnemy(e);
  }
}
function choirPulse(){
  const choir=G.choir,gain=Math.max(0,Math.min(stats.maxHp-G.hp,Math.round(stats.maxHp*choir.heal*healGain())));
  G.hp+=gain;
  floatText(G.hx,GY-heroLift()-90-12*(3-choir.left),"+"+gain,"#8fe36a");burst(G.hx,GY-heroLift()-30,"#8fe36a",8);
  choir.t=.6;if(--choir.left<=0)G.choir=null;
}
const healGain=()=>S.look.armour==="mosswing"?1.25:S.look.armour==="undying_king"&&G.hp<stats.maxHp*.35?1.5:1;
// What a blow does to a World boss of the endless road: untouched up to a share of its max HP, then rising ever slower, so more damage always helps.
function worldHide(e,d){
  const most=e.maxHp*WORLD_HIDE[0];
  return e.hide&&d>most?Math.round(most*(d/most)**WORLD_HIDE[1]):d;
}
function plateHit(e,d,wear=1){
  e.plate-=Math.round(d*wear);
  if(e.plate<=0){
    e.plate=0;const y=GY-60*Math.min(e.size,1.6);
    const x=partImpact(e)?.x??e.x;
    floatText(x,y-40,"PLATE BROKEN!","#c9d3dc",true);burst(x,y,"#c9d3dc",40);sfx("heavy");hitstop(.12);
    if(!reducedEffects)G.shake=Math.max(G.shake,8);
    if(e.atk)breakCast(e);else e.cd=Math.max(e.cd,1);
  }
  return Math.max(1,Math.round(d*Math.min(S.uncapped?Infinity:1,PLATE_TAKEN+stats.pierce)));
}
// Called by a Summoner elite, and once by a boss when it enters phase 2 (plan step 5).
function summon(e){
  const ids=swarmRigs();
  if(!ids.length)return;
  floatText(e.x,GY-110,"SUMMON","#d9b8ff",true);burst(e.x,GY-40,"#c58cff",18);
  for(let i=0;i<3;i++){const m=makeEnemy(false,pick(ids));if(!m)continue;swarmify(m);m.x=e.x+40+i*30;m.waveFollower=true;G.enemies.push(m)}
}
// Resolve only on the original actor and the game clock. No chain, special
// charge, life steal or additional attack is generated by this second contact.
function tickAfterHits(e,dt){
  for(const hit of e.afterHits){
    if((hit.left-=dt)>0)continue;
    const damage=e.plate>0?plateHit(e,hit.damage):hit.damage;
    e.hp-=damage;
    const p=partImpact(e);
    const x=p?.x??e.x-foeFront(e),y=p?.y??GY-45;
    impact(x,y,.65);floatText(x,y-26,damage,"#8affb6");
    if(e.hp<=0){killEnemy(e);return}
  }
  e.afterHits=e.afterHits.filter(hit=>hit.left>0);
}
function followThrough(tgt,weapon,stroke){
  const {range,count,damage}=weapon.follow;
  const behind=G.enemies.filter(e=>!e.dead&&e.x>tgt.x&&e.x-tgt.x<=range)
    .sort((a,b)=>a.x-b.x).slice(0,count);
  for(const e of behind){
    const d=Math.max(1,Math.round(stats.dmg*damage*(e.guarding?(weapon.throughGuard??.35):1)));
    const x=e.x+e.ko-18*e.size,y=GY-46*Math.min(e.size,1.6);
    e.hp-=e.plate>0?plateHit(e,d):d;e.hurt=.12;e.ko=Math.min(50,e.ko+10/e.size);
    if(stroke?.thrust)slash(x,y,.55,false,2,stroke);
    else impact(x,GY-12,.65);
    floatText(e.x,GY-60*e.size,d,e.guarding?"#96e8ff":"#fff");
    if(e.hp<=0)killEnemy(e);
  }
}
// A finisher checks the battlefield for eligible learned specials on a shared cooldown.
// m=damage multiple of a normal hit, a=hits every enemy, n=extra hits, heal=share of damage (or max HP) healed.
const MOVES={
  deepcurrent:{m:2.6,front:1,t:"DEEP CURRENT"},
  dawnshield:{m:1,t:"DAWN SHIELD"},
  royalguard:{m:1,t:"ROYAL GUARD"},
  icemantle:{m:0,t:"ICE MANTLE"},
  flurry:{m:0,t:"FLURRY"},
  rootchoir:{m:1.5,t:"ROOT CHOIR"},
  threadcutter:{m:1.2,a:1,arcs:2,t:"THREAD CUTTER"},
  serpentwake:{m:1.8,a:1,returnTime:.42,t:"SERPENT WAKE"},
  giantpalm:{m:2.85,a:1,t:"GIANT'S PALM",s:1},
  quarryblow:{m:3.2,wear:3,t:"QUARRY BLOW",s:1},
  blackhole:{a:1,m:4,t:"BLACK HOLE"},whirlwind:{a:1,m:1.1,t:"WHIRLWIND"},shockwave:{a:1,m:.8,ko:60,t:"SHOCKWAVE",s:1},barrage:{n:4,m:.55,t:"PHANTOM BARRAGE"},
  bloodrite:{m:2.5,heal:1,t:"BLOOD RITE"},shieldcharge:{a:1,m:1,inv:1.5,ko:40,t:"SHIELD CHARGE"},guillotine:{m:4.5,crit:1,t:"GUILLOTINE",s:1},
  meteor:{a:1,m:2.4,ko:30,t:"METEOR STRIKE",s:1},chain:{n:3,m:.9,t:"CHAIN LIGHTNING"},laststand:{m:1.5,buff:4,hp:.2,t:"LAST STAND"},
  timeslip:{m:1.2,inv:2,slow:1,t:"TIME SLIP"},cataclysm:{a:1,m:2,hp:.06,ko:50,t:"CATACLYSM",s:1},storm:{a:1,m:5,slow:1,ko:60,t:"STORM",s:1,big:1}};
// Moves are tapped in the STATS list. Each has its own cooldown (stronger moves wait longer, shortened by the same
// cooldown stats as before); G.cd holds seconds left per move and is not saved.
// Flurry waits longer per rank, so a longer window stays a burst.
const moveCd=id=>(id==="tempest"?14:id==="flurry"?12+2*stats.moves.flurry:5+2*MOVES[id].m)*stats.moveCooldown/3;
// Forms are encounter-local. Only an accepted player cast can start one.
// Keep the current encounter references out of the campaign save.
function startForm(){
  const armour=S.look.armour,piece=chapterPiece("armour",armour);
  if(!piece?.released||piece.ordinal!==6||locked("armour",armour))return;
  const foes=G.enemies.filter(e=>!e.dead);
  if(!foes.length)return;
  G.form={armour,world:piece.world,foes,left:4,charged:true,soldiers:piece.world===4?3:0,store:0,cap:stats.dmg*2};
}
function updateForm(dt){
  const form=G.form;
  if(!form)return;
  form.left-=dt;
  const live=form.foes.filter(e=>!e.dead&&e.hp>0&&G.enemies.includes(e));
  // The void pulse fires only on natural expiry with foes still standing; otherwise the store is discarded.
  if(form.left<=0&&form.store>0&&live.length&&form.armour===S.look.armour&&!G.dead){const total=Math.min(form.store,form.cap);form.store=0;voidPulse(live,total)}
  if(form.armour!==S.look.armour||G.dead||form.left<=0||!live.length)G.form=null;
}
function formStrike(e,fin,damage){
  const form=G.form;
  if(form.world===5){
    if(form.foes.includes(e))form.store=Math.min(form.cap,form.store+damage*.25);
    return;
  }
  if(form.world===4){
    // One soldier per connected basic attack; misses never reach heroHit, so they spend none.
    if(form.soldiers<=0||e.hp<=0||!form.foes.includes(e))return;
    form.soldiers--;form.charged=form.soldiers>0;
    bladeStrike(e,damage,.5,"#c9b6ff",false); // heroHit settles the kill
    floatText(G.hx-20,GY-heroLift()-120,"SOLDIER "+(3-form.soldiers)+"/3","#c9b6ff");
    return;
  }
  if(form.world!==1||!fin||!form.charged||!form.foes.includes(e))return;
  form.charged=false;
  if(e.hp<=0)return;
  // A single post-contact echo, with its own plate check. Never re-enter heroHit.
  const echo=Math.max(1,Math.round(Math.min(stats.dmg,damage*.5)));
  e.hp-=e.plate>0?plateHit(e,echo):echo;
  const p=partImpact(e);
  impact(p?.x??e.x,p?.y??GY-45,1);
}
function useMove(id){
  if(G.reveal||G.ending||!stats.moves[id]||G.dead>0||G.meteorCast||(G.cd[id]||0)>0)return;
  for(const e of G.enemies)if(e.breakable&&!e.dead)breakCast(e);
  G.cd[id]=moveCd(id);startForm();fireMove(id,stats.moves[id]);
}
const METEOR_WINDUP=.24;
function fireMove(id,L,landing=false){
  if(id==="tempest")startScene(id,G.enemies.find(e=>!e.dead)||{x:W*.6,size:1});
  if(id==="tempest"){const o=Object.keys(stats.moves).filter(k=>MOVES[k]&&k!=="blackhole");for(let i=0;i<2&&o.length;i++)fireMove(o[rint(0,o.length-1)],L);return}
  const M=MOVES[id],alive=G.enemies.filter(e=>e.dead<=0);if(!M)return;
  // Front moves aim at the nearest foe on the lane, whatever its order in the list or its height.
  const front=M.front&&alive.length?alive.reduce((a,b)=>b.x<a.x?b:a):null;
  const aim=front||alive[0]||{x:W*.6,size:1}; // no enemy: the move still plays, it just hits nothing
  if(id==="blackhole"){
    startScene(id,aim);
    const scene=G.scene;
    scene.x=W*.64;scene.y=GY*.54;
    scene.damage=Math.round(stats.dmg*M.m*(1+.3*(L-1)));
    scene.targets=alive.filter(e=>!e.boss); // the void cannot kill a boss, so it neither pulls nor hits one
    sfx("swing");toast(M.t,"#dba5ff");
    return;
  }
  if(id==="meteor"&&!landing){
    if(!G.meteorCast){
      if(G.impactFrame?.style.rank===0&&!G.impactFrame.shown){G.impactFrame=null;G.nextImpactFrame=0}
      G.meteorCast={t:0,level:L};sfx("swing");
    }
    return;
  }
  startScene(id,aim);
  if(id==="rootchoir"){
    // A recast restarts the pulses instead of stacking a second choir.
    G.choir={left:3,t:.3,heal:.06+.015*(L-1)};
    toast(M.t,"#8fe36a");sfx("choir");return;
  }
  if(id==="royalguard"){
    // A recast refreshes the stance; the counter itself is stored, not dealt here.
    G.royal={t:3+.5*(L-1),dmg:Math.round(stats.dmg*M.m*(2+.4*(L-1)))};
    toast(M.t,"#ffd24a");sfx("bell");return;
  }
  if(id==="dawnshield"){
    // A recast refreshes the time and keeps the guard already built; the cap holds either way.
    G.dawn={t:4+.5*(L-1),guard:G.dawn?.guard||0,cap:Math.round(stats.maxHp*(.15+.03*(L-1))),rate:.25};
    toast(M.t,"#ffb86a");sfx("bell");return;
  }
  if(id==="icemantle"){
    G.iceT=2+.5*(L-1);
    toast(M.t,"#9fefff");sfx("bell");return;
  }
  if(id==="flurry"){
    const life=3+.5*(L-1);G.flurry={t:life,life};
    floatText(W/2,GY-130,M.t,"#ffe96a",true);toast(M.t,"#ffe96a");sfx("bell");return;
  }
  const base=stats.dmg*M.m*(1+.3*(L-1));
  floatText(W/2,GY-130,M.t,"#ff9a3a",true);toast(M.t+"!","#ff9a3a");sfx(M.s?"slam":"crit");
  if(M.s){slowmo(.35,.4);zoomPunch(HX+60,GY-40,M.big?.12:.08)}
  if(M.slow)slowmo(1.2,.45);if(M.inv)G.inv=Math.max(G.inv,M.inv);if(M.buff)G.buff=M.buff;
  if(M.hp)G.hp=Math.min(stats.maxHp,G.hp+stats.maxHp*M.hp*(id==="cataclysm"?alive.length:1)*healGain());
  const targets=M.a?alive:front?[front]:alive.slice(0,1),hits=M.arcs??1+(M.n||0)+(M.n?Math.min(L,STAT[id].cap)>>1:0); // arcs: a fixed count that ranks never extend
  for(const e of targets)for(let i=0;i<hits;i++)setTimeout(()=>{if(e.dead>0||G.dead>0)return;
    let d=Math.round(base*rnd(.9,1.1)*(1+stats.moveX)*(e.boss?1+stats.boss:e.elite?1+stats.elite:1));const crit=M.crit||Math.random()<stats.crit;if(crit&&!M.crit)d=Math.round(d*stats.critX*.6);
    const dealt=worldHide(e,e.plate>0?plateHit(e,d,M.wear):d);e.hp-=dealt;e.hurt=.15;e.ko=Math.min(60,e.ko+(M.ko||8));
    if(M.returnTime&&e.hp>0)(e.afterHits??=[]).push({left:M.returnTime,damage:worldHide(e,d)});
    const part=partImpact(e),ix=part?.x??e.x,iy=part?.y??GY-45*Math.min(e.size,1.6);
    if(i===0&&(id==="meteor"||id==="storm")){
      if(id==="meteor")hitstop(.09);
      impactFrame(id,ix,iy);
    }
    impact(ix,iy,1.4);floatText(ix,(part?iy-12:GY-60*e.size)-i*8,dealt,crit?"#ffd95a":"#ff9a3a",true);
    if(M.heal&&!M.hp)G.hp=Math.min(stats.maxHp,G.hp+dealt*healGain());
    if(e.hp<=0)killEnemy(e)},i*90);
}
// Foes pay more the more road the hero walked to reach them, or a short weapon, which meets fewer foes per km, falls far behind
// in level (BUG-28). The road is averaged over about ROAD_FOES kills, so one gap between waves does not make one foe worth a fortune.
const ROAD_PER_FOE=4.5,ROAD_XP_MAX=3,ROAD_FOES=20; // metres per foe that pay plain XP: what a long weapon walks. A maximum of 1 turns this off
function roadXp(e){
  if(practice)return 1;
  const walked=G.dist-G.roadFrom;G.roadFrom=G.dist;
  if(e.boss||G.dist<OPENING.end||!regionPool())return 1; // the opening, the World boss chapter and the endless road have their own pace
  if(walked>=0)G.road=(G.road??ROAD_PER_FOE)+(walked-(G.road??ROAD_PER_FOE))/ROAD_FOES; // less than 0: a death set the hero back
  return clamp((G.road??ROAD_PER_FOE)/ROAD_PER_FOE,1,ROAD_XP_MAX);
}
function killEnemy(e){
  if(e.chapterAt&&!finishChapterSlot(e.chapterAt))return;
  e.dead=.001;updateForm(0);hitstop(.12);sfx("death");
  burst(e.x,GY-25,ecol(e),16);impact(e.x,GY-50*Math.min(e.size,1.6),e.boss?3:1.6,0,e.boss?2:1);{const xp=Math.round(e.xp*roadXp(e)*stats.xp*(e.boss?1+stats.bossXp:1));addXp(xp);if(!practice)floatText(e.x,GY-60*e.size-24,"+"+xp+" XP","#8fe3ff")}
  if(e.boss){
    if(!practice)beastLog(e);
    if(e.chapterAt&&STATS.some(s=>s.after===S.chapter.cleared))renderStats();
    G.fails=0;sfx("slam");
    if(e.colossal){
      G.reveal=e;e.revealTime=0;
      e.atk=e.hurt=e.ko=0;e.signature=null;e.breakable=false;
      G.shots.length=0;G.meteorCast=G.scene=G.bossCard=G.impactFrame=null;G.webT=0;
      G.shake=G.zoom=G.lunge=0;
      G.hs="home";G.hx=HX;G.hitDone=true;G.atkAnim=G.chainT=0;
    }else{
      killCam(e);
      impactFrame("boss",e.x,GY-50*Math.min(e.size,1.6));
    }
    toast(enemyName(e.rig)+" defeated!","#ffd95a");
  }
  if(!practice&&!e.chapterKey?.startsWith("W")&&RIG.manifest&&!openingReward(e)){G.pity=(G.pity||0)+1;if(e.boss||G.pity>=GEAR_PITY||Math.random()<GEAR_DROP*(G.moon?MOON_DROP:1))dropGear(e.boss,e.colossal?W*.65:e.x)}
}
function updateFx(dt){
  G.arena=(G.arena||0)+((G.enemies.some(e=>e.boss&&e.dead<=0)?1:0)-(G.arena||0))*Math.min(1,dt*1.5);
  G.counterT=Math.max(0,(G.counterT||0)-dt);if(!G.reveal&&!G.ending){moonUpdate(dt);lootUpdate(dt)}musicTick(dt);G.killFlash=Math.max(0,(G.killFlash||0)-dt*1.4);
  G.streakT=Math.max(0,(G.streakT||0)-dt);
  for(const e of G.enemies)if(e.boss&&!e.colossal&&!e.p2&&e.dead<=0&&e.hp<=e.maxHp*.5){e.p2=true;floatText(e.x,GY-150*Math.min(e.size,1.6),"PHASE 2!","#ff8a5a",true);if(!practice&&effectOn("adds"))summon(e);if(!reducedEffects)G.shake=Math.max(G.shake,8);sfx("slam")}
  for(const e of G.enemies)if(e.boss&&e.p2&&e.dead<=0&&!reducedEffects&&(e.ember=(e.ember||0)-dt)<=0){e.ember=.07;burst(e.x+rnd(-30,30)*e.size,GY-rnd(10,90)*Math.min(e.size,1.6),"#ff7a2a",1)} // ember aura
  if(G.bossCard&&(G.bossCard.t+=dt)>=BOSS_INTRO)G.bossCard=null;
  for(const f of G.floats){f.t+=dt;f.y-=28*dt}G.floats=G.floats.filter(f=>f.t<1);
  for(const p of G.parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.g??380)*dt}G.parts=G.parts.filter(p=>p.t<p.l);
  for(const f of G.fx)f.t+=dt;G.fx=G.fx.filter(f=>f.t<(f.life??(f.k==="ring"?.2:.24)));
  G.xpShow+=(S.xp/xpNeed(S.lvl)-G.xpShow)*Math.min(1,dt*8);G.lvlFlash=Math.max(0,G.lvlFlash-dt);
  for(const l of G.lines){l.x+=l.vx*dt;l.t+=dt}G.lines=G.lines.filter(l=>l.t<l.l);
  const boss=G.enemies.find(e=>e.boss||e.p.greater);
  // Reserve space for overhead tells, moving wings and a dodge behind the hero.
  let target=0,pan=0;
  if(boss?.colossal&&boss.p.chapter&&!G.reveal)
    target=boss.p.chapter==="W1"?(boss.phase===1?1.7:2.25):boss.p.chapter==="W2"||boss.p.chapter==="W3"||boss.p.chapter==="W4"||boss.p.chapter==="W5"||boss.p.chapter==="W9"?1.5:.65;
  if(boss&&(!boss.colossal||G.reveal)){
    const [left,top,right]=rigPt(boss.rig,"body"),k=foeScale(boss);
    const tall=((RIG.master.ground[1]-top)*k+boss.size*15)/(GY-112);
    const gap=Math.min(meleeRange(boss),heroReach(boss)-2)-foeFront(boss);
    const wide=((right-left)*k+gap+75)/(.71*VIEW_W);
    target=Math.max(0,tall-1,wide-1);
    const overhang=(right-RIG.master.ground[0])*k-foeFront(boss);
    pan=Math.max(0,target*VIEW_W*.34-overhang*.65);
    if(G.reveal){
      // Zoom around the shared ground line. Keep both hero and full rig in view.
      const min=Math.min(HX-70,boss.x-(right-RIG.master.ground[0])*k);
      const max=boss.x-(left-RIG.master.ground[0])*k;
      const slump=boss.p.chapter==="W1"?(RIG.master.ground[1]-top)*k*.16:0; // the falling head and hand slide past the rest pose
      pan=(min-slump+max-W)/2;
      target=Math.max(target,(max+slump-min)/(.85*VIEW_W)-1);
    }
  }
  const ease=G.reveal&&reducedEffects?1:1-Math.exp(-dt*4);
  G.pullback+=(target-G.pullback)*ease;
  G.pan+=(pan-G.pan)*ease;
  G.zoom*=Math.exp(-dt*9);
}
