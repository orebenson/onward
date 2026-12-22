"use strict";

/* ============ combat fx ============ */
const IMPACT_FRAMES={
  blade:{rank:0,back:"#211326",ink:"#e9ad4c",core:"#fff3cc",angle:-.48},
  lance:{rank:0,back:"#122436",ink:"#69c6eb",core:"#e6fdff",angle:-.14},
  maul:{rank:0,back:"#281418",ink:"#df754b",core:"#ffe6aa",angle:1.46},
  meteor:{rank:1,back:"#1e1020",ink:"#ff6b37",core:"#fff1c2",angle:1.13},
  storm:{rank:2,back:"#121335",ink:"#948aff",core:"#f0eeff",angle:1.58},
  boss:{rank:3,back:"#211325",ink:"#f2a443",core:"#fff4cc",angle:-.40}
};
function impactFrame(kind,x,y){
  const style=IMPACT_FRAMES[kind],now=performance.now(),current=G.impactFrame;
  if(current&&now<current.until){
    if(style.rank>current.style.rank)G.impactFrame={style,x,y,until:current.until};
    return;
  }
  // A single accent can replace an overlapping one without extending the flash.
  if(now<G.nextImpactFrame)return;
  G.impactFrame={style,x,y,until:now+(style.rank?190:125)};
  G.nextImpactFrame=now+420;
}
function drawImpactFrame(c,frame){
  const {style,x,y}=frame,extent=2*Math.max(VIEW_W,H*VIEW_W/W);
  c.save();
  c.globalAlpha=reducedEffects?.32:1;
  c.fillStyle=style.back;c.fillRect(-extent,-extent,extent*2,extent*2);
  c.translate(x,y);c.rotate(style.angle);
  const age=1-clamp((frame.until-performance.now())/(style.rank?190:125),0,1);
  // Broken wedges expand away from contact while the pose holds.
  c.fillStyle=style.ink;
  for(let i=0;i<34;i++){
    const radius=48+age*65+(i*71%99);
    c.save();c.rotate(i*2.4);
    c.beginPath();c.moveTo(radius,0);c.lineTo(extent,-8-i%7*6);c.lineTo(extent,5);c.fill();
    c.restore();
  }
  c.strokeStyle=style.core;c.lineWidth=4*(1-age)+1;
  c.beginPath();c.ellipse(0,0,58+age*160,32+age*93,-.7,0,Math.PI*2);c.stroke();
  c.fillStyle=style.ink;
  c.beginPath();
  c.moveTo(-extent,-64);c.lineTo(-80,-20);c.lineTo(-22,-36);c.lineTo(0,-9);
  c.lineTo(62,-19);c.lineTo(16,3);c.lineTo(108,32);c.lineTo(4,13);
  c.lineTo(-34,38);c.lineTo(-22,17);c.lineTo(-extent,42);c.closePath();c.fill();
  c.fillStyle=style.core;
  c.beginPath();
  c.moveTo(-extent,-13);c.lineTo(-54,-8);c.lineTo(-17,-12);c.lineTo(0,-3);
  c.lineTo(44,1);c.lineTo(0,6);c.lineTo(-28,4);c.lineTo(-extent,10);c.closePath();c.fill();
  c.strokeStyle=style.ink;c.lineWidth=2;
  if(style===IMPACT_FRAMES.storm){
    c.beginPath();
    c.moveTo(-extent,24);c.lineTo(-160,16);c.lineTo(-114,-13);c.lineTo(-64,11);c.lineTo(0,0);
    c.moveTo(-114,-13);c.lineTo(-146,-72);c.lineTo(-196,-91);
    c.moveTo(-64,11);c.lineTo(-94,69);c.lineTo(-78,101);
    c.stroke();
  }
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4+.20;
    c.beginPath();c.moveTo(24*Math.cos(a),24*Math.sin(a));
    c.lineTo(104*Math.cos(a+.08),104*Math.sin(a+.08));c.stroke();
  }
  c.restore();
}
// Plain top-level helpers so later moves (special attacks, boss telegraphs) can call them.
const SPECIAL_INK={
  deepcurrent:"#4ad8ff",
  dawnshield:"#ffb86a",
  royalguard:"#ffd24a",
  icemantle:"#9fefff",
  flurry:"#ffe96a",
  rootchoir:"#8fe36a",
  threadcutter:"#ffe0f4",
  serpentwake:"#5bffba",
  giantpalm:"#7dffda",
  quarryblow:"#ffbe4e",
  blackhole:"#bf7cff", whirlwind:"#43ffd3", shockwave:"#ffb43c", barrage:"#fb6ce7", bloodrite:"#ff365a",
  shieldcharge:"#55eaff", guillotine:"#ff5043", meteor:"#ff7627", chain:"#65bdff",
  laststand:"#ffd23b", timeslip:"#87fff4", tempest:"#b589ff", cataclysm:"#ff4733", storm:"#b492ff"
};
function advanceScene(dt){
  const scene=G.scene;
  if(!scene)return;
  scene.time+=dt;
  if(scene.id!=="blackhole"||!scene.targets||scene.time<.86)return;
  const targets=scene.targets;
  scene.targets=null;
  hitstop(.14);sfx("slam");impactFrame("storm",scene.x,scene.y);
  for(const e of targets){
    if(e.dead||G.dead||!G.enemies.includes(e))continue;
    const damage=e.boss||e.elite||!Number.isFinite(e.hp)?scene.damage:e.hp;
    e.hp-=damage;e.hurt=.18;
    floatText(e.x,GY-70*e.size,damage,"#e9c3ff",true);
    if(e.hp<=0){e.consumed=true;killEnemy(e)}
  }
}
function pullIntoVoid(c,e,x,y){
  const scene=G.scene;
  if(!scene?.targets?.includes(e))return;
  const q=clamp((scene.time-.12)/.74,0,1)**2;
  const shrink=1-q*(e.boss||e.elite?.4:.99);
  c.translate(x+(scene.x-x)*q,y+(scene.y-y)*q-36*Math.sin(q*Math.PI));
  c.rotate(q*2.8);c.scale(shrink,shrink);c.translate(-x,-y);
}
function startScene(id,target){
  if(G.scene?.id==="tempest"&&G.scene.time<.6)return;
  const point=target.contact&&partImpact(target);
  G.scene={id,time:0,x:point?.x??clamp(target.x,80,W-60),y:point?.y??GY-55*Math.min(target.size,1.6)};
}
function sceneSilhouette(){
  return !reducedEffects&&G.scene&&G.scene.id!=="blackhole"&&G.scene.time<.19;
}
function drawScene(c,scene=G.scene){
  if(!scene)return;
  const {id,x,y}=scene,p=scene.time/(id==="blackhole"?1.23:.84);
  if(p>=1)return;
  const color=SPECIAL_INK[id],radius=Math.max(VIEW_W,GY)*1.65;
  c.save();
  c.globalAlpha=(reducedEffects?.45:1)*Math.min(1,(1-p)*3);
  const aura=c.createRadialGradient(x,y,0,x,y,radius*.7);
  aura.addColorStop(0,color+"ad");aura.addColorStop(.52,"#180d36ea");aura.addColorStop(1,"#070618fa");
  c.fillStyle=sceneSilhouette()?"#0b0619":aura;
  c.fillRect(-radius,-radius,3*radius,3*radius);
  c.translate(x,y);
  function trace(width){
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
    c.strokeStyle="#fff9e8";c.lineWidth=width*.27;c.stroke();
  }
  function arc(r,ratio,angle,span,width){
    c.beginPath();c.ellipse(0,0,r,r*ratio,angle,0,span);trace(width);
  }
  function cut(angle,length,width){
    c.save();c.rotate(angle);c.beginPath();c.moveTo(-length,-width);
    c.lineTo(length*.5,0);c.lineTo(-length,width);c.closePath();
    c.fillStyle=color;c.fill();c.beginPath();c.moveTo(-length,0);c.lineTo(length*.45,0);trace(3);c.restore();
  }
  const spread=1-(1-p)**3;
  for(let i=0;i<30;i++){
    c.save();c.rotate(i*2.4);
    const d=35+(i*61%180)+spread*110;
    c.fillStyle=i%4?color:"#fff";c.fillRect(d,0,5+i%5*8,1+i%3);c.restore();
  }
  switch(id){
    case "blackhole":{
      const scale=Math.min(1,p*5,Math.max(.02,(.76-p)*14));
      c.rotate(-.34);
      for(let i=0;i<8;i++){
        c.beginPath();
        for(let j=0;j<=58;j++){
          const a=i*TAU/8+j*.078-p*7,r=(62+j*j*.14)*scale;
          c.lineTo(Math.cos(a)*r,Math.sin(a)*r*.74);
        }
        trace(2+i%3);
      }
      c.scale(scale,scale);
      c.shadowBlur=23;c.shadowColor=color;
      arc(85,1,0,TAU,14);
      c.fillStyle="#04010c";c.beginPath();c.arc(0,0,81,0,TAU);c.fill();
      arc(148,.19,0,Math.PI,10);
      break;
    }
    case "whirlwind":
    case "tempest":
      for(let i=0;i<6;i++){
        c.save();c.translate(0,40-i*37);
        c.rotate(p*7+i);c.scale(1,.45);
        arc(65+i*22+spread*45,id==="tempest"?.85:.58,i*.8,4.9,16-i);c.restore();
      }
      if(id==="tempest")cut(1.15,radius,23*(1-p));
      break;
    case "shockwave":
    case "cataclysm":
      c.translate(0,GY-y);
      for(let i=0;i<4;i++)arc(20+spread*300-i*4,.18+i*.08,0,TAU,9-i);
      for(let i=-4;i<=4;i++){
        c.save();c.translate(i*54,0);
        cut(1.56+i*.094,(id==="cataclysm"?380:120)*(1-p)*(.65+.35*Math.cos(i*5)),13);c.restore();
      }
      break;
    case "barrage":
      for(let i=0;i<5;i++){
        const beat=p-i*.106;
        if(beat<0||beat>.45)continue;
        c.save();c.translate(0,i*29-67);cut(i%2?.68:-.72,radius,18*(1-beat/.45));c.restore();
      }
      break;
    case "bloodrite":
      for(let i=0;i<7;i++){
        c.beginPath();c.moveTo(0,0);c.bezierCurveTo(180-i*65,-340*spread,-290,45-i*40,HX-x,0);trace(3+i%3);
      }
      c.translate(HX-x,0);arc(30+spread*60,1,0,TAU,8);break;
    case "shieldcharge":
      for(let i=-3;i<=3;i++){c.save();c.translate(0,i*36);cut(0,radius,6);c.restore()}
      arc(110+spread*65,.52,1.57,TAU,15);break;
    case "serpentwake":{
      const head=HX+(W-HX)*(1-Math.abs(2*p-1)),dir=p<.5?1:-1;
      c.translate(head-x,GY-y-42);
      for(let i=0;i<16;i++){
        c.save();c.translate(-dir*i*13,Math.sin(i*.54+p*17)*14);
        arc(15-i*.8,.72,dir*.3,TAU,6-i*.3);c.restore();
      }
      break;
    }
    case "threadcutter":
      // Two arcs sweep the lane from opposite corners and cross over the foes.
      c.translate(HX-x+40,GY-y-60);
      for(const s of [-1,1]){
        c.beginPath();c.moveTo(-60,s*-110*spread);c.quadraticCurveTo(140,0,(W-HX)*spread,s*90*spread);trace(5);
      }
      break;
    case "rootchoir":
      // Roots rise in a ring around the hero.
      c.translate((G.hx??HX)-x,GY-y);
      for(let i=0;i<7;i++){
        const a=(i-3)*.32;
        c.beginPath();c.moveTo(i*14-42,0);
        c.quadraticCurveTo(Math.sin(a)*90,-60*spread,Math.sin(a)*58,-130*spread);trace(7-Math.abs(i-3));
      }
      arc(40+spread*40,.3,0,TAU,6);
      break;
    case "deepcurrent":
      // The column rises from the road under the target and reaches past a flying foe's body.
      c.translate(0,GY-y);
      {const rise=Math.min(1,p*5),top=-(GY-y+110)*rise,w=26+14*rise;
        c.fillStyle=color+"8c";c.beginPath();c.moveTo(-w,0);c.quadraticCurveTo(-w*1.4,top*.5,-w*.5,top);c.lineTo(w*.5,top);c.quadraticCurveTo(w*1.4,top*.5,w,0);c.closePath();c.fill();
        for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(i*w*.7,0);c.quadraticCurveTo(i*w*1.2,top*.5,i*w*.3,top);trace(12-Math.abs(i)*4)}
        for(let i=0;i<5;i++){c.beginPath();c.arc(Math.sin(i*2.4)*w*.8,top+i*10-30*spread,6+i%2*4,0,TAU);trace(4)}}
      arc(30+spread*60,.22,0,TAU,8);
      break;
    case "dawnshield":
      // Rays rise behind the hero like a sunrise.
      c.translate((G.hx??HX)-x,GY-y-10);
      for(let i=0;i<7;i++){const a=-Math.PI*(.15+.7*i/6);c.beginPath();c.moveTo(Math.cos(a)*30,Math.sin(a)*30);c.lineTo(Math.cos(a)*(60+80*spread),Math.sin(a)*(60+80*spread));trace(7)}
      arc(40+spread*30,.35,Math.PI,Math.PI,6);
      break;
    case "royalguard":
      c.translate((G.hx??HX)-x+30,GY-y-48);
      for(let i=0;i<3;i++){c.beginPath();c.moveTo(0,-40*spread-i*8);c.lineTo(26*spread+i*6,-28*spread);c.lineTo(22*spread+i*6,10*spread);c.lineTo(0,38*spread+i*8);c.lineTo(-22*spread-i*6,10*spread);c.lineTo(-26*spread-i*6,-28*spread);c.closePath();trace(6-i*2)}
      break;
    case "flurry":
      // Quick crossing cuts burst out from the hero.
      c.translate((G.hx??HX)-x+30,GY-y-50);
      for(let i=0;i<6;i++)cut(-.9+i*.36,50+110*spread,9*(1-p));
      break;
    case "icemantle":
      c.translate((G.hx??HX)-x,GY-y-45);
      for(let i=0;i<6;i++){
        c.rotate(Math.PI/3);
        c.beginPath();c.moveTo(0,0);c.lineTo(0,78*spread);
        c.moveTo(-17,56*spread);c.lineTo(0,38*spread);c.lineTo(17,56*spread);trace(6);
      }
      break;
    case "giantpalm":
      c.translate(HX-x,GY-y);
      for(let i=0;i<5;i++){
        c.save();c.translate(50+i*45,-25);
        cut(Math.PI/2,radius*.6,16*(1-p));c.restore();
      }
      arc(45+spread*380,.13,0,TAU,14);
      break;
    case "quarryblow":
      cut(1.38,radius,28*(1-p));
      for(let i=-2;i<=2;i++){
        c.beginPath();c.moveTo(0,0);c.lineTo(i*22,21);
        c.lineTo(i*17,32);c.lineTo(i*(37+spread*48),55);trace(6);
      }
      break;
    case "guillotine":
      cut(1.3,radius,44*(1-p));cut(-.24,radius,10);break;
    case "meteor":
      cut(1.12,radius,42*(1-p));c.translate(0,GY-y);arc(25+spread*265,.22,0,TAU,14);break;
    case "laststand":
      c.translate(HX-x,0);
      for(let i=0;i<12;i++)cut(i*Math.PI/6+p*.5,radius,12*(1-p));
      arc(40+spread*110,1,0,TAU,10);break;
    case "timeslip":
      c.translate(0,-85);arc(130,1,0,TAU,6);
      for(let i=0;i<12;i++){c.rotate(TAU/12);c.fillStyle=color;c.fillRect(105,0,18,5)}
      cut(-p*7,125,6);cut(-p*2,91,9);break;
    case "chain":
    case "storm":
      for(let i=0;i<5;i++){
        c.save();c.rotate(id==="chain"?i*1.25:(i-2)*.38);
        c.beginPath();c.moveTo(0,0);
        for(let j=1;j<=12;j++)c.lineTo(Math.sin(i*33+j*17+p*4)*25,-j*43);
        trace(i===2?14:5);c.restore();
      }
      break;
  }
  c.restore();
}
// Boss intro (owner plan, 2026-12-20): name card, letterbox bars, roar and shake for BOSS_INTRO seconds. Overlay only, so
// the fight timing and balance are untouched; reduced effects keeps the card but drops the shake.
const BOSS_INTRO=1.5;
function bossIntro(boss){
  G.bossCard={t:0,name:enemyName(boss.rig)};
  if(boss.p.chapter==="W1"){
    sfx("beat");
    if(!reducedEffects)for(const x of [HX+100,HX+340])burst(x,GY-50,"#dec492",25);
  }
  sfx("roar");
  if(!reducedEffects)G.shake=Math.max(G.shake,9);
}
function drawBossIntro(c){
  const b=G.bossCard;if(!b)return;
  const q=b.t/BOSS_INTRO,env=Math.min(1,q*8,(1-q)*5); // bars and card ease in and out
  const bar=34*env;
  c.save();c.fillStyle="#000";c.fillRect(0,0,W,bar);c.fillRect(0,H-bar,W,bar);
  const pop=1+.6*Math.max(0,1-q/.12); // the name slams in large and settles
  c.translate(W/2,H*.3);c.scale(pop,pop);c.globalAlpha=clamp(env*1.5,0,1);
  c.textAlign="center";c.textBaseline="middle";c.lineJoin="round";c.lineWidth=6;c.strokeStyle="#2a1208";
  c.font="400 13px 'Russo One',sans-serif";c.strokeText("A BOSS HAS AWOKEN",0,-22);c.fillStyle="#ffb04a";c.fillText("A BOSS HAS AWOKEN",0,-22);
  c.font="400 30px 'Russo One',sans-serif";c.strokeText(b.name.toUpperCase(),0,6);c.fillStyle="#fff4cc";c.fillText(b.name.toUpperCase(),0,6);
  c.restore();
}
// Boss HP bar (plan step 1b): a wide named bar under the HUD with a notch at the phase-2 threshold and a pale ghost that
// trails behind real damage, so big hits read. The small bar over the boss stays: it carries the attack wind-up.
function drawBossBar(c){
  const e=G.enemies.find(x=>x.boss&&x.dead<=0);if(!e||G.scene?.targets?.includes(e))return;
  const dt=Math.min(.1,Math.max(0,G.t-(e.ghostT??G.t)));e.ghostT=G.t;
  const hp=Math.max(0,e.hp),f=hp/e.maxHp;
  e.ghost=e.ghost==null||hp>=e.ghost?hp:Math.max(hp,e.ghost-e.maxHp*.3*dt);
  const x=8,y=58,w=W-16,h=9,p2=e.colossal?e.phase>1:f<=.5;
  c.save();c.textAlign="center";c.textBaseline="middle";c.lineJoin="round";
  c.font="400 11px 'Russo One',sans-serif";c.lineWidth=4;c.strokeStyle="#180d27";
  const label=enemyName(e.rig).toUpperCase()+(p2?"  ·  PHASE "+(e.colossal?e.phase:2):"");
  c.strokeText(label,W/2,y-7);c.fillStyle=p2?"#ff8a5a":"#ffe2a0";c.fillText(label,W/2,y-7);
  c.fillStyle="#000b";c.fillRect(x-1.5,y-1.5,w+3,h+3);
  c.fillStyle="#fff4cc";c.fillRect(x,y,w*clamp(e.ghost/e.maxHp,0,1),h); // ghost: the chunk just lost
  c.fillStyle=p2?"#e0603a":"#e0b04a";c.fillRect(x,y,w*clamp(f,0,1),h);
  if(e.plateMax){c.fillStyle="#e4ecf2";c.fillRect(x,y+h-3,w*clamp(e.plate/e.plateMax,0,1),3)} // steel strip along the bar's lower edge: the plate, until it breaks
  c.fillStyle="#0006";for(let i=1;i<10;i++)c.fillRect(x+w*i/10-.5,y,1,h); // ten segments
  c.fillStyle=p2?"#fff":"#ff8a5a";if(e.colossal){
    for(const phase of e.colossal.slice(1))c.fillRect(x+w*phase.at-1.5,y-3,3,h+6);
  }else c.fillRect(x+w/2-1.5,y-3,3,h+6);
  c.restore();
}
// Arena dressing (plan step 1d): while a boss is alive the lane takes a vignette in the boss's own hue and embers drift up.
// Embers are a pure function of time (no particle state), so they cost nothing to keep; reduced effects keeps only the tint.
function drawArena(c,boss){
  const a=G.arena||0;if(a<.01)return;
  const x0=-VIEW_MARGIN-20,w=VIEW_W+40,h=H*VIEW_W/W+20; // margin covers screen shake
  const low=boss&&boss.hp<=boss.maxHp*.2,beat=low?Math.pow(Math.max(0,Math.sin(G.t*8)),6):0; // low-HP heartbeat: a double-thump red pulse
  const hue=low?0:boss?(G.arenaHue=boss.hue):G.arenaHue||0;
  c.save();
  const k=1+G.pullback;c.translate(W/2+G.pan,GY);c.scale(k,k);c.translate(-W/2,-GY); // undo frameLane so the tint always fills the screen
  const g=c.createRadialGradient(x0+w/2,h*.62,h*.18,x0+w/2,h*.62,h*.85);
  g.addColorStop(0,`hsla(${hue} 70% 35% / 0)`);g.addColorStop(1,`hsla(${hue} 75% 22% / ${Math.min(1,(.5+.5*beat)*a)})`);
  c.fillStyle=g;c.fillRect(x0,0,w,h);
  if(!reducedEffects){
    c.globalCompositeOperation="lighter";c.fillStyle="#ff9a3a";
    for(let i=0;i<22;i++){
      const sp=.05+(i*37%11)/90,q=(G.t*sp+i*.137)%1; // each mote rises once per cycle and fades at both ends
      const px=x0+((i*83.7)%w)+Math.sin(G.t*.8+i)*12,py=h*.95-q*h*.8;
      c.globalAlpha=a*.7*Math.sin(q*Math.PI);c.beginPath();c.arc(px,py,1+(i%3)*.7,0,TAU);c.fill();
    }
  }
  c.restore();
}
// Boss kill-cam (plan step 4): a longer slow-mo, a deeper zoom, a white flash that fades to the scene and a big shower of
// shards in the boss's hue and gold. Reduced effects keeps a short slow-mo and the text, with no flash or heavy burst.
function killCam(e){
  const y=GY-60*Math.min(e.size,1.6);
  slowmo(reducedEffects?.6:1.2,reducedEffects?.3:.22);zoomPunch(e.x,y,reducedEffects?.16:.22);
  floatText(W/2,GY-160,"VICTORY!","#ffd95a",true);
  if(reducedEffects)return;
  G.killFlash=.9;burst(e.x,y,ecol(e),50);burst(e.x,y,"#ffd95a",50);
}
function drawKillFlash(c){
  const f=G.killFlash||0;if(f<=.01)return;
  c.save();c.globalAlpha=Math.min(.85,f);c.fillStyle="#fff";c.fillRect(0,0,W,H);c.restore();
}
// Ambient particles (plan step 4b): a few drifting motes per biome (fireflies, petals, snow, bubbles, ash...). Pure functions
// of time like the arena embers, so no state; off in reduced effects. [colour, drift x px/s, drift y px/s (+down), count, radius, glow]
const AMBIENT={"Emerald Meadows":["#e8ff7a",4,-6,12,1.6,1],"Blossom Vale":["#ffb3cf",-25,22,14,2.4,0],"Ember Woods":["#ff8a3a",6,-40,16,1.6,1],"Skullpike Camp":["#ffd061",38,-64,18,1.3,1],
  "Amber Reach":["#e8c88a",-35,2,14,1.4,0],"Stormbreak Coast":["#cfe8ff",-90,30,12,1.2,0],"Frostpeak":["#ffffff",-12,28,20,1.8,0],"Whalebone Bay":["#fff1e2",-34,18,16,1.6,0],"Jotun Hold":["#a9fff0",6,-12,16,1.6,1],
  "Mire Hollow":["#8cff9a",3,-8,10,2,1],"Toadstool Deep":["#9fffe0",5,-14,16,2,1],"Briarheart":["#ff9db0",-22,20,14,2.2,0],"The Sunken Crown":["#aef0ff",2,-30,12,2.2,0],"Twilight Grotto":["#c7a0ff",0,-10,12,1.8,1],"Gravemoor":["#c8f58a",9,-5,14,1.7,1],"Ossuary Deep":["#ffb054",3,-26,12,1.5,1],
  "Starfall Expanse":["#fff6b0",-60,50,8,1.4,1],"Cinder Wastes":["#bdb5b0",-18,14,16,1.5,0],"The Hollow Sun":["#ffe08a",0,-14,12,1.8,1]};
