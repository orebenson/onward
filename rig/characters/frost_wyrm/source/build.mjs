// node build.mjs, then python opt.py. Needs Playwright, as tests/README.md does. Overwrites parts/, close/ and the
// rig.json fields it owns. Renders every part at 4x and close layers at their own scale. Joint data is in rig-extra.json.
import {createRequire} from 'module';import {fileURLToPath} from 'url';
const {chromium}=createRequire(import.meta.url)('playwright');import {writeFileSync,mkdirSync,readFileSync} from 'fs';
import {parts,order,setLod} from './wyrm.mjs';
const dir=fileURLToPath(new URL('..',import.meta.url)).replace(/\/$/,''),CLOSE=+(process.env.CLOSE||18);
const b=await chromium.launch({executablePath:process.env.CHROMIUM});const page=await b.newPage();
async function raster(s,[x,y,w,h],k){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w*k}" height="${h*k}">${s}</svg>`;
 return page.evaluate(async([svg,W,H])=>{const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await im.decode();
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,W,H);
  const d=g.getImageData(0,0,W,H).data;let l=W,t=H,r=0,b=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>3){l=Math.min(l,x);r=Math.max(r,x+1);t=Math.min(t,y);b=Math.max(b,y+1)}
  return {url:c.toDataURL('image/png').split(',')[1],box:[l,t,r,b]}},[svg,w*k,h*k]);
}
mkdirSync(dir+'/parts',{recursive:true});mkdirSync(dir+'/close',{recursive:true});
const rig={parts:{},bones:{},close:{}};
for(const [k,p] of Object.entries(parts)){
 setLod(0);const s=p.draw(),r=await raster(s,[-60,-100,340,320],2);
 let [l,t,rr,bb]=r.box;l=Math.floor(l/2-60)-1;t=Math.floor(t/2-100)-1;rr=Math.ceil(rr/2-60)+1;bb=Math.min(190,Math.ceil(bb/2-100)+1);
 const frame=[l,t,rr-l,bb-t],im=await raster(s,frame,4);writeFileSync(`${dir}/parts/${k}.png`,Buffer.from(im.url,'base64'));
 const slot=k==='fan_worn'?'fan_mid':k;rig.bones[slot]=p.bone;
 rig.parts[k]={bone:slot,size:[frame[2],frame[3]],anchor:[p.bone[0]-l,p.bone[1]-t],rotation:0};
 if(p.close){setLod(1);const c=await raster(p.draw(),frame,CLOSE);writeFileSync(`${dir}/close/${k}.png`,Buffer.from(c.url,'base64'));rig.close[k]={scale:CLOSE}}
}
await b.close();
const all=Object.entries(rig.close).map(([k,v])=>[k,+(rig.parts[k].size[0]*rig.parts[k].size[1]*v.scale**2*4/2**20).toFixed(1)]);
console.log(all.join(' '),all.reduce((a,b)=>a+b[1],0));
const path=dir+'/rig.json',j=JSON.parse(readFileSync(path));Object.assign(j,rig);j.draw_order=order;
Object.assign(j,JSON.parse(readFileSync(new URL('./rig-extra.json',import.meta.url))));
writeFileSync(path,JSON.stringify(j,null,2)+'\n');
