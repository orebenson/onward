export const limbs={boot_near:['thigh_near','shin_near'],boot_far:['thigh_far','shin_far'],fist_far:['arm_far','ulna_far'],fist_near:['arm_near','ulna_near']};
export const motion={cuirass:[1,2,3],skull:[1,2,4],jaw:[2,2,9],brow:[1,1,3],heart:[3,4,6],arm_far:[1,5,-9],ulna_far:[1,-4,-8],fist_far:[1,3,10],arm_near:[1,-5,-6],ulna_near:[1,4,-5],fist_near:[1,3,8],
 thigh_near:[0,6,0],shin_near:[0,-4,0],thigh_far:[0,-6,0],shin_far:[0,4,0]};
export const prepare={cuirass:-3,skull:-4,arm_far:11,ulna_far:9,fist_far:-12,arm_near:5};
export const points={ankle:[164,187],knuckles:[214,187],chin:[171,80],corePlate:[163,111]};
const worn1={boot_near:'boot_worn',shin_near:'shin_worn'},worn2={...worn1,fist_far:'fist_worn',digit_d:'digit_stub',ulna_far:'ulna_worn'};
export const colossal=[
 {at:1,point:'ankle',omit:['crown','jaw','skull','brow','heart','core','cage'],pattern:'quake',label:'HEEL'},
 {at:.75,point:'knuckles',swap:worn1,omit:['crown','jaw','skull','brow','heart','core','cage'],pattern:'sweep',label:'KNUCKLES'},
 {at:.5,point:'chin',swap:worn2,omit:['arm_far','arm_near','cuirass','door','heart','core','cage','pelvis','thigh_near','thigh_far','shin_near','shin_far','boot_near','boot_far'],pattern:'gaze',label:'GAZE'},
 {at:.2,point:'corePlate',swap:{...worn2,jaw:'jaw_worn',door:'door_torn'},omit:['arm_far','crown','jaw','skull','brow','thigh_near','thigh_far','shin_near','shin_far','boot_near','boot_far'],pattern:'pulse',label:'HEART'}];
// Fingers fold behind the knuckle guard; the thumb closes over them.
const clench=k=>({digit_a:[70*k,3*k,2*k],digit_b:[70*k,2*k,2*k],digit_c:[70*k,1*k,2*k],digit_d:[70*k,0,2*k],thumb:[-24*k,2*k,2*k]});
const splay=k=>({digit_a:[16*k],digit_b:[6*k],digit_c:[-6*k],digit_d:[-16*k],thumb:[22*k]});
const pound=[
 [0,{}],
 [.34,{...clench(.6),fist_far:[-6,-3,-12,0,1],cuirass:[-3],pelvis:[-2,-4,0]}],
 [.74,{...clench(1),fist_far:[-16,-5,-21,0,1],cuirass:[-8],pelvis:[-4,-9,-2],fist_near:[0,2,0]}],
 [1,{...clench(1),fist_far:[5,8,8,0,1],cuirass:[6],pelvis:[4,6,5]}],
 [1.3,{...clench(1),fist_far:[8,8,9,0,1],cuirass:[8],pelvis:[5,7,7]}],
 [1.65,{...clench(.5),fist_far:[-5,3,-5],cuirass:[2],pelvis:[1,2,2]}],[2,{}]];