function drawAmbient(c){
  if(reducedEffects)return;
  const cfg=AMBIENT[biomeName()];if(!cfg)return;
  const [col,vx,vy,n,r,glow]=cfg,w=VIEW_W,h=H*VIEW_W/W,x0=-VIEW_MARGIN;
  c.save();const k=1+G.pullback;c.translate(W/2+G.pan,GY);c.scale(k,k);c.translate(-W/2,-GY); // undo frameLane: fill the screen
  c.fillStyle=col;if(glow)c.globalCompositeOperation="lighter";
  for(let i=0;i<n;i++){
    const px=x0+(((i*83.7+G.t*vx)%w)+w)%w+Math.sin(G.t*.9+i*1.7)*8,py=((((i*47.3+G.t*vy)%h)+h)%h);
    c.globalAlpha=(glow?.35+.4*Math.sin(G.t*2+i*2.1)**2:.7);c.beginPath();c.arc(px,py,r*(.7+(i%3)*.25),0,TAU);c.fill();
  }
  c.restore();
}
// Blood Moon look: a red wash with a dark edge and a crimson moon high in the sky, eased in and out by G.moonA.
function drawMoon(c){
  const a=G.moonA||0;if(a<.01)return;
  const w=VIEW_W,h=H*VIEW_W/W,x0=-VIEW_MARGIN;
  c.save();const k=1+G.pullback;c.translate(W/2+G.pan,GY);c.scale(k,k);c.translate(-W/2,-GY);
  const g=c.createRadialGradient(x0+w/2,h*.6,h*.2,x0+w/2,h*.6,h*.9);
  g.addColorStop(0,`rgba(140,0,20,${.14*a})`);g.addColorStop(1,`rgba(60,0,10,${.5*a})`);
  c.fillStyle=g;c.fillRect(x0-20,0,w+40,h+20);
  const mx=x0+w*.78,my=h*.17,pulse=1+.03*Math.sin(G.t*2);
  c.globalAlpha=a;const gl=c.createRadialGradient(mx,my,10,mx,my,70*pulse);gl.addColorStop(0,"rgba(255,60,60,.55)");gl.addColorStop(1,"rgba(255,60,60,0)");
  c.fillStyle=gl;c.fillRect(mx-80,my-80,160,160);
  c.fillStyle="#c4121f";c.beginPath();c.arc(mx,my,24*pulse,0,TAU);c.fill();c.fillStyle="#8e0b16";c.beginPath();c.arc(mx-7,my-4,6,0,TAU);c.arc(mx+8,my+8,4,0,TAU);c.fill();
  c.restore();
}
function hitstop(t){G.stop=Math.max(G.stop,t)}
function slowmo(t,k){if(G.slowT<=0||k<G.slowK)G.slowK=k;G.slowT=Math.max(G.slowT,t)}
function zoomPunch(x,y,z){if(z>=G.zoom){G.zoom=z;G.zx=x;G.zy=y}}
// power ~.5 light hit, 1 heavy, 2 crit, 3 boss kill: sizes the flash, sparks and shake
function impact(x,y,power,angle=0,defeat=0){
  const progress=Math.max((G.dist||0)/500,((S.lvl||1)-1)/6);
  const surge=reducedEffects?0:Math.min(5,Math.sqrt(progress*3));
  if(defeat&&!reducedEffects){
    const active=G.fx.filter(f=>f.k==="nova");
    if(active.length>=3&&defeat===2)G.fx.splice(G.fx.indexOf(active[0]),1);
    if(active.length<3||defeat===2)G.fx.push({k:"nova",x,y,t:0,surge,boss:defeat===2,life:.72});
  }
  G.fx.push({k:"ring",x,y,t:0,p:power,angle,surge:defeat?0:surge});
  burst(x,y,"#fff",Math.round(3+power*3));
  G.shake=Math.max(G.shake,Math.min(10,2+power*3.2));
}
function slash(x,y,power,crit,i,stroke){
  G.fx.push({k:"slash",x,y,t:0,p:power,crit,a:stroke?.arc??[-.5,.6,0][i]??0,thrust:stroke?.thrust});
}
// Draw the equipped rig behind its owner. No weaponTip callback on the projection.
function drawForm(c,x,y){
  const form=G.form;
  if(!form||!RIG.ready)return;
  const strike=G.hs==="combo"&&G.combo===2;
  c.save();
  c.globalAlpha=Math.min(1,form.left*4)*(reducedEffects?.18:.38);
  const pose=strike&&!reducedEffects?Math.sin(Math.PI*G.atkAnim):0;
  if(form.armour==="ouroboros"){
    const im=RIG.imgs["ouroboros/mantle"];
    if(im){
      const q=reducedEffects?0:Math.min(1,form.left/4);
      c.translate(x,y-55);c.rotate(q*TAU);
      c.globalAlpha*=form.venom?2:1.5;
      c.drawImage(im,-92,-100,186,216);
    }
    c.restore();return;
  }
  if(form.armour==="living_fortress"){
    const im=RIG.imgs["living_fortress/mantle"];
    if(im){
      // Fragments close in and lock while the ward holds, then drift apart once it is spent.
      const lock=form.charged?Math.min(1,(4-form.left)*3):0,s=reducedEffects?1.2:1.4+.25*(1-lock);
      c.globalAlpha*=form.charged?2.2:1;
      c.drawImage(im,x-60*s,y-130*s,90*s,134*s);
    }
    c.restore();return;
  }
  if(form.armour==="void_sovereign"){
    const im=RIG.imgs["void_sovereign/mantle"];
    if(im){
      // The disc swells as the store fills.
      const s=(reducedEffects?1:1.2)*(1+.4*form.store/form.cap);
      c.globalAlpha*=1.6;c.drawImage(im,x-75*s,y-140*s,110*s,108*s);
    }
    c.restore();return;
  }
  if(form.armour==="last_dynasty"){
    const im=RIG.imgs["last_dynasty/mantle"];
    if(im){
      // The court stands behind the hero; one figure fades for each soldier called.
      const s=reducedEffects?1.1:1.3;
      for(let i=0;i<3;i++){
        c.globalAlpha=Math.min(1,form.left*4)*(i<form.soldiers?(reducedEffects?.3:.6):.08);
        c.drawImage(im,x-70*s-i*26*s,y-150*s+i*6*s,80*s,150*s);
      }
    }
    c.restore();return;
  }
  const giant=form.armour==="primordial_giant";
  const actor=giant?{...S.look,weapon:null,shield:null}:S.look;
  rigDraw(c,x-30+(giant?pose*42:0),y,RIG_K*(reducedEffects?1.15:1.55),actor,
    {clip:strike?"strike":"idle",pose,t:G.t,filter:"brightness(1.6) saturate(.6)"});
  c.restore();
}
function drawFx(c){
  c.save();c.lineCap="round";
  for(const f of G.fx){
    if(f.k==="nova"){
      if(reducedEffects)continue;
      const waves=1+Math.floor(f.surge*.6)+(f.boss?2:0);
      c.save();c.translate(f.x,f.y);c.globalCompositeOperation="lighter";
      for(let i=0;i<waves;i++){
        const q=(f.t-i*.06)/.42;
        if(q<0||q>=1)continue;
        const radius=(1-(1-q)**3)*(54+f.surge*13+i*12)*(f.boss?1.55:1);
        c.save();c.rotate(i*2.4+q*.4);c.scale(1,i%2?.38:.86);
        c.globalAlpha=(1-q)**2;c.strokeStyle=c.fillStyle=["#ffab35","#33ddff","#ad56ff"][i%3];
        c.lineWidth=6*(1-q);c.beginPath();c.arc(0,0,radius,0,TAU);c.stroke();
        c.beginPath();
        for(let j=0;j<14;j++){
          c.rotate(TAU/14);
          c.moveTo(radius*.72,0);c.lineTo(radius,-5);
          c.lineTo(radius*(j%2?1.25:1.72),0);c.lineTo(radius,5);c.closePath();
        }
        c.fill();c.restore();
      }
      c.restore();
    }else if(f.k==="chime"){
      const q=f.t/.24;
      c.globalAlpha=1-q;c.strokeStyle="#fff6af";c.lineWidth=7;
      c.beginPath();c.arc(f.x,f.y,68+(reducedEffects?0:105*q),0,TAU);c.stroke();
    }else if(f.k==="bud"){
      if(!f.foe.breakable||!f.foe.atk||f.foe.dead){f.t=f.life;continue}
      const q=(f.t*3)%1;
      c.globalAlpha=.9;c.strokeStyle="#7dffda";c.lineWidth=5;
      c.beginPath();c.arc(f.x,f.y,f.r+(reducedEffects?0:16*q),0,TAU);c.stroke();
      c.globalAlpha=reducedEffects?.5:1-q;c.strokeStyle="#ff7fb8";c.lineWidth=3;
      c.beginPath();c.arc(f.x,f.y,f.r*.7+(reducedEffects?0:30*q),0,TAU);c.stroke();
    }else if(f.k==="coil"){
      const q=f.t/.3;
      c.globalAlpha=clamp(1-q,0,1);c.strokeStyle="#ff9ec4";c.lineWidth=6;
      for(const k of [1,.6])c.beginPath(),c.arc(f.x,f.y,f.r*k*(1+(reducedEffects?0:.6*(1-q))),0,TAU),c.stroke();
    }else if(f.k==="flash"){
      const q=f.t/.24;
      c.globalAlpha=(reducedEffects?.5:1)*(1-q);c.fillStyle="#fff7c0";
      c.beginPath();c.arc(f.x,f.y,40+(reducedEffects?0:90*q),0,TAU);c.fill();
    }else if(f.k==="pulse"){
      const q=f.t/.24;
      c.globalAlpha=.85*(1-q);c.strokeStyle="#8ff0ff";c.lineWidth=10;
      c.beginPath();c.moveTo(f.x,f.y);c.lineTo(f.end.x,f.end.y);c.stroke();
      c.beginPath();c.arc(f.end.x,f.end.y,30+(reducedEffects?0:60*q),0,TAU);c.stroke();
    }else if(f.k==="feint"){
      c.globalAlpha=.6*(1-f.t/.24);c.strokeStyle="#d8d8d8";c.lineWidth=6;c.setLineDash([10,10]);
      c.beginPath();c.arc(f.x+40,f.y-60,70,Math.PI*.6,Math.PI*1.2);c.stroke();c.setLineDash([]);
    }else if(f.k==="reedArrow"){
      c.globalAlpha=1-f.t/.24;
      c.beginPath();c.moveTo(f.x,f.y);c.lineTo(f.end.x,f.end.y);
      c.strokeStyle="#5affd5";c.lineWidth=10;c.stroke();
      c.strokeStyle="#fff";c.lineWidth=3;c.stroke();
    }else if(f.k==="breath"){
      c.globalAlpha=.86*(1-f.t/.24);
      for(const [width,col] of [[114,"#e34a20"],[72,"#ff9630"],[32,"#fff3ae"]]){
        c.fillStyle=col;c.beginPath();c.moveTo(f.x,f.y);
        c.lineTo(f.end.x-width,f.end.y);c.lineTo(f.end.x+width,f.end.y);c.fill();
      }
    }else if(f.k==="ring"){
      const q=f.t/.2,r=8+q*(20+f.p*14);
      c.globalAlpha=clamp(1-q,0,1);c.fillStyle="#fff8e0";c.beginPath();c.arc(f.x,f.y,r*.6,0,TAU);c.fill();
      c.strokeStyle="#ffe08a";c.lineWidth=3*(1-q)+1;c.beginPath();c.arc(f.x,f.y,r,0,TAU);c.stroke();
      if(!reducedEffects){
        const reach=34+17*Math.min(f.p,3),fade=1-q;
        c.save();c.translate(f.x,f.y);c.rotate(f.angle);
        c.globalCompositeOperation="lighter";
        const s=f.surge;
        // Offset crescents wrap the hit while the forks follow the weapon.
        for(let i=0;i<Math.floor(s);i++){
          const a=i*2.4+q*(i%2?-2:2),d=(23+8*i)*(1+q);
          c.strokeStyle=["#31eeff","#b354ff","#ff485c","#33ffba","#ffb52e"][i];
          c.globalAlpha=fade*.76;c.lineWidth=4;
          c.beginPath();c.arc(0,0,d,a,a+1.9);c.stroke();
          c.save();c.rotate((i%2?-1:1)*(.24+i*.27));
          const length=reach*(1.1+s*.27)*(1+q*.7);
          c.beginPath();c.moveTo(12,0);
          for(let k=1;k<=8;k++)c.lineTo(length*k/8,Math.sin(k*13.9+i*7+q*6)*11);
          c.globalAlpha=fade*.32;c.lineWidth=10;c.stroke();
          c.globalAlpha=fade;c.lineWidth=4;c.stroke();
          c.strokeStyle="#fff";c.lineWidth=1.4;c.stroke();c.restore();
        }
        for(let j=0;j<7;j++){
          const a=(j-3)*.36,len=reach*(1+s*.17)*(j%2?.72:1)*(1+q);
          c.save();c.rotate(a);
          c.globalAlpha=fade*.85;c.fillStyle=j%2?"#ff7833":"#ffda64";
          c.beginPath();c.moveTo(len*q,0);c.lineTo(len*(.4+.6*q),-3*fade);
          c.lineTo(len,0);c.lineTo(len*(.4+.6*q),3*fade);c.fill();
          c.restore();
        }
        c.restore();
      }
    }else if(f.k==="fracture"){
      if(reducedEffects)continue;
      const q=f.t/f.life,spread=Math.min(1,q*5);
      c.save();c.translate(f.x,f.y-5);c.scale(spread,spread);
      c.globalAlpha=1-q*q;c.lineJoin="round";
      c.beginPath();
      for(const side of [-1,1]){
        c.moveTo(0,0);c.lineTo(side*18,4);c.lineTo(side*28,1);c.lineTo(side*55,7);
        c.moveTo(side*18,4);c.lineTo(side*24,-3);c.lineTo(side*34,-5);
      }
      // Keep the broken edge above the phone controls, with chips falling back to the lane.
      c.lineWidth=4;c.strokeStyle="#412239";c.stroke();
      c.lineWidth=1.5;c.strokeStyle="#ffcb6b";c.stroke();
      for(const side of [-1,1])for(let i=0;i<3;i++){
        const x=side*(9+14*i+q*30),y=-4*q*(1-q)*(i===1?32:18);
        c.fillStyle=i===1?"#663a35":"#eca351";
        c.beginPath();c.moveTo(x-4,y);c.lineTo(x+3,y-6);c.lineTo(x+5,y+3);c.fill();
      }
      c.restore();
    }else if(f.k==="block"){
      const q=f.t/.24;
      c.save();c.translate(f.x,f.y);c.globalAlpha=1-q;
      c.strokeStyle="#8feaff";c.lineWidth=3;
      c.beginPath();c.arc(0,0,12+q*15,-2.42,2.42);c.stroke();
      c.strokeStyle="#edfbff";c.lineWidth=2;
      for(const a of [-1.12,-.46,.35,.98]){
        const r=8+q*19;
        c.beginPath();c.moveTo(r*Math.cos(a),r*Math.sin(a));
        c.lineTo((r+8)*Math.cos(a),(r+8)*Math.sin(a));c.stroke();
      }
      c.restore();
    }else if(f.thrust){
      const q=f.t/.24,len=30+f.p*8+q*18,w=(4+f.p*2)*(1-q);
      c.save();c.translate(f.x,f.y);c.rotate(f.a);c.globalAlpha=clamp(1.3-q*1.3,0,1);
      c.beginPath();c.moveTo(-len,0);c.lineTo(-len*.24,-w);c.lineTo(len*.32,0);
      c.lineTo(-len*.24,w);c.closePath();c.fillStyle="#fff";c.fill();
      c.strokeStyle=f.crit?"#ffb52e":"#5fb4ff";c.lineWidth=2;c.stroke();c.restore();
    }else{
      // crescent sweeps open over the first half of its life, then thins out
      const q=f.t/.24,R=26+f.p*8,sweep=Math.min(1,q*5)*2.2;
      c.save();c.translate(f.x-R*.55,f.y);c.rotate(f.a);c.globalAlpha=clamp(1.6-q*1.6,0,1);
      const w=(7+f.p*5)*(1-q*.6); // two offset arcs: thick in the middle, tapering to points
      c.beginPath();c.arc(0,0,R,-1.1,-1.1+sweep);c.arc(-w,0,R,-1.1+sweep,-1.1,true);c.closePath();
      c.fillStyle="#fff";c.fill();c.strokeStyle=f.crit?"#ffb52e":"#5fb4ff";c.lineWidth=2;c.stroke();
      c.restore();
    }
  }
  c.restore();
}

