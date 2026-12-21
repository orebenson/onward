import {createRequire} from "node:module";import {writeFileSync} from "node:fs";
const {chromium}=createRequire("/opt/node22/lib/node_modules/")("playwright");
const INK="#121114",CY=240,H=480;
const P=(d,f,w=14,x="")=>`<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" ${x}/>`;
const F=(d,f,o=1)=>`<path d="${d}" fill="${f}" opacity="${o}"/>`;
const L=(d,c=INK,w=6,o=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`;
const C=(x,y,r,f,w=14)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${w?` stroke="${INK}" stroke-width="${w}"`:""}/>`;
const clip=(id,d,s)=>`<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`;
const box=(x,y,w,h)=>`M${x} ${y}h${w}v${h}h${-w}z`;
// grip centre is x=112. x1 = where the guard hides the handle end
function handle(x1,wrap,hi,cord){
  const h=66,t=CY-h/2;let s=P(box(40,t,x1-40,h),wrap);
  s+=F(box(47,t+7,x1-54,13),hi)+F(box(47,t+44,x1-54,15),"#000",.28);
  for(let x=62;x<x1-20;x+=34)s+=L(`M${x} ${t+h-8}L${x+22} ${t+8}`,cord,9);
  return s;
}
const rivet=(x,y,r=11,f="#c9d2de")=>C(x,y,r,f,6)+C(x-3,y-3,r*.32,"#fff",0);
const gem=(x,y,r,a,b,c)=>P(`M${x-r} ${y}L${x} ${y-r}L${x+r} ${y}L${x} ${y+r}z`,a,10)+F(`M${x-r+9} ${y}L${x} ${y-r+9}V${y}z`,b)+F(`M${x} ${y+r-9}L${x+r-9} ${y}H${x}z`,c);

/* 1. Gatebreaker: a castle door, gothic arch and all, edged in steel */
function gate(){
  const W=1300;
  const outer=`M236 92H890C1060 96 1190 160 1286 240C1190 320 1060 384 890 388H236z`;
  const inner=`M262 134H880C1020 138 1110 176 1190 240C1110 304 1020 342 880 346H262z`;
  let s=handle(210,"#5b2f2a","#8a4a3a","#e0a24a");
  s+=C(38,CY,31,"#e8a63c")+C(38,CY,10,INK,0)+L(`M20 ${CY-8}A20 20 0 0 1 40 ${CY-20}`,"#fff0b0",6);
  s+=P(outer,"#8f9db2");
  s+=clip("g1",outer,F("M236 99H890C1050 103 1175 160 1276 240H1190C1110 170 1010 134 880 126H236z","#dfe8f2")+F("M236 381H890C1050 377 1175 320 1276 240H1190C1110 310 1010 346 880 350H236z","#5d6a82")+
    [[1010,1]].map(([x])=>L(`M${x} 352l26 -22`,"#c8d3e2",7)).join("")+L(outer,INK,14));
  // planks
  const cols=["#b9713c","#a6602f","#965329","#7c4222"];
  s+=P(inner,"#a6602f",10);
  s+=clip("g2",inner,cols.map((c,i)=>F(box(255,134+53*i,960,53),c)).join("")+
    F(box(255,137,960,11),"#e09a58")+[187,240,293].map(y=>L(`M255 ${y}H1200`,"#3a1c14",7)+L(`M255 ${y+7}H1200`,"#d08a4c",4,.75)).join("")+
    [[430,166,70],[640,214,80],[905,268,60],[440,268,60],[610,322,90],[860,164,60]].map(([x,y,l])=>L(`M${x} ${y}q${l/2} -10 ${l} 0`,"#5c2e1a",5)+L(`M${x+12} ${y+11}h${l*.5}`,"#5c2e1a",4)).join("")+L(inner,INK,10));
  // hinge straps with spear ends
  for(const x of [368,820]){
    s+=P(`M${x-24} 86H${x+24}V394H${x-24}z`,"#4a5468",12)+F(box(x-18,92,14,296),"#8c9ab0")+F(box(x+8,92,10,296),"#2f3747");
    for(const y of [116,240,364])s+=rivet(x,y,12);
  }
  // lion-less ring knocker
  s+=C(594,CY,60,"none",26)+`<circle cx="594" cy="${CY}" r="60" fill="none" stroke="#e8a63c" stroke-width="13"/>`+L(`M546 ${CY-36}A60 60 0 0 1 594 ${CY-60}`,"#fff0b0",6);
  s+=P(`M516 206H556L572 ${CY}L556 274H516L500 ${CY}z`,"#4a5468",10)+F(`M518 212H550L558 226H514z`,"#8c9ab0")+rivet(534,CY,13,"#e8a63c");
  // lit, barred window
  const win=`M930 176H1010C1054 188 1082 208 1112 240C1082 272 1054 292 1010 304H930z`;
  s+=P(win,"#4a5468",10)+P(`M948 194H1006C1038 204 1062 218 1084 240C1062 262 1038 276 1006 286H948z`,"#ff9d2e",8)+F(`M952 198H1004C1034 207 1056 220 1072 234H952z`,"#ffe27a");
  s+=[980,1020].map(x=>L(`M${x} 190V290`,INK,12)).join("")+L(`M948 240H1084`,INK,12);
  // guard: stone lintel with chain bolts
  s+=P(`M196 62L262 50L276 ${CY}L262 430L196 418L182 ${CY}z`,"#77808f",14)+F(`M202 70L254 61L262 150L196 150z`,"#aab4c2")+F(`M192 300L266 300L256 421L202 411z`,"#565e6d")+L("M190 150H268M188 330H269",INK,7);
  s+=P(`M192 196H266V284H192z`,"#e8a63c",10)+F(box(198,202,62,13),"#ffe08a")+C(229,232,13,INK,0)+F("M222 236H236L241 268H217z",INK);
  s+=rivet(229,106,13)+rivet(229,376,13);
  return {W,s};
}
/* 2. Noonfall: a clock tower; both hands point down the blade */
function gear(x,y,r,n,f,hi){
  let d="";for(let i=0;i<n;i++){const a=i*2*Math.PI/n,b=Math.PI/n;const q=(t,k)=>`${(x+k*Math.cos(t)).toFixed(1)} ${(y+k*Math.sin(t)).toFixed(1)}`;
    d+=(i?"L":"M")+q(a-b*.55,r+11)+"L"+q(a+b*.55,r+11)+"L"+q(a+b*.8,r-3)+"L"+q(a+b*1.2,r-3)}
  return P(d+"z",f,8)+`<path d="M${x-r*.62} ${y}A${r*.62} ${r*.62} 0 0 1 ${x} ${y-r*.62}" fill="none" stroke="${hi}" stroke-width="7"/>`+C(x,y,r*.34,"#1d1a38",6);
}
function noon(){
  const W=1300;
  const blade=`M330 128H500L528 108H640L668 132H930L968 84L1056 146L1286 240L1056 334L968 396L930 348H668L640 372H528L500 352H330z`;
  let s=handle(200,"#2b2a5e","#5553a6","#f0b440");
  s+=P(`M10 ${CY}L38 200L66 ${CY}L38 280z`,"#f0b440",12)+F(`M20 ${CY}L38 212L54 ${CY}z`,"#fff0b0");
  s+=P(blade,"#4c58a8");
  s+=clip("n1",blade,F("M330 100H1300V178H330z","#7f8fe0")+F("M330 308H1300V400H330z","#333a7c")+
    F("M330 128H500L528 108H640L668 132H930L968 84L1056 146L1286 240L1240 240L1040 168L972 118L938 152H660L632 128H536L508 148H330z","#dbe5ff")+
    F("M330 352H500L528 372H640L668 348H930L968 396L1056 334L1286 240L1236 240L1040 312L972 362L938 330H660L632 352H536L508 332H330z","#9aa6da")+L(blade,INK,14));
  // machinery slot
  const slot=`M452 176H900L934 ${CY}L900 304H452z`;
  s+=P(slot,"#1d1a38",10)+clip("n2",slot,F(box(440,176,520,16),"#0c0a1c")+gear(522,244,42,10,"#f0b440","#fff0b0")+gear(628,226,34,8,"#d9743a","#ffc08a")+gear(738,246,42,10,"#f0b440","#fff0b0")+gear(842,228,34,8,"#d9743a","#ffc08a"));
  s+=L(slot,"#f0b440",0);
  // sun-shaped sweep at the shoulder of the point
  s+=P(`M962 ${CY}L1000 206L1190 ${CY}L1000 274z`,"#f0b440",9)+F(`M976 ${CY}L1003 215L1160 ${CY}z`,"#fff0b0");
  for(const x of [584])s+=rivet(x,142,11,"#f0b440")+rivet(x,338,11,"#f0b440");
  for(const y of [154,326])for(const x of [710,790,870])s+=L(`M${x} ${y-9}V${y+9}`,INK,8);
  // clock
  s+=P("M196 210L240 84L292 40L306 120z","#f0b440",12)+F("M212 204L250 92L282 60L288 110z","#fff0b0",.8)+P("M196 270L240 396L292 440L306 360z","#c98524",12);
  s+=C(320,CY,140,"#f0b440")+`<path d="M196 ${CY}A124 124 0 0 1 320 116" fill="none" stroke="#fff0b0" stroke-width="11"/><path d="M444 ${CY}A124 124 0 0 1 320 364" fill="none" stroke="#a9651a" stroke-width="13"/>`+C(320,CY,106,"#fff6dc",9)+`<path d="M320 339A99 99 0 0 0 419 ${CY}H404A84 84 0 0 1 320 324z" fill="#dcc79a"/>`;
  for(let i=0;i<12;i++){const a=i*Math.PI/6,k=i%3?78:70;s+=L(`M${320+k*Math.cos(a)} ${CY+k*Math.sin(a)}L${320+92*Math.cos(a)} ${CY+92*Math.sin(a)}`,"#2b2a5e",i%3?7:13)}
  s+=P(`M282 ${CY-9}H366L362 214L408 ${CY}L362 266L366 ${CY+9}H282z`,"#d8344a",7)+C(320,CY,19,"#f0b440",8);
  return {W,s};
}
/* 3. Glacier Tomb: an iceberg with a frozen ordinary sword and one unlucky fish */
function ice(){
  const W=1300;
  const b=`M250 150L330 96L420 124L480 56L566 112L700 78L770 118L850 50L930 116L1060 128L1286 240L1130 330L1010 344L950 396L850 362L700 400L590 366L470 388L380 350L250 330z`;
  let s=handle(210,"#24405e","#4a7ca6","#e9e2cf");
  s+=P("M8 214L40 196L70 214V266L40 284L8 266z","#7be3f5",12)+F("M16 219L40 205L60 217L38 240z","#e9fdff");
  s+=P(b,"#5cc6ea");
  s+=clip("i1",b,
    F("M250 140L330 96L420 124L480 56L566 112L700 78L770 118L850 50L930 116L1060 128L1286 240H1080L900 176L640 186L470 168L250 200z","#a5ebfb")+
    F("M250 300L420 318L620 300L860 326L1060 288L1286 240L1130 330L950 400L700 400L470 390L250 340z","#2f86c4")+
    F("M700 400L760 322L850 362zM470 388L530 312L590 366zM950 396L1000 306L1060 340z","#1f62a0")+
    F("M480 56L566 112L520 172L446 164zM850 50L930 116L880 176L800 178z","#d6f8ff"));
  // hollow holding the trapped sword
  s+=F("M352 200L560 178H820L1010 214L1050 244L960 288L700 306L430 296L340 256z","#2a78b8",.75);
  s+=P(`M392 224H474V256H392z`,"#b23a48",8)+L(`M414 250l12 -20M440 250l12 -20`,"#ffd0a0",6)+C(384,CY,17,"#ffc34a",8)+P(`M474 186H504V294H474z`,"#ffc34a",8)+F(box(480,192,8,96),"#fff0b0")+P(`M504 214H770L822 ${CY}L770 266H504z`,"#8fa6bf",8)+F(`M508 218H768L806 ${CY}H508z`,"#eef6ff")+L(`M520 ${CY}H760`,"#50677f",5);
  // fish
  s+=P("M986 240L1030 212L1020 240L1030 268z","#ff8a2a",7)+P("M884 240C904 204 960 204 996 240C960 276 904 276 884 240z","#ff8a2a",7)+F("M896 234C914 212 950 212 978 232z","#ffcf5a")+L("M944 216Q932 240 944 264","#fff4dc",8)+C(910,235,8,"#fff",0)+C(909,235,5,INK,0);
  // facets, cracks, glints and bubbles over everything
  s+=clip("i2",b,L("M330 96L372 170L352 200M700 78L690 150L720 178M1060 128L1050 190L1096 240L1050 288M620 366L640 306M380 350L430 296","#e9fdff",6,.85)+
    L("M560 124L592 150L586 172M1130 330L1098 296L1120 262","#1f62a0",6)+
    F("M560 372L880 118H916L596 384z","#fff",.22)+F("M640 384L940 136H954L664 392z","#fff",.22)+L(b,INK,14));
  // snow caps
  s+=P("M318 104L332 84Q352 78 368 92L420 110L468 56Q482 36 500 54L548 96Q560 112 538 112Q528 138 508 120Q492 150 474 126Q456 154 434 134Q412 146 396 126Q372 134 358 116Q334 126 318 104z","#ffffff",10)+F("M330 104Q346 114 360 106Q380 122 398 114Q414 132 434 122Q456 138 474 114Q492 134 508 108Q526 120 536 106L520 98Q500 116 480 98Q460 124 438 112Q416 120 400 106Q372 108 352 98z","#bfe3f5");
  s+=P("M786 112L836 50Q850 32 868 50L914 98Q924 114 900 112Q886 138 864 116Q844 144 824 118Q800 134 786 112z","#ffffff",10)+F("M804 114Q820 114 828 104Q844 124 862 104Q882 122 896 104L880 92Q862 100 850 90Q838 106 820 98z","#bfe3f5");
  s+=[[850,206,9],[866,184,6],[1090,216,8],[610,340,8],[640,352,5],[1074,196,5]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#e9fdff" stroke="#1f62a0" stroke-width="4"/>`).join("");
  // guard: iron ice-tongs clamping the berg, fur collar
  s+=P("M206 206L236 88L316 40L380 92L336 104L304 92L276 128L270 206z","#46506a",12)+F("M218 200L246 96L312 54L340 76L304 80L262 118L250 200z","#8f9cba");
  s+=P("M206 274L236 392L316 440L380 388L336 376L304 388L276 352L270 274z","#46506a",12)+F("M264 280L270 356L302 400L336 388L352 392L314 426L282 406L250 360z","#2c3348");
  s+=P("M188 178L214 166L226 180L250 164L262 180L290 172L286 204L304 220L290 240L304 262L286 278L290 308L262 300L250 316L226 300L214 314L188 302L194 270L178 252L190 236L178 216L194 204z","#f3ead6",12)+F("M192 274L200 292L214 298L228 288L250 300L264 286L280 294L276 270L240 280z","#c9b592")+L("M214 196l8 16M244 192l4 18M268 202l-6 14","#c9b592",7)+gem(240,240,30,"#7be3f5","#f2feff","#2f86c4");
  return {W,s};
}
const D={gatebreaker:gate(),noonfall:noon(),glacier_tomb:ice()};
const only=process.argv[2];
const br=await chromium.launch();const pg=await br.newPage({viewport:{width:1400,height:560}});
let sheet="";
for(const [id,{W,s}] of Object.entries(D)){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" stroke-linejoin="round" stroke-linecap="round">${s}</svg>`;
  await pg.setContent(`<body style="margin:0;background:transparent">${svg}</body>`);
  await pg.screenshot({path:`${id}.png`,omitBackground:true,clip:{x:0,y:0,width:W,height:H}});
  sheet+=svg.replaceAll('id="','id="'+id).replaceAll('url(#','url(#'+id);
}
await pg.setViewportSize({width:1320,height:1500});
await pg.setContent(`<body style="margin:0;background:#789878">${sheet}</body>`);await pg.screenshot({path:"sheet.png"});
await br.close();
