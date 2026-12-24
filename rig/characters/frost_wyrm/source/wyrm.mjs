import {INK,C,lod,setLod,reseed,rnd,poly,smooth,fill,line,lerp,clip,form,il,V,bubbles,crystal,tube,flank,wedges} from './lib.mjs';
const neck=tube([[94,150],[58,116],[43,74],[52,34],[82,4],[118,4],[143,26],[152,52]],[27,27,24.5,22.5,20.5,19,17.5,15],-1);
const loopT=tube([[30,128],[56,142],[98,148],[142,142],[168,128],[175,113]],[13,17,18.5,18,14,8],-1);
// Bellies rest on the ground: 188.5 plus half the ink reaches y 190.
const FLOOR=188.5;
const coilT=tube([[15,132],[26,158],[58,173],[108,174],[156,173],[189,156],[202,126],[192,104]],[11,15,17,17.5,18,18,16,9],-1,FLOOR);
const backT=tube([[30,150],[60,118],[110,108],[152,112],[172,128]],[14,18,20,18,12],-1);
const tailT=tube([[92,170],[122,179.5],[156,180],[182,171],[200,157],[211,146]],[12,10,9.5,8.5,7,5],-1,FLOOR);
const parts={};
const part=(k,bone,draw,close)=>{parts[k]={bone,draw,close}};

part('back',[108,140],()=>{const d=backT.outline(0,1);
 return form(d,C.hideD,flank(backT,0,1,{ribs:7,belly:0,bv:.9,top:-.5,sd:11}))+wedges(backT,.52,.98,[.42,.62,.5,.36],{sd:12,tone:()=>1})});

part('breast',[80,136],()=>{const t=neck,a=0,b=.33;
 return wedges(t,.03,.31,[.4,.75,.62],{sd:21,tone:i=>i%2,v:-.3,chips:[1]})
 +form(t.outline(a,b,.35,.3),C.hideD,flank(t,a-.04,b+.05,{ribs:4,sd:22,scute:4}))
 +wedges(t,.02,.32,[.3,.5],{sd:23,v:-.12,back:.35,wide:1.2})});

part('neck',[47,84],()=>{const t=neck,a=.27,b=.62;
 return form(t.outline(a,b,.3,.3),C.hideD,flank(t,a-.04,b+.05,{ribs:4,sd:32,scute:5}))
 +wedges(t,.27,.6,[.5,.8,.62],{sd:33,v:-.12,back:.4,wide:1.2,chips:[1]})});

part('spines',[34,34],()=>wedges(neck,.36,.70,[.95,1.55,1.95,1.5],{sd:41,v:-.35,back:.25,wide:1.5,w:2.8,tone:i=>i%2,chips:[2]}));

part('throat',[69,3],()=>{const t=neck,a=.6,b=1;
 return wedges(t,.66,.97,[.8,.95,.6],{sd:51,v:-.3,back:.55,tone:i=>(i+1)%2,chips:[0]})
 +form(t.outline(a,b,.3,.55),C.hideD,flank(t,a-.03,b+.05,{ribs:5,sd:52,scute:5}))
 +wedges(t,.6,.94,[.3,.4,.2],{sd:53,v:-.1,back:.35,wide:1.2})});

// Pouch of trapped air slung between the mandibles and the throat.
part('gular',[158,62],()=>{
 const d=smooth([[148,56],[160,58],[176,66],[188,76],[191,84],[182,89],[168,88],[155,80],[147,68]]);
 let s=fill(smooth([[150,60],[172,66],[188,80],[176,80],[160,74]]),C.teal)+fill(smooth([[150,72],[164,84],[184,90],[186,96],[150,96]]),C.iceDD);
 s+=bubbles([[164,71,3.4],[173,77,2.7],[157,67,2],[181,82,2],[168,83,1.7],[161,79,1.5],[177,84,1.2]],C.tealL,1);
 if(lod()){reseed(77);for(let i=0;i<26;i++)s+=bubbles([[rnd(150,187),rnd(62,88),rnd(.35,1)]],C.tealL,.9)}
 for(let i=0;i<5;i++){const x=154+i*8;s+=line(smooth([[x,56+i*4],[x+3+i*.6,70+i*3],[x-3,88+i*1.5]],false),C.hide,lod()?1.5:2.2);
  s+=line(smooth([[x-.7,56+i*4],[x+2.2+i*.6,70+i*3],[x-3.8,88+i*1.5]],false),lod()?C.iceL:C.ribL,lod()?.4:.8);
  if(lod())for(let j=0;j<4;j++)s+=line(smooth([[x+1+j*1.7,58+i*4+j],[x+4+j*1.6,71+i*3],[x-1+j*1.7,87+i*1.2]],false),j%2?C.tealD:C.iceD,.32)}
 return form(d,C.tealD,s,{w:2.6,rim:C.iceL})},true);

