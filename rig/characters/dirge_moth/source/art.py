"""Dirge Moth. A death's-head hawkmoth the size of a cart, swinging a stolen censer. Everything is in rest-canvas logical units, facing right."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[3]/'tools'))
from vec import *
# palettes: shade, base, light
WING=('#8f6f86','#dcc3b0','#fff0d2');FARWING=('#64506f','#a48c94','#cdb6ac');EDGE=('#2c1840','#54306c','#8a58a0');FUR=('#2c1840','#5a3474','#9a6cb4');GOLD=('#94501f','#f2ac3c','#fff0a0');BONE=('#b08e86','#f0e2c8','#fffbe6');IRON=GOLD;SMOKE=('#b02a7c','#ff5aa8','#ffc4dc')
parts=[]
def new(name,pivot,parent=None):
    p=Part(name,pivot,parent);parts.append(p);return p
def rivet(p,x,y,r=2.3,pal=None):
    pal=pal or IRON;p.fill(circle(x,y,r+1.1),INK);p.fill(circle(x,y,r),pal[1]);p.fill(circle(x-.6,y-.7,r*.45),pal[2])
def wing(p,B,pts,k,eye,veins,rim):
    # A wing is pale felt, a dark scalloped rim and one false eye that looks like a skull's socket.
    p.cel(cat(pts),EDGE,(4,4),(2.6,2.4),3.6)
    cx,cy=B;inner=[(cx+(a[0]-cx)*rim,cy+(a[1]-cy)*rim)+tuple(a[2:]) for a in pts];p.cel(cat(inner),k,(4,4),(2.4,2.2),2.6)
    for v in veins:p.ln([B,v],k[0],3)
    x,y,r=eye;p.fill(circle(x,y,r+3),EDGE[1]);p.fill(circle(x,y,r),INK);p.fill(circle(x,y,r*.62),'#ff5aa8');p.fill(circle(x-r*.16,y-r*.2,r*.28),'#ffe0ee')
p=new('wing_far',(126,84),'body')
wing(p,(124,86),[(118,84),(134,48),(160,18),(192,4),(214,8,1),(206,28),(214,40,1),(200,54),(202,68,1),(182,78),(152,92)],FARWING,(174,42,11),[(190,18),(196,46),(184,68)],.84)

# ---- striped abdomen hanging under her
p=new('abdomen',(102,104),'body')
A=[(106,98),(92,120),(82,140),(84,160)]
p.cel(tube(A,[36,34,25,9]),FUR,(4,4),(2.6,2.2),3.5)
for a,b,c in (((77,110),(92,121),(111,124)),((71,124),(84,134),(102,137)),((70,139),(80,146),(94,149))):p.ln([a,b,c],GOLD[1],5.4)
p.cel(tube(A,[36,34,25,9]),('none','none','none'),0,0,3.5)

p=new('underwing',(98,96),'body')
wing(p,(98,96),[(100,90),(70,90),(42,100),(24,118),(20,136,1),(34,134),(40,148,1),(52,138),(64,146,1),(80,128),(100,110)],WING,(56,118,8),[(34,120),(50,134)],.82)

# ---- a thorax as thick as a bear's neck, with the skull on it
p=new('body',(112,96))
B=[(84,92),(92,72),(110,62),(130,64),(144,78),(144,98),(132,112),(112,118),(94,110)]
p.cel(cat(B),FUR,(5,5),(3,2.6),3.6)
for x,y,t in ((86,104,130),(98,114,110),(114,118,95),(130,112,70)):
    a=math.radians(t);f=Frame((x,y),(x+math.cos(a)*13,y+math.sin(a)*13));p.cel(poly([f(-6,-7),f(f.L,0),f(-6,7)]),FUR,(1.6,1.4),(1.4,1.2),2.6)
p.fill(cat([(90,98),(98,106),(114,110),(130,104),(138,94),(140,104),(114,113),(94,108)]),FUR[1])
p.cel(cat([(94,84),(100,71),(114,68),(126,75),(127,88),(120,94),(119,102,1),(103,102,1),(101,95),(95,92)]),BONE,(3,3),(2,1.8),3)
p.fill(ell(104,86,4.6,5.4,10),INK);p.fill(ell(118,86,4.6,5.4,-10),INK);p.fill(poly([(111,90),(114,96),(108,96)]),INK)
for x in (107,111.5,116):p.ln([(x,98.5),(x,102)],INK,2)

# ---- the censer on its chain
p=new('leg',(138,102),'body')
for q in ([(126,106),(144,116),(154,108)],[(136,102),(152,110),(164,102)]):p.ln(q,INK,8);p.ln(q,FUR[1],4.4)
p.cel(circle(161,105,5),GOLD,(1.6,1.6),(1.2,1),2.8)
p=new('censer',(161,105),'leg')
for a,b in (((161,106),(149,136)),((161,106),(173,136)),((161,106),(161,130))):p.ln([a,b],INK,4.6);p.ln([a,b],GOLD[1],2)
for x,y,r in ((186,120,7),(180,107,5)):p.cel(circle(x,y,r),SMOKE,(2,2),(1.4,1.2),2.6)
p.cel(cat([(176,140),(178,130),(172,124),(180,118),(188,126),(186,136)]),SMOKE,(2,2),(1.4,1.2),2.8)
p.cel(cat([(145,142,1),(149,130),(161,123),(173,130),(177,142,1)]),GOLD,(3,3),(2,1.8),3.2);p.cel(circle(161,122,4),GOLD,(1.4,1.4),(1.2,1),2.6)
for x in (154,161,168):p.fill(ell(x,135,2.3,4),INK);p.fill(ell(x,135.6,1.1,2.6),'#ff5aa8')
p.cel(cat([(142,141,1),(180,141,1),(177,154),(168,163),(154,163),(145,154)]),GOLD,(3.4,3.4),(2.2,2),3.3);p.ln([(147,150),(161,154),(175,150)],GOLD[0],3)
p.cel(poly([(153,162),(169,162),(161,172)]),GOLD,(1.6,1.6),(1.2,1),2.7)

p=new('head',(138,78),'body')
for q in ([(150,58),(164,40),(186,34)],[(140,56),(146,34),(166,20)]): # feathered antennae
    p.ln(q,INK,6.4)
    f=sample(q,6)
    for i in range(3,len(f),2):
        (x,y),(u,v)=f[i][:2],f[i-1][:2];d=math.atan2(y-v,x-u)
        for s in (1.15,-1.15):e=(x+11*math.cos(d+s),y+11*math.sin(d+s));p.ln([(x,y),e],INK,5)
    for i in range(3,len(f),2):
        (x,y),(u,v)=f[i][:2],f[i-1][:2];d=math.atan2(y-v,x-u)
        for s in (1.15,-1.15):e=(x+10*math.cos(d+s),y+10*math.sin(d+s));p.ln([(x,y),e],GOLD[1],2.2)
    p.ln(q,GOLD[1],3)
p.cel(cat([(126,74),(132,58),(148,52),(164,60),(169,76),(160,90),(144,94),(130,88)]),FUR,(4,4),(2.6,2.4),3.5)
p.cel(cat([(155,88,1),(166,82,1),(170,92),(164,98),(168,104),(160,104),(156,96)]),FUR,(2,2),(1.4,1.2),2.8) # curled tongue
p.fill(ell(151,72,12.6,13.6,14),INK);p.fill(ell(151,72,10.6,11.6,14),'#ff4a9c');p.fill(cat([(142,76),(150,82),(160,76),(156,83),(149,84)]),'#ffb0d0');p.fill(ell(146,66,3.8,4.6,30),'#fff');p.fill(ell(155,78,1.8,2,0),'#fff')
p.fill(ell(167,68,3.8,6.6,8),INK);p.fill(ell(167,68,2.2,4.8,8),'#ff4a9c')
p.cel(cat([(124,84),(120,96),(130,92),(132,104),(142,94),(150,102),(152,90),(140,86)]),BONE,(2,2),(1.6,1.4),3) # ruff

p=new('wing',(100,88),'body')
wing(p,(102,88),[(106,82),(100,54),(80,24),(50,2),(20,-6),(-4,2,1),(6,20),(-4,34,1),(14,50),(8,66,1),(28,76),(24,90,1),(52,92),(82,98)],WING,(48,42,14),[(18,8),(14,34),(30,68),(62,20)],.86)
ORDER=['wing_far','abdomen','underwing','leg','censer','body','head','wing']