/* ---- Frost Wyrm ---- */
// Joint angles in degrees on top of the rest art. "+part" swells that cutout. Every pose is read from the cast
// clock or the stagger clock, so the drawing follows the beat and never decides it.
const WYRM={
  coil:{},
  gather:{tail:-2,tail_mid:-3,tail_tip:-4,fan_top:26,fan_low:-40,fan_mid:3,flank:-3,breast:-5,neck:-3,throat:-6},
  cocked:{tail:-3,tail_mid:-5,tail_tip:-10,fan_top:-12,fan_low:16,fan_mid:-4,flank:-5,breast:-8,neck:-4,throat:-8,jaw:6},
  rake:{tail:1,tail_mid:2,tail_tip:14,fan_top:30,fan_low:0,fan_mid:14,flank:3,breast:5,neck:3,throat:4,jaw:10},
  drag:{tail:1,tail_mid:3,tail_tip:11,fan_top:15,fan_low:10,fan_mid:9,flank:2,breast:3},
  low:{throat:3,skull:-3,jaw:-9,jaw_far:-5},
  inhale:{breast:-4,neck:-1.5,skull:-3,jaw:-11,jaw_far:-7,shelf:4,gular:7,spines:7,"+gular":.2,"+breast":.07},
  brim:{breast:-5,neck:-1.5,skull:-7,jaw:2,jaw_far:3,shelf:-3,gular:9,spines:10,"+gular":.28,"+breast":.09},
  exhale:{breast:3,throat:-2,skull:-5,jaw:11,jaw_far:8,shelf:-5,gular:-6,spines:-6,"+gular":-.14,"+breast":-.06},
  surge:{breast:5,neck:.5,throat:-4,skull:-8,jaw:15,jaw_far:11,shelf:-7,gular:-8,spines:-9,"+gular":-.18,"+breast":-.08},
  reel:{breast:-4,neck:-1,throat:1,skull:-9,jaw:13,jaw_far:7,shelf:6,gular:12,spines:9,tail:-2,tail_mid:-4,tail_tip:-12,fan_top:-15,fan_low:21,fan_mid:7,"+gular":-.1},
  howl:{breast:-9,neck:-5,throat:-7,skull:-13,jaw:15,jaw_far:9,shelf:6,gular:12,spines:9,tail:-7,tail_mid:-9,tail_tip:-15,fan_top:-15,fan_low:21},
  fall:{breast:10,neck:7,throat:15,skull:-7,jaw:-6,jaw_far:-3,shelf:7,gular:-10,spines:-13,tail:4,tail_mid:7,tail_tip:9,fan_top:28,fan_low:-6,fan_mid:22,"+breast":-.08}
};
const mixPose=(a,b,k)=>{const o={};for(const j in {...a,...b})o[j]=(a[j]||0)+((b[j]||0)-(a[j]||0))*k;return o};
// Rows of [time, pose, easing power]. No power means ease in and out.
function posePath(rows,q){
  let i=1;while(i<rows.length-1&&q>rows[i][0])i++;
  const [from,a]=rows[i-1],[to,b,pow]=rows[i],k=clamp((q-from)/(to-from),0,1);
  return mixPose(a,b,pow?k**pow:k*k*(3-2*k));
}
const wyrmShed=(e,t=G.t)=>e.broken&&!e.atk?t-e.broken.t:9; // seconds since a stagger broke the cast
function wyrmPose(e,atk=e.atk,t=G.t){
  const calm=reducedEffects?.3:1,s=t+e.seed,breath=e.phase>1,rest=breath?WYRM.low:WYRM.coil,b=e.hits?.length||0;
  const wave=n=>Math.sin(s*1.9-n)*calm;
  let p,live=1;
  if(e.revealTime!=null){
    // The neck gives way joint by joint, then the skull settles on the coil.
    const q=e.revealTime;live=clamp(1-q*2,0,1);
    p=posePath([[0,rest],[.28,WYRM.howl],[.85,WYRM.fall,2.4],[.98,mixPose(WYRM.fall,WYRM.howl,.08)],[1.1,WYRM.fall]],q);
  }else if(atk>0&&b){
    let i=0;while(i<b&&atk>=e.hits[i])i++;
    if(i<b){
      const from=e.hits[i-1]||0,q=(atk-from)/(e.hits[i]-from);
      p=posePath(!breath?[[0,rest],[.5,WYRM.gather],[.62,WYRM.gather],[.8,WYRM.cocked],[1,WYRM.rake,2.4]]
        :!i?[[0,rest],[.55,WYRM.inhale],[.84,WYRM.brim],[1,WYRM.exhale,2]]
        :[[0,WYRM.exhale],[.16,WYRM.exhale],[.55,WYRM.inhale],[.84,WYRM.brim],[1,WYRM.surge,2]],q);
      live=.35;
      // Strain just before release.
      if(!reducedEffects&&q>.55&&q<.86){const z=Math.sin(t*61)*(q-.5)*2.2;p.tail_tip=(p.tail_tip||0)+(breath?0:z);p.skull=(p.skull||0)+(breath?z:0)}
    }else{
      const q=(atk-e.hits[b-1])/(e.end-e.hits[b-1]);live=q;
      p=posePath(breath?[[0,WYRM.surge],[.3,WYRM.exhale],[1,rest]]:[[0,WYRM.rake],[.28,WYRM.drag],[.62,mixPose(rest,WYRM.gather,.2)],[1,rest]],q);
    }
  }else{
    const a=wyrmShed(e,t);p=rest;
    if(a<1.4){
      const k=a<.1?a/.1:Math.exp(-(a-.1)*3.2)*Math.cos((a-.1)*(reducedEffects?1.5:8));
      p=mixPose(rest,WYRM.reel,k*(1-clamp((a-1.1)/.3,0,1)));
    }
  }
  const add=(j,v)=>{p[j]=(p[j]||0)+v*live};
  p={...p};
  // Breathing travels from the coil to both ends. The crops magnify it, so a degree is plenty.
  add("loop",.2*wave(0));add("breast",.35*wave(.3));add("neck",.35*wave(.8));add("throat",.4*wave(1.3));add("spines",2*wave(1.6));
  add("skull",-.7*wave(1.7));add("jaw",1.8*wave(2.2));add("jaw_far",1.3*wave(2.3));add("gular",2*wave(2));add("shelf",.6*wave(1.9));
  add("tail",.3*wave(.6));add("tail_mid",.6*wave(1.2));add("tail_tip",1.3*wave(1.8));
  add("fan_top",4*wave(2.4));add("fan_low",-4*wave(2.5));add("fan_mid",1.4*wave(2.6));add("+gular",.05*wave(2));add("+breast",.02*wave(.2));
  const flinch=e.hurt>0&&e.revealTime==null?e.hurt/.15*calm:0;
  if(flinch){p[breath?"skull":"tail_tip"]=(p[breath?"skull":"tail_tip"]||0)-3*Math.min(1,flinch);p.jaw=(p.jaw||0)+4*Math.min(1,flinch)}
  const flex={};for(const j in p)if(j[0]==="+")flex[j.slice(1)]=[1+p[j],1+p[j]];
  return {turns:p,flex};
}
// Frost gathered by the current cast, 0 to 1. A stagger or the release empties it.
function wyrmFrost(e){
  if(!e.atk||!e.hits)return 0;
  if(e.hit<e.hits.length)return clamp(castProgress(e)/.84,e.hit?.35:0,1);
  return clamp(1-(e.atk-e.hits.at(-1))/.3,0,1);
}
// Hoar crystals: bone, rest-canvas root, length, angle, and the charge at which each one grows. Low on the throat first.
const WYRM_HOAR=[
  ["gular",153,71,9,150,.06],["gular",161,81,11,118,.14],["gular",170,87,10,96,.24],["gular",179,88,8,74,.34],["gular",164,70,8,60,.3],["gular",174,77,9,50,.42],["gular",184,83,7,40,.5],
  ["jaw",170,73,8,112,.5],["jaw",180,81,9,104,.58],["jaw",190,88,8,96,.66],["jaw",200,92,7,70,.74],
  ["skull",174,62,5,92,.7],["skull",188,61,6,88,.78],["skull",200,61,5,86,.84],["skull",215,63,6,78,.9],
  ["tail_tip",186,162,9,-120,.1],["tail_tip",194,157,10,-104,.22],["fan_mid",211,142,9,-70,.34],["fan_mid",217,148,9,-28,.46],["fan_top",206,132,9,-128,.55],["fan_top",213,120,10,-60,.66],["fan_mid",224,126,9,-20,.74],["fan_low",221,160,7,20,.8]
];
// Wedges thrown off when the neck hits the coil in defeat.
const WYRM_RUIN=[["neck",24,60,22,-160],["neck",30,34,26,-140],["spines",46,8,28,-125],["spines",66,-14,26,-105],["throat",100,-18,24,-85],["throat",122,-4,22,-70],["crest",134,4,24,-60],["breast",40,104,20,-170],["shelf",176,14,18,-50],["flank",196,128,18,-40]];
// A cluster of three clear spindles, rooted at the origin and pointing along x.
function hoarCrystal(c,n,w){
  c.lineJoin="round";c.strokeStyle="#171029";c.lineWidth=Math.min(.5,w*.3);
  for(const [a,k] of [[-.62,.55],[.7,.48],[0,1]]){
    const L=n*k,h=w*(.45+.55*k),p=(...v)=>{c.beginPath();for(let i=0;i<v.length;i+=2)c.lineTo(v[i]*L,v[i+1]*h);c.closePath()};
    c.save();c.rotate(a);
    p(-.12,0,.14,-.9,.62,-1,1,0,.56,1,.1,.8);c.fillStyle="#8fdcff";c.fill();c.stroke();
    p(-.06,-.05,.16,-.72,.6,-.8,.92,-.05,.5,-.12);c.fillStyle="#f4fdff";c.fill();
    p(.02,.2,.46,.18,.86,.12,.54,.8,.14,.62);c.fillStyle="#3f8fe0";c.fill();
    p(.2,.28,.44,.26,.4,.6);c.fillStyle="#c6fff4";c.fill();
    c.restore();
  }
}
// Runs inside rigDraw right after a cutout is drawn, in that bone's own space, so later parts still cover it.
function wyrmPart(e,bone,c){
  const [bx,by]=RIG.chars[e.rig].bones[bone],k=e.revealTime!=null?0:wyrmFrost(e),shed=wyrmShed(e);
  c.save();
  if(bone==="maw"||bone==="gular"){
    // Light rises through the pouch and fills the gullet.
    const [x,y,r]=bone==="maw"?[176,62,30]:[170,76,24],a=clamp(bone==="maw"?k*1.6-.6:k*1.5,0,1);
    if(a>0){
      const g=c.createRadialGradient(x-bx,y-by,0,x-bx,y-by,r);
      g.addColorStop(0,"rgba(214,255,250,"+.95*a+")");g.addColorStop(.35,"rgba(60,236,226,"+.7*a+")");g.addColorStop(1,"rgba(30,150,220,0)");
      c.fillStyle=g;c.beginPath();c.arc(x-bx,y-by,r,0,TAU);c.fill();
    }
  }
  if(bone==="skull"){
    // Blink in idle, squeeze shut on a stagger or a hit, stay shut in defeat.
    const s=(G.t+e.seed)%4.3,shut=e.revealTime!=null?clamp(e.revealTime*2.5,0,1):e.hurt>0||shed<.45?.85:e.atk?0:s<.16?Math.sin(s/.16*Math.PI):0;
    if(shut>.05){
      c.fillStyle="#2461b4";c.strokeStyle="#171029";c.lineWidth=1;
      c.beginPath();c.moveTo(174.6-bx,43-by);c.quadraticCurveTo(184-bx,40.6-by,192.6-bx,46.4-by);
      c.quadraticCurveTo(186-bx,42.6+8.6*shut-by,175.6-bx,43.4+6.4*shut-by);c.closePath();c.fill();c.stroke();
    }
  }
  for(const [i,[on,x,y,n,deg,at]] of WYRM_HOAR.entries()){
    if(on!==bone||(e.phase>1)===(i>14))continue;
    const grown=shed<.9?(e.broken.frost>at?1:0):clamp((k-at)/.12,0,1);
    if(!grown||reducedEffects&&shed<.9)continue;
    c.save();
    if(shed<.9){ // shaken loose: thrown out along its own axis, then it drops
      const a=deg*Math.PI/180,v=26+i%5*7;
      c.globalAlpha=clamp((.9-shed)/.3,0,1);
      c.translate(x-bx+Math.cos(a)*v*shed,y-by+Math.sin(a)*v*shed*.6-10*shed+85*shed*shed);c.rotate(a+shed*(i%2?7:-6));
    }else{c.translate(x-bx,y-by);c.rotate(deg*Math.PI/180)}
    hoarCrystal(c,n*grown,2.1*grown+.3);c.restore();
  }
  const ruin=(e.revealTime??0)-.82;
  if(ruin>0&&ruin<.9&&!reducedEffects)for(const [i,[on,x,y,n,deg]] of WYRM_RUIN.entries())if(on===bone){
    const a=deg*Math.PI/180,v=60+i%4*18;
    c.save();c.globalAlpha=clamp((.9-ruin)/.35,0,1);
    c.translate(x-bx+Math.cos(a)*v*ruin,y-by+Math.sin(a)*v*ruin+130*ruin*ruin);c.rotate(a+ruin*(i%2?6:-5));hoarCrystal(c,n,5.5);c.restore();
  }
  c.restore();
}
// World position of a rest-canvas point on a posed joint.
function wyrmPoint(e,bone,at){
  const [x,y]=RigDetail.point(RIG.chars[e.rig],bone,at,wyrmPose(e)),k=foeScale(e),[gx,gy]=RIG.master.ground;
  return {x:e.x+e.ko-(x-gx)*k,y:GY+(e.focusY||0)+(y-gy)*k};
}
function drawTailRake(c,e,q,drop){
  if(drop<=0)return;
  const fade=e.hit?clamp(q,0,1):drop;
  c.save();c.globalAlpha=.8*fade;c.lineCap="round";
  // Wind torn off the blade tips, closing at the hero's feet.
  for(let i=0;i<3;i++){
    const r=150+i*34;
    c.strokeStyle=["#e9fbff","#8fdcff","#3f8fe0"][i];c.lineWidth=(9-i*2)*fade;
    c.beginPath();c.arc(HX+138,GY-6,r,Math.PI,Math.PI+.95*fade);c.stroke();
  }
  // Ice gouged from the lane. Fixed offsets keep replays identical.
  if(!reducedEffects)for(let i=0;i<11;i++){
    const a=-.25-i*.26,v=(e.hit?1.5-q:.5)*(46+i%4*22);
    c.save();c.translate(HX+20+Math.cos(a)*v,GY-6+Math.sin(a)*v*.9);c.rotate(a+i);c.scale(2.2,2.2);hoarCrystal(c,5+i%3*2,1.8);c.restore();
  }
  c.restore();
}
function drawFrostBreath(c,e,move,q,drop){
  const m=wyrmPoint(e,"maw",[172,66]),surge=move==="FROST SURGE",tx=HX-(surge?74:44),ty=GY-46;
  c.save();c.lineCap="round";
  if(drop<=0){
    // Air drawn into the open jaw while the throat fills.
    if(!reducedEffects)for(let i=0;i<7;i++){
      const u=(q*2.6+i/7)%1,a=2.2+i*.42,r=150*(1-u)+14;
      c.globalAlpha=.75*Math.sin(Math.PI*u)*clamp(q*3,0,1);c.strokeStyle=i%2?"#c6fff4":"#8fdcff";c.lineWidth=5*u+1;
      c.beginPath();c.moveTo(m.x+Math.cos(a)*r,m.y+Math.sin(a)*r*.7);c.quadraticCurveTo(m.x+Math.cos(a+.3)*r*.7,m.y+Math.sin(a+.3)*r*.5,m.x+Math.cos(a+.45)*r*.42,m.y+Math.sin(a+.45)*r*.3);c.stroke();
    }
    c.restore();return;
  }
  // A cone in three layers with a torn front. It reaches the hero exactly as the ring closes.
  const dx=tx-m.x,dy=ty-m.y,L=Math.hypot(dx,dy),n=9,spread=surge?150:112;
  c.translate(m.x,m.y);c.rotate(Math.atan2(dy,dx));
  for(const [w,len,col,o] of [[1,1,"#3f8fe0",.42],[.74,.98,"#8fdcff",.6],[.46,.95,"#c6fff4",.7],[.2,.9,"#fff",.95]]){
    const reach=L*len*drop,edge=i=>{const f=i/n;return w*(14+spread*f**1.15)*(1+(reducedEffects?0:.16*Math.sin(i*2.4+G.t*31+w*5)))*Math.min(1,drop*1.4)};
    c.globalAlpha=o*clamp(drop*2,0,1);c.fillStyle=col;c.beginPath();c.moveTo(0,-9*w);
    for(let i=1;i<=n;i++)c.lineTo(reach*i/n,-edge(i));
    for(let i=0;i<=4;i++){const y=(i/4*2-1)*edge(n);c.lineTo(reach+(i%2?-12:16)*w,y);}
    for(let i=n;i>=1;i--)c.lineTo(reach*i/n,edge(i));
    c.lineTo(0,9*w);c.closePath();c.fill();
  }
  c.globalAlpha=clamp(drop*2,0,1);
  if(!reducedEffects)for(let i=0;i<8;i++){const f=(i/8+G.t*2.3)%1;c.save();c.translate(L*drop*f,(i%2?1:-1)*(6+spread*.62*f)*((i%3)/2));c.rotate(i+G.t*9);c.scale(2.6,2.6);hoarCrystal(c,7+i%3*3,2.2);c.restore()}
  c.restore();
  // Rime spikes burst from the lane under the blast.
  const up=clamp((drop-.55)/.45,0,1);
  if(up>0)for(let i=-3;i<=3;i++){
    c.save();c.translate(HX+i*(surge?27:21)+6,GY);c.rotate(-Math.PI/2+i*.17);c.scale(4,4);
    hoarCrystal(c,up*(surge?23:16)*(1-Math.abs(i)*.15)*(i%2?.72:1),3.2);c.restore();
  }
}