// Split mandible: two bone rails with glacier ice jammed in the fissure.
const mandible=(far)=>{
 const o=far?[5,-5]:[0,0],m=p=>p.map(([x,y])=>[x+o[0],y+o[1]]);
 const c=far?{b:C.ivoryD,l:C.ivory,d:C.ivoryDD}:{b:C.ivory,l:C.ivoryL,d:C.ivoryD};
 let s='';
 // teeth sit behind the upper rail
 const teeth=[[175,66,3.6,8],[182,69.5,3.2,7],[188.5,72.5,3.4,8.5],[195,75.5,2.9,6.5],[201,77.5,3.4,10]];
 for(const [i,[x,y,w,h]] of teeth.entries())if(!far||i%2===0){const d=poly(m([[x-w*.9,y+3],[x-w*.5,y-h*.4],[x+1.4,y-h],[x+w*.85,y-h*.3],[x+w,y+4]]));
  let k=fill(poly(m([[x+.4,y+4],[x+.8,y-h*.3],[x+1.4,y-h],[x+w*1.2,y-h*.3],[x+w*1.2,y+4]])),c.d);
  if(lod())k+=line(smooth(m([[x-w*.3,y+2],[x-w*.1,y-h*.4],[x+1.1,y-h*.9]]),false),C.ivoryL,.4)+line(smooth(m([[x-w*.7,y+1],[x,y-.4],[x+w,y+1.6]]),false),C.ivoryDD,.35)+line(smooth(m([[x-w*.7,y-1],[x,y-2.2],[x+w,y-.3]]),false),c.d,.35);
  s+=form(d,c.l,k,{w:1.9,rim:C.ivoryL})}
 // lower rail
 const low=smooth(m([[153,60],[159,69],[171,78],[186,85],[199,88],[205,86],[199,82],[186,78],[173,70],[163,60]]));
 let k=fill(smooth(m([[153,66],[170,80],[190,88],[206,90],[180,92],[150,76]])),c.d);
 if(lod())for(let i=0;i<9;i++){const t=i/9;k+=line(smooth(m([[158+42*t,63+20*t],[161+42*t,67+19*t],[161+41*t,72+17*t]]),false),i%2?c.d:C.ivoryDD,.33)+line(smooth(m([[159+42*t,64+20*t],[165+40*t,69+17.6*t]]),false),C.ivoryL,.4)}
 s+=form(low,c.b,k,{w:2.8,rim:c.l});
 // ice in the fissure
 const ice=smooth(m([[162,60],[176,67],[190,74],[202,80],[199,83.5],[186,79],[173,72]]));
 k=fill(smooth(m([[162,60],[178,67],[200,78],[186,75.5],[172,69]])),C.iceW);
 k+=bubbles(m([[172,68.4],[180,72.6],[187,76.4],[193.5,79]]).map((p,i)=>[...p,[1.5,1.9,1.3,1.6][i]]),C.iceW);
 if(lod()){reseed(5);for(let i=0;i<16;i++){const t=rnd();k+=bubbles([[165+34*t+o[0],64.5+17*t+rnd(-1.6,1.6)+o[1],rnd(.25,.65)]])}for(let i=0;i<8;i++){const t=i/8;k+=line(poly(m([[165+34*t,61+17*t],[167+34*t,64+17*t],[166+34*t,68+16*t]]),false),i%2?C.iceDD:C.iceW,.35)}}
 s+=form(ice,far?C.iceD:C.ice,k,{w:1.8,rim:C.iceL});
 // upper rail, forking away at the chin
 const up=poly(m([[150,54],[158,50],[164,57],[172,62.5],[183,67],[194,72],[203,75],[209,74],[211,79],[206,83.5],[200,80.5],[190,76],[178,71],[168,67],[158,63]]));
 k=fill(poly(m([[150,54],[158,50],[164,57],[183,67],[209,74],[196,74.5],[180,68.5],[166,62]])),c.l)+fill(poly(m([[156,64],[168,65],[190,74],[212,81],[200,86],[170,72]])),c.d);
 if(lod()){for(let i=0;i<13;i++){const t=i/13;k+=line(poly(m([[161+44*t,56.5+18*t],[162.6+44*t,59+18.4*t],[161.6+44*t,61+18.6*t]]),false),i%3?c.d:C.ivoryDD,.36)}
  k+=line(smooth(m([[155,55],[166,61.5],[182,69],[200,76.5],[208,79]]),false),C.ivoryDD,.4)+line(smooth(m([[156,57],[166,63.3],[182,70.4],[200,78]]),false),C.ivoryL,.35);
  for(const [x,y] of m([[170,63.6],[178,67],[186,70.6],[194,74]]))k+=`<circle cx="${x}" cy="${y}" r=".75" fill="${C.ivoryDD}"/><circle cx="${x-.2}" cy="${y-.2}" r=".35" fill="${INK}"/>`;
  k+=line(poly(m([[203,75],[204.5,77.5],[203.4,79],[205,81.5]]),false),INK,.4)}
 else k+=line(poly(m([[203,75],[204.5,78],[204,82]]),false),C.ivoryDD,1);
 if(lod()){k+=form(smooth(m([[205.4,76],[208.4,75.6],[209.6,78.6],[207.4,81],[205.6,79.4]])),C.ivoryDD,fill(smooth(m([[206.4,77],[208.2,76.8],[208.6,78.8],[207,79.8]])),C.ice)+bubbles(m([[207.4,78,.5]])),{w:.7,rim:C.ivoryL});
  for(let i=0;i<7;i++)k+=line(smooth(m([[196+i*1.3,74+i*.2],[196.8+i*1.2,76.4+i*.3],[196+i*1.2,79+i*.4]]),false),i%2?C.ivoryL:c.d,.3)}
 s+=form(up,c.b,k,{w:2.8,rim:C.ivoryL});
 // hinge boss
 if(!far){k=fill(smooth([[151,60],[156,66],[166,66],[166,72],[148,70]]),C.ivoryD);const h=smooth([[151,51],[158,48.5],[165,52],[167,59],[162,65],[154,65],[149.5,59]]);
  k+=line(smooth([[153,55],[158,52],[163,56],[162,61],[156,62]]),lod()?C.ivoryDD:C.ivoryD,lod()?.5:1.2)+`<circle cx="158" cy="57" r="${lod()?2:2.2}" fill="${INK}"/><circle cx="157.4" cy="56.4" r="1.1" fill="${C.teal}"/>`;
  if(lod())for(let i=0;i<14;i++){const a=i*.449;k+=line(poly([[158+3*Math.cos(a),57+3*Math.sin(a)],[158+(5.6+i%3)*Math.cos(a+.12),57+(5.6+i%3)*Math.sin(a+.12)]],false),i%2?C.ivoryD:C.ivoryL,.4)}
  s+=form(h,C.ivory,k,{w:2.4,rim:C.ivoryL})}
 return s};
