"use strict";

for(const g of["gesturestart","gesturechange"])document.addEventListener(g,e=>e.preventDefault()); // iOS pinch zoom
if(document.fonts)document.fonts.load('12px "Russo One"'); // canvas text only picks the font up once it is loaded
/* ============ helpers ============ */
const $ = s => document.querySelector(s);
const rnd = (a,b)=>a+Math.random()*(b-a);
const rint = (a,b)=>Math.floor(rnd(a,b+1));
const pick = a => a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const TAU=Math.PI*2;
