"use strict";

/* ============ canvas / view ============ */
const cv=$("#cv"),mainCtx=cv.getContext("2d");let ctx=mainCtx;
const W=400,VIEW_W=520,/* zoomed out from 440 (owner, 2026-12-19) so a full pile, its step-ins and the shooters behind fit with room */VIEW_MARGIN=(VIEW_W-W)/2,MENU_W=28;let H=400,GY=300,scale=1; // MENU_W: logical width of the HUD menu button
function resize(){
  const app=$("#app"),w=app.clientWidth,hh=window.innerHeight;
  const ch=clamp(hh*0.5,w*0.8,w*1.15);
  const dpr=Math.min(window.devicePixelRatio||1,3);
  cv.style.height=ch+"px";
  cv.width=Math.round(w*dpr);cv.height=Math.round(ch*dpr);
  scale=w/W;H=ch/scale;GY=H*VIEW_W/W*0.88; // thin ground band (was 0.8) so the fight gets the height
  ctx.setTransform(cv.width/W,0,0,cv.width/W,0,0);
  const mb=$("#menuBtn").style;mb.right=8*scale+"px";mb.top=10*scale+"px";mb.width=MENU_W*scale+"px";mb.height=18*scale+"px";
}
window.addEventListener("resize",resize);resize();

/* ============ drawing primitives ============ */
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h)}