const gape=(deg,q)=>`<g transform="rotate(${deg} 158 57)">${q}</g>`;
part('jaw_far',[158,57],()=>gape(6,mandible(true)),true);
part('jaw',[158,57],()=>gape(11,mandible(false)),true);

part('maw',[158,54],()=>{
 const d=smooth([[152,46],[176,54],[206,58],[208,64],[202,74],[188,72],[172,66],[158,62]]);
 let s=fill(smooth([[152,48],[170,55],[178,61],[170,64],[156,60]]),C.mawD);
 // lit gullet and tongue
 s+=fill(smooth([[154,50],[166,54],[172,59],[164,62],[155,58]]),C.tealD)+fill(smooth([[155,52],[163,55],[167,58.5],[161,60],[156,57]]),C.teal)+fill(smooth([[156,53.5],[161,56],[162,58],[158,57.5]]),C.tealL);
 const t=smooth([[164,62],[176,63],[190,67],[200,70.5],[203,74],[194,74],[180,70],[168,67]]);
 let k=line(smooth([[166,64],[180,66.6],[199,72.4]],false),C.mawD,lod()?.5:1)+line(smooth([[166,62.6],[180,64.6],[196,69.6]],false),'#ec8fc4',lod()?.5:.9);
 if(lod())for(let i=0;i<14;i++){const u=i/14;k+=line(smooth([[167+31*u,62.7+7*u],[168.6+31*u,65+7.4*u],[167+31*u,68+6*u]],false),i%2?C.maw:'#d871b0',.35)}
 s+=form(t,C.mawL,k,{w:1.6,rim:'#ec8fc4'});
 for(let i=0;i<(lod()?11:4);i++){const x=lod()?172+i*3:174+i*8;s+=line(smooth([[x,52],[x+2,57.5],[x-.6,62]],false),i%2?C.mawL:C.mawD,lod()?.45:1.3)}
 return form(d,C.maw,s,{w:2.4,rim:C.mawL})},true);

