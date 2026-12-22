"""Gibbet Crawler. A hanging cage that walked off its gallows, with the prisoner still in it. Everything is in rest-canvas logical units, facing right."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[3]/'tools'))
from vec import *
# palettes: shade, base, light
IRON=('#33283e','#6c5870','#bba4a6');FARIRON=('#251d32','#483a54','#77667c');RUST=('#7a2c2c','#c25a38','#f6a860');SOUL=('#2f9fb4','#8af0e0','#eafff4');DEEP=('#1f6a8e','#4fc4cc','#a8f4e4');STRAW=('#8a5a2c','#d8a044','#ffe08a')
parts=[]
def new(name,pivot,parent=None):
    p=Part(name,pivot,parent);parts.append(p);return p
def rivet(p,x,y,r=2.3,pal=None):
    pal=pal or IRON;p.fill(circle(x,y,r+1.1),INK);p.fill(circle(x,y,r),pal[1]);p.fill(circle(x-.6,y-.7,r*.45),pal[2])
def limb(p,q,w,k,hot):
    # Gallows iron: round bar, a riveted knee, a spike for a foot.
    a,b,c,d=q;p.cel(tube([a,b],[w,w*.86],False),k,(2.4,2.6),(1.8,1.6),3.3);p.cel(tube([b,c],[w*.86,w*.7],False),k,(2.4,2.4),(1.8,1.6),3.3)
    f=Frame(c,d);p.cel(cat([f(-5,-w*.62),f(4,-w*.6),f(f.L,0,1),f(4,w*.6),f(-5,w*.62)]),hot,(2,1.8),(1.5,1.3),3.1);p.cel(circle(*b,w*.74),hot,(2.4,2.4),(1.8,1.6),3.2);rivet(p,*b,2.2)
for n,q,v in (('leg_back_far',[(84,128),(52,96),(34,150),(30,188.2)],(84,126)),('leg_front_far',[(128,128),(158,98),(170,150),(172,188.2)],(126,126))):
    p=new(n,v,'cage');limb(p,q,11,FARIRON,('#54202c','#8a3c34','#bf6f4c'))

# ---- far half of the cage, and what is left of the gallows above it
p=new('cage',(106,130))
p.ln([(106,34),(104,14)],INK,8)
for x,y,r in ((104,22,-12),(100,8,16),(92,-6,34)): # broken chain
    a=math.radians(r);g=Frame((x,y),(x+math.sin(a),y-math.cos(a)));p.out.append(f'<path d="{ell(x,y,5.4,8.6,-r)}" fill="none" stroke="{INK}" stroke-width="7.4"/><path d="{ell(x,y,5.4,8.6,-r)}" fill="none" stroke="{RUST[1]}" stroke-width="3"/>')
DOME=[(58,132,1),(56,84),(68,54),(92,38),(120,38),(144,54),(156,84),(154,132,1)]
p.fill(cat(DOME),'#1b1730');p.fill(cat([(66,130,1),(65,88),(76,62),(106,50),(136,62),(147,88),(146,130,1)]),'#2b3a5c')
for x in (84,128):p.ln([(x,46),(x,130)],FARIRON[1],4)
for a in ((62,130),(80,124),(98,128),(118,123),(134,129),(148,127)):p.cel(poly([(a[0]-9,133),(a[0]-3,a[1]-6),(a[0]+2,a[1]+1),(a[0]+9,133)]),STRAW,(1.6,1.4),(1.2,1),2.4)

# ---- the prisoner, all mouth and no legs
p=new('soul',(104,122),'cage')
p.cel(cat([(74,130,1),(80,104),(78,78),(88,59),(106,51),(126,60),(134,82),(130,102),(138,130,1),(126,122),(116,131,1),(104,122),(92,131,1),(84,122)]),SOUL,(5,4),(3,2.6),3.3)
p.fill(ell(98,75,6.6,9.6,8),INK);p.fill(ell(120,74,6.6,9.6,-8),INK);p.fill(ell(99.6,77,2.4,3.6),SOUL[1]);p.fill(ell(121.6,76,2.4,3.6),SOUL[1])
p.ln([(89,63),(101,60)],DEEP[0],3.4);p.ln([(115,59),(127,63)],DEEP[0],3.4)
p.fill(cat([(102,92),(110,88),(119,92),(121,102),(111,109),(101,102)]),INK);p.fill(ell(111,103,5.6,3.6),DEEP[0])

def reach(name,q,w,k,hand,v):
    p=new(name,v,'cage');p.cel(tube(q,w),k,(3,3),(2,1.8),3.2);x,y=q[-1];s=hand
    for a,l in ((-42,20),(-14,26),(12,26),(38,20),(98,14)):
        t=math.radians(a);e=(x+l*s*math.cos(t),y+l*s*math.sin(t));m=(x+l*.55*s*math.cos(t-.25),y+l*.55*s*math.sin(t-.25));p.cel(tube([(x,y),m,e],[7*s,6*s,2.4]),k,(1.4,1.2),(1,.8),2.7)
    p.cel(ell(x,y,9*s,8*s),k,(2,2),(1.6,1.4),2.9);p.fill(circle(x,y,5*s),k[1])
    return p
reach('arm_far',[(132,92),(160,80),(184,70)],[15,13,11],DEEP,.92,(134,92))

# ---- near bars, hoops and the lock
p=new('bars',(106,128),'cage')
for q in ([(104,40),(74,54),(64,84),(65,132)],[(105,40),(88,56),(83,86),(83,132)],[(107,40),(127,56),(133,86),(133,132)],[(108,40),(138,54),(148,84),(147,132)]):p.cel(tube(q,[6,7,7,7],False),IRON,(1.8,1.8),(1.6,1.4),2.9)
p.cel(cat([(55,101,1),(106,109),(157,101,1),(157,111,1),(106,119),(55,111,1)]),IRON,(2.4,2.6),(1.8,1.6),3.2)
for x,y in ((65,107.6),(83,111.4),(133,111),(147,107.6)):rivet(p,x,y,2.2,RUST)
p.cel(cat([(50,126,1),(106,134),(162,126,1),(158,144),(132,152),(80,152),(54,144)]),IRON,(4,4),(2.8,2.4),3.6)
for x,y in ((64,139),(80,143),(132,143),(148,139)):rivet(p,x,y,2.6,RUST)
p.cel(cat([(82,150,1),(130,150,1),(118,162),(106,174,1),(94,162)]),RUST,(3,3),(2,1.8),3.3)
p.cel(cat([(80,46,1),(92,34),(106,30),(120,34),(132,46,1),(120,50),(106,52),(92,50)]),RUST,(3,3),(2.2,2),3.4)
for x in (84,128):p.cel(poly([(x-6,45),(x+(6 if x>100 else -8),26),(x+6,45)]),IRON,(1.6,1.6),(1.2,1),2.8)
p.cel(cat([(97,120,1),(115,120,1),(117,136),(106,142),(95,136)]),STRAW,(2.6,2.6),(1.8,1.6),3.2);p.out.append(f'<path d="M100 120V113a6 6 0 0 1 12 0V120" fill="none" stroke="{INK}" stroke-width="6.4"/><path d="M100 120V113a6 6 0 0 1 12 0V120" fill="none" stroke="{IRON[2]}" stroke-width="2.6"/>');p.fill(circle(106,128,2.8),INK);p.fill(poly([(106,127),(108.4,136),(103.6,136)]),INK)

for n,q,v in (('leg_back',[(76,142),(24,106),(6,154),(2,188.2)],(74,140)),('leg_front',[(134,142),(150,112),(144,156),(142,188.2)],(134,140))):
    p=new(n,v,'bars');limb(p,q,14,IRON,RUST)
reach('arm_near',[(126,124),(156,130),(190,114)],[17,16,13],SOUL,1.12,(128,124))
ORDER=['leg_back_far','leg_front_far','cage','soul','arm_far','bars','leg_back','leg_front','arm_near']
