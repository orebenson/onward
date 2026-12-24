"use strict";

/* ============ UI: stats ============ */
const GLOW=4000,glowAt={}; // ms an unlocked row glows; not saved
const names=a=>a.slice(0,2).map(s=>s.name).join(", ")+(a.length>2?" +"+(a.length-2):"");
// Fewest points that open a locked row. Keyed by stat, so a prerequisite shared by two branches is paid once.
function unlockCost(s){
  const need={},walk=r=>{for(const[k,n]of Object.entries(r.req||{}))if((S.stats[k]||0)<n){need[k]=Math.max(need[k]||0,n);walk(STAT[k])}};
  walk(s);
  return Object.entries(need).reduce((t,[k,n])=>t+n-(S.stats[k]||0),0);
}
function renderStats(){
  const{found,lost,broke}=enforceUnlocks();stats=calc();G.hp=Math.min(G.hp,stats.maxHp);
  if(!stats.moves.flurry)G.flurry=null; // unlearning it ends the free swings
  const now=Date.now();
  if(broke){toast("LIMITS BROKEN! Every stat can now grow for ever","#ffd95a");G.toastT=4;sfx("record")}
  else if(found.length){
    for(const s of found)glowAt[s.id]=now;
    const mv=found.filter(s=>s.kind==="move");
    toast(mv.length?"⚡ New move: "+names(mv):"✨ New stat: "+names(found),"#ffd95a");
  }else if(lost.length)toast("Relocked: "+names(lost)+" (points back)","#ffb04a");
  const f=free();
  const bd=$("#badge");bd.textContent=f;bd.classList.toggle("on",f>0);
  let h=`<div id="pts"><span>Points to spend</span><b>${f}</b><button id="mult" data-s="#">${mult==="max"?"MAX":"x"+mult}</button></div>`;
  $("#respec").textContent=undoSnap?"UNDO":"RESPEC";
  const row=s=>{
    const v=S.stats[s.id],max=v>=capOf(s),age=now-(glowAt[s.id]||-GLOW);
    // the negative delay keeps the glow's phase when the list re-renders mid-animation
    return `<div class="row ${s.kind}${age<GLOW?" new":""}"${s.kind==="move"&&v>0?` data-mv="${s.id}"`:""}${age<GLOW?` style="animation-delay:-${age}ms"`:""}>${s.kind==="move"&&v>0?'<div class="cd"></div><div class="cs"></div>':""}<div class="ic">${s.ic}</div>
      <div class="nm">${s.name}<small>${s.fx?fxText(s,v):s.d}${s.kind==="move"&&v>0?` · Tap to use · ${Math.round(moveCd(s.id))}s`:""}</small></div>
      <button class="btn m" data-s="${s.id}" data-d="-1" ${v<=0?"disabled":""}>−</button><div class="v${v>=s.cap?" max":""}">${max?"MAX":v}<i>/${S.uncapped?"∞":s.cap}</i></div><button class="btn" data-s="${s.id}" data-d="1" ${f<=0||max?"disabled":""}>+</button></div>`;
  };
  // newest unlock first; the always-open base stats are the oldest, so they close the list in table order
  // Special moves stay pinned on top (owner, 2026-12-19) so new unlocks never push them out of thumb reach: usable ones
  // first, then the rest of the moves, then the other stats newest first.
  const order=[...S.order].reverse().filter(id=>STAT[id].kind!=="base"),mvs=order.filter(id=>STAT[id].kind==="move");
  // Locked stats show only the frontier (every prerequisite stat already open) so the list hints at more without listing the whole tree.
  const lockRow=([s,cost])=>`<div class="row lk${s.kind==="move"?" sp":""}"><div class="ic"><b>${s.ic}</b></div><div class="nm">???<small>${Object.entries(s.req).map(([k,n])=>{const c=Math.min(S.stats[k]||0,n);return`<span class="${c>=n?"met":""}">${STAT[k].name} ${c}/${n}</span>`}).join(" · ")} · <b>${cost} pt${cost>1?"s":""}</b></small></div><div class="lock">🔒</div></div>`;
  // Every locked special still shows, greyed and tagged, so players know there is a move to chase (owner, 2026-12-20), but below the unlocked rows.
  for(const id of[...mvs.filter(id=>S.stats[id]>0),...mvs.filter(id=>!(S.stats[id]>0))])h+=row(STAT[id]);
  for(const id of order.filter(id=>STAT[id].kind!=="move"))h+=row(STAT[id]);
  for(const s of STATS)if(s.kind==="base")h+=row(s);
  // Every locked row sits below every unlocked one (owner, 2026-12-21), nearest first; the stable sort keeps table order on ties.
  const locked=STATS.filter(s=>milestoneMet(s)&&!unlocked(s)&&(s.kind==="move"||Object.keys(s.req).every(k=>S.order.includes(k))))
    .map(s=>[s,unlockCost(s)]).sort((a,b)=>a[1]-b[1]);
  for(const l of locked)h+=lockRow(l);
  const hid=STATS.filter(milestoneMet).length-S.order.length-locked.length;
  if(hid>0)h+=`<div class="empty">+${hid} more to discover</div>`;
  h+=`<div class="empty">Stats are free to reallocate any time. Stuck on a boss? Rebuild.</div>`;
  const pg=$("#stats");pg.innerHTML=h;save();
}
// x1 / x5 / MAX buys or refunds several points per tap; holding a +/- button repeats it (the list is long).
// RESPEC keeps one undo snapshot until the next manual change, so a mis-tap costs nothing.
let mult=1,undoSnap=null,held=false,holdT=0,holdI=0;
function step(id,d){
  const s=STAT[id],v=S.stats[id];let n=mult==="max"?Infinity:mult;
  n=d>0?Math.min(n,free(),capOf(s)-v):Math.min(n,v);
  if(n<=0)return false;
  // An unlock or relock adds or removes rows above; scroll by the same amount so the button stays under the thumb.
  const pg=$("#stats"),top=()=>pg.querySelector(`[data-s=${id}][data-d="${d}"]`).offsetTop,was=top();
  S.stats[id]+=d*n;undoSnap=null;renderStats();pg.scrollTop+=top()-was;return true;
}
const holdStop=()=>{clearTimeout(holdT);clearInterval(holdI)};
$("#stats").addEventListener("pointerdown",e=>{
  const b=e.target.closest("button[data-d]");held=false;holdStop();if(!b)return;
  const id=b.dataset.s,d=+b.dataset.d;
  holdT=setTimeout(()=>{holdI=setInterval(()=>{held=true;if(!step(id,d))holdStop()},110)},400);
});
for(const ev of["pointerup","pointercancel"])window.addEventListener(ev,holdStop);
$("#stats").addEventListener("click",e=>{
  const b=e.target.closest("button[data-s]");
  if(!b){const r=e.target.closest("[data-mv]");if(r)useMove(r.dataset.mv);return}
  if(held){held=false;return} // the hold already applied this press
  const id=b.dataset.s,d=+b.dataset.d;
  if(id==="#"){mult=mult===1?5:mult===5?"max":1;renderStats();return}
  step(id,d);
});
// RESPEC lives in the 3-dot menu (owner, 2026-12-21), so the stats header keeps only the points and the multiplier.
$("#respec").onclick=()=>{
  menuShow(false);
  if(undoSnap){S.stats=undoSnap.stats;S.order=undoSnap.order;undoSnap=null;renderStats();return}
  if(!spent())return;
  undoSnap={stats:{...S.stats},order:[...S.order]};
  for(const k in S.stats)S.stats[k]=0;renderStats();toast("Respec done. Open the menu and tap UNDO to restore","#ffe2a0");
};