part('skull',[148,48],()=>{
 let s='';
 // upper teeth behind the lip
 const T=[[172,60,3,6],[178,60,3.4,9.5],[185,59.5,3,6.5],[191,59.5,3.4,8],[197.5,60,2.8,5.5],[204,61,4.2,15],[212,62,3.2,8],[218,62,2.7,6]];
 for(const [x,y,w,h] of T){let k=fill(poly([[x+.3,y-3],[x+.2,y+h*.5],[x-1,y+h],[x+w*1.2,y+h*.3],[x+w*1.2,y-3]]),C.ivoryD);
  if(lod()){k+=line(smooth([[x-w*.45,y],[x-w*.4,y+h*.5],[x-1,y+h*.92]],false),'#fff',.45)+line(smooth([[x+w*.5,y],[x+w*.3,y+h*.45]],false),C.ivoryDD,.35);for(let i=0;i<3;i++)k+=line(smooth([[x-w,y+h*(.12+.1*i)],[x,y+h*(.2+.1*i)],[x+w,y+h*(.1+.1*i)]],false),i?C.ivory:C.ivoryDD,.33)}
  s+=form(poly([[x-w,y-3],[x-w*.85,y+h*.35],[x-1,y+h],[x+w*.6,y+h*.4],[x+w,y-3]]),C.ivoryL,k,{w:1.9,rim:'#fff'})}
 const d=poly([[132,40],[140,26],[160,24],[186,30],[203,38],[216,43],[224,50],[225,57],[220,63.5],[208,63],[199,60.5],[190,61],[178,62],[169,60.5],[164,54],[156,64],[146,66],[137,58]]);
 let k='';
 // cheek plate, snout bridge and shaded lip
 k+=fill(poly([[186,30],[203,38],[216,43],[224,50],[212,49.5],[199,46],[190,43]]),C.iceL)+fill(poly([[203,38],[216,43],[222,48],[210,45]]),C.iceW);
 k+=fill(poly([[164,56],[176,57],[190,55.5],[204,56.5],[226,57],[222,66],[164,66]]),C.iceD);
 k+=fill(poly([[132,40],[146,42],[158,50],[160,64],[140,68]]),C.iceDD);
 k+=fill(poly([[140,46],[150,45],[157,52],[153,60],[145,59]]),C.iceD)+fill(poly([[141,46.5],[150,45.6],[153,49],[146,50.5]]),C.iceL);
 // recessed orbit under the shelf
 k+=form(poly([[168,38],[180,37],[193,42],[198,48],[190,52.5],[177,53],[169,49]]),C.hideD,'',{w:lod()?.8:1.6,rim:C.iceD});
 k+=fill(poly([[169,49],[177,53],[190,52.5],[198,48],[196,53.6],[186,56],[174,56]]),C.iceL);
 const eye=smooth([[176,43],[184,42.6],[191.5,46.4],[186,50.2],[179,49.6]]);
 let e=fill(smooth([[175,42],[185,41.6],[192,45],[183,45.2]]),C.goldD)+`<ellipse cx="186" cy="46.4" rx="1.7" ry="4" fill="${INK}"/>`;
 if(lod()){for(let i=0;i<22;i++){const a=i*.2856;e+=line(poly([[186+2.1*Math.cos(a),46.4+3.4*Math.sin(a)],[186+6*Math.cos(a),46.4+5*Math.sin(a)]],false),i%2?C.goldD:C.goldL,.3)}e+=`<ellipse cx="186" cy="46.4" rx="1.45" ry="3.6" fill="${INK}"/>`}
 e+=`<circle cx="183.4" cy="45" r="1.15" fill="#fff"/>`;
 k+=form(eye,C.gold,e,{w:lod()?1.1:1.8,rim:C.goldL});
 // nostril and the seam where the snout plate was split
 const nos=()=>form(smooth([[210,50],[213.4,47.6],[218.4,48.8],[219.6,51.8],[216,53.6],[212.6,53]]),C.iceD,fill(smooth([[212.4,51],[214.6,49.4],[218,50.4],[217.4,52.4],[214.4,52.6]]),INK)+fill(smooth([[213.4,52],[216,51.6],[218,52],[215.4,53]]),C.teal)+(lod()?line(smooth([[211.4,50.6],[213.8,48.6],[217.8,49.4]],false),C.iceW,.4)+line(smooth([[212.8,51.2],[214.8,50],[217.4,50.8]],false),C.ribL,.28):''),{w:lod()?.9:1.5});if(!lod())k+=nos();
 k+=line(poly([[200,40],[204,46],[201.5,50],[206,57]],false),INK,lod()?.5:1.3)+line(poly([[201,40.4],[205,46],[202.6,50],[207,57]],false),C.iceW,lod()?.4:.6);
 if(lod()){
  // bridge plates, each frozen over the lip of the one in front
  for(const [x,y,w,h] of [[217,45,8,6],[210.5,42.4,8.6,7],[203.6,39.6,8.8,7.5],[196.4,37.4,8.4,8]]){
   const q=poly([[x-w*.62,y-h*.62],[x+w*.28,y-h*.3],[x+w*.55,y+h*.18],[x+w*.2,y+h*.72],[x-w*.42,y+h*.5],[x-w*.72,y+.4]]);
   let z=fill(poly([[x-w*.62,y-h*.62],[x+w*.28,y-h*.3],[x+w*.5,y+h*.05],[x-w*.3,y-h*.12]]),C.iceW)+fill(poly([[x-w*.5,y+h*.25],[x+w*.45,y+h*.3],[x+w*.2,y+h],[x-w*.5,y+h]]),C.ice);
   for(let i=0;i<4;i++)z+=line(smooth([[x-w*.6+i*1.9,y-h*.5+i*.4],[x-w*.42+i*1.9,y+.2],[x-w*.5+i*1.8,y+h*.6]],false),i%2?C.iceD:C.iceL,.32);
   z+=line(poly([[x-w*.3,y-h*.1],[x+w*.05,y+h*.1],[x-w*.02,y+h*.38]],false),INK,.28);
   k+=form(q,C.iceL,z,{w:.85,rim:C.iceW})}
  // side of the muzzle: rows of pebbled hide showing between ice scales
  for(let row=0;row<2;row++)for(let i=0;i<7;i++){const x=199+i*3.9-row*1.7,y=49.6+row*2.9+i*(row?.16:.3);if(x>222||x<197)continue;if(!row&&x>208&&x<220)continue;
   k+=form(smooth([[x-1.7,y-.5],[x-.2,y-1.3],[x+1.7,y-.4],[x+1.2,y+1.1],[x-1.1,y+1.1]]),row?C.ice:C.iceL,fill(smooth([[x-1.7,y-.5],[x-.2,y-1.3],[x+1,y-.7],[x-.7,y+.1]]),C.iceW),{w:.62})}
  // labial scales gripping the tooth roots
  for(let i=0;i<13;i++){const x=167+i*4.45,y=57.6+(i>7?.5:0)-(i<2?.8:0),h=5.4+(i%3)*.5;
   k+=form(smooth([[x-1.9,y-1.6],[x+.4,y-2.3],[x+2.5,y-1.2],[x+2.2,y+h*.55],[x+.3,y+h*.82],[x-1.8,y+h*.5]]),i%2?C.ice:C.iceD,fill(smooth([[x-1.9,y-1.6],[x+.4,y-2.3],[x+2,y-1],[x-.2,y+.2],[x-1.2,y+h*.4]]),C.iceL)+line(smooth([[x-.3,y+h*.1],[x+.5,y+h*.36],[x,y+h*.7]],false),C.iceDD,.32)+line(smooth([[x+1,y],[x+1.6,y+h*.3]],false),C.iceW,.28),{w:.8})}
  // cheekbone hoar under the socket
  for(let i=0;i<8;i++)k+=fill(poly([[172+i*3.1,52+(i>4?(i-4)*-.5:0)],[174.6+i*3.1,52+(i>4?(i-4)*-.6:0)],[173+i*3.1,55.6-(i%2)]]),i%2?'#fff':C.iceL);
  k+=bubbles([[196,45,1],[199.4,43.2,.7],[193,48.8,.6],[209,55.5,1],[213,57.5,.7],[187,58,.9],[178,59,.7],[171,58,.8]]);
  for(let i=0;i<9;i++)k+=line(smooth([[134+i*2.6,40+i*.9],[139+i*2.4,50+i*.6],[138+i*2.4,66-i*.3]],false),i%2?C.iceDD:C.ice,.36);
  k+=nos();
  k+=line(smooth([[172,41],[180,39.6],[191,43.4]],false),C.ribL,.35)+line(smooth([[171,43],[173,47],[178,51.4],[189,51.4]],false),C.ribD,.4)+line(smooth([[173,42],[175,46.6],[179.6,50.6]],false),C.ribL,.3);
 }
 return s+form(d,C.ice,k,{w:3,rim:C.iceL})},true);

