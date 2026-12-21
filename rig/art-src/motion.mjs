export const limbs={boot_near:['thigh_near','shin_near'],boot_far:['thigh_far','shin_far'],fist_far:['arm_far','ulna_far'],fist_near:['arm_near','ulna_near']};
export const motion={cuirass:[1,2,3]},prepare={cuirass:-3,skull:-3},stage={};
export const points={ankle:[164,187],knuckles:[214,187],chin:[171,80],corePlate:[163,111]};
export const colossal=[{at:1,point:'ankle',pattern:'quake',label:'HEEL'},{at:.75,point:'knuckles',pattern:'sweep',label:'KNUCKLES'},{at:.5,point:'chin',omit:['arm_far','cuirass','door','heart','core','cage','arm_near','pelvis'],pattern:'gaze',label:'GAZE'},{at:.2,point:'corePlate',omit:['arm_far','crown','jaw','skull','brow'],swap:{door:'door_torn'},pattern:'pulse',label:'HEART'}];
