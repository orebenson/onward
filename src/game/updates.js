"use strict";

// GET LATEST. A home-screen (standalone Safari) app keeps serving cached copies of the page and its files, so the button
// (1) force-refetches the page under every URL a bookmark may use, plus its scripts, into the HTTP cache,
// (2) then opens the page with ?r=<time>, and in that mode (BUST) every rig file is also force-refetched under its normal
// URL. So the next plain launch of the bookmark finds fresh copies too. GitHub Pages itself takes about a minute to deploy.
const BUST=new URLSearchParams(location.search).get("r");
async function getLatest(btn){
  btn.disabled=true;btn.textContent="UPDATING…";
  const root=location.pathname.replace(/rig\/(index\.html)?$/,"").replace(/[^/]*$/,"");
  const urls=new Set([location.pathname,root,root+"index.html",root+"rig/",root+"rig/index.html"]);
  for(const script of document.scripts)if(script.src)urls.add(script.src);
  for(const sheet of document.querySelectorAll('link[rel="stylesheet"]'))urls.add(sheet.href);
  await Promise.allSettled([...urls].map(u=>fetch(u,{cache:"reload"})));
  try{for(const k of await caches.keys())await caches.delete(k)}catch(e){}
  location.replace(location.pathname+"?r="+Date.now());
}
$("#refresh").onclick=()=>{if(practice)location.href="rig/?enemy="+encodeURIComponent(practice);else getLatest($("#refresh"))};
// Opening the game, or coming back to it, checks whether GitHub Pages has a newer deploy than the copy running here
// (compares the page's Last-Modified header) and, if so, runs GET LATEST by itself. Pages stamps every file with the
// deploy time. The session guard stops a reload loop if the two clocks ever disagree.
let updateChecked=0;
async function checkForUpdate(){
  if(practice||Date.now()-updateChecked<60000)return;updateChecked=Date.now();
  try{if(Date.now()-(+sessionStorage.getItem("onward_autoupdate")||0)<120000)return}catch(e){}
  try{
    const r=await fetch(location.pathname,{cache:"no-cache"});if(!r.ok)return;
    const live=Date.parse(r.headers.get("last-modified")),mine=Date.parse(document.lastModified);
    if(!(live>mine+2000))return;
    try{sessionStorage.setItem("onward_autoupdate",Date.now())}catch(e){}
    toast("Updating to the latest version…","#ffe2a0");save();getLatest($("#refresh"));
  }catch(e){}
}
checkForUpdate();
document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkForUpdate()});