part('crest',[136,21],()=>{let s='';
 // calved towers rising from the rear of the shelf
 s+=crystal([128,26],[142,20],[97,-14],{sd:91,w:2.8,tone:0});
 s+=crystal([138,20],[153,14],[122,-22],{sd:92,w:2.8,tone:1,chip:1});
 s+=crystal([150,16],[164,13],[150,-9],{sd:93,w:2.6,tone:0});
 s+=crystal([163,14],[174,14],[170,-1],{sd:94,w:2.4,tone:1});
 return s});
// The glacial shelf: stratified slab calving at its front lip, icicles under the eave.
part('shelf',[156,34],()=>{
 let s='';
 for(const [x,y,w,h] of [[168,37,2.6,7],[175,36,2,4.5],[187,35.5,2.4,6],[194,36,2.8,10],[201,35,2.2,6.5]]){
  let k=fill(poly([[x,y-3],[x+.3,y+h],[x+w*1.3,y-3]]),C.ice);if(lod())k+=line(poly([[x-w*.5,y-2],[x-.1,y+h*.8]],false),'#fff',.4)+line(poly([[x+w*.45,y-2],[x+.6,y+h*.5]],false),C.iceD,.35)+line(smooth([[x-w,y],[x,y+1],[x+w,y]],false),C.iceD,.3);
  s+=form(poly([[x-w,y-4],[x-w*.55,y+h*.35],[x+.3,y+h],[x+w*.6,y+h*.3],[x+w,y-4]]),C.iceW,k,{w:1.7,rim:'#fff'})}
 const d=poly([[126,34],[128,22],[139,17],[150,18.5],[158,12],[176,12],[184,17],[197,19],[207,26],[209,32],[203,35],[199,38.5],[191,35.5],[184,37.5],[173,37],[164,41],[152,40],[143,47],[133,46]]);
 let k=fill(poly([[126,34],[143,31],[166,29],[190,28],[209,32],[203,40],[126,52]]),C.ice);
 k+=fill(poly([[130,46],[143,39],[166,35.5],[190,33],[209,33],[203,44],[128,52]]),C.iceDD);
 k+=fill(poly([[126,24],[139,16],[150,18],[158,11],[176,11],[184,16],[197,18],[207,25],[192,22.5],[180,21],[172,17],[161,17.5],[153,24],[140,23]]),C.iceW);
 // strata
 const st=[[[126,30],[143,28],[165,25],[188,24],[209,28]],[[126,36],[143,33],[165,30.5],[190,29.5],[209,31.5]]];
 for(const l of st)k+=line(smooth(l,false),INK,lod()?.45:1.2,.9);
 k+=line(poly([[160,17.5],[163,25],[160,31],[164,38]],false),INK,lod()?.5:1.2)+line(poly([[184,21],[182,27],[186,33]],false),INK,lod()?.45:1.1);
 k+=bubbles([[149,28.6,1.9],[173,27.5,2.1],[194,26,1.7]]);
 if(lod()){reseed(17);
  for(let i=0;i<9;i++){const y=19+i*2.1,j=rnd(-.5,.5);k+=line(smooth([[126,y+7+j],[143,y+4-j],[160,y+1.4],[176,y+1+j],[192,y+1.2],[210,y+4.6-j]],false),[C.iceD,C.iceW,C.iceDD,C.iceL][i%4],.4,.95)}
  for(let i=0;i<20;i++){const x=128+i*4,y=rnd(24,34);k+=line(poly([[x,y],[x+rnd(1,3),y+rnd(2,4)],[x+rnd(-1,2),y+rnd(5,8)]],false),i%2?C.iceDD:C.iceW,.36)}
  for(let i=0;i<30;i++)k+=bubbles([[rnd(130,205),rnd(23,36),rnd(.25,.7)]]);
  for(let i=0;i<14;i++){const x=130+i*5.6;k+=fill(poly([[x,14+rnd(4,9)],[x+2.4,13.6+rnd(6,8)],[x+1.4,19+rnd(3,5)]]),i%2?'#fff':C.iceL)}}
 return s+form(d,C.iceL,k,{w:3,rim:'#fff'})},true);