export const stage={
 contact:{ankle:'boot_near',knuckles:'digit_d',chin:'jaw',corePlate:'heart'},
 eye:['skull',[153.4,50.4]],core:['core',[150,102]],
 seams:[['shin_near',[141,172]],['shin_near',[140,146]],['fist_far',[200,157]],['ulna_far',[193,112]],['jaw',[141,64]],['skull',[158,71]],['cuirass',[128,68]],['cuirass',[160,68]]],
 lands:{STOMP:1,QUAKE:1,FIST:1,SWEEP:1,COMBO:1,CRUSH:1,'DELAYED FIST':1},
 idle:[
  ['breath',{pelvis:[0,0,1.2],cuirass:[.6,0,-.7],door:[-.7,0,0]}],
  ['lag',{skull:[1.1,0,.4],jaw:[1.6],heart:[3],digit_a:[2.4],digit_b:[-1.8],digit_c:[2],digit_d:[-2.4],thumb:[2],fist_near:[1.5,0,0]}],
  ['beat',{core:[0,0,0,.13],cage:[0,0,0,.03],heart:[0,0,.6]}],
  ['blink',{brow:[3,0,4]}]],
 flinch:{pelvis:[-1,-2,1.4],cuirass:[-2.5],skull:[-4,-1,0],jaw:[6],brow:[3,0,2],heart:[9],fist_far:[-4,-1.5,-.8],boot_near:[-2,-.8,-.6],digit_d:[-7],digit_c:[-4]},
 // One stagger serves every framing: the hips give, the hand loses the road, the jaw hangs and the heart swings on its chains.
 stagger:[[0,{}],
  [.16,{...splay(1.2),pelvis:[-2,-9,3],cuirass:[-3.5],skull:[-7,-1,-1],jaw:[13],brow:[-5,0,-1.5],fist_far:[-24,-9,-14],fist_near:[12,-6,-8],heart:[24],core:[0,0,0,-.3],door:[-5,-3,0],boot_near:[-9,-5,-5],boot_far:[0,-5,0]}],
  [.38,{...splay(.6),pelvis:[2,3,8],cuirass:[2.5],skull:[5,1,1],jaw:[7],brow:[5,0,4],fist_far:[7,4,0],fist_near:[0,2,0],heart:[-20],core:[0,0,0,.1],door:[3,0,0],boot_near:[0,-2,0]}],
  [.66,{pelvis:[-1,-2,4],cuirass:[-1],skull:[-2,0,0],jaw:[4],fist_far:[-4,1,-2],heart:[10],boot_near:[0,-1,0]}],
  [1,{}]],
 enter:[
  // wakes: the greaves take the load, the heel lifts and plants
  [[0,{pelvis:[7,4,17],cuirass:[8],fist_far:[0,2,0]}],[.42,{pelvis:[2,2,10],cuirass:[3],boot_near:[-9,-3,-7]}],[.62,{pelvis:[0,0,2]}],[.72,{pelvis:[1,1,5]}],[1,{}]],
  // the cracked heel gives and the hand drops to take the weight
  [[0,{...splay(1),pelvis:[-3,-6,2],cuirass:[-5],fist_far:[-14,-5,-26]}],[.4,{...splay(.5),pelvis:[5,4,9],cuirass:[6],fist_far:[6,2,0]}],[.6,{...clench(.35),pelvis:[2,2,5],cuirass:[3],fist_far:[-3,1,-1]}],[1,{}]],
  // the head is dragged down into reach, then the eyes open
  [[0,{skull:[-14,-5,-13],jaw:[12],brow:[6,0,6]}],[.36,{skull:[6,2,3],jaw:[10],brow:[6,0,6]}],[.6,{skull:[-2,0,0],jaw:[2],brow:[5,0,5]}],[.8,{brow:[-3,0,-1]}],[1,{}]],
  // the torn breastplate swings and the reliquary drops to the end of its chains
  [[0,{cuirass:[-5],door:[24,9,-4],heart:[0,-6,-15],core:[0,0,0,-.5]}],[.4,{cuirass:[3],door:[-8,-2,0],heart:[17,0,3],core:[0,0,0,.35]}],[.68,{door:[3,0,0],heart:[-10],core:[0,0,0,-.1]}],[1,{}]]],
 // The knees go, the body drops on the frame at .96 s, then the head follows.
 collapse:[[0,{}],
  [.15,{...splay(1),pelvis:[-5,-9,-2],cuirass:[-8],skull:[-15,-2,-2],jaw:[18],brow:[-5,0,-1],fist_far:[-20,-6,-18],fist_near:[14,-5,-10],heart:[24],core:[0,0,0,.6]}],
  [.34,{...splay(1),pelvis:[3,2,12],cuirass:[4],skull:[4,0,0],jaw:[12],fist_far:[4,6,0],fist_near:[0,-4,0],heart:[-14],core:[0,0,0,.2],crown:[-4,-2,0]}],
  [.533,{...splay(1),pelvis:[7,8,37],cuirass:[13],skull:[14,3,4],jaw:[24],brow:[6,0,6],crown:[9,5,1],fist_far:[-8,12,-1],fist_near:[0,-12,3],boot_near:[0,4,0],boot_far:[0,-6,0],heart:[20],core:[0,0,0,-.35],door:[16,4,4]}],
  [.6,{...splay(1),pelvis:[5,8,33],cuirass:[10],skull:[6,2,2],jaw:[20],brow:[6,0,6],crown:[13,8,3],fist_far:[-8,12,-1],fist_near:[0,-12,3],boot_near:[0,4,0],boot_far:[0,-6,0],heart:[-9],core:[0,0,0,-.5],door:[22,5,7]}],
  [.72,{...splay(1.1),pelvis:[7,8,38],cuirass:[15],skull:[20,4,6],jaw:[8],brow:[6,0,6],crown:[24,14,9],fist_far:[-10,12,-1],fist_near:[0,-13,3],boot_near:[0,4,0],boot_far:[0,-6,0],heart:[-14],core:[0,0,0,-.6],door:[26,6,9]}],
  [1,{...splay(1.1),pelvis:[7,8,38],cuirass:[15.5],skull:[21,4,6],jaw:[7],brow:[6,0,6],crown:[27,16,11],fist_far:[-10,12,-1],fist_near:[0,-13,3],boot_near:[0,4,0],boot_far:[0,-6,0],heart:[-15],core:[0,0,0,-.6],door:[27,6,9]}]],
 moves:{
  STOMP:[[0,{}],
   [.32,{pelvis:[-2,-5,4],cuirass:[-3],boot_near:[5,-1,-2]}],
   [.76,{pelvis:[-3,3,-3],cuirass:[-6],boot_near:[-15,7,-30,0,1]}],
   [1,{pelvis:[4,13,7],cuirass:[6],boot_near:[0,4,0,0,1],boot_far:[0,2,0]}],
   [1.3,{pelvis:[5,15,11],cuirass:[8],boot_near:[0,4,0,0,1],boot_far:[0,2,0]}],
   [1.68,{pelvis:[1,5,2],boot_near:[-7,5,-9]}],[2,{}]],
  QUAKE:[[0,{}],
   [.36,{pelvis:[0,8,5],cuirass:[1],boot_near:[7,8,-3,0,1]}],
   [.76,{pelvis:[-2,8,-4],cuirass:[-6],boot_near:[21,5,-17,0,1]}],
   [1,{pelvis:[5,14,9],cuirass:[7],boot_near:[0,4,0,0,1]}],
   [1.26,{pelvis:[6,16,14],cuirass:[9],boot_near:[0,4,0,0,1]}],
   [1.64,{pelvis:[1,5,3],cuirass:[1],boot_near:[-6,4,-8]}],[2,{}]],
  FIST:[[0,{}],
   [.3,{...clench(.5),pelvis:[-2,-5,3],cuirass:[-4],fist_far:[6,2,-9]}],
   [.76,{...clench(1),pelvis:[-5,-10,1],cuirass:[-9],fist_far:[-22,-30,-30,0,1],boot_near:[-5,-1,-2]}],
   [1,{...clench(1),pelvis:[5,7,8],cuirass:[8],fist_far:[0,-33,8,0,1]}],
   [1.3,{...clench(1),pelvis:[6,8,10],cuirass:[9],fist_far:[4,-33,9,0,1]}],
   [1.66,{...clench(.4),pelvis:[1,2,3],cuirass:[1],fist_far:[-6,-14,-17]}],[2,{}]],
  SWEEP:[[0,{}],
   [.34,{...clench(.5),pelvis:[-2,-5,2],cuirass:[-3],fist_far:[12,-12,-3]}],
   [.76,{...clench(1),pelvis:[-6,-15,1],cuirass:[-8],fist_far:[30,-16,-7]}],
   [1,{...clench(1),pelvis:[5,10,3],cuirass:[7],fist_far:[-10,6,6,0,1]}],
   [1.14,{...clench(1),pelvis:[8,17,5],cuirass:[10],fist_far:[-30,24,1,0,1]}],
   [1.6,{...splay(.8),pelvis:[2,6,3],cuirass:[3],fist_far:[-8,12,-9]}],[2,{}]],
  COMBO:pound,
  'EYE BEAM':[[0,{}],
   [.34,{skull:[-7,-2,-1],brow:[2,0,2],jaw:[4]}],
   [.76,{skull:[-6,-3,-1],brow:[4,1,5.4],jaw:[-2]}],
   [1,{skull:[4,2,0],brow:[2,0,3],jaw:[12],crown:[-1,0,-.6]}],
   [1.3,{skull:[5,2,0],brow:[2,0,3.2],jaw:[13]}],
   [1.65,{skull:[-3,0,0],brow:[-2,0,-1],jaw:[7]}],[2,{}]],
  CRUSH:[[0,{}],
   [.34,{...splay(.6),fist_far:[40,24,-50],fist_near:[-50,40,-50],skull:[-3],pelvis:[0,3,0]}],
   [.76,{...splay(1),fist_far:[78,52,-88,0,1],fist_near:[-78,58,-76,0,1],skull:[-6,-2,-1],jaw:[8],brow:[3,0,3],pelvis:[0,6,0]}],
   [1,{fist_far:[92,10,-82,0,1],fist_near:[-92,94,-72,0,1],skull:[5,1,1],jaw:[2],brow:[4,0,5],pelvis:[0,14,0]}],
   [1.3,{fist_far:[92,8,-82,0,1],fist_near:[-92,95,-72,0,1],skull:[6,1,2],jaw:[1],brow:[4,0,5],pelvis:[0,14,0]}],
   [1.65,{...splay(.6),fist_far:[60,38,-60],fist_near:[-60,50,-56],skull:[-2],pelvis:[0,6,0]}],[2,{}]],
  CORE:[[0,{}],
   [.34,{heart:[-9,0,-1],core:[0,0,0,-.22],door:[4,1,0],cuirass:[2]}],
   [.76,{heart:[13,0,-3],core:[0,0,0,-.34],cage:[0,0,0,-.05],door:[9,3,0],cuirass:[5]}],
   [1,{heart:[-5,1,4],core:[0,0,0,.38],cage:[0,0,0,.09],door:[-13,-6,0],cuirass:[-4]}],
   [1.25,{heart:[-8,1,3],core:[0,0,0,.28],cage:[0,0,0,.05],door:[-9,-4,0],cuirass:[-3]}],
   [1.6,{heart:[5],core:[0,0,0,-.1],door:[2,0,0]}],[2,{}]],
  'DELAYED FIST':[[0,{}],
   [.3,{...clench(.5),fist_far:[20,8,-40],cuirass:[-2],heart:[7]}],
   [.56,{...clench(1),fist_far:[56,2,-108,0,1],cuirass:[-6],heart:[15],core:[0,0,0,-.2]}],
   [.86,{...clench(1),fist_far:[62,-2,-106,0,1],cuirass:[-8],heart:[18],core:[0,0,0,-.3]}],
   [1,{...clench(1),fist_far:[32,-19,-70,0,1],cuirass:[6],heart:[-9],core:[0,0,0,.25]}],
   [1.3,{...clench(1),fist_far:[30,-20,-68,0,1],cuirass:[7],heart:[-14]}],
   [1.66,{...clench(.4),fist_far:[34,-4,-60],cuirass:[1],heart:[8]}],[2,{}]],
 },
};
