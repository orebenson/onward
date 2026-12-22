import {createRequire} from 'module';import fs from 'fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const s=JSON.parse(fs.readFileSync('svgs.json'));fs.mkdirSync('raw',{recursive:true});
const b=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{});const p=await b.newPage();
for(const [k,v] of Object.entries(s)){
 const u=await p.evaluate(async v=>{const i=new Image;i.src='data:image/svg+xml;base64,'+btoa(v);await i.decode();const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d').drawImage(i,0,0);return c.toDataURL()},v);
 fs.writeFileSync('raw/'+k+'.png',Buffer.from(u.split(',')[1],'base64'))}
await b.close();