part('loop',[80,156],()=>{const t=loopT;
 return form(t.outline(0,1,.3,.6),C.hideD,flank(t,-.03,1.03,{ribs:8,sd:61,scute:8,lean:-.02}))
 +wedges(t,0,.95,[.5,.4,.66,.45,.7],{sd:62,v:-.3,back:-.25,wide:1.25,tone:i=>i%2,chips:[3]})});
const flankCut=.72;
part('coil',[110,174],()=>{const t=coilT;
 return form(t.outline(0,flankCut-.01,.35,.1),C.hideD,flank(t,-.04,flankCut+.08,{ribs:5,sd:71,scute:7,lean:-.018}))
 +wedges(t,-.015,.68,[.62,.74,.5,.66],{sd:72,v:-.3,back:-.25,wide:1.2,tone:i=>i%2,chips:[1]})});
part('flank',[176,164],()=>{const t=coilT;
 return form(t.outline(flankCut-.05,1,.2,.6),C.hideD,flank(t,flankCut-.08,1.04,{ribs:4,sd:81,scute:5,lean:-.02}))
 +wedges(t,.70,.98,[.5,.62,.45],{sd:82,v:-.05,back:-.25,wide:1.3,tone:i=>i%2,chips:[1]})},true);

const scuteTail=(a,b,n,sd,h)=>{const t=tailT;
 return form(t.outline(a,b,.4,.4),C.hideD,flank(t,a-.04,b+.05,{ribs:n,sd,scute:n,bv:.3}))
 +wedges(t,a,b,h,{sd:sd+1,v:-.05,back:-.35,wide:1.35,tone:i=>i%2,w:2.2})};
