// Vector helpers for the Frost Wyrm. World = rig units. LOD 0 = ordinary 4x parts, 1 = close layers.
export const INK='#171029';
export const C={
 hide:'#1d2352',hideD:'#121638',hideL:'#323d7d',
 rib:'#4a5f9f',ribL:'#8fa8dc',ribD:'#2a3568',
 ice:'#3f8fe0',iceL:'#8fdcff',iceW:'#e9fbff',iceD:'#2461b4',iceDD:'#1a4186',
 belly:'#b9d3f0',bellyL:'#f0f9ff',bellyD:'#7596cc',
 ivory:'#f2e0bb',ivoryL:'#fffbe8',ivoryD:'#c49a78',ivoryDD:'#87584f',
 teal:'#29e6d6',tealL:'#c6fff4',tealD:'#14909e',
 maw:'#5a1f5c',mawD:'#2f1038',mawL:'#a1407e',
 gold:'#ffc93d',goldL:'#fff3b0',goldD:'#e0762a'};
let LOD=0,uid=0,seed=1;
export const setLod=l=>{LOD=l};export const lod=()=>LOD;
export const reseed=s=>{seed=s>>>0};
export const rnd=(a=0,b=1)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*(((seed>>>8)&0xffff)/65536)};
const f=n=>Math.round(n*1000)/1000;
export const poly=(pts,close=true)=>'M'+pts.map(p=>f(p[0])+' '+f(p[1])).join('L')+(close?'Z':'');
// Catmull-Rom through points
export function smooth(pts,close=true){
 const n=pts.length,g=i=>close?pts[(i+n)%n]:pts[Math.max(0,Math.min(n-1,i))];
 let d='M'+f(pts[0][0])+' '+f(pts[0][1]);
 for(let i=0;i<(close?n:n-1);i++){const [a,b,c,e]=[g(i-1),g(i),g(i+1),g(i+2)];
  d+='C'+[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6,c[0],c[1]].map(f).join(' ')}
 return d+(close?'Z':'');
}
export const fill=(d,c,o=1)=>`<path d="${d}" fill="${c}"${o<1?` opacity="${o}"`:''}/>`;
export const line=(d,c,w,o=1,cap='round')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="${cap}" stroke-linejoin="round"${o<1?` opacity="${o}"`:''}/>`;
export const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
export const clip=(d,s)=>{const id='c'+uid++;return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`};
// Inked form. Same silhouette in both LODs. Close-up: thinner ink, the freed rim shows the material.
export function form(d,base,inner='',{w=3,rim=null}={}){
 let s=line(d,INK,w)+fill(d,INK);
 if(LOD)s+=line(d,rim||base,Math.max(.1,w-2*Math.min(.8,w*.3)));
 return s+clip(d,fill(d,base)+inner);
}
export const il=()=>LOD?.42:1.35; // interior line weight
export const V={sub:(a,b)=>[a[0]-b[0],a[1]-b[1]],add:(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k],len:a=>Math.hypot(a[0],a[1]),
 n:a=>{const l=Math.hypot(a[0],a[1])||1;return [a[0]/l,a[1]/l]},perp:a=>[-a[1],a[0]]};
export function bubbles(pts,c=C.iceW,o=.9){return pts.map(([x,y,r])=>
 `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r*.86)}" fill="${C.iceD}" opacity=".55"/>`+
 `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r*.86)}" fill="none" stroke="${c}" stroke-width="${f(LOD?.22+r*.1:.7)}" opacity="${o}"/>`+
 `<circle cx="${f(x-r*.35)}" cy="${f(y-r*.35)}" r="${f(r*.28)}" fill="${c}"/>`).join('')}
