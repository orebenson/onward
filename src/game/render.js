"use strict";

/* ============ render ============ */
const weaponTrail=[];
let trailBeat=null;
function drawWeaponTrail(c){
  while(weaponTrail.length&&G.t-weaponTrail[0].t>.12)weaponTrail.shift();
  c.save();c.lineCap="round";c.strokeStyle=RIG.manifest?.trails?.[G.exchangeWeapon??S.look.weapon]||"#fff0bd"; // trail tinted by the blade (manifest.trails)
  for(let i=1;i<weaponTrail.length;i++){
    const a=weaponTrail[i-1],b=weaponTrail[i];
    const age=clamp(1-(G.t-a.t)/.12,0,1);
    c.globalAlpha=age*.75;c.lineWidth=1+3*age;
    c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
  }
  c.restore();
}
// Widen the world around the lane without moving the baseline or scaling the HUD.
function frameLane(c){
  const k=1/(1+G.pullback);
  c.translate(W/2,GY);c.scale(k,k);c.translate(-W/2-G.pan,-GY);
}
function render(){
  const c=ctx;c.setTransform(cv.width/W,0,0,cv.width/W,0,0);
  closeSync(G.enemies.find(e=>e.colossal));
  const accent=G.impactFrame&&performance.now()<G.impactFrame.until?G.impactFrame:null;
  const ink=(accent&&!reducedEffects)||sceneSilhouette()?"brightness(0) invert(1)":null;
  c.save();
  c.scale(W/VIEW_W,W/VIEW_W);
  // Center the original combat coordinates inside the wider view. HUD draws after restore.
  c.translate(VIEW_MARGIN,0);frameLane(c);
  if(G.zoom>.002){c.translate(G.zx,G.zy);c.scale(1+G.zoom,1+G.zoom);c.translate(-G.zx,-G.zy)}
  const shake=reducedEffects?G.shake*.25:G.shake;
  if(shake>0)c.translate(rnd(-1,1)*shake,rnd(-1,1)*shake);
  const wide=VIEW_W*(1+G.pullback);
  c.save();c.translate((W-wide)/2+G.pan,-GY*G.pullback);
  World.draw(c,wide,H*wide/W,GY*(1+G.pullback),G.dist,G.t,{pullback:G.pullback,
    graves:practice?[]:S.graves.map(g=>HX+(g.dist-G.dist)*6-(W-wide)/2-G.pan)}); // six pixels per metre, so the hero stands on it as it opens
  c.restore();
  for(const l of G.lines){c.globalAlpha=.18*clamp((l.l-l.t)/(l.l*.3),0,1);c.fillStyle="#fff";c.fillRect(l.x,l.y,l.len,2)}
  c.globalAlpha=1;drawAmbient(c);drawMoon(c);drawArena(c,G.enemies.find(e=>e.boss&&e.dead<=0));
  // Keep the boss clock independent of the hero's special, including time stops.
  for(const e of G.enemies){
    if(!e.signature||!e.atk||e.dead||e.p.chapter)continue;
    const id=e.signature,elapsed=e.atk-e.wind;
    const until=e.ritual?e.hits[e.hit]-e.atk:-elapsed;
    if(until>0){
      const q=e.ritual?castProgress(e):e.atk/e.wind,r=40+145*(1-q);
      c.save();c.translate(HX,GY-54);
      c.strokeStyle=SPECIAL_INK[id];c.lineWidth=5;
      c.beginPath();c.arc(0,0,r,-Math.PI/2,TAU*q-Math.PI/2);c.stroke();
      c.strokeStyle="#ff4df5";c.lineWidth=3;
      c.beginPath();c.ellipse(0,51,r,.19*r,0,0,TAU);c.stroke();
      c.restore();
    }
    if(e.ritual&&e.hit){
      // A brief impact leaves time to see the next ring close.
      drawScene(c,{id,x:HX,y:GY-55,time:(e.atk-e.hits[e.hit-1])*(id==="blackhole"?4:3)});
    }else if(elapsed>=0){
      const duration=id==="blackhole"?1.23:.84;
      drawScene(c,{id,x:HX,y:GY-55,time:duration*elapsed/(e.end-e.wind)});
    }
  }
  drawScene(c);
  if(accent){accent.shown=true;drawImpactFrame(c,accent)}
  for(const e of [...G.enemies].sort(pileOrder))if(!leapNow(e))drawEnemy(c,e,G.t,false,ink);
  if(G.reveal?.p.chapter==="W5")drawDrain(c,G.reveal);
  if(G.reveal?.p.chapter==="W9")drawDawn(c,G.reveal);
  for(const e of G.enemies)if(e.colossal&&e.p.chapter&&!e.dead)drawChapterTell(c,e);
  // hero
  const swingTrail=G.hs==="combo"&&G.atkAnim>.18&&G.atkAnim<.82&&G.dead<=0&&!ink;
  const toWorld=ink?null:c.getTransform().inverse(); // for the trail only; contact is sampled in heroTip
  c.save();
  const stroke=G.hs==="combo"?G.exchange?.[G.combo]:null;
  const swing=stroke?Math.sin(Math.PI*G.atkAnim):0;
  const hx=G.hx-G.hurt*30+swing*(stroke?.lean??0); // swing lean and recoil are drawn offsets
  const jump=G.meteorCast?Math.sin(Math.PI*G.meteorCast.t/METEOR_WINDUP)**.82:0;
  const lift=heroLift()+jump*74,hy=GY-lift;
  if(G.iceT>0&&!ink){
    c.save();c.translate(hx,hy-45);c.strokeStyle="#affaff";c.lineWidth=4;
    c.fillStyle="#62cfff55";c.beginPath();
    for(let i=0;i<6;i++)c.lineTo(61*Math.sin(i*TAU/6),68*Math.cos(i*TAU/6));
    c.closePath();c.fill();c.stroke();c.restore();
  }
  if(G.royal&&!ink){
    c.save();c.translate(hx+6,hy-46);c.strokeStyle="#ffd24a";c.lineWidth=4;c.fillStyle="#ffd24a33";
    c.beginPath();c.moveTo(0,-66);c.lineTo(52,-46);c.lineTo(48,16);c.lineTo(0,62);c.lineTo(-48,16);c.lineTo(-52,-46);c.closePath();c.fill();c.stroke();
    c.restore();
  }
  if(G.dawn&&!ink){
    // A sunrise arc in front of the hero, filling as guard builds.
    const f=G.dawn.guard/G.dawn.cap;
    c.save();c.translate(hx+30,hy-44);c.strokeStyle="#ffb86a";c.lineWidth=3+5*f;c.globalAlpha=.55+.45*f;
    c.beginPath();c.arc(0,0,58,-Math.PI*.42,Math.PI*.42);c.stroke();
    c.fillStyle="#ffcf6a44";c.beginPath();c.arc(0,0,58,-Math.PI*.42*f,Math.PI*.42*f);c.lineTo(0,0);c.fill();
    c.restore();
  }
  if(G.flurry&&!ink){
    // Wind streaks trail the hero; the ring at the feet drains with the time left.
    c.save();c.lineCap="round";
    for(const [ink,w] of [["#5a3a10",8],["#ffe96a",4.5]]){ // dark edge first, so the yellow reads on bright skies
      c.strokeStyle=ink;c.lineWidth=w;
      for(let i=0;i<5;i++){
        const q=reducedEffects?.3:(G.t*2.6+i*.37)%1,sx=hx-30-40*q,sy=hy-14-i*17;
        c.globalAlpha=1-q;c.beginPath();c.moveTo(sx,sy);c.lineTo(sx-30,sy);c.stroke();
      }
      c.globalAlpha=1;c.beginPath();c.ellipse(hx,GY-8,48,10,0,-Math.PI/2,-Math.PI/2+TAU*G.flurry.t/G.flurry.life);c.stroke();
    }
    c.restore();
  }
  if(G.webT>0&&!ink){
    c.save();c.translate(hx,GY-4);c.globalAlpha=Math.min(1,G.webT*2)*.85;
    c.strokeStyle="#e8e2ff";c.lineWidth=2;
    for(let i=0;i<8;i++){c.beginPath();c.moveTo(0,0);c.lineTo(52*Math.cos(i*TAU/8),12*Math.sin(i*TAU/8));c.stroke()}
    for(const r of [.35,.7,1]){c.beginPath();c.ellipse(0,0,52*r,12*r,0,0,TAU);c.stroke()}
    c.restore();
  }
  if(G.form&&!ink)drawForm(c,hx,hy);
  // Dodge success tell: an afterimage left where the blow passed, or a still outline with reduced effects.
  if(G.dodgeFlash>0&&G.dead<=0&&!ink){
    c.save();
    if(reducedEffects){
      c.strokeStyle="#9fefff";c.lineWidth=3;c.beginPath();c.ellipse(hx,hy-46,34,56,0,0,TAU);c.stroke();
    }else if(RIG.ready){
      c.globalAlpha=.8*G.dodgeFlash/DODGE_FLASH;
      c.filter="brightness(0) invert(1) drop-shadow(0 0 6px #4ad8ff)";
      rigDraw(c,G.dodgeX??hx,hy,RIG_K,S.look,{clip:"idle",t:G.t});
    }
    c.restore();
  }
  if(lift>0){
    c.fillStyle="rgba(27,14,38,.24)";c.beginPath();c.ellipse(hx,GY-2,25,5,0,0,TAU);c.fill();
  }
  if(G.dead>0){ // soul leaves the body: pale translucent copy drifts up, sways and fades (no falling over)
    const q=clamp((2-G.dead)/2,0,1);
    c.translate(Math.sin(q*11)*8*q,-110*q*(2-q));
    c.globalAlpha=clamp(1-q*q*1.1,0,1)*.8;
    c.filter="grayscale(1) brightness(1.7) sepia(.3) hue-rotate(150deg)";
  }
  const moving=G.hs==="dash"||G.hs==="back"||G.hs==="dodge";
  const heavy=G.hs==="home"&&!G.walk&&!G.hurt&&!G.meteorCast&&G.dead<=0&&G.enemies.find(e=>!e.dead&&(e.boss||e.move==="slam"||e.move==="charge")&&e.atk>0&&e.atk<e.wind&&e.wind-e.atk<.22&&e.x-hx<=meleeRange(e)+24);
  const brace=heavy?clamp(1-(heavy.wind-heavy.atk)/.22,0,1):0;
  if(brace){
    c.translate(hx,hy);c.rotate(-.13*brace);c.scale(1+.04*brace,1-.08*brace);c.translate(-hx,-hy);
  }
  if(moving){c.translate(hx,hy);c.rotate(G.hs==="dash"?.14:-.08);c.translate(-hx,-hy)}
  if(G.hs==="dodge"){c.translate(hx,hy);c.rotate(-(.22-.14*G.lift)*dodgeArc());c.translate(-hx,-hy);c.globalAlpha=.75+.25*G.lift} // lean into the dash, back on the retreat
  const q=G.hs==="combo"?heroSwing():null;
  if(q&&G.dead<=0){c.translate(hx,hy);c.rotate(q.rot);c.scale(q.sx,q.sy);c.translate(-hx,-hy)}
  if(ink)c.filter=ink;
  else if(G.hurt>0&&G.dead<=0)c.filter="brightness(1.8)";
  const hw=(G.walk||moving)&&G.dead<=0;
  // strike clip t = swing progress * 0.58 s, so one swing (atkAnim 0..1) plays exactly one full strike period
  const cast=G.scene?Math.sin(Math.PI*clamp(G.scene.time/.6,0,1)):0;
  const flap=G.lift*wingBeat(G.t,aerialDive(),dodgeArc(),Math.max(jump,cast),reducedEffects);
  if(RIG.ready)rigDraw(c,hx,hy,RIG_K,S.look,{flap,orbit:reducedEffects?0:G.t,clip:G.meteorCast||G.atkAnim>0||brace?"strike":hw&&lift<4?"walk":"idle",t:G.atkAnim>0?G.atkAnim*.58:G.t*(moving?2.5:G.walk?stats.walk:1),pose:G.meteorCast?-jump*.75:brace?-.6*brace:q?.pose,
    weaponTip:toWorld?tip=>{
      if(!swingTrail)return;
      const beat=G.t-G.swT;
      if(trailBeat===null||Math.abs(beat-trailBeat)>.015){weaponTrail.length=0;trailBeat=beat}
      const p=toWorld.transformPoint(tip),last=weaponTrail.at(-1);
      if(!last||Math.hypot(p.x-last.x,p.y-last.y)>2)weaponTrail.push({x:p.x,y:p.y,t:G.t});
      if(weaponTrail.length>8)weaponTrail.shift();
    }:null});
  c.filter="none";c.restore();
  for(const e of [...G.enemies].sort(pileOrder))if(leapNow(e))drawEnemy(c,e,G.t,false,ink); // in front, or a giant sword would hide the blow
  if(!ink)drawWeaponTrail(c);
  drawShots(c);drawFx(c);
  // particles & floats
  for(const p of G.parts){c.globalAlpha=clamp(1-p.t/p.l,0,1);c.fillStyle=p.col;c.beginPath();c.arc(p.x,p.y,p.r,0,TAU);c.fill()}
  c.globalAlpha=1;drawLoot(c);
  for(const f of G.floats){
    const pop=1+(f.big?.7:.5)*Math.max(0,1-f.t/.14); // numbers pop in large and settle
    c.save();c.translate(f.x,f.y);c.scale(pop,pop);
    c.globalAlpha=clamp(1.4-f.t*1.2,0,1);c.font=`400 ${f.big?24:16}px "Russo One",sans-serif`;c.textAlign="center";
    c.lineWidth=4;c.strokeStyle="#2a1a2e";c.strokeText(f.txt,0,0);c.fillStyle=f.big&&f.t<.08?"#fff":f.col;c.fillText(f.txt,0,0);
    c.restore();
  }
  c.globalAlpha=1;c.restore();
  drawTurn(c);drawEnding(c);hud(c);drawBossBar(c);drawBossIntro(c);drawKillFlash(c);
  // Screen-space text stays legible as the camera widens.
  for(const e of G.enemies){
    if(e.light&&e.atk&&!e.dead&&e.hit<e.hits.length){
      c.save();c.textAlign="left";c.font="13px 'Russo One',sans-serif";c.lineWidth=4;c.lineJoin="round";c.strokeStyle="#180d27";c.fillStyle="#ffb09a";
      const label=lightRig(e).name+"  ·  LIGHT HIT";c.strokeText(label,10,76);c.fillText(label,10,76);c.restore();
    }
    if(!e.ritual||!e.atk||e.dead||e.hit>=e.hits.length)continue;
    const left=e.hits[e.hit]-e.atk,now=left<=.25;
    const cue=now?"DODGE NOW":e.breakable?"FINISHER OR SPECIAL":"DODGE";
    c.save();c.textAlign="left";c.font="13px 'Russo One',sans-serif";
    c.lineWidth=4;c.lineJoin="round";c.strokeStyle="#180d27";
    c.fillStyle=now?"#ffda54":e.breakable?"#7dffda":"#fff";
    const label=(e.warnings?.[e.hit]||e.colossal?.[e.phase-1]?.label||MOVES[e.signature]?.t||"TEMPEST")+"  "+(e.hit+1)+"/"+e.hits.length+"  ·  "+cue;
    const cueY=e.colossal?86:76;
    c.strokeText(label,10,cueY);c.fillText(label,10,cueY);
    c.restore();
  }
}
// The screen goes dark over the jump back to region 1 and names the new rank.
function drawTurn(c){
  if(!G.turn)return;
  const a=Math.min(1,G.turn/TURN_AT,(TURN_T-G.turn)/.6);
  c.save();c.globalAlpha=clamp(a,0,1);c.fillStyle="#120c1c";c.fillRect(-VIEW_MARGIN,0,VIEW_W,H);
  if(G.turn>=TURN_AT){
    const r=rankOf();c.textAlign="center";
    c.fillStyle=r.tint;c.font="400 34px 'Russo One',sans-serif";c.fillText(rankName().toUpperCase(),W/2,H*.42);
    c.fillStyle="#fff";c.font="400 14px 'Russo One',sans-serif";c.fillText("The road begins again",W/2,H*.42+28);c.fillText(r.text,W/2,H*.42+50);
  }
  c.restore();
}
const ENDING=["The First Being lets the world go.","The seals are dark. No hand holds the road.","Dawn comes back to the same road,","and it still leads onward."];
function drawEnding(c){
  if(!G.ending)return;
  const t=G.ending,out=Math.min(1,(ENDING_T-t)/.8),line=(text,at,y,size,col)=>{
    c.globalAlpha=clamp(Math.min((t-at)/.7,out),0,1);
    c.font=`400 ${size}px 'Russo One',sans-serif`;c.lineWidth=4;c.lineJoin="round";c.strokeStyle="#180d27";c.strokeText(text,W/2,y);c.fillStyle=col;c.fillText(text,W/2,y);
  };
  c.save();c.textAlign="center";
  c.globalAlpha=clamp(Math.min(t/.7,out),0,1);
  const g=c.createLinearGradient(0,60,0,GY-60);
  g.addColorStop(0,"rgba(24,13,39,.75)");g.addColorStop(.6,"rgba(24,13,39,.5)");g.addColorStop(1,"rgba(24,13,39,0)");
  c.fillStyle=g;c.fillRect(-VIEW_MARGIN,0,VIEW_W,GY-60);
  const dawn=c.createLinearGradient(0,H,0,H*.45); // rises with the third line
  dawn.addColorStop(0,"rgba(255,190,96,.6)");dawn.addColorStop(1,"rgba(255,150,120,0)");
  c.globalAlpha=clamp(Math.min((t-3)/3,out),0,1);c.fillStyle=dawn;c.fillRect(-VIEW_MARGIN,0,VIEW_W,H);
  ENDING.forEach((text,i)=>line(text,.6+1.8*i,H*.24+24*i,15,"#fff4cc"));
  line("ONWARD",7.8,H*.24+24*ENDING.length+20,34,"#ffd95a");
  c.restore();
}
function hud(c){
  // Keep pickup and move messages below the boss attack instructions.
  if(G.toastT>0)$("#toast").classList.toggle("below-cue",G.enemies.some(e=>e.boss&&!e.dead));
  // minimal: hp bar (with number) and distance side by side
  const y=10,h=18,dw=62,bw=W-16-dw-MENU_W-16; // menu button sits at the right end of this row
  c.fillStyle="#000a";c.fillRect(8,y,bw,h);
  c.fillStyle="#e0554d";c.fillRect(8,y,bw*clamp(G.hp/stats.maxHp,0,1),h);
  c.fillStyle="#fff";c.font="400 11px 'Russo One',sans-serif";c.textAlign="center";c.textBaseline="middle";
  c.fillText(Math.ceil(G.hp)+" / "+stats.maxHp,8+bw/2,y+h/2+.5);
  if(!practice){const xw=bw-28;c.fillStyle="#000a";c.fillRect(36,31,xw,6);c.fillStyle=G.lvlFlash>0?"#ffd95a":"#6fd3ff";c.fillRect(36,31,xw*clamp(G.xpShow,0,1),6);
    c.fillStyle="#fff";c.font="400 10px 'Russo One',sans-serif";c.fillText("L"+S.lvl,21,34.5)}
  const dx=W-8-MENU_W-8-dw;
  c.fillStyle="#000a";c.fillRect(dx,y,dw,h);
  c.fillStyle="#fff";c.font="400 12px 'Russo One',sans-serif";c.fillText(practice?"Practice":Math.floor(roadMetre())+" m",dx+dw/2,y+h/2+.5);
  // The rank, then the active biome modifier, which stays readable after its toast.
  const tags=[];if(S.rank.n&&!practice)tags.push([rankName(),rankOf().tint]);if(G.mod)tags.push([G.mod,"#9fdcff"]);
  tags.forEach(([name,col],i)=>{const t=name.toUpperCase();c.font="400 10px 'Russo One',sans-serif";const tw=c.measureText(t).width+10,ty=y+h+2+14*i;c.fillStyle="#000a";c.fillRect(dx+dw-tw,ty,tw,13);c.fillStyle=col;c.fillText(t,dx+dw-tw/2,ty+7)});
  if(practice){
    const label=enemyName(practice)+"  ·  NOT SAVED";
    c.save();c.strokeStyle="#24162c";c.lineWidth=3;c.lineJoin="round";c.strokeText(label,W/2,43);
    c.fillStyle="#fff4cc";c.fillText(label,W/2,43);c.restore();
  }
  if(S.graves.length&&!practice){ // how far is still to walk to the nearest grave
    const n=S.graves.length,t="🪦 GRAVE "+Math.ceil(Math.min(...S.graves.map(g=>g.dist))-G.dist)+" m"+(n>1?" ×"+n:"")+" ▶";
    c.font="400 11px 'Russo One',sans-serif";const tw=c.measureText(t).width+12;
    const gy=48+(tags.length>1?12:0);
    c.fillStyle="#000a";c.fillRect(W-8-tw,gy,tw,16);c.fillStyle="#ffdc92";c.fillText(t,W-8-tw/2,gy+8.5); // right edge, ahead of the hero; above the toast and boss cues
  }
  c.textBaseline="alphabetic";
}