part('tail',[106,175],()=>scuteTail(.02,.42,4,91,[.3,.45]));
part('tail_mid',[140,179],()=>scuteTail(.36,.72,4,95,[.45,.6]),true);
part('tail_tip',[172,173],()=>scuteTail(.66,.98,4,99,[.7,.9]),true);
// Fan: long ice blades on ivory spurs with a frost web between them.
const blade=(root,tip,w,sd,o={})=>{const u=V.n(V.sub(tip,root)),p=V.perp(u),L=V.len(V.sub(tip,root));
 // dark rib running up inside the clear blade
 const q=(k,v)=>V.add(V.add(root,u,L*k),p,v);
 return crystal(V.add(root,p,-w),V.add(root,p,w),tip,{sd,w:2.8,sh:.6,wide:1.3,tone:2,ghost:false,...o})
 +form(smooth([q(-.02,-w*.62),q(.2,-w*.5),q(.5,-.2),q(.2,w*.5),q(-.02,w*.62)]),C.rib,fill(smooth([q(-.02,-w*.7),q(.2,-w*.6),q(.48,-.2),q(.2,-w*.05),q(-.02,-w*.1)]),C.ribL)+(lod()?[0,1,2,3,4].map(i=>line(smooth([q(.02+.08*i,-w*.55),q(.06+.08*i,0),q(.02+.08*i,w*.55)],false),i%2?C.bellyL:C.hideD,.34)).join(''):''),{w:lod()?.9:1.6,rim:C.ribL})};
const web=(a,b,c,dip=.26)=>{let k=fill(smooth([a,lerp(a,b,.4),lerp(a,b,.8),lerp(a,c,.5)]),C.teal);
 const M=V.add(lerp(b,c,.5),V.sub(a,lerp(b,c,.5)),dip),n=lod()?7:3;
 for(let i=1;i<n;i++){const e=lerp(b,c,i/n),st=[a,V.add(lerp(a,e,.5),V.perp(V.n(V.sub(e,a))),i%2?1:-1),e];k+=line(smooth(st,false),i%2?C.tealL:C.iceDD,lod()?.5:1.1);
  if(lod()&&i%2)for(let q=0;q<5;q++){const o=lerp(a,e,.32+.14*q),u=V.n(V.sub(e,a)),p=V.perp(u),L=1+q*.45;for(const g of [-1,1])k+=line(poly([o,V.add(V.add(o,u,L),p,g*L)],false),i%2?C.tealL:C.iceDD,.3)}}
 return form(smooth([a,lerp(a,b,.6),b,M,c,lerp(a,c,.6)]),C.tealD,k,{w:2,rim:C.teal})};