// The closing ring and the descending rig part share the damage clock.
function drawChapterTell(c,e){
  const phase=e.colossal[e.phase-1],p=staged(e)?stageContact(e):partImpact(e);
  c.save();
  if(e.p.chapter==="W2"&&e.phase===1){
    const travel=reducedEffects?0:(e.atk?castProgress(e):0)*96*(e.hit?-1:1);
    c.save();c.translate(p.x+162,GY-23);
    c.fillStyle="#194557";c.strokeStyle="#8df898";c.lineWidth=6;
    for(let i=0;i<5;i++){
      const x=i*96+travel;
      c.beginPath();c.moveTo(x-42,0);c.lineTo(x,-76);c.lineTo(x+50,0);c.fill();c.stroke();
    }
    c.fillStyle="#594754";c.strokeStyle="#201c2d";c.beginPath();
    c.moveTo(-84,23);c.lineTo(-43,-43);c.lineTo(31,-68);c.lineTo(86,23);c.closePath();
    c.fill();c.stroke();c.restore();
  }
  if(e.p.chapter==="W5"&&!reducedEffects){
    // Ripples run under the unchanged stage; they are scenery and never mark a hit.
    c.strokeStyle="rgba(127,240,224,.35)";c.lineWidth=2;
    for(let i=0;i<2;i++){const r=((G.t*.6+i*.5)%1)*160;c.beginPath();c.ellipse(HX+120,GY+6,r,r*.12,0,0,TAU);c.stroke()}
  }
  c.lineWidth=4;c.strokeStyle="#ffe39a";
  c.beginPath();c.arc(p.x,p.y,19,0,TAU);c.stroke();
  if(e.atk&&e.hit<e.hits.length&&!kingFeint(e)){ // a feint never marks the ground
    const q=castProgress(e),r=40+120*(1-q);
    const hammer=phase.pattern==="hammer";
    if(phase.pattern==="boulder"||e.warnings?.[e.hit]==="STOMP"){
      c.fillStyle="rgba(16,6,24,.72)";
      c.beginPath();c.ellipse(HX,GY-8,45+105*q,8+20*q,0,0,TAU);c.fill();
    }
    c.strokeStyle=e.breakable?"#7dffda":e.hit?"#ffad33":"#ff4df5";
    c.lineWidth=6;
    c.beginPath();c.ellipse(HX,GY-5,r,.2*r,0,0,TAU);c.stroke();
    c.beginPath();c.arc(HX,GY-52,r,-Math.PI/2,TAU*q-Math.PI/2);c.stroke();
    if(hammer){
      c.beginPath();c.ellipse(HX,GY-5,r+12,.2*r+6,0,0,TAU);c.stroke();
    }
  }
  if(staged(e)){if(e.atk)drawStageStrike(c,e);c.restore();return}
  if(e.atk){
    const last=e.hits[e.hit-1],elapsed=e.atk-last;
    const retract=elapsed>=0&&elapsed<.24;
    if(!retract&&e.hit>=e.hits.length){c.restore();return}
    if(e.warnings){
      drawWorldStrike(c,e,e.warnings[retract?e.hit-1:e.hit],retract?1-elapsed/.24:castProgress(e));
      c.restore();return;
    }
    const hammer=phase.pattern==="hammer";
    const toss=phase.pattern==="boulder",sweep=phase.pattern==="fingers";
    const part=toss?"boulder":sweep?"fingers":hammer?((retract?e.hit-1:e.hit)?"ram_near":"ram_far"):"boot_far";
    const v=RIG.chars[e.rig].parts[part],im=RIG.imgs[e.rig+"/"+part];
    const drop=retract?1-elapsed/.24:clamp((castProgress(e)-.72)/.28,0,1);
    if(sweep){
      c.translate(HX+540*(1-drop),GY-54);
      c.rotate(Math.PI/2);c.scale(6,6);
      c.drawImage(im,-v.size[0]/2,-v.size[1],...v.size);
    }else{
      const size=toss?3:13;
      c.translate(HX,GY-(reducedEffects?260:460)*(1-drop*drop));
      c.scale(-size,size);c.drawImage(im,-v.size[0]/2,-v.size[1],...v.size);
    }
  }
  c.restore();
}

