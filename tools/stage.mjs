// Phone screenshots of staged encounters, for judging art and size without playing there.
// Usage: node tools/stage.mjs <out folder> <metres>:<rig,rig|boss|large> ...
//   node tools/stage.mjs /tmp/shots 8300:gravedigger,candle_wight 9700:large 10000:boss
// RANK=1 stages them in Veteran, 2 in Ancient.
// "boss" is the region boss at that crossing, "large" the area's large foe. Fails on any console error.
import {createServer} from "node:http";
import {createRequire} from "node:module";
import {readFile,mkdirSync,existsSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {extname,resolve} from "node:path";
const {chromium}=createRequire(import.meta.url)("playwright");
const root=fileURLToPath(new URL("../",import.meta.url)),[out,...shots]=process.argv.slice(2);
if(!shots.length){console.error("Usage: node tools/stage.mjs <out folder> <metres>:<rig,rig|boss|large> ...");process.exit(2)}
mkdirSync(out,{recursive:true});
const types={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".png":"image/png",".svg":"image/svg+xml"};
const server=createServer((q,a)=>{
  const path=resolve(root,"."+decodeURIComponent(new URL(q.url,"http://x").pathname));
  if(!path.startsWith(root)){a.writeHead(404).end();return}
  readFile(path,(e,data)=>e?a.writeHead(404).end():a.writeHead(200,{"content-type":types[extname(path)]||"application/octet-stream"}).end(data));
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const executablePath=process.env.CHROMIUM||(existsSync("/usr/bin/chromium")?"/usr/bin/chromium":undefined);
const browser=await chromium.launch({executablePath}),page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
try{
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
  await page.waitForFunction(()=>typeof RIG!=="undefined"&&RIG.ready,null,{timeout:60000});
  for(const shot of shots){
    const [at,who]=shot.split(":");
    await page.evaluate(async([d,who,rank])=>{
      S.rank.n=rank;
      Object.assign(G,{dist:d,enemies:[],shots:[],nextSpawn:1e9,nextBoss:1e9,moon:0,toastT:0,dead:0,hx:HX,hs:"home"});
      const boss=who==="boss",large=who==="large",ids=boss?[REGION_BOSSES[d]]:large?[AREA_SIGNATURE[biomeName()]]:who.split(",");
      if(ids.some(id=>!RIG.manifest.combat[id]))throw Error("Nothing to stage for "+who+" at "+d+" m");
      await Promise.all(ids.map(id=>rigLoad(id)));
      stats=calc();G.hp=stats.maxHp;G.inv=9; // no blow lands while the camera settles
      if(large){G.signatureBand=undefined;if(!spawnSignature())throw Error("No large foe at "+d+" m")}
      else ids.forEach(id=>G.enemies.push(makeEnemy(boss,id)));
      G.enemies.forEach((e,i)=>{e.x=HX+meleeRange(e)+i*60});
    },[+at,who,+process.env.RANK||0]);
    await page.waitForTimeout(900); // the camera settles
    await page.screenshot({path:resolve(out,`${at}-${who.replaceAll(",","-")}.png`)});
  }
}catch(e){errors.push(e.message)}
await browser.close();server.close();
if(errors.length){console.error(errors.join("\n"));process.exit(1)}
console.log(`${shots.length} screenshots in ${resolve(out)}`);