// Ice crystal between base points a,b rising to tip. Facets lit from upper left.
export function crystal(a,b,tip,{sh=.55,wide=1.08,ridge=.45,w=2.6,tone=0,chip=0,ghost=true,sd=1,strata=true}={}){
 const save=seed;reseed(sd*7919+13);
 const m=lerp(a,b,ridge),ax=V.sub(tip,m),L=V.len(ax),u=V.n(ax),mid=k=>lerp(m,tip,k);
 const sa=V.add(lerp(a,tip,sh),V.sub(a,m),(wide-1)+.25),sb=V.add(lerp(b,tip,sh+.08),V.sub(b,m),(wide-1)+.2);
 let tp=[tip];
 if(chip){const p=lerp(sa,tip,.72),q=lerp(sb,tip,.62);tp=[p,V.add(lerp(p,q,.45),u,-L*.05),q]}
 const d=poly([a,sa,...tp,sb,b]);
 const ca=V.sub(sa,m),litA=(ca[0]*-.6+ca[1]*-.8)>(sb[0]-m[0])*-.6+(sb[1]-m[1])*-.8;
 const P=[[C.iceL,C.ice,C.iceD],[C.ice,C.iceD,C.iceDD],[C.iceW,C.iceL,C.ice]][tone];
 const r1=V.add(mid(sh*.92),V.perp(u),L*.02),A=litA?P[0]:P[2],B=litA?P[2]:P[0];
 let s=fill(poly([a,sa,tp[0],r1,m]),A)+fill(poly([m,r1,tp.at(-1),sb,b]),B);
 // a third plane where the crystal was split near its tip
 s+=fill(poly([sa,tp[0],r1,lerp(a,r1,.72)]),litA?C.iceW:P[1]);
 s+=fill(poly([sb,tp.at(-1),r1,lerp(b,r1,.6)]),litA?P[1]:C.iceW,litA?1:.85);
 if(!LOD&&ghost&&L>34){const p=lerp(a,sa,.42),q=lerp(b,sb,.5);s+=line(smooth([p,V.add(lerp(p,q,.5),u,L*.05),q],false),C.hide,L*.05,.4)} // rib seen through the ice
 // dark root where the wedge enters the hide
 s+=fill(poly([a,lerp(a,sa,.22),lerp(m,r1,.13),lerp(b,sb,.26),b]),C.iceDD,.75);
 if(LOD){
  if(ghost)for(let i=0;i<3;i++){const k=.2+.2*i,p=lerp(lerp(a,sa,k),lerp(b,sb,k),.12),q=lerp(lerp(a,sa,k+.1),lerp(b,sb,k+.1),.86);
   s+=line(smooth([p,V.add(lerp(p,q,.5),u,L*.06),q],false),C.iceDD,L*.026,.5)+line(smooth([V.add(p,u,L*.018),V.add(lerp(p,q,.5),u,L*.078),V.add(q,u,L*.018)],false),C.iceW,.3,.8)}
  if(strata)for(let i=0;i<7;i++){const k=.12+.115*i+rnd(-.02,.02),k2=k+rnd(.03,.09),p=lerp(a,sa,Math.min(1.35,k*1.6)),q=lerp(m,r1,k*1.35),z=lerp(b,sb,Math.min(1.3,k2*1.5));
   s+=line(poly([p,V.add(lerp(p,q,.5),u,L*.012),q],false),litA?C.ice:C.iceL,.3+.15*(i%2),.85);
   s+=line(poly([q,lerp(q,z,.55),z],false),i%3?C.iceDD:C.iceL,.34,.9)}
  const bb=[];for(let i=0;i<6;i++){const k=rnd(.2,.75);bb.push([...lerp(lerp(a,sa,k),r1,rnd(.25,.75)),rnd(.35,.95)])}
  s+=bubbles(bb,C.iceW,.95);
  // conchoidal chips along the lit edge
  for(let i=0;i<3;i++){const k=.25+.27*i,p=lerp(litA?a:b,litA?sa:sb,k),q=lerp(litA?a:b,litA?sa:sb,k+.17),c=V.add(lerp(p,q,.5),V.n(V.sub(m,p)),L*.055);
   s+=fill(smooth([p,q,c]),C.iceW)+line(smooth([p,c,q],false),C.iceD,.3)}
  s+=line(poly([sa,r1,sb],false),C.iceW,.35,.9);
 }
 s+=line(poly([m,r1,...(chip?[tp[1]]:[tip])],false),INK,LOD?.4:1.15);
 seed=save;
 return form(d,P[1],s,{w});
}
// Tube around a centreline. v -1 dorsal, +1 ventral. The belly presses flat where it would sink below y floor.
export function tube(ctrl,W,flip=1,floor=Infinity){
 const pts=[],n=ctrl.length;
 for(let i=0;i<n-1;i++)for(let k=0;k<20;k++){const t=k/20,g=j=>ctrl[Math.max(0,Math.min(n-1,j))],[a,b,c,e]=[g(i-1),g(i),g(i+1),g(i+2)];
  const q=j=>.5*((2*b[j])+(-a[j]+c[j])*t+(2*a[j]-5*b[j]+4*c[j]-e[j])*t*t+(-a[j]+3*b[j]-3*c[j]+e[j])*t*t*t);pts.push([q(0),q(1),i+t])}
 pts.push([...ctrl[n-1],n-1]);
 const acc=[0];for(let i=1;i<pts.length;i++)acc.push(acc[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
 const L=acc.at(-1);
 const at=u=>{const s=Math.max(0,Math.min(1,u))*L;let i=1;while(i<acc.length-1&&acc[i]<s)i++;const k=(s-acc[i-1])/((acc[i]-acc[i-1])||1),a=pts[i-1],b=pts[i];
  return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]};
 const wid=s=>{const i=Math.min(W.length-2,Math.floor(s));return W[i]+(W[i+1]-W[i])*(s-i)};
 const P=(u,v)=>{const c=at(u),e=.012,a=at(u-e),b=at(u+e),t=V.n([b[0]-a[0],b[1]-a[1]]),h=wid(c[2]);
  const ex=u<0?u*L:u>1?(u-1)*L:0;
  const drop=-flip*t[0]*h;if(v>0&&drop>0)v*=Math.min(1,(floor-c[1])/drop);
  return [c[0]+t[0]*ex-t[1]*v*h*-flip,c[1]+t[1]*ex+t[0]*v*h*-flip]};
 const edge=(u0,u1,v,n=16)=>Array.from({length:n+1},(_,i)=>P(u0+(u1-u0)*i/n,v));
 const outline=(u0,u1,cap0=.5,cap1=.5)=>{const W0=wid(at(u0)[2])/L,W1=wid(at(u1)[2])/L;
  return smooth([...edge(u0,u1,-1,12),...(cap1?[P(u1+W1*cap1*.8,-.62),P(u1+W1*cap1,0),P(u1+W1*cap1*.8,.62)]:[]),...edge(u1,u0,1,12),...(cap0?[P(u0-W0*cap0*.8,.62),P(u0-W0*cap0,0),P(u0-W0*cap0*.8,-.62)]:[])])};
 return {P,L,edge,outline,at,wid};
}
// Hide, whale-like ribs and ventral scutes inside one body segment.
export function flank(t,u0,u1,{ribs=6,belly=1,bv=.52,sd=3,lean=.05,top=-.72,scute=ribs}={}){
 const save=seed;reseed(sd*104729+7);
 const {P}=t,du=(u1-u0)/ribs;let s='';
 s+=fill(smooth([...t.edge(u0-.1,u1+.1,-1.2,10),...t.edge(u1+.1,u0-.1,-.55,10)]),C.hideL);
 s+=fill(smooth([...t.edge(u0-.1,u1+.1,top+.12,12),...t.edge(u1+.1,u0-.1,bv+.02,12)]),C.hideD);
 if(LOD)for(let i=0;i<ribs*9;i++){ // stretched tendons between ribs
  const u=u0+(u1-u0)*(i+.5)/(ribs*9)+rnd(-.2,.2)*du*.1;s+=line(smooth([P(u,top),P(u+lean*.6,-.1),P(u+lean*.4,bv)],false),i%3?C.hideL:C.ribD,.34,.95)}
 for(let i=-1;i<=ribs;i++){
  const u=u0+(i+.28)*du,h=du*rnd(.25,.31),bow=lean+rnd(-.006,.006);
  const l=[P(u-h*.5,top),P(u-h+bow*.8,-.32),P(u-h*.95+bow,.08),P(u-h*.2+bow*.7,bv-.02)],r=[P(u+h*.4+bow*.7,bv+.02),P(u+h+bow,.1),P(u+h*1.05+bow*.8,-.3),P(u+h*.9,top)];
  const d=smooth([...l,...r]);
  let k=fill(smooth([l[0],l[1],l[2],l[3],P(u-h*.1+bow,.1),P(u-h*.25+bow*.8,-.3)]),C.ribL);
  if(LOD){
   for(let j=0;j<5;j++){const q=-.6+.3*j;k+=line(smooth([P(u-h*(.1+.1*j),q),P(u+h*.2+bow,q+.22),P(u+h*.1+bow,q+.5)],false),j%2?C.ribD:C.ribL,.36)}
   k+=line(smooth([P(u+h*.75,top),P(u+h*.8+bow*.8,-.3),P(u+h*.7+bow,.1),P(u+h*.2+bow*.7,bv)],false),C.ribD,.7);
   k+=line(smooth([P(u-h*.62+bow*.3,-.6),P(u-h*.75+bow*.8,-.3),P(u-h*.7+bow,.1)],false),C.bellyL,.3);
   for(let j=0;j<3;j++){const q=P(u+h*.1+bow*.8,-.35+.22*j);k+=`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx=".5" ry=".32" fill="${C.hideD}"/>`}
  }
  s+=form(d,C.rib,k,{w:LOD?.9:2.1});
 }
 if(belly){const dv=(u1-u0)/scute; // ventral scutes, each lipping over the next
  for(let i=scute;i>=-1;i--){const u=u0+i*dv,j=rnd(-.08,.08)*dv,lip=rnd(.12,.3);
   const d=smooth([P(u-.02*dv,bv-.02+rnd(-.04,.04)),P(u+dv*.6,bv-.1),P(u+dv*(1+lip)+j,bv+.1),P(u+dv*(1.12+lip)+j,.82),P(u+dv*1.05,1.25),P(u,1.25)]);
   let k=fill(smooth([P(u,bv-.1),P(u+dv*.7,bv-.12),P(u+dv*.95,bv+.12),P(u+dv*.3,bv+.16)]),C.bellyL)+fill(smooth([P(u,.86),P(u+dv*.6,.8),P(u+dv*1.4,.78),P(u+dv*1.4,1.3),P(u,1.3)]),C.bellyD);
   if(LOD){
    // growth ridges, worn smooth toward the lip
    for(let q=0;q<9;q++){const z=q/9,x=u+dv*(.12+z*(.86+lip));k+=line(smooth([P(x-dv*.1,bv-.12),P(x+dv*.05,bv+.12),P(x+dv*.02,.84),P(x-dv*.1,1.2)],false),q%2?C.bellyL:C.bellyD,q%3?.34:.6)}
    // chipped lip with rime packed under it
    const X=t=>P(u+dv*(1.02+lip+.08*Math.sin(t*3)),bv+.02+t*.5);
    for(let q=0;q<7;q++){const a=X(q/7),b=X((q+.8)/7),c=P(u+dv*(.86+lip-.05*(q%3)),bv+.05+(q+.4)/14);k+=fill(poly([a,b,c]),q%2?'#fff':C.iceL)+line(poly([a,c,b],false),C.bellyD,.26)}
    // pits and one stress crack
    for(let q=0;q<5;q++){const [x,y]=P(u+dv*rnd(.2,.95),rnd(bv+.08,.95));k+=`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rnd(.35,.7))}" ry="${f(rnd(.25,.45))}" fill="${C.bellyD}"/><circle cx="${f(x-.2)}" cy="${f(y-.15)}" r=".18" fill="#fff"/>`}
    const g=rnd(.35,.6);k+=line(poly([P(u+dv*(1+lip),bv+.2),P(u+dv*(g+.25),bv+.26),P(u+dv*(g+.16),bv+.17),P(u+dv*g,bv+.3)],false),INK,.32)}
   s+=form(d,C.belly,k,{w:LOD?.9:1.9})}
 }
 seed=save;return s;
}
// A row of overlapping dorsal wedges. Lengths vary by hand through the list h.
export function wedges(t,u0,u1,h,{v=-.42,back=.5,sd=1,wide=1.35,w=2.4,tone=()=>0,chips=[]}={}){
 const n=h.length,du=(u1-u0)/n;let s='';
 for(let i=n-1;i>=0;i--){const u=u0+i*du;
  s+=crystal(t.P(u,v),t.P(u+du*wide,v+.06),t.P(u-du*back*(h[i]>.5?1:.6),-1-h[i]),{sd:sd*31+i,w,tone:tone(i),chip:chips.includes(i)?1:0,sh:.5+.08*(i%3)})}
 return s;
}