// The sea over the Abyssal One drains during the reveal, uncovering the body on the ocean floor.
function drawDrain(c,e){
  const q=clamp(e.revealTime/1.2,0,1);
  if(q>=1)return;
  // Screen space, so the sea fills the view however far the camera has pulled back.
  const k=cv.width/W,ground=c.getTransform().transformPoint(new DOMPoint(0,GY)).y/k,top=ground*q;
  c.save();c.setTransform(k,0,0,k,0,0);
  c.fillStyle="rgba(30,70,120,.62)";c.fillRect(0,top,W,ground-top);
  c.strokeStyle="#9fe0f0";c.lineWidth=3;c.beginPath();
  for(let x=0;x<=W;x+=20)c.lineTo(x,top+(reducedEffects?0:4*Math.sin(x*.08+G.t*6)));
  c.stroke();c.restore();
}
const HUD_CLEAR=96; // screen y below the boss bar and the attack cue at y 86
function drawWorldStrike(c,e,move,q){
  const drop=clamp((q-.72)/.28,0,1)**2;
  const p=partImpact(e);
  c.save();
  if(e.p.chapter==="W5"){
    const ring=col=>{c.strokeStyle=col;c.lineWidth=3+5*q;c.beginPath();c.ellipse(HX,GY-8,100-70*q,11,0,0,TAU);c.stroke()};
    const piece=(part,x,y,s)=>{const v=RIG.chars[e.rig].parts[part],im=RIG.imgs[e.rig+"/"+part];if(!im)return;
      c.save();c.translate(x,y);c.scale(-s,s);c.drawImage(im,-v.size[0]*.5,-v.size[1],...v.size);c.restore()};
    if(move==="LASH"){
      // Four suckers close in order; the lash falls when the last one shuts.
      for(let i=0;i<4;i++){const shut=q>.15+.18*i,x=HX+150-38*i,y=GY-250+18*i;
        c.fillStyle=shut?"#7a3c6a":"#f0b8d8";c.strokeStyle="#21182a";c.lineWidth=4;
        c.beginPath();c.ellipse(x,y,16,shut?4:12,0,0,TAU);c.fill();c.stroke()}
      piece("limb_near",HX+20,GY-560*(1-drop),4);ring("#ff4df5");
    }else if(move==="INK JET"){
      c.fillStyle="rgba(42,26,78,"+(.3+.6*q)+")";c.beginPath();c.arc(HX+230,GY-150,14+30*q,0,TAU);c.fill();ring("#7ff0e0");
    }else if(move==="FIRST LIMB"||move==="SECOND LIMB"){
      // Offset plants: the second limb's shadow is already on the road while the first is still down.
      const second=move==="SECOND LIMB",x=HX+(second?24:-24);
      c.fillStyle="rgba(16,6,24,.6)";c.beginPath();c.ellipse(x,GY-6,26+70*q,7+11*q,0,0,TAU);c.fill();
      piece(second?"limb_far":"limb_near",x,GY-600*(1-drop),4);ring(second?"#ffad33":"#ff4df5");
    }else if(move==="SURGE"){
      const x=HX+380*(1-q);
      c.fillStyle="rgba(60,40,120,.7)";c.strokeStyle="#21182a";c.lineWidth=5;c.beginPath();c.moveTo(x+260,GY);
      for(let i=0;i<=10;i++)c.lineTo(x+260-i*30,GY-36-30*Math.sin(Math.PI*i/10));
      c.lineTo(x-40,GY);c.closePath();c.fill();c.stroke();ring("#b48cff");
    }else if(move==="WHIRLPOOL"){
      // The whirlpool contracts on the hero's own spot and never drags; only the final pulse is dangerous.
      for(let i=0;i<3;i++){const r=(150-110*q)*(1-i*.25);
        c.strokeStyle=i?"#4b2f86":"#7dffda";c.lineWidth=4;c.beginPath();
        c.ellipse(HX,GY-8,r,r*.2,0,(reducedEffects?0:G.t*3)+i,(reducedEffects?0:G.t*3)+i+TAU*.8);c.stroke()}
      ring("#7dffda");
    }
  }else if(e.p.chapter==="W4"){
    const ring=col=>{c.strokeStyle=col;c.lineWidth=3+5*q;c.beginPath();c.ellipse(HX,GY-8,100-70*q,11,0,0,TAU);c.stroke()};
    const piece=(part,x,y,s)=>{const v=RIG.chars[e.rig].parts[part],im=RIG.imgs[e.rig+"/"+part];if(!im)return;
      c.save();c.translate(x,y);c.scale(-s,s);c.drawImage(im,-v.size[0]*.5,-v.size[1],...v.size);c.restore()};
    const shade=()=>{c.fillStyle="rgba(16,6,24,.6)";c.beginPath();c.ellipse(HX,GY-6,30+80*q,8+12*q,0,0,TAU);c.fill()};
    if(move==="DOWNWARD CUT"){
      // The crossguard rises with the bell, then the blade falls on the marked shadow.
      shade();piece("sword",HX,GY-560*(1-drop)+(drop?0:-60*Math.min(1,q*2)),3.2);ring("#ff4df5");
    }else if(move==="DECREE"){
      const glow=e.breakable?"#7dffda":"#ffd24a";
      for(let i=0;i<3;i++){c.strokeStyle=glow;c.globalAlpha=(1-i*.3)*(.4+.6*q);c.lineWidth=4;
        c.beginPath();c.arc(HX,GY-50,30+i*26+90*(1-q),0,TAU);c.stroke()}
      c.globalAlpha=1;ring(glow);
    }else if(move==="GAUNTLET"){shade();piece("hand",HX,GY-520*(1-drop),3.4);ring("#ff4df5")}
    else if(move==="BACKSWING"){
      const lift=kingFeint(e);
      if(lift>0)piece("hand",HX+40,GY-160-120*lift,2.6);
      else if(castProgress(e)>=.55){const s=clamp((q-.55)/.45,0,1);piece("hand",HX-360*(1-s),GY-40,3);ring("#ffad33")}
    }
  }else if(e.p.chapter==="L10"){
    const ring=col=>{c.strokeStyle=col;c.lineWidth=3+5*q;c.beginPath();c.ellipse(HX,GY-8,96-66*q,11,0,0,TAU);c.stroke()};
    if(move==="FALLING SHARD"){
      const v=RIG.chars[e.rig].parts.shard,im=RIG.imgs[e.rig+"/shard"];
      c.fillStyle="rgba(16,6,24,.6)";c.beginPath();c.ellipse(HX,GY-6,26+70*q,7+11*q,0,0,TAU);c.fill();
      if(im){c.save();c.translate(HX,GY-600*(1-drop));c.scale(-3.4,3.4);c.drawImage(im,-v.size[0]*.5,-v.size[1],...v.size);c.restore()}
      ring("#b48cff");
    }else{
      // The dark and the flare stay below the HUD rows in screen space, so the cue and bars never wash out.
      const m=c.getTransform();c.setTransform(cv.width/W,0,0,cv.width/W,0,0);
      c.beginPath();c.rect(0,HUD_CLEAR,W,H);c.clip();
      const dark=move==="ECLIPSE"?.2+.45*q:.45,g=c.createLinearGradient(0,HUD_CLEAR,0,HUD_CLEAR+80);
      g.addColorStop(0,"rgba(8,4,24,0)");g.addColorStop(1,"rgba(8,4,24,"+dark+")");
      c.fillStyle=g;c.fillRect(0,HUD_CLEAR,W,H);c.setTransform(m);
      if(move==="ECLIPSE"){
        c.fillStyle="#0a0618";c.strokeStyle="#a8f0ff";c.lineWidth=4;
        c.beginPath();c.arc(W*.8,GY-280,40,0,TAU);c.stroke();
        c.beginPath();c.arc(W*.8-50*(1-q),GY-280,40,0,TAU);c.fill();
      }else{
        const h=6+40*q;
        c.fillStyle="rgba(168,240,255,"+(.25+.55*q)+")";c.fillRect(HX-40,GY-50-h/2,W*2,h);
        c.fillStyle="rgba(255,255,255,"+(.5*q)+")";c.fillRect(HX-40,GY-50-h/6,W*2,h/3);
      }
      ring(move==="ECLIPSE"?"#a8f0ff":"#ffffff");
    }
  }else if(e.p.chapter==="L9"){
    const ring=col=>{c.strokeStyle=col;c.lineWidth=3+5*q;c.beginPath();c.ellipse(HX,GY-8,96-66*q,11,0,0,TAU);c.stroke()};
    if(move==="PAW SWIPE"){
      // The feint lifts the paw with no ring; only the real swipe after it marks the ground.
      const v=RIG.chars[e.rig].parts.foreleg,im=RIG.imgs[e.rig+"/foreleg"],lift=kingFeint(e);
      const paw=(x,y)=>{if(!im)return;c.save();c.translate(x,y);c.scale(-3,3);c.drawImage(im,-v.size[0]*.8,-v.size[1],...v.size);c.restore()};
      if(lift>0)paw(HX+120,GY-150-140*lift);
      else if(castProgress(e)>=.55){const s=clamp((q-.55)/.45,0,1);paw(HX+300*(1-s),GY-260*(1-s*s));ring("#ffb02a")}
    }else{
      const beam=move==="BEAM",sy=GY-50;
      c.globalAlpha=.4+.6*q;c.fillStyle="#fff1a0";
      for(let i=0;i<6;i++){const a=i*TAU/6+G.t*(reducedEffects?0:2),r=120*(1-q)+20;
        c.beginPath();c.arc(W*.86+Math.cos(a)*r,GY-300+Math.sin(a)*r,6+6*q,0,TAU);c.fill()}
      if(beam){c.fillStyle="rgba(255,190,70,"+(.25+.6*q)+")";const h=6+30*q;c.fillRect(HX-40,sy-h/2,W,h)}
      c.globalAlpha=1;ring(beam?"#ff7a2a":"#ffd24a");
    }
  }else if(move==="ROD DISCHARGE"||move==="ARC"){
    // Muted timing stays readable: the bolt thickens toward the beat and a ring tightens on the hero.
    const sx=HX+(move==="ARC"?140*Math.sin(e.hit*2.1+1):0),sy=GY-420,n=8,jag=reducedEffects?6:18;
    c.strokeStyle="#ffe85a";c.lineWidth=2+7*q;c.globalAlpha=.35+.65*q;
    c.beginPath();c.moveTo(sx,sy);
    for(let i=1;i<=n;i++){const t=i/n;c.lineTo(sx+(HX-sx)*t+(i<n?Math.sin(i*2.3+e.hit)*jag:0),sy+(GY-40-sy)*t+(i<n?Math.cos(i*1.7)*jag:0))}
    c.stroke();
    c.globalAlpha=1;c.strokeStyle="#8fe6ff";c.lineWidth=3+5*q;
    c.beginPath();c.ellipse(HX,GY-8,90-60*q,10,0,0,TAU);c.stroke();
    if(move==="ROD DISCHARGE"&&drop>0){c.fillStyle="rgba(255,240,140,"+(.5*drop)+")";c.fillRect(HX-26,0,52,GY)}
  }else if(move==="ANCHOR DROP"){
    const v=RIG.chars[e.rig].parts.arm_far,im=RIG.imgs[e.rig+"/arm_far"];
    c.fillStyle="rgba(16,6,24,.6)";c.beginPath();c.ellipse(HX,GY-6,30+80*q,8+12*q,0,0,TAU);c.fill();
    c.translate(HX,GY-620*(1-drop));c.scale(-4,4);c.drawImage(im,-v.size[0]*.75,-v.size[1]*.85,...v.size);
  }else if(move==="CHAIN"||move==="TIDE PULSE"){
    // Both roll in from the right along the fixed ground line; nothing lifts the road or the hero.
    const tide=move==="TIDE PULSE",x=HX+380*(1-q);
    c.lineWidth=5;c.strokeStyle="#21323a";
    if(tide){
      c.fillStyle="rgba(110,210,235,.7)";c.beginPath();c.moveTo(x+260,GY);
      for(let i=0;i<=10;i++)c.lineTo(x+260-i*30,GY-40-30*Math.sin(Math.PI*i/10)-(reducedEffects?0:6*Math.sin(i*1.3+G.t*8)));
      c.lineTo(x-40,GY);c.closePath();c.fill();c.stroke();
    }else{
      c.fillStyle="#b4bac6";
      for(let i=0;i<9;i++){
        const lx=x+i*34,ly=GY-30-i*16;
        c.beginPath();i%2?c.ellipse(lx,ly,18,10,-.45,0,TAU):c.ellipse(lx,ly,10,18,-.45,0,TAU);c.stroke();c.lineWidth=3;c.strokeStyle="#b4bac6";c.stroke();c.lineWidth=5;c.strokeStyle="#21323a";
      }
    }
    c.strokeStyle=tide?"#9fe0f0":"#e0b04a";c.lineWidth=3+4*q;c.beginPath();c.ellipse(HX,GY-8,90-60*q,10,0,0,TAU);c.stroke();
  }else if(e.p.chapter==="W3"){
    const shade=(x,s)=>{c.fillStyle="rgba(16,6,24,.62)";c.beginPath();c.ellipse(x,GY-6,s*(20+70*q),s*(6+12*q),0,0,TAU);c.fill()};
    const slab=(x,y,s)=>{
      c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=5;c.strokeStyle="#201c2d";
      c.fillStyle="#66738f";c.beginPath();c.moveTo(-60,-10);c.lineTo(-20,-52);c.lineTo(56,-40);c.lineTo(64,22);c.lineTo(-50,30);c.closePath();c.fill();c.stroke();
      c.fillStyle="#3b4560";c.beginPath();c.moveTo(18,-46);c.lineTo(56,-40);c.lineTo(64,22);c.lineTo(14,26);c.closePath();c.fill();
      c.restore();
    };
    if(move==="FALLING SLAB"){shade(HX,1.2);slab(HX,GY-40-560*(1-drop),1.3)}
    else if(move==="ROCK"){
      // Two separate shadows: the current rock and the one that follows it.
      const second=e.hit===1;
      shade(HX+(second?0:-38),1);shade(HX+(second?46:0),.55);
      slab(HX+(second?0:-38),GY-30-540*(1-drop),.9);
    }else{
      const erupt=move==="ERUPTION";
      c.strokeStyle="#ff9a3a";c.lineWidth=3+10*q;
      c.beginPath();c.moveTo(HX-40-80*q,GY-4);c.lineTo(HX-10,GY-10);c.lineTo(HX+20,GY-2);c.lineTo(HX+40+80*q,GY-8);c.stroke();
      if(erupt)for(let i=-2;i<=2;i++){
        c.fillStyle=i%2?"#66738f":"#aab6cc";
        const h=160*drop+8+(reducedEffects?0:12*Math.sin(i+q*9)**2);
        c.beginPath();c.moveTo(HX+i*20-10,GY);c.lineTo(HX+i*24,GY-h);c.lineTo(HX+i*20+10,GY);c.fill();
      }
    }
  }else if(move==="CLUB SLAM"||move==="ELBOW"||move==="BACKSWING"){
    // The slam falls from above, the elbow drives in from the right, the backswing returns from the left.
    const part=move==="ELBOW"?"arm_near":"arm_far",v=RIG.chars[e.rig].parts[part],im=RIG.imgs[e.rig+"/"+part];
    c.fillStyle="rgba(16,6,24,.6)";c.beginPath();c.ellipse(HX,GY-6,30+80*q,8+12*q,0,0,TAU);c.fill();
    if(move==="CLUB SLAM"){c.translate(HX,GY-600*(1-drop));c.scale(-5,5);c.drawImage(im,-v.size[0]*.9,-v.size[1],...v.size)}
    else{
      const dir=move==="ELBOW"?1:-1;
      c.translate(HX+dir*480*(1-drop),GY-60);c.scale(-dir*5,5);
      c.drawImage(im,-v.size[0]*.95,-v.size[1]*.6,...v.size);
    }
  }else if(move==="NEEDLE LEG"||move==="BITE"){
    const bite=move==="BITE",part=bite?"fang":"needle",v=RIG.chars[e.rig].parts[part];
    c.strokeStyle="#9d8cff";c.lineWidth=4+8*q;
    c.beginPath();c.ellipse(HX,GY-8,30+q*60,9,0,0,TAU);c.stroke();
    if(bite){
      c.translate(HX+420*(1-drop),GY-70);c.scale(-4,4);
      c.drawImage(RIG.imgs[e.rig+"/"+part],-v.size[0]*.8,-v.size[1]*.5,...v.size);
    }else{
      c.translate(HX,GY-560*(1-drop));c.scale(-4,4);
      c.drawImage(RIG.imgs[e.rig+"/"+part],-v.size[0]*.85,-v.size[1],...v.size);
    }
  }else if(move==="VENOM"){
    const x=p.x+(HX-p.x)*drop,y=p.y-125+drop*139;
    c.strokeStyle="#77d542";c.lineWidth=5;
    c.fillStyle="#d8ff53";c.beginPath();
    c.ellipse(x,y,9+q*22,14+q*31,0,0,TAU);c.fill();c.stroke();
    c.fillStyle="#fff";c.beginPath();c.arc(x-6,y-6,5,0,TAU);c.fill();
  }else if(e.p.chapter==="W2"){
    const bite=move==="SNAP",dir=move==="RETURN"?-1:1;
    const part=bite?"fang":"tail",v=RIG.chars[e.rig].parts[part];
    if(bite){
      c.translate(HX,GY-510*(1-drop));c.scale(-5,5);
      c.drawImage(RIG.imgs[e.rig+"/"+part],-v.size[0]*.36,-v.size[1],...v.size);
    }else{
      const x=HX+dir*520*(1-drop);
      c.translate(x,GY-57);c.scale(dir*4,4);
      c.drawImage(RIG.imgs[e.rig+"/"+part],0,-v.size[1]*.5,...v.size);
    }
  }else if(move==="LAVA BURST"||move==="HEEL SPARKS"){
    const lava=move==="LAVA BURST";
    c.strokeStyle="#ff6222";c.lineWidth=4+12*q;
    c.beginPath();c.ellipse(HX,GY-10,25+q*72,10,0,0,TAU);c.stroke();
    for(let i=-3;i<=3;i++){
      const x=HX+i*18;
      c.fillStyle=i%2?"#ff9a33":"#ffe783";
      const h=(lava?220:90)*drop+12+(reducedEffects?0:21*Math.sin(i+q*8)**2);
      c.beginPath();c.moveTo(x-9,GY);c.lineTo(x+i*7,GY-h);c.lineTo(x+9,GY);c.fill();
    }
    if(!lava){
      const v=RIG.chars[e.rig].parts.heel_far;
      c.translate(HX,GY-540*(1-drop));c.scale(-6,6);
      c.drawImage(RIG.imgs[e.rig+"/heel_far"],-v.size[0]/2,-v.size[1],...v.size);
    }
  }else if(move==="TAIL RAKE"){
    drawTailRake(c,e,q,drop); // the rig's own tail lands the blow
  }else if(move.startsWith("FROST")){
    // The frost belongs to the active beat. A stagger removes it immediately.
    drawFrostBreath(c,e,move,q,drop);
  }else{
    const v=RIG.chars[e.rig].parts.fist_far,im=RIG.imgs[e.rig+"/fist_far"];
    c.translate(HX,GY-635*(1-drop));c.scale(-18,18);c.drawImage(im,-v.size[0]/2,-v.size[1],...v.size);
  }
  c.restore();
}
// A staged boss lands its own limbs, so this only adds what leaves them: grit from the straining joints, shockwaves, the
// beam, and the dust and road cracks where the blow lands. All of it is sampled from the attack clock and the posed joints.
function drawStageStrike(c,e){
  const s=staged(e),k=foeScale(e),omit=e.colossal[e.phase-1].omit||[];
  const hash=i=>{const n=Math.sin(i*127.1)*43758.5;return n-Math.floor(n)};
  const due=e.hits[e.hit],start=e.hits[e.hit-1]||0,q=due?castProgress(e):0,since=e.hit?e.atk-start:9,move=e.warnings[e.hit],landed=e.warnings[e.hit-1];
  if(!reducedEffects&&q>0)for(const [n,[bone,at]] of s.seams.entries()){
    if(omit.includes(bone))continue;
    const o=stagePoint(e,bone,at);
    for(let i=0;i<9;i++){
      const u=(hash(i+n*13)+G.t*(.8+hash(i+40)*.7))%1,r=(.16+.3*hash(i+7))*k*(1-u*.6);
      c.globalAlpha=Math.min(1,q*3)*(1-u);c.fillStyle=i%3?"#b7a98f":"#e6d3a6";
      c.fillRect(o.x+(hash(i+n)-.5)*5*k,o.y+u*u*9*k,r,r);
    }
  }
  c.globalAlpha=1;
  const live=since<.24&&e.hit>=e.hits.length||since<.12,shown=live?landed:move,glow=live?1-since/.24:q; // the last instant of a blow stays lit
  if(shown==="EYE BEAM"){
    const o=stagePoint(e,...s.eye),w=live?glow:clamp((q-.72)/.28,0,1)**3;
    c.lineCap="round";
    for(const [col,size] of [["#ff7a2f",1],["#ffc862",.6],["#fffbe0",.25]]){
      c.strokeStyle=col;c.lineWidth=(.12+2.2*w)*k*size;c.beginPath();c.moveTo(o.x,o.y);c.lineTo(HX,GY-45);c.stroke();
    }
    c.fillStyle="#fffbe0";c.beginPath();c.arc(o.x,o.y,(.4+.9*glow)*k,0,TAU);c.fill();
  }else if(shown==="CORE"){
    const o=stagePoint(e,...s.core),far=Math.hypot(o.x-HX,o.y-GY+45)/k;
    for(let i=0;i<3;i++){
      const u=live?1:clamp(q*1.4-i*.2,0,1);
      c.globalAlpha=(live?glow:1)*(1-i*.28);c.strokeStyle=i?"#ff8b3a":"#ffd15a";c.lineWidth=(.35-.08*i)*k;
      c.beginPath();c.arc(o.x,o.y,(5+u*(far-5+1.4*i))*k,0,TAU);c.stroke();
    }
    c.globalAlpha=1;
  }
  if(since<.5&&s.lands[landed]){
    // The blow opens the road under the limb, sends a ring out from it and throws grit out of the seam.
    const u=since/.5,x=HX;
    c.globalAlpha=1-u;c.strokeStyle="#ffe2ad";c.lineWidth=.5*k*(1-u);c.beginPath();c.ellipse(x,GY-5,14*k*(1-(1-u)**2),2.2*k*(1-(1-u)**2),0,0,TAU);c.stroke();
    c.globalAlpha=1-u*u;c.strokeStyle="#241a2c";c.lineWidth=.32*k;c.lineJoin="round";c.beginPath();
    for(const d of [-1,1]){c.moveTo(x,GY-4);for(let i=1;i<6;i++)c.lineTo(x+d*i*1.35*k*Math.min(1,u*8),GY-4+(i%2?-.35:.25)*k)}
    c.stroke();
    const n=reducedEffects?6:16;
    for(let i=0;i<n;i++){
      const a=(i+.5)/n*Math.PI,v=(5+6*hash(i+3))*k*(1-(1-u)**3),r=(.5+.8*hash(i))*k*(1-u*.5);
      c.fillStyle=i%3?"#cbb48a":"#8d7a68";c.globalAlpha=(1-u)*.85;
      c.beginPath();c.arc(x+Math.cos(a)*v,GY-6-Math.sin(a)*v*.42+u*u*2*k,r,0,TAU);c.fill();
    }
    c.globalAlpha=1;
  }
}
