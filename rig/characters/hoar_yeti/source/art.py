"""Hoar Yeti. A shield-stealing ape with ice for knuckles. Everything is in rest-canvas logical units, facing right."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[3]/'tools'))
from vec import *
# palettes: shade, base, light
FUR=('#8d97d2','#e4e8fb','#ffffff');FARFUR=('#6d76b0','#b3bbe2','#d8def5');SKIN=('#2c2f63','#4d569c','#7f8bd0');ICE=('#2a7fc2','#74d8f4','#e6ffff')
HORN=('#5d4a56','#a48d86','#e2d0b8');BONE=('#b99c78','#f6e6c0','#fffbe8');RED=('#8a1f30','#d53f3d','#ff8461');IRON=('#3d4662','#7689a6','#cbdbe6');WOOD=('#5e3428','#a2683a','#e0ab64');BRASS=('#94501f','#f2ac3c','#fff0a0')
parts=[]
def new(name,pivot,parent=None):
    p=Part(name,pivot,parent);parts.append(p);return p
def shard(p,base,tip,w,ink=3,pal=ICE):
    # A faceted crystal: lit left plane, dark right plane and a chipped shoulder.
    f=Frame(base,tip);L=f.L;lit=1 if f.v[0]<0 else -1
    if abs(f.v[0])<.25:lit=1 if f.v[1]<0 else -1
    k=lambda s:.5 if s>0 else .46
    d=poly([f(0,-w/2),f(L*.68,-w*.46),f(L,0),f(L*.56,w*.5),f(0,w/2)])
    p.fill(d,pal[1]);p.fill(poly([f(0,-lit*w*.08),f(L*.6,-lit*w*.06),f(L,0),f(L*(.56 if lit<0 else .68),-lit*w*k(-lit)),f(0,-lit*w/2)]),pal[0])
    p.fill(poly([f(L*.08,lit*w*.38),f(L*.6,lit*w*.34),f(L*.62,lit*w*.1),f(L*.08,lit*w*.12)]),pal[2])
    p.ln(d,INK,ink,True)
def rivet(p,x,y,r=2.3,pal=IRON):p.fill(circle(x,y,r+1.1),INK);p.fill(circle(x,y,r),pal[1]);p.fill(circle(x-.6,y-.7,r*.45),pal[2])

def arm(name,fist,S0,E0,H,far):
    k=FARFUR if far else FUR;p=new(name,S0,'body');(sx,sy),(ex,ey),(hx,hy)=S0,E0,H
    p.cel(tube([S0,E0],[34,30]),k,(4,4),(2.4,2.2),3.5)
    # hanging elbow fur
    p.cel(cat([(ex-17,ey-12,1),(ex,ey-18),(ex+17,ey-10,1),(ex+18,ey+6,1),(ex+11,ey+2,1),(ex+7,ey+15,1),(ex,ey+5,1),(ex-7,ey+17,1),(ex-10,ey+4,1),(ex-20,ey+9,1)]),k,(3.4,3.4),(2.2,2),3.3)
    p=new(fist,E0,name)
    p.cel(tube([(ex,ey),(hx,hy-14)],[24,22],False),SKIN,(3.4,2),(2,1.6),3.3)
    p.cel(tube([(ex+(hx-ex)*.3,ey+(hy-14-ey)*.3),(ex+(hx-ex)*.55,ey+(hy-14-ey)*.55)],[27,27],False),HORN if not far else SKIN,(2.4,2.2),(1.6,1.4),3)
    shard(p,(hx-9,hy-6),(hx-23,hy-18),12,2.8);shard(p,(hx+10,hy-6),(hx+25,hy-17),13,2.8)
    p.cel(cat([(hx-17,hy-9),(hx-6,hy-18),(hx+10,hy-17),(hx+18,hy-5),(hx+17,hy+9),(hx+5,hy+15),(hx-11,hy+14),(hx-19,hy+4)]),SKIN,(4,4),(2.2,2),3.5)
    for i in range(3): # ice cast over the knuckles
        a=hx-9+i*10;p.cel(poly([(a-6,hy-4),(a+1,hy-10),(a+6,hy-3),(a+5,hy+9),(a-1,hy+14.6),(a-6,hy+8)]),ICE,(2.4,2.6),(1.8,1.8),2.6)
arm('arm_far','fist_far',(136,94),(163,124),(172,170),True)
def leg(name,x,pivot,far):
    p=new(name,pivot);k=FARFUR if far else FUR
    p.cel(cat([(x-19,146),(x-4,136),(x+15,142),(x+17,160),(x+16,177,1),(x+8,171,1),(x+3,180,1),(x-4,171,1),(x-11,180,1),(x-15,170,1),(x-21,176,1)]),k,(4,3),(2.2,2),3.4)
    p.cel(cat([(x-14,177,1),(x-6,174),(x+10,174),(x+23,179),(x+27,188.2,1),(x-15,188.2,1)]),SKIN,(3,2.6),(2,1.6),3.4)
    for a in (x+8,x+15,x+22):p.cel(poly([(a-2.6,182.6),(a+2,182.4),(a+4.6,188.4),(a-1.4,188.4)]),HORN,(1,.8),(.8,.6),2)
leg('leg_far',122,(122,150),True);leg('leg_near',84,(82,150),False)

# ---- the back carries the weight: a hump of matted fur with icicles in it
p=new('body',(98,152))
for b,t,w in (((58,90),(28,72),16),((72,72),(52,38),18),((94,62),(88,26),19)):shard(p,b,t,w,3.2)
p.cel(cat([(56,138,1),(44,130,1),(52,118,1),(38,110,1),(48,100,1),(40,88,1),(56,80,1),(56,66,1),(74,64,1),(84,52,1),(98,57),(122,60),(144,76),(152,100),(146,124),(141,148,1),(132,142,1),(124,160,1),(113,150,1),(102,166,1),(90,152,1),(78,162,1),(70,148,1),(56,154,1)]),FUR,(5,6),(3,2.6),3.6,
  F(cat([(118,96,1),(140,92),(156,104),(150,130),(132,144),(114,136),(108,114)]),SKIN[1])+F(cat([(142,100),(156,96),(154,136),(132,150),(118,140),(136,130)]),SKIN[0])
  +''.join(S(q,FUR[0],3.2) for q in ([(66,84),(74,92),(84,94)],[(56,108),(66,114),(76,114)],[(92,72),(102,76),(112,75)],[(66,132),(76,136),(84,134)])))
p.ln([(118,112),(130,117),(143,113)],SKIN[0],3);p.ln([(117,126),(128,131),(139,127)],SKIN[0],3)
# rope belt with trophies
braid(p,[(56,141),(78,149),(104,151),(130,146),(144,138)],8.4,WOOD,3,4,2.8)
p.cel(cat([(100,151,1),(116,151,1),(120,166),(115,177,1),(108,170,1),(101,178,1),(97,165)]),RED,(3,3),(2,1.8),3.1);p.cel(circle(108,150,7),BRASS,(2.4,2.2),(1.8,1.6),3)
p.fill(circle(108,150,2.4),INK)
p.cel(cat([(74,152,1),(83,153,1),(84.6,166),(78,172),(71,165)]),HORN,(2,2),(1.4,1.2),2.8);p.ln([(71,158),(85,159)],BRASS[1],2.6) # drinking horn

# ---- head slung low between the shoulders
p=new('jaw',(134,104),'head')
p.cel(cat([(124,100,1),(146,106),(170,100,1),(170,113),(162,124,1),(155,119,1),(148,132,1),(140,121,1),(130,125,1),(126,112)]),FUR,(3,3.4),(1.8,1.8),3.4,F(cat([(120,96,1),(172,94,1),(168,107),(148,111),(130,107)]),'#5b1c4a'))
p.fill(ell(150,107,11,3,-4),'#e0708a')
for x,h in ((134,11),(163,13)):p.cel(cat([(x-4,111,1),(x-1.4,111-h*.6),(x+1,111-h,1),(x+4.4,110,1)]),BONE,(1.4,1),(1,.8),2.4)
p=new('head',(126,88),'body')
p.cel(tube([(154,64),(172,60),(182,46),(178,30)],[14,13,10,3]),('#46363f','#7c6a68','#ad9c90'),(2.4,2),(1.6,1.4),3.2) # far horn
p.cel(cat([(116,74),(128,58),(150,56),(168,68),(177,84),(174,98),(160,105),(138,106),(124,104,1),(116,116,1),(112,102,1),(102,104,1),(108,92,1),(100,84,1)]),FUR,(4,4),(2.4,2.2),3.5)
p.cel(cat([(134,78),(146,74),(160,77),(172,82),(174,94),(164,102),(146,102),(136,94)]),SKIN,(3,3),(2,2),3)
p.cel(cat([(160,85),(168,83),(175,88),(173,95),(163,96)]),SKIN,(2,2),(1.4,1.4),2.6);p.fill(ell(170,92,2,1.5),INK);p.fill(ell(164.6,93,1.6,1.3),INK)
for x,y,r in ((148,86,4.6),(166,82.4,3.4)):p.fill(circle(x,y,r+1.6),INK);p.fill(circle(x,y,r),'#9ffcff');p.fill(circle(x+.8,y+.4,r*.42),INK)
p.cel(cat([(133,82,1),(130,71,1),(142,70,1),(150,66,1),(158,72,1),(168,69,1),(176,79,1),(166,77.6),(158,81,1),(148,78.4)]),FUR,(2,2.4),(1.6,1.4),3)
p.ln([(140,78.5),(149,81),(156,86.6)],INK,4.6);p.ln([(161,84),(171,78)],INK,4)
p.fill(cat([(141,96,1),(156,99),(171,96,1),(166,101),(150,102)]),INK)
for x in (146,154,162):p.fill(poly([(x-2.6,97.6),(x+2.6,98),(x,103.6)]),BONE[1])
# near horn curls round the ear like a ram's
p.cel(tube([(130,66),(118,50),(100,48),(90,62),(98,76),(110,74)],[19,19,16,13,9,3]),HORN,(3.4,3),(2.2,2),3.4)
for a,b in (((126,48),(119,60)),((110,40),(110,55)),((95,46),(102,57)),((84,61),(96,64))):p.ln([a,b],INK,2.6)
rivet(p,125,61,2.4,BRASS)

arm('arm_near','fist_near',(74,92),(54,126),(66,170),False)
# ---- a raider's shield roped on for a pauldron, one axe still in it
p=new('shield',(74,90),'arm_near')
p.cel(tube([(42,44),(68,84)],[6.4,6.4]),WOOD,(1.6,1.4),(1.2,1),2.8)
p.cel(cat([(36,50,1),(44,40,1),(52,42,1),(50,52,1),(42,58,1),(26,62,1),(24,46,1)]),IRON,(2.4,2.4),(1.8,1.6),3)
p.cel(circle(72,92,25),RED,(4,4),(2.6,2.4),3.6,
  F(poly([(72,92),(98,64),(104,92)]),BONE[1])+F(poly([(72,92),(46,120),(40,92)]),BONE[1])+F(poly([(72,92),(100,122),(72,122)]),'#a82c35')+S([(55,70),(55,114)],INK,1.8)+S([(89,70),(89,114)],INK,1.8))
p.ln(circle(72,92,23.6),INK,7,True);p.ln(circle(72,92,23.6),IRON[1],3.4,True)
for a in range(20,380,60):rivet(p,72+23.6*math.cos(math.radians(a)),92+23.6*math.sin(math.radians(a)),1.7,BRASS)
p.cel(circle(72,92,8.6),IRON,(3,3),(2.2,2),3.2)
p.cel(cat([(52,72,1),(62,66),(76,65),(88,70,1),(84,76,1),(78,72,1),(72,80,1),(66,72,1),(58,79,1)]),FUR,(2,2),(1.6,1.4),3)
ORDER=['arm_far','fist_far','leg_far','leg_near','body','jaw','head','arm_near','fist_near','shield']
