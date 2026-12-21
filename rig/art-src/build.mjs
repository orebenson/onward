import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';
const {chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright');
import * as K from './lib.mjs';import {parts,spec} from './colossus.mjs';
const root=process.argv[2],only=process.argv[3]?.split(',');
const dir=root+'/rig/characters/the_colossus';
const b=await chromium.launch();
const shot=async(svg,box,s,out)=>{const [x,y,w,h]=box,p=await b.newPage({viewport:{width:w*s,height:h*s}});
 await p.setContent(`<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" style="display:block" width="${w*s}" height="${h*s}" viewBox="${x} ${y} ${w} ${h}">${svg}</svg>`);
 await p.screenshot({path:out,omitBackground:true});await p.close()};
fs.mkdirSync(dir+'/close',{recursive:true});
for(const [k,d] of Object.entries(parts)){
 if(only&&!only.includes(k))continue;
 K.setNear(false);await shot(d.draw(),d.box,4,`${dir}/parts/${k}.png`);
 if(d.close){K.setNear(true);await shot(d.draw(),d.box,d.close,`${dir}/close/${k}.png`)}
}
await b.close();
if(!only)for(const [f,test] of [['parts',k=>parts[k]],['close',k=>parts[k]?.close]])for(const p of fs.readdirSync(dir+'/'+f))if(!test(p.slice(0,-4)))fs.unlinkSync(dir+'/'+f+'/'+p);
// One row per part, bone or key frame, so diffs stay readable.
const compact=(v,d=0)=>{const flat=JSON.stringify(v);if(flat.length<150&&d||typeof v!=='object'||!v)return flat;const pad=' '.repeat(d+1),a=Array.isArray(v);
 return (a?'[':'{')+'\n'+Object.entries(v).map(([k,x])=>pad+(a?'':JSON.stringify(k)+': ')+compact(x,d+1)).join(',\n')+'\n'+' '.repeat(d)+(a?']':'}')};
const old=JSON.parse(fs.readFileSync(dir+'/rig.json'));
const out=spec(old,parts);
fs.writeFileSync(dir+'/rig.json',compact(out)+'\n');