part('fan_top',[206,149],()=>web([206,149],[197,112],[214,106])+web([206,149],[214,106],[230,114])+blade([205,148],[193,100],4.2,111)+blade([207,147],[215,92],4.6,112,{chip:0}),true);
part('fan_low',[210,151],()=>web([210,151],[237,140],[233,158])+blade([211,153],[229,168],3.6,113,{sh:.5}),true);
const mid=worn=>(worn?'':web([208,149],[229,116],[238,134]))+blade([208,148],worn?[219,127]:[232,104],worn?4.8:4.4,worn?116:115,worn?{chip:1,sh:.85}:{})+blade([210,151],worn?[233,142]:[242,135],4,118,worn?{chip:1,sh:.7}:{});
part('fan_mid',[208,150],()=>mid(false)+knuckle(),true);
part('fan_worn',[208,150],()=>mid(true)+knuckle());
// Armoured fan root: pointed scutes, each gripping one blade, lapped by a larger one.
function knuckle(){
 const scute=(o,t,w,n,tone)=>{const u=V.n(V.sub(t,o)),p=V.perp(u),L=V.len(V.sub(t,o)),q=(k,v)=>V.add(V.add(o,u,L*k),p,v*w);
  const [a,b,c]=tone?[C.belly,C.bellyL,C.bellyD]:[C.ice,C.iceL,C.iceD];
  let k=fill(poly([q(-.3,0),q(-.3,1.3),q(.6,1.1),q(1,0)]),c)+fill(smooth([q(-.1,-.9),q(.3,-1),q(.72,-.5),q(.5,-.35),q(.1,-.45)]),b);
  if(lod()){for(let i=0;i<n;i++){const z=.16+.7*i/n;k+=line(smooth([q(z-.34,-1.1),q(z-.06,-.62),q(z+.12,0),q(z-.06,.62),q(z-.34,1.1)],false),i%2?C.iceDD:tone?'#fff':C.iceL,.36)}
   k+=line(poly([q(.05,.2),q(.4,.36),q(.34,.62)],false),INK,.3);
   for(const [x,y] of [[.2,-.5],[.45,.28],[.08,.45]])k+=bubbles([[...q(x,y),.55]])}
  k+=line(poly([q(-.2,0),q(.94,0)],false),INK,lod()?.42:1.1);
  return form(smooth([q(-.16,-.62),q(.18,-1),q(.6,-.72),q(1,0),q(.6,.72),q(.18,1),q(-.16,.62)]),a,k,{w:2.1,rim:b})};
 return scute([203,156],[201,138],4.2,5,0)+scute([212,156],[224,150],4,5,0)+scute([207,156],[213,137],4.6,6,0)+scute([200,163],[211.5,147.5],6,7,1)}
// Ice buckle that pins the tail root under the coil.
part('cuff',[104,176],()=>{const d=poly([[90,164],[98,158],[111,159],[118,166],[117,177],[110,185],[97,185],[90,177]]);
 let k=fill(poly([[88,166],[97,160],[111,161],[116,166],[104,166],[95,171],[93,182],[86,180]]),C.iceW)+fill(poly([[119,170],[119,190],[96,190],[108,182],[112,170]]),C.iceD);
 k+=line(poly([[88,166],[95,171],[93,182]],false),INK,il()*.8)+line(poly([[95,171],[104,166],[116,166]],false),INK,il()*.8);
 k+=bubbles([[103,174,2.4],[108,179,1.6],[100,181,1.4]]);
 if(lod())for(let i=0;i<9;i++)k+=line(poly([[96+i*2.4,169],[98+i*2,176],[96+i*2.2,187]],false),i%2?C.iceDD:C.iceW,.4);
 return form(d,C.ice,k,{w:2.8,rim:C.iceW})});

export const order=['back','breast','spines','neck','throat','gular','jaw_far','maw','jaw','crest','skull','shelf','loop','coil','flank','tail_tip','tail_mid','tail','fan_low','fan_top','fan_mid','cuff'];
export {parts,setLod};
