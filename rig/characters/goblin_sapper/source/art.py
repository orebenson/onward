"""Goblin Sapper. A singed goblin hauling a bomb bigger than his head. Everything is in rest-canvas logical units, facing right."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[3]/'tools'))
from vec import *
# palettes: shade, base, light
SKIN=('#4c7a2c','#8ac540','#c6ec72');HIDE=('#4a2a26','#85502f','#c08048');LINEN=('#a8835c','#e2c995','#fff0c8')
IRON=('#20243a','#3f4762','#7585a6');STEEL=('#4a5674','#8da0bd','#dbe8f0');BRASS=('#94501f','#f2ac3c','#fff0a0');RED=('#8a1f30','#d53f3d','#ff8461')
WOOD=('#5e3428','#a2683a','#e0ab64');SOOT=('#1c1b2b','#37364f','#5f6180');BONE=('#b99c78','#f6e6c0','#fffbe8')
parts=[]
def new(name,pivot,parent=None):
    p=Part(name,pivot,parent);parts.append(p);return p
def rivet(p,x,y,r=2.3,pal=BRASS):p.fill(circle(x,y,r+1.1),INK);p.fill(circle(x,y,r),pal[1]);p.fill(circle(x-.6,y-.7,r*.45),pal[2])

# ---- powder keg on the back, leaking a black trickle
p=new('keg',(74,148),'torso')
f=Frame((64,122),(52,168))
p.cel(cat([f(0,-15,1),f(24,-20),f(48,-15,1),f(48,15,1),f(24,20),f(0,15,1)]),WOOD,(5,3),(2.6,2),3.5,S([f(3,-5),f(24,-7),f(45,-5)],WOOD[0],2.2)+S([f(3,6),f(24,8),f(45,6)],WOOD[0],2.2))
for s,w in ((9,18.6),(37,19)):p.cel(poly([f(s,-w),f(s+6,-w-.6),f(s+6,w+.6),f(s,w)]),STEEL,(2,1.6),(1.4,1.2),2.8)
p.cel(ell(*f(0,0),15.5,5.6,14),WOOD,(0,0),(0,0),3.2);p.fill(ell(*f(.4,0),11.6,3.2,14),SOOT[0])
p.cel(cat([f(17,-10,1),f(17,8,1),f(33,8,1),f(33,-10,1)]),RED,(2,2),(1.6,1.4),2.6);p.ln([f(20,-5),f(30,3)],BONE[1],2.8);p.ln([f(20,3),f(30,-5)],BONE[1],2.8)

# ---- wrapped feet with three clawed toes
def foot(name,x,pivot,far):
    p=new(name,pivot);k=SKIN if not far else ('#3c6426','#6fa336','#a3d15a')
    p.cel(cat([(x-9,152,1),(x+10,152,1),(x+10,172),(x+8,180,1),(x-10,180,1),(x-11,166)]),HIDE if not far else ('#3a2122','#683d28','#965f38'),(3,2),(1.8,1.4),3.2)
    p.cel(cat([(x-11,174,1),(x+8,173,1),(x+20,178),(x+26,184),(x+25,188.2,1),(x-13,188.2,1),(x-15,181)]),k,(2.6,2.8),(1.8,1.6),3.5,S([(x+10,181),(x+11,187)],INK,1.9)+S([(x+18,182),(x+18.6,187)],INK,1.9))
    p.cel(poly([(x-13,170),(x+11,169.4),(x+11.6,177),(x-14,177.6)]),LINEN,(1.6,1.8),(1.2,1.2),2.8,S([(x-12,175.6),(x+4,170)],LINEN[0],1.8))
foot('foot_far',128,(126,160),True);foot('foot_near',80,(82,160),False)

# ---- far arm, mostly behind the head
p=new('arm_far',(120,136),'torso');FS=('#3c6426','#6fa336','#a3d15a')
p.cel(tube([(120,136),(136,118),(143,102)],[17,14,12]),FS,(2.4,2),(1.4,1.2),3.2)
p=new('wrist_far',(143,102),'arm_far')
p.cel(tube([(143,102),(142,84),(136,66)],[12,12,11]),FS,(2.4,2),(1.4,1.2),3.2)
p.cel(cat([(126,66),(130,54),(140,51),(147,58),(146,68),(137,74)]),FS,(2.6,2.4),(1.8,1.6),3.2)

# ---- torso: sooty apron over linen, a belt of red blasting sticks
p=new('torso',(104,166))
p.cel(cat([(80,130),(104,122),(127,130),(136,148),(131,164),(104,170),(77,165),(72,148)]),LINEN,(5,3),(2.4,2),3.5)
p.cel(cat([(86,132,1),(104,137),(122,132,1),(128,150),(131,169,1),(118,175),(104,170),(92,175),(78,169,1),(80,150)]),SOOT,(4.4,3.6),(2.4,2),3.2)
p.cel(cat([(74,148,1),(104,156),(135,148,1),(136,157,1),(104,166),(74,157,1)]),HIDE,(2,2.6),(1.6,1.6),3)
for x,y in ((92,155),(103,157),(114,156)):
    p.cel(poly([(x-4.6,y-12),(x+4.6,y-12),(x+4.6,y+13),(x-4.6,y+13)]),RED,(2.6,1.4),(1.8,1.2),2.8)
    p.ln([(x,y-13),(x+2.4,y-18)],INK,3);p.fill(poly([(x-5.6,y-2.6),(x+5.6,y-2.6),(x+5.6,y+3.4),(x-5.6,y+3.4)]),INK);p.fill(poly([(x-3.8,y-1.2),(x+3.8,y-1.2),(x+3.8,y+2),(x-3.8,y+2)]),BRASS[1])

# ---- the bomb: two cast halves, a bolted seam, a painted grin, and a brass fuse cap
BX,BY,R=106,42,34
p=new('bomb',(82,62),'wrist_near')
rope=[(127,16),(135,7),(147,8),(153,15)]
p.ln(rope,INK,7.4);p.ln(rope,LINEN[1],3.8)
p.cel(circle(BX,BY,R),IRON,(9,8),(4,3.6),3.6,S([(86,30),(91,21),(99,16)],IRON[2],5))
for a in (100,132,164,196):
    x,y=BX+27*math.cos(math.radians(a)),BY+27*math.sin(math.radians(a));rivet(p,x,y,2,STEEL)
f=Frame((119,26),(127,14));p.cel(poly([f(-3,-9),f(8,-7.6),f(8,7.6),f(-3,9)]),BRASS,(2,1.8),(1.6,1.4),3.2)
# painted skull grin
p.fill(cat([(90,34,1),(103,39,1),(101,45),(94,46),(89,41)]),BONE[1]);p.fill(cat([(124,34,1),(111,39,1),(113,45),(120,46),(125,41)]),BONE[1])
p.fill(cat([(88,51,1),(96,54),(106,55.4),(117,54),(125,51,1),(119,64,1),(113,58,1),(107,67,1),(101,58,1),(94,64,1)]),BONE[1])
# ---- lit end of the fuse
p=new('spark',(152,14),'bomb')
def star(x,y,a,b,n,rot):return poly([(x+(a if i%2==0 else b)*math.cos(math.radians(rot+i*180/n)),y+(a if i%2==0 else b)*math.sin(math.radians(rot+i*180/n))) for i in range(2*n)])
p.cel(star(154,17,17,8,8,8),('#e2542a','#ff9b2f','#ffd257'),(1.6,1.6),(1.2,1.2),2.8);p.fill(star(154,17,9.6,5,6,20),'#fff3a8')

# ---- near arm: long and stringy, linen cuff and a scorched glove
p=new('arm_near',(84,138),'torso')
p.cel(tube([(84,138),(70,126),(60,108)],[19,15,13]),SKIN,(2.8,2),(1.8,1.6),3.4)
p.cel(cat([(74,146),(70,132),(78,124),(92,125),(98,136),(92,147),(82,150)]),LINEN,(3,3),(2,1.8),3.2)
p=new('wrist_near',(60,108),'arm_near')
p.cel(tube([(60,108),(65,88),(76,66)],[13,14,12]),SKIN,(2.8,2),(1.8,1.6),3.4)
p.cel(tube([(63.4,94),(70.6,77)],[18.5,18],False),HIDE,(2.6,2),(1.8,1.4),3);p.ln([(57,83),(76,91)],BRASS[1],2.6)
p.cel(cat([(66,70),(68,56),(78,49),(90,53),(93,63),(86,72),(75,76)]),SKIN,(3,3),(2,1.8),3.4,S([(79,59),(90,60)],SKIN[0],2.2))

# ---- head: leather flying cap, brass goggles with wild eyes, hooked nose, a grin full of gaps
p=new('head',(110,130),'torso')
p.cel(cat([(92,88,1),(70,76),(48,72),(28,62,1),(37,82),(47,89,1),(46,95),(62,108),(90,116,1)]),SKIN,(4,4),(2.4,2.2),3.5,F(cat([(86,96,1),(68,86),(46,76,1),(58,92),(84,106,1)]),SKIN[0]))
p.cel(cat([(82,94),(94,76),(118,70),(143,77),(155,94),(155,112),(143,126),(116,133),(92,127),(81,111)]),SKIN,(4.6,4.6),(2.4,2.2),3.5)
p.fill(cat([(100,113,1),(118,117),(138,115),(151,107,1),(149,118),(136,126),(114,126),(103,121)]),INK)
teeth=[(105,115.6,8,7),(114.6,117.4,7,5.4),(130,116.6,8,6),(139.6,113.6,7,6)]
for x,y,w,h in teeth:p.fill(poly([(x,y),(x+w,y+.2),(x+w-1,y+h),(x+1,y+h)]),BONE[1])
p.cel(cat([(121,127,1),(124.6,114,1),(130,126.6,1)]),BONE,(1.2,1),(.8,.8),2.2)
p.cel(cat([(146,88,1),(160,93),(173,104),(175,113,1),(165,113),(153,109),(145,104)]),SKIN,(3,3),(2,1.8),3.2);p.ln([(159,107.4),(164,109.6)],SKIN[0],2.4)
# cap and flap, hair burnt to spikes
p.cel(cat([(86,80,1),(74,66,1),(92,70,1),(92,58,1),(104,67,1),(112,56,1),(118,68,1)]),SOOT,(2,2),(1.4,1.2),3)
p.cel(cat([(80,102,1),(82,84),(96,69),(120,64),(144,70),(155,86,1),(136,82),(112,82),(97,90),(98,108),(93,121,1),(83,114)]),HIDE,(3.4,4),(2.8,2.4),3.5,S([(118,66),(116,80)],HIDE[0],2.4))
rivet(p,90,111,2.3)
p.ln([(84,95),(100,95)],INK,8.4);p.ln([(85,95),(100,95)],SOOT[2],4)
for x,y,r in ((144,94,11.5),(116,96,15.5)):
    p.cel(circle(x,y,r),BRASS,(3,3),(2,2),3.4);p.fill(circle(x,y,r-3.6),INK);p.fill(circle(x,y,r-5.2),'#fff6dc')
    p.fill(cat([(x-r+5,y-r*.42),(x,y-r+4.4),(x+r-5,y-r*.42),(x,y-r*.3)]),'#f7b955')
p.fill(circle(120,98,4),INK);p.fill(circle(121.4,96.4,1.3),'#fff');p.fill(circle(146.6,96,3),INK)
ORDER=['keg','arm_far','wrist_far','foot_far','foot_near','torso','spark','bomb','arm_near','wrist_near','head']
