"""Twinmaw Hound. A hell gate watchdog: two heads that disagree, bone masks, a viper for a tail. Everything is in rest-canvas logical units, facing right."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[3]/'tools'))
from vec import *
# palettes: shade, base, light
COAT=('#4a1530','#8a2a44','#cf5c64');FAR=('#33102a','#611f3a','#96404f');MANE=('#1c1230','#3a2850','#6a5284');BONE=('#b08e86','#ecdcc0','#fffbe6');FARBONE=('#7f6673','#b9a39c','#dccbb8')
IRON=('#262c48','#56628a','#a5b8d2');MAW=('#b04a62','#f08c94','#ffc8c2');SCALE=('#1f5a3e','#3f9a52','#a5dc6c');SOUL='#63ffd2'
parts=[]
def new(name,pivot,parent=None):
    p=Part(name,pivot,parent);parts.append(p);return p
def rivet(p,x,y,r=2.3,pal=None):
    pal=pal or IRON;p.fill(circle(x,y,r+1.1),INK);p.fill(circle(x,y,r),pal[1]);p.fill(circle(x-.6,y-.7,r*.45),pal[2])

# ---- the tail is a viper, and it has its own opinion too
p=new('tail',(58,106),'body')
T=[(66,108),(38,112),(18,94),(28,68),(20,46)]
p.cel(tube(T,[17,16,15,13,12]),SCALE,(3,3),(2,1.8),3.4)
for x,y in ((44,111),(24,100),(23,80)):p.cel(ell(x,y,4,5.4,-30),MAW,(1.2,1),(1,.8),2)
p.ln([(2,46),(-8,50),(-13,46)],INK,4.4);p.ln([(2,46),(-8,50),(-13,46)],'#ff5a6a',2)
p.cel(cat([(30,50),(26,34),(12,28),(0,36),(-3,44,1),(6,50),(18,56)]),SCALE,(3,3),(2,1.8),3.4);p.ln([(-1,45),(8,46),(16,44)],INK,2.4)
p.fill(circle(12,37,4.4),INK);p.fill(circle(11.4,37,3),'#ffdb3c');p.fill(ell(10.8,37,.9,2.6),INK)

def paw(p,x,k):
    p.cel(cat([(x-9,180,1),(x-4,173),(x+9,173),(x+18,180),(x+20,188.2,1),(x-10,188.2,1)]),k,(3,2.6),(1.8,1.6),3.2)
    for a in (x+1,x+10,x+18):p.cel(poly([(a-3,183),(a+2.4,182),(a+5.6,188.4),(a-2,188.4)]),BONE,(1.2,1),(1,.8),2.1)
def hind(name,x,pivot,far):
    p=new(name,pivot,'body');k=FAR if far else COAT
    p.cel(tube([(x+18,146),(x-6,162),(x+4,180)],[16,13,12]),k,(3,2.6),(1.8,1.6),3.3);paw(p,x+2,k)
    p.cel(cat([(x-6,108),(x+14,102),(x+29,118),(x+29,140),(x+18,154),(x+4,146),(x-8,128)]),k,(4,4),(2.4,2.2),3.4)
def fore(name,x,pivot,far):
    p=new(name,pivot,'body');k=FAR if far else COAT
    p.cel(tube([(x-4,140),(x+4,162),(x,181)],[17,13,13]),k,(3,2.6),(1.8,1.6),3.3);paw(p,x,k)
    p.cel(cat([(x-14,104),(x+6,100),(x+16,118),(x+10,142),(x-4,150),(x-14,134)]),k,(4,4),(2.4,2.2),3.4)
    p.cel(poly([(x-6.6,158),(x+11,156),(x+11,168),(x-6,170)]),IRON,(2,2),(1.6,1.4),2.9);rivet(p,x+3,163,1.8) # shackle
hind('hind_far',82,(96,120),True);fore('fore_far',140,(138,120),True)

def tuft(p,b,t,w):
    f=Frame(b,t);p.cel(cat([f(0,-w/2),f(f.L*.5,-w*.42),f(f.L,0,1),f(f.L*.45,w*.34),f(0,w/2)]),MANE,(2.2,2),(1.5,1.3),3)
def skull(name,neck,at,ang,k,far,pts,pivot):
    # One neck with a mane, one head in its own frame along the snout, one jaw.
    coat=FAR if far else COAT;bone=FARBONE if far else BONE;a=math.radians(ang);f=Frame(at,(at[0]+math.cos(a),at[1]+math.sin(a)));q=lambda s,t,*c:f(s*k,t*k,*c)
    p=new(neck,pivot,'body')
    for b,t,w in pts[1]:tuft(p,b,t,w)
    p.cel(tube(pts[0],pts[2]),coat,(4,4),(2.4,2.2),3.5)
    x0,y0=pts[3];g=Frame(*pts[3:5]);p.cel(poly([g(0,-5),g(g.L,-5),g(g.L,6),g(0,6)]),IRON,(2.4,2.4),(1.8,1.6),3.1)
    for s in (.22,.5,.78):
        h=Frame(g(g.L*s,-3),g(g.L*s,-13));p.cel(poly([h(0,-4),h(h.L,0),h(0,4)]),IRON,(1.4,1.2),(1.2,1),2.6)
    j=new('jaw_far' if far else 'jaw',q(4,6),name)
    j.cel(cat([q(-6,3,1),q(14,9),q(48,5,1),q(50,12),q(34,20),q(12,21),q(-4,15)]),coat,(3,3),(1.8,1.6),3.3,F(cat([q(-8,2,1),q(54,2,1),q(46,12),q(18,14)]),'#7a1428'))
    j.cel(cat([q(10,10),q(26,7),q(42,7),q(32,12),q(16,14)]),MAW,(1.4,1.2),(1,.8),2)
    for s,h in ((20,7),(33,7),(45,11)):j.cel(poly([q(s-3.4,10),q(s+.6,10-h),q(s+3.4,9)]),bone,(1,.8),(.8,.6),2.2)
    p=new(name,q(-4,-2),neck)
    p.cel(cat([q(-2,-16,1),q(-16,-34),q(-34,-40,1),q(-28,-30,1),q(-31,-22,1),q(-18,-8)]),coat,(2.6,2.4),(1.8,1.6),3.2);p.fill(cat([q(-8,-17),q(-17,-29),q(-26,-34,1),q(-21,-24),q(-14,-13)]),MAW[0])
    p.cel(cat([q(-17,4),q(-14,-14),q(2,-23),q(18,-17),q(36,-12),q(52,-10),q(57,-3),q(52,6,1),q(34,7),q(16,9),q(-2,17),q(-14,14)]),coat,(4,4),(2.4,2.2),3.5)
    p.cel(cat([q(2,-20,1),q(14,-18),q(34,-12),q(49,-10,1),q(43,-3),q(28,-1),q(20,5,1),q(12,0),q(0,-3,1)]),bone,(2.6,2.8),(1.8,1.6),3) # mask
    p.fill(cat([q(46,-11),q(56,-10),q(58,-3),q(50,-3)]),INK)
    p.fill(cat([q(5,-13,1),q(14,-11),q(24,-5,1),q(14,-3),q(7,-6)]),INK);p.fill(cat([q(9,-10,1),q(15,-9),q(21,-5.4,1),q(14,-5)]),SOUL);p.fill(circle(*q(14,-7.4),1.3),'#fff')
    for s,h in ((18,8),(30,8),(43,13)):p.cel(poly([q(s-4,5),q(s+4,4),q(s+.6,5+h)]),bone,(1.2,.8),(.8,.6),2.3)
skull('head_far','neck_far',(152,56),-24,.94,True,([(128,112),(140,88),(148,64)],[((132,100),(108,78),15),((138,84),(114,58),15),((144,68),(124,42),14)],[36,30,27],(123,82),(156,94)),(130,108))

# ---- all chest and no belly
p=new('body',(98,120))
p.cel(cat([(52,104),(68,94),(96,98),(122,90),(146,98),(152,120),(142,142),(120,146),(100,132),(80,126),(60,124)]),COAT,(5,6),(3,2.6),3.6)
for x,h in ((88,10),(100,15),(112,19)):p.ln([(x+3,106),(x,114),(x+3,112+h)],INK,2.6)
skull('head','neck',(166,102),8,1.08,False,([(122,116),(142,106),(160,100)],[((126,104),(98,80),17),((140,98),(118,70),17),((152,92),(136,66),15),((120,118),(92,98),15)],[44,36,30],(141,80),(147,124)),(126,114))
hind('hind',46,(62,122),False);fore('fore',112,(112,120),False)
ORDER=['tail','hind_far','fore_far','neck_far','jaw_far','head_far','body','hind','fore','neck','jaw','head']
