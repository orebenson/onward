"use strict";

/* tabs */
document.querySelectorAll(".tab").forEach(t=>t.onclick=()=>{
  document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("on",x===t));gearBadge();
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("on",p.id===t.dataset.p));
});

/* ============ loop ============ */
let last=performance.now(),paused=false,speed=1;
try{speed=clamp(+localStorage.getItem("onward_speed")||1,1,3)|0||1}catch(e){} // own key, like mute: never touches the campaign save
$("#spd").textContent="x"+speed;
$("#spd").onclick=()=>{speed=speed%3+1;$("#spd").textContent="x"+speed;try{localStorage.setItem("onward_speed",speed)}catch(e){}};
$("#pause").onclick=()=>{paused=!paused;$("#pause").innerHTML=paused?"&#9654;":"&#10074;&#10074;"};
$("#reset").onclick=()=>{
  if(!confirm("Reset the game? Your level, stats, gear and distance will be erased."))return;
  resetting=true;try{localStorage.removeItem(KEY)}catch(e){}location.reload();
};
if(practice)$("#reset").hidden=true; // Practice has no campaign save to reset
// speed and sound stay open so taps can repeat; a tap outside or on the button closes the menu
function menuShow(on){$("#menu").classList.toggle("on",on);$("#menuBtn").classList.toggle("on",on);$("#menuBtn").setAttribute("aria-expanded",on)}
$("#menuBtn").onclick=e=>{e.stopPropagation();menuShow(!$("#menu").classList.contains("on"))};
document.addEventListener("pointerdown",e=>{if(!e.target.closest("#menu,#menuBtn"))menuShow(false)});
// The bestiary lives in the menu, not the tab row: it shows in the panel with both tabs unlit; a tab click returns.
$("#beastBtn").onclick=()=>{menuShow(false);document.querySelectorAll(".tab").forEach(x=>x.classList.remove("on"));
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("on",p.id==="beast"));renderBeast()};
$("#atk").addEventListener("pointerdown",e=>{e.preventDefault();attackTap()});
$("#dodge").addEventListener("pointerdown",e=>{e.preventDefault();dodgeTap()});
// The biggest special moves take over the whole phone screen, menu included. The game canvas keeps drawing the scene
// as before; this overlay repeats the same drawing outside the canvas rectangle with the same transform, so the
// effect runs on seamlessly across the panel, dropdown and browser chrome area.
const FULLSCREEN_MOVES={blackhole:1,storm:1,meteor:1,cataclysm:1,tempest:1,guillotine:1};
const fsCv=$("#fs"),fsCtx=fsCv.getContext("2d");let fsOn=false;
function fullscreenFx(){
  const sc=G.scene,sceneOn=sc&&FULLSCREEN_MOVES[sc.id]&&sc.time/(sc.id==="blackhole"?1.23:.84)<1;
  const af=G.impactFrame&&performance.now()<G.impactFrame.until&&G.impactFrame.style.rank>=1?G.impactFrame:null;
  const on=!!(sceneOn||af);
  if(!on){if(fsOn){fsOn=false;fsCv.style.display="none"}return}
  const dpr=Math.min(window.devicePixelRatio||1,3),w=innerWidth,h=innerHeight;
  if(fsCv.width!==Math.round(w*dpr)||fsCv.height!==Math.round(h*dpr)){fsCv.width=Math.round(w*dpr);fsCv.height=Math.round(h*dpr)}
  if(!fsOn){fsOn=true;fsCv.style.display="block"}
  const r=cv.getBoundingClientRect(),k=r.width/VIEW_W,c=fsCtx;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,fsCv.width,fsCv.height);
  const m=$("#menu").classList.contains("on")?$("#menu").getBoundingClientRect():null; // the open dropdown sits on the canvas, so it is covered too
  for(const region of m?[0,1]:[0]){
    c.save();c.scale(dpr,dpr);
    c.beginPath();
    if(region){c.rect(m.left,m.top,m.width,m.height);c.clip()}
    else{c.rect(0,0,w,h);c.rect(r.left,r.top,r.width,r.height);c.clip("evenodd")} // everything except the game canvas
    c.translate(r.left+VIEW_MARGIN*k,r.top);c.scale(k,k);frameLane(c);
    if(sceneOn)drawScene(c);
    if(af)drawImpactFrame(c,af);
    c.restore();
  }
}
const staminaBar=$("#stamina"),attackButton=$("#atk"),dodgeButton=$("#dodge");
staminaBar.style.setProperty("--segment",100*ATTACK_COST/STAMINA_MAX+"%");
function moveUi(){
  const points=Math.floor(G.stamina),cost=attackCost();
  if(staminaBar.dataset.points!==String(points)||staminaBar.dataset.cost!==String(cost)){
    staminaBar.dataset.cost=cost;
    staminaBar.dataset.points=points;
    staminaBar.style.setProperty("--fill",100*points/STAMINA_MAX+"%");
    staminaBar.style.setProperty("--need",100*cost/STAMINA_MAX+"%"); // the next swing's threshold; discounts move it
    attackButton.classList.toggle("free",!cost);
    attackButton.classList.toggle("tired",points<cost);
    attackButton.setAttribute("aria-label","Attack, stamina "+points+" of "+STAMINA_MAX+", costs "+cost);
  }
  dodgeButton.classList.toggle("resting",G.dodgeT>-DODGE_REST); // same test dodgeTap() refuses on
 // shadow sweeps off a move row as it recharges; only touches rows that are on screen
  for(const r of document.querySelectorAll("#stats [data-mv]")){
    const id=r.dataset.mv,left=G.cd[id]||0,f=left>0?left/moveCd(id):0,k=f.toFixed(2),c=r.firstChild,t=c.nextSibling;
    if(c.dataset.k===k)continue;c.dataset.k=k;c.style.setProperty("--f",k);t.textContent=left>0?Math.ceil(left)+"s":"";r.classList.toggle("rdy",left<=0);
  }
}
function frame(now){
  const raw=Math.min(.05,(now-last)/1000);last=now;
  let dt=raw; // hit-stop freezes the world; slow-mo scales it (both run on real time)
  if(G.stop>0){G.stop-=raw;dt=0}else if(G.slowT>0){G.slowT-=raw;dt*=G.slowK}
  if(!paused)advanceScene(raw);
  if(!paused&&!G.scene?.targets&&(RIG.ready||RIG.broken))for(let i=0;i<speed;i++)update(dt); // waits for the art: else the hero walks in unseen and pops up mid-screen
  render();moveUi();fullscreenFx();
  const best=S.best||0;
  S.best=Math.max(best,roadMetre());
  if(!practice&&Math.floor(best/10)<Math.floor(S.best/10))renderLook(); // refresh distance labels every 10 m as the pool grows
  requestAnimationFrame(frame);
}
setInterval(save,5000);
window.addEventListener("pagehide",save);
stats=calc();
G.hp=stats.maxHp;
renderStats();
rigInit();
requestAnimationFrame(frame);
window.__G=G;window.__S=S; // debug hooks for testing
