// Vector drawing kit. All coordinates are rest-canvas units. N = close-up tier with extra authored detail.
export let N=false;export const setNear=v=>{N=v;ids=0};
let ids=0;
export const INK='#1a1226';
export const wO=()=>N?1.9:3.5, wI=()=>N?.5:1.35, wF=()=>N?.22:.8;
export const STONE={l:'#e6e6dc',m:'#b0b6c0',s:'#747c98',d:'#454a6c'};
export const STONE2={l:'#cdd2d4',m:'#969db0',s:'#626a89',d:'#3b3f60'};
export const DARK={l:'#7d86a2',m:'#565d7f',s:'#3b3f60',d:'#2a2a48'};
export const BRONZE={l:'#ffdf8f',m:'#dd9438',s:'#93502a',d:'#5a2c23'};
export const OLD={l:'#a9e2c6',m:'#4fa391',s:'#2c6a6d',d:'#1f4353'};
export const EMBER={l:'#fff3bd',m:'#ffb03c',s:'#f0602a',d:'#8e2432'};
export const CLOTH={l:'#ec6a63',m:'#b23a50',s:'#752546',d:'#481a37'};
export const TEAL={l:'#e4fff6',m:'#4feede',s:'#1f9fae',d:'#175a77'};
const f=n=>+n.toFixed(3);
export const P=(pts,open)=>typeof pts==='string'?pts:'M'+pts.map(p=>f(p[0])+' '+f(p[1])).join('L')+(open?'':'Z');
export const rng=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/2**32);
export const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
export const quadAt=(q,u,v)=>lerp(lerp(q[0],q[1],u),lerp(q[3],q[2],u),v); // q: tl,tr,br,bl
export const sub=(q,u0,v0,u1,v1)=>[quadAt(q,u0,v0),quadAt(q,u1,v0),quadAt(q,u1,v1),quadAt(q,u0,v1)];
export const fill=(d,c,o='')=>`<path d="${P(d)}" fill="${c}" ${o}/>`;
export const line=(d,w=wF(),c=INK,o='')=>`<path d="${P(d,1)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
export function clip(d,body){const id='c'+ids++;return `<clipPath id="${id}"><path d="${P(d)}"/></clipPath><g clip-path="url(#${id})">${body}</g>`}
const sh=(dx,dy,g)=>`<g transform="translate(${f(dx)} ${f(dy)})">${g}</g>`;
function shiftClip(d,dx,dy,body){const id='c'+ids++;return `<clipPath id="${id}"><path d="${P(d)}" transform="translate(${f(dx)} ${f(dy)})"/></clipPath><g clip-path="url(#${id})">${body}</g>`}
const BIG=c=>`<rect x="-200" y="-200" width="700" height="700" fill="${c}"/>`;
// Bevelled solid lit from the upper left. ink = stroke inside the shape.
export function solid(d,mat,{k=N?.55:1.5,ink=wI(),inside='',flat=false}={}){
 const body=flat?BIG(mat.m):BIG(mat.s)+shiftClip(d,-k,-k,BIG(mat.l)+shiftClip(d,k*.9,k*.9,BIG(mat.m)));
 return clip(d,body+inside+(ink?`<path d="${P(d)}" fill="none" stroke="${INK}" stroke-width="${2*ink}" stroke-linejoin="round"/>`:''));
}
// Outer cutout: contents clipped to the silhouette with the shared exterior stroke.
export const mass=(d,mat,inside,o={})=>solid(d,mat,{ink:wO(),k:N?1.1:2.4,...o,inside});
export function chips(pts,seed,amt=1.4,p=.6){ // authored-looking broken corners, identical in both tiers
 const r=rng(seed),out=[];
 pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);out.push(a);
  if(L>amt*5&&r()<p){const t=.25+r()*.45,w=amt*(.7+r()*.6)/L,n=[-(b[1]-a[1])/L,(b[0]-a[0])/L],h=amt*(.5+r()*.5),m=lerp(a,b,t+w*.35);
   out.push(lerp(a,b,t-w),[m[0]+n[0]*h,m[1]+n[1]*h],lerp(a,b,t+w))}});
 return out;
}
export const ring=(x,y,r,n=20,sq=1)=>[...Array(n)].map((_,i)=>[x+r*Math.cos(i*2*Math.PI/n),y+r*sq*Math.sin(i*2*Math.PI/n)]);
export const circ=(x,y,r,c,o='')=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}" ${o}/>`;
export function rivet(x,y,r=1,mat=BRONZE){
 if(!N)return circ(x,y,r,INK)+circ(x-.15*r,y-.15*r,r*.62,mat.l);
 return circ(x+.2*r,y+.25*r,r*1.12,INK)+circ(x,y,r*.95,mat.s)+circ(x-.1*r,y-.1*r,r*.74,mat.m)+circ(x-.3*r,y-.32*r,r*.3,mat.l)+line([[x-.45*r,y+.4*r],[x+.42*r,y-.34*r]],r*.2,mat.d);
}
export const rivets=(a,b,n,r,mat)=>[...Array(n)].map((_,i)=>rivet(...lerp(a,b,n<2?.5:i/(n-1)),r,mat)).join('');
// A stress crack: tapered ink wedge with a lit lower lip.
export function crack(pts,w=1,c=INK){
 const L=[],R=[];pts.forEach((p,i)=>{const q=pts[Math.min(i+1,pts.length-1)],o=pts[Math.max(i-1,0)],l=Math.hypot(q[0]-o[0],q[1]-o[1])||1,h=w*(1-i/(pts.length-.6))/2;
  L.push([p[0]-(q[1]-o[1])/l*h,p[1]+(q[0]-o[0])/l*h]);R.unshift([p[0]+(q[1]-o[1])/l*h,p[1]-(q[0]-o[0])/l*h])});
 return (N?`<g transform="translate(.22 .26)">${line(pts,w*.45,'#eef0e6')}</g>`:'')+fill([...L,...R],c)+(N&&pts.length>2?line([pts[1],[pts[1][0]+w*1.7,pts[1][1]+w*.5]],w*.22):'');
}
// The recurring seal: notched disc, open diamond eye, three rays. lit 0 dead, 1 teal, 2 ember.
export function seal(x,y,r,lit=1,rot=0,mat=BRONZE){
 const g=lit===2?EMBER:lit?TEAL:DARK,t=(a,q)=>[x+q*r*Math.cos((a+rot)*Math.PI/180),y+q*r*Math.sin((a+rot)*Math.PI/180)];
 const notch=[t(-150,1.05),t(-135,.62),t(-120,1.05)];let s='';
 const disc=ring(x,y,r,28);
 s+=solid(disc,mat,{k:r*.13,ink:N?.45:Math.min(1.4,r*.18)});
 if(!N){const D=k=>[t(-90,k*1.1),t(0,k),t(90,k*1.1),t(180,k)];return solid(disc,mat,{flat:true,ink:1.2})+fill(D(.72),g.m)+fill([t(-90,.79),t(180,.72),t(90,.79)],g.l)}
 s+=fill(ring(x,y,r*.7,24),INK)+fill(ring(x,y,r*.6,24),N?DARK.s:DARK.d);
 for(const a of [-90,30,150]){s+=fill([t(a-13,.68),t(a-6,.3),t(a+6,.3),t(a+13,.68)],lit?g.s:mat.s);if(N)s+=line([t(a-9,.62),t(a-4,.36)],r*.03,g.l)}
 const dia=k=>[t(-90,k*1.12),t(0,k),t(90,k*1.12),t(180,k)];
 s+=fill(dia(.54),INK)+fill(dia(.43),g.s)+fill([t(-90,.48),t(0,.42),t(180,.42)],g.m)+fill([t(-90,.43),t(180,.38),[x,y]],g.l);
 s+=fill(notch,INK);
 if(N){for(let a=0;a<360;a+=30)if(a%90)s+=line([t(a+15,.78),t(a+15,.92)],r*.045,mat.d);
  s+=fill([t(-60,.13),t(0,.09),t(90,.16),t(180,.09)],INK)+line([t(200,.86),t(235,.86)],r*.05,mat.l)+line([t(20,.98),t(26,.74),t(38,.7)],r*.05)}
 return s;
}
// Twisted bronze tendon.
export function cable(pts,w=2,mat=BRONZE){
 let s=line(pts,w+2*wI(),INK)+line(pts,w,mat.s)+line(pts.map(p=>[p[0]-w*.16,p[1]-w*.16]),w*.5,mat.m);
 const step=N?w*.55:w*1.3;
 for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/step)),ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L;
  for(let j=0;j<n;j++){const m=lerp(a,b,(j+.5)/n);s+=line([[m[0]-uy*w*.5-ux*w*.25,m[1]+ux*w*.5-uy*w*.25],[m[0]+uy*w*.5+ux*w*.25,m[1]-ux*w*.5+uy*w*.25]],N?w*.12:w*.22);
   if(N)s+=line([[m[0]+uy*w*.28+ux*w*.02,m[1]-ux*w*.28+uy*w*.02],[m[0]+uy*w*.05-ux*w*.12,m[1]-ux*w*.05-uy*w*.12]],w*.1,mat.l)}}
 return s;
}
export function chain(a,b,n,r=1.6,mat=BRONZE){let s='';const ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
 for(let i=0;i<n;i++){const [x,y]=lerp(a,b,(i+.5)/n),h=i%2?.42:.8;
  s+=`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})"><ellipse rx="${f(r*1.25)}" ry="${f(r*h)}" fill="none" stroke="${INK}" stroke-width="${f(r*.85)}"/><ellipse rx="${f(r*1.25)}" ry="${f(r*h)}" fill="none" stroke="${i%2?mat.s:mat.m}" stroke-width="${f(r*.45)}"/>${N?`<path d="M${f(-r)} ${f(-r*h*.75)}Q0 ${f(-r*h*1.25)} ${f(r*.7)} ${f(-r*h*.85)}" fill="none" stroke="${mat.l}" stroke-width="${f(r*.16)}"/>`:''}</g>`}
 return s;
}
// Carved procession figures. x,y = feet, h = height, kinds differ in robe, burden and gait.
export function figure(x,y,h,kind=0,flip=false,mat=STONE){
 const u=h/10,g=[];
 if(!N){ // body scale: one clean robe, a head and the burden
  const F=(d,c)=>g.push(fill(d,c)),hd=(a,b)=>F(ring(a,b,1.25,12),mat.l);
  if(kind===5){F([[-4,-6],[2.4,-6],[3.6,-7.4],[5.4,-6],[5,-4.2],[3,-3.2],[3,0],[1.4,0],[1.4,-2.6],[-2,-2.6],[-2,0],[-3.6,0]],mat.m);F([[-4,-6],[2.4,-6],[3.6,-7.4],[4.2,-6.8],[2.8,-5],[-4,-4.8]],mat.l)}
  else{const k=kind===4?.75:1;F([[-1.5,-6.8*k],[1.5,-6.8*k],[2.6,0],[-2.4,0]],mat.m);F([[-1.5,-6.8*k],[-.1,-6.8*k],[-.4,0],[-2.4,0]],mat.l);hd(0,-8.2*k);
   if(kind===0)F([[2.6,-10],[3.5,-10],[3.5,0],[2.6,0]],BRONZE.m);
   if(kind===3){F([[2.6,-10.4],[3.3,-10.4],[3.3,0],[2.6,0]],BRONZE.m);F([[3.3,-10.4],[6.4,-10],[6.4,-6],[3.3,-6]],CLOTH.m)}
   if(kind===1)F([[-3,-11.2],[3,-11.2],[1.8,-9.6],[-1.8,-9.6]],BRONZE.m);
   if(kind===2)F(ring(2.6,-4.2,2,16),BRONZE.m)}
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(flip?-u:u)} ${f(u)})">${g.join('')}</g>`}
const L=(d,w=.5,c=INK)=>g.push(line(d,w,c)),F=(d,c)=>g.push(fill(d,c)),I=N?.55:.9;
 const body=(d)=>{F(d,INK);g.push(solid(d,mat,{k:.55,ink:I*.6}))};
 const head=(hx,hy,hat=0)=>{F(ring(hx,hy,1.55,12),INK);F(ring(hx,hy,1.05,12),mat.l);F([[hx+.8,hy-.35],[hx+1.75,hy+.15],[hx+.8,hy+.5]],mat.l);
  if(hat===1)F([[hx-1.3,hy-.4],[hx-1.7,hy-2.3],[hx+.2,hy-1.7],[hx+1.1,hy-2.5],[hx+1.2,hy-.5]],N?BRONZE.m:mat.m);
  if(hat===2)F([[hx-1.2,hy-.5],[hx,hy-3.1],[hx+1.2,hy-.5]],mat.m);
  if(N){L([[hx-1.3,hy-.45],[hx+1.15,hy-.45]],.22);F(ring(hx+.45,hy+.02,.2,8),INK);L([[hx-.9,hy+.3],[hx-1.4,hy+1.8],[hx-1.1,hy+2.3]],.3,mat.s);L([[hx+.5,hy+.55],[hx+1,hy+.55]],.16)}};
 const robe=[[-1.5,-6.6],[1.4,-6.6],[1.6,-3.8],[2.6,0],[-2.4,0],[-1.7,-3.6]];
 if(kind===7){ // broken off at the waist
  body([[-1.6,-3.9],[-.6,-4.5],[.2,-3.6],[1.4,-4.1],[2.4,0],[-2.4,0]]);if(N){L([[-.4,-3.3],[-.8,-.2]],.22);L([[.8,-3.2],[1.2,-.2]],.22)}
 }else if(kind===5){ // garlanded bull
  body([[-4,-5.6],[-1,-6.2],[2.2,-5.6],[3.4,-6.7],[5.2,-5.6],[5,-4.2],[3.4,-3.8],[3,-2.6],[2.8,0],[1.7,0],[1.6,-2.4],[-2.2,-2.4],[-2.3,0],[-3.5,0],[-3.9,-2.6]]);
  L([[3.5,-6.6],[4.2,-8.2],[5.2,-8.4]],.7,mat.l);
  if(N){F(ring(4.1,-5.5,.24,8),INK);L([[-4,-5.2],[-5.1,-3.6],[-4.8,-2.2]],.35);for(let i=0;i<5;i++)F(ring(-2.6+i*1.1,-4.1+Math.sin(i*.8)*.5,.42,8),i%2?BRONZE.m:TEAL.s);L([[1.9,-5.4],[1.5,-3.2]],.22)}
 }else if(kind===4){ // kneeling, tablet raised
  body([[-1.4,-5.4],[1.1,-5.6],[1.5,-3.2],[3.6,-1.4],[3.7,0],[-2.6,0],[-2,-2.2]]);head(-.2,-6.9,1);
  L([[.9,-4.8],[2.8,-5.8],[3.4,-7.2]],.8,mat.l);F([[2.6,-9.4],[4.8,-9.2],[4.6,-7],[2.4,-7.2]],INK);F([[3,-9],[4.4,-8.8],[4.2,-7.4],[2.8,-7.5]],BRONZE.m);
  if(N){L([[3.1,-8.5],[4.1,-8.4]],.16);L([[3.1,-8],[3.9,-7.9]],.16);L([[-.3,-4.6],[.2,-2.4],[2.6,-.9]],.24);L([[-1.4,-2.6],[1.2,-3]],.24)}
 }else{
  body(robe);
  if(kind===0){L([[3.4,.1],[3,-9.6]],.75);L([[3.4,.1],[3,-9.6]],.35,BRONZE.m);F(ring(3,-9.8,1,10),INK);F(ring(3,-9.8,.55,10),TEAL.m);L([[.4,-5.6],[2.9,-5.1]],.85,mat.l);head(0,-8,0)}
  if(kind===1){L([[-.8,-5.8],[-2.5,-8.4]],.8,mat.l);L([[.9,-5.8],[2.1,-8.4]],.8,mat.l);F([[-3.4,-9.9],[3.2,-9.9],[1.8,-8.4],[-2,-8.4]],INK);F([[-2.7,-9.6],[2.5,-9.6],[1.4,-8.8],[-1.7,-8.8]],BRONZE.m);head(0,-7.4,0);if(N)for(const i of [-1.5,0,1.4])F(ring(i,-10.1,.6,8),EMBER.s)}
  if(kind===2){F(ring(2.4,-3.9,1.9,14),INK);F(ring(2.4,-3.9,1.4,14),BRONZE.m);F(ring(2.4,-3.9,.85,12),mat.l);L([[.6,-5.8],[2.6,-6.9],[3.1,-5.4]],.7,mat.l);head(0,-8,2)}
  if(kind===3){L([[2.7,0],[2.5,-10.4]],.6);F([[2.6,-10.4],[6,-9.6],[4.8,-8],[6,-6.3],[2.6,-6.6]],INK);F([[3,-9.8],[5,-9.3],[4.1,-8],[5,-7],[3,-7.1]],CLOTH.m);L([[.4,-5.4],[2.5,-6.2]],.8,mat.l);head(-.2,-8,1)}
  if(kind===6){L([[-1,-5.8],[-3,-4.2],[-2.2,-2.6]],.85,mat.l);L([[1,-5.8],[3.4,-6.8]],.85,mat.l);F([[2.9,-8.4],[5.2,-7.8],[4.8,-6],[2.7,-6.4]],INK);F([[3.3,-7.8],[4.8,-7.4],[4.4,-6.4],[3.1,-6.7]],mat.m);head(.2,-8,2)}
  if(N){L([[-1.5,-3.9],[1.6,-3.9]],.3,BRONZE.s);L([[-.3,-3.5],[-1.1,-.2]],.22);L([[.6,-3.5],[.8,-.2]],.22);L([[1.2,-3.4],[1.9,-.3]],.2,mat.s);L([[-2.2,-.6],[2.4,-.6]],.24,mat.s);L([[-.9,-6.3],[-.1,-5],[.8,-6.3]],.2)}
 }
 return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(flip?-u:u)} ${f(u)})">${g.join('')}</g>`;
}
// Recessed frieze between two bronze rails, following a quad.
export function frieze(q,kinds,{mat=STONE,flip=false,rail=.12,bg=DARK}={}){
 let s=fill(q,INK)+clip(q,fill(sub(q,.01,.04,.99,.96),bg.s)+fill(sub(q,.01,.04,.99,.3),bg.d));
 const h=Math.hypot(q[3][0]-q[0][0],q[3][1]-q[0][1]),a=Math.atan2(q[2][1]-q[3][1],q[2][0]-q[3][0])*180/Math.PI;
 // the rest of the procession recedes in low relief behind the leaders
 if(!N)for(let i=0;i<kinds.length*3+1;i++){const [x,y]=quadAt(q,(i+.35)/(kinds.length*3+1),1-rail),t=h*(.52+.06*(i%3)),c=i%2?'#525a7c':'#5b6385';s+=fill([[x-t*.13,y-t*.7],[x+t*.13,y-t*.7],[x+t*.25,y],[x-t*.23,y]],c)+fill(ring(x,y-t*.82,t*.12,10),c)+(i%3===1?fill([[x+t*.28,y-t*1.1],[x+t*.36,y-t*1.1],[x+t*.36,y],[x+t*.28,y]],c):i%3===2?fill([[x-t*.3,y-t*1.15],[x+t*.3,y-t*1.15],[x+t*.16,y-t*.98],[x-t*.16,y-t*.98]],c):'')}
 kinds.forEach((k,i)=>{if(k==null)return;const [x,y]=quadAt(q,(i+.5)/kinds.length,1-rail);s+=`<g transform="rotate(${f(a)} ${f(x)} ${f(y)})">${figure(x,y,h*(1-2*rail)*.86,k,flip,mat)}</g>`});
 for(const [v0,v1] of [[0,rail],[1-rail,1]]){s+=solid(sub(q,0,v0,1,v1),BRONZE,{k:h*.025,ink:N?.28:.7});if(N)s+=rivets(quadAt(q,.05,(v0+v1)/2),quadAt(q,.95,(v0+v1)/2),kinds.length+1,h*.025)}
 return clip(q,s);
}
// Broken stair climbing from a to b, treads facing the light. gaps = missing steps.
export function stairs(a,b,n,w,gaps=[],mat=STONE){
 if(!N){n=Math.max(3,Math.round(n/3));gaps=[]}
 let s='';const dx=(b[0]-a[0])/n,dy=(b[1]-a[1])/n;
 for(let i=0;i<n;i++){const x=a[0]+dx*i,y=a[1]+dy*i,g=gaps.includes(i),h=-dy,ww=w*(g?.42:1-.012*i);
  const rise=[[x,y+dy*.05],[x+ww,y+dy*.05],[x+ww,y+h*1.1],[x,y+h*1.1]];
  s+=solid(g?[[x,y+h*.35],[x+ww*.5,y+h*.1],[x+ww,y+h*.6],[x+ww,y+h*1.1],[x,y+h*1.1]]:rise,g?STONE2:mat,{k:h*.18,ink:N?.26:.7});
  if(!g){s+=fill([[x+.25,y+dy*.05+.2],[x+ww-.3,y+dy*.05+.2],[x+ww-.3,y+h*.32],[x+.25,y+h*.32]],mat.l);
   if(N){s+=line([[x+.3,y+h*.42],[x+ww-.3,y+h*.42]],.16,mat.s);if(i%3===1)s+=fill([[x+ww*.3,y+h*.42],[x+ww*.38,y+h*.75],[x+ww*.47,y+h*.42]],mat.d);if(i%4===2)s+=crack([[x+ww*.7,y+h*.1],[x+ww*.66,y+h*.55],[x+ww*.74,y+h]],.28)}}
  else if(N)s+=fill([[x+ww+.6,y+h*.7],[x+ww+1.3,y+h*.5],[x+ww+1.6,y+h*1.05]],mat.m)+fill([[x+ww+2,y+h*.85],[x+ww+2.5,y+h*.7],[x+ww+2.7,y+h*1.05]],mat.s)}
 return s;
}
// Coursed masonry in a quad. rows: arrays of relative widths. holes: "r,c" recesses showing the frame behind.
export function masonry(q,rows,{mat=STONE,alt=STONE2,holes=[],seed=3,ink,low}={}){
 const r=rng(seed);
 // At full-body size only large courses survive, so the ordinary tier sets fewer, bigger blocks.
 if(!N){rows=low||rows.filter((_,i)=>i%2===0).map((w,i)=>w.length>2?[w[0]+w[1]*(.4+i%2*.5),w[1]*.6+w[2]+(w[3]||0)]:w);holes=[]}
 let s=fill(q,INK),v=0;const H=rows.length;
 rows.forEach((row,j)=>{const sum=row.reduce((a,b)=>a+b,0);let u=0;row.forEach((w,i)=>{const u1=u+w/sum,b=sub(q,u,j/H,u1,(j+1)/H),hole=holes.includes(j+','+i);
  const m=r()<.33?alt:mat,sz=Math.hypot(b[3][0]-b[0][0],b[3][1]-b[0][1]);
  if(hole){s+=fill(b,DARK.d)+solid(sub(b,.32,-.1,.58,1.1),BRONZE,{k:.35,ink:N?.3:.7})+(N?rivet(...quadAt(b,.45,.25),.38)+rivet(...quadAt(b,.45,.75),.38)+fill(sub(b,.66,.66,.96,1),STONE2.s)+fill(sub(b,.7,.52,.9,.72),STONE2.m):'')}
  else{s+=solid(N?chips(b,17+j*31+i*7+seed,sz*.1,.5):b,m,{k:N?.42:1.8,ink:ink??(N?.3:1.05)});
   if(N){const z=r(),c=quadAt(b,.3+r()*.4,.35+r()*.3);
    if(z<.3)s+=crack([quadAt(b,.2+r()*.5,.02),c,quadAt(b,.3+r()*.5,.8+r()*.2)],.32);
    else if(z<.6)s+=line([quadAt(b,.16,.3),quadAt(b,.42,.27)],.16,m.s)+line([quadAt(b,.5,.7),quadAt(b,.8,.73)],.16,m.s)+line([quadAt(b,.24,.42),quadAt(b,.33,.42)],.14,m.l);
    else if(z<.75)s+=fill([quadAt(b,.62,.98),quadAt(b,.74,.72),quadAt(b,.98,.6),quadAt(b,.98,.98)],m.d)+line([quadAt(b,.62,.95),quadAt(b,.74,.7),quadAt(b,.96,.58)],.18,m.l);
    else s+=circ(...c,.3,m.s)+circ(c[0]+.9,c[1]+.35,.2,m.s)}}
  u=u1})});
 return clip(q,s);
}
// Moss / patina drips give age and a third value.
export const drip=(x,y,h,w=.8,c=OLD.m)=>fill(`M${f(x-w/2)} ${f(y)}L${f(x+w/2)} ${f(y)}L${f(x+w*.3)} ${f(y+h*.6)}L${f(x)} ${f(y+h)}L${f(x-w*.35)} ${f(y+h*.5)}Z`,c);
export const band=(q,mat=BRONZE,n=3,r=.8,inside='')=>solid(q,mat,{k:N?.4:1,ink:N?.4:1.1,inside})+(n?rivets(quadAt(q,.09,.5),quadAt(q,.91,.5),n,r,mat):'');
