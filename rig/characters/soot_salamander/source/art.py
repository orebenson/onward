"""Soot Salamander. A fire salamander crusted in live coals, with flames for gills. Everything is in rest-canvas logical units, facing right."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[3]/'tools'))
from vec import *
# palettes: shade, base, light
SKIN=('#211d3c','#3d3a66','#6a6b9c');FAR=('#19162e','#2c2a4c','#494a74');GOLD=('#d9831f','#ffc93c','#fff2a0');BELLY=('#c96f4c','#f7b980','#ffe3b4')
FIRE=('#ef5a24','#ff9d2e','#ffe06a');COAL=('#17131f','#332b3d','#5f5367');CLAW=('#b99c78','#f6e6c0','#fffbe8')
parts=[]
def new(name,pivot,parent=None):
    p=Part(name,pivot,parent);parts.append(p);return p
def tongue(p,base,tip,w,bend=0,ink=3):
    # One lick of flame: orange body, pale heart, tip curling to one side.
    f=Frame(base,tip);L=f.L
    p.cel(cat([f(0,-w/2),f(L*.35,-w*.56+bend*.3),f(L*.72,-w*.2+bend),f(L,bend*.2,1),f(L*.66,w*.34+bend),f(L*.3,w*.55),f(0,w/2)]),FIRE,(2.4,2.2),(1.4,1.2),ink)
    p.fill(cat([f(0,-w*.2),f(L*.36,-w*.2+bend*.4),f(L*.66,bend*.7,1),f(L*.34,w*.24+bend*.3),f(0,w*.22)]),'#fff4b8')
def ember(p,pts,k=1):
    # A lump of coal split by one hot crack.
    p.cel(poly(pts),COAL,(3,3),(2.2,2),3.2);x=sum(q[0] for q in pts)/len(pts);y=sum(q[1] for q in pts)/len(pts)
    q=[(x-6*k,y+4*k),(x-1*k,y-1*k),(x+1*k,y+3*k),(x+6*k,y-4*k)];p.ln(q,'#ff7a2a',4*k);p.ln(q,'#ffe06a',1.7*k)
def spots(p,pts,pal=GOLD):
    for x,y,a,b,r in pts:p.fill(ell(x,y,a,b,r),pal[1]);p.fill(ell(x-a*.15,y-b*.3,a*.55,b*.35,r),pal[2])

# ---- heavy tail curling up to a torch
p=new('tail',(56,144),'body')
for b,t,w,k in (((24,84),(6,58),13,-3),((36,82),(52,54),13,3),((29,84),(25,38),20,3)):tongue(p,b,t,w,k)
T=[(64,144),(40,150),(18,140),(13,114),(28,88)]
p.cel(tube(T,[31,27,22,17,13]),SKIN,(4,4),(2.4,2),3.5)
spots(p,((42,146,8,5,8),(20,132,5,6.4,-14),(16,112,4,5.6,10)))
p.cel(poly([(17,92),(23,80),(33,78),(42,86),(38,96),(27,99)]),COAL,(2.4,2.4),(1.8,1.6),3);p.ln([(23,90),(29,86),(35,90)],'#ff9d2e',2.6)

# ---- splayed newt legs, elbows out
def leg(name,x,pivot,far,front):
    p=new(name,pivot,'body');k=FAR if far else SKIN;d=1 if front else -1
    knee=(x+13*d,160);foot=(x+3,181)
    p.cel(tube([(x-4*d,150),knee,foot],[25,20,14]),k,(3.2,3),(2,1.8),3.4)
    if not far:spots(p,((x+6*d,154,5.6,4,20*d),))
    p.cel(cat([(x-11,181,1),(x-4,175),(x+9,175),(x+19,180),(x+25,188.2,1),(x-12,188.2,1)]),k,(3,2.6),(1.8,1.6),3.2)
    for a in (x+2,x+11,x+20):p.cel(poly([(a-3.4,182.6),(a+2,181.6),(a+6.4,188.4),(a-2,188.4)]),GOLD if not far else BELLY,(1.2,1),(1,.8),2.2)
leg('hind_far',90,(92,150),True,False);leg('fore_far',140,(140,150),True,True)

# ---- low slung body, a hot belly showing under the soot
p=new('body',(80,148))
p.cel(cat([(44,142),(52,122),(76,112),(108,110),(138,112),(156,126),(158,146),(144,163),(112,170),(78,168),(54,160)]),SKIN,(4,5),(2.8,2.6),3.6,
  F(cat([(40,158),(74,156),(110,158),(140,150),(164,132,1),(168,180,1),(40,180,1)]),BELLY[1])+F(cat([(40,170),(80,166),(120,165),(152,152),(164,140,1),(168,182,1),(40,182,1)]),BELLY[0])
  +''.join(S([(x,154),(x-3,174)],BELLY[0],3) for x in (78,94,110,126)))
p.ln([(50,157),(76,156),(110,158),(140,150),(154,138)],INK,2.4)
spots(p,((74,137,10,6.4,-8),(103,143,7.6,5,6),(126,131,8,5.6,-14),(60,150,5,3.4,0)))
leg('hind',56,(64,150),False,False);leg('fore',122,(122,150),False,True)

# ---- a spine of burning coals
p=new('coals',(98,118),'body')
for b,t,w,k in (((72,112),(56,82),16,3),((122,108),(114,72),16,3),((96,106),(84,60),21,4)):tongue(p,b,t,w,k)
ember(p,[(44,126),(48,111),(60,104),(74,110),(78,122),(66,131)],1);ember(p,[(110,118),(112,103),(126,98),(140,106),(142,119),(126,125)],1)
ember(p,[(72,122),(74,104),(90,95),(108,101),(115,114),(108,126),(88,130)],1.35)

# ---- gills of flame round a wide flat head
p=new('gills',(150,122),'body')
for b,t,w,k in (((148,136),(110,152),15,-3),((144,124),(100,122),17,-3),((144,110),(104,90),18,3),((152,100),(130,62),18,3)):tongue(p,b,t,w,k,3.2)
p.cel(cat([(140,92),(158,90),(168,112),(164,138),(148,146),(136,130),(134,108)]),SKIN,(4,4),(2.4,2.2),3.4)
p=new('jaw',(156,134),'head')
p.cel(cat([(146,128,1),(176,133),(212,126,1),(212,138),(196,149),(172,151),(154,144)]),BELLY,(3,4),(1.6,1.6),3.4,F(cat([(142,122,1),(218,120,1),(210,134),(182,140),(156,136)]),'#8a1f22'))
p.fill(cat([(166,136),(184,132),(204,131),(192,138),(178,140)]),'#ff8a2e');p.fill(cat([(174,136.4),(186,133.6),(198,132.6),(188,137)]),'#ffe06a')
for x,h in ((170,8),(186,7),(201,8)):p.cel(poly([(x-3.6,140),(x+.4,140-h),(x+3.8,139)]),CLAW,(1,.8),(.8,.6),2.2)
p=new('head',(148,118),'gills')
p.cel(cat([(136,112),(142,94),(160,85),(182,87),(202,98),(216,112),(219,124),(208,132),(184,135),(160,136),(142,130)]),SKIN,(4,4.6),(2.6,2.4),3.5,
  F(cat([(140,136,1),(150,126),(176,128),(200,125),(222,116,1),(222,142,1),(140,142,1)]),BELLY[1])+F(cat([(140,140,1),(160,133),(190,133),(222,124,1),(222,144,1),(140,144,1)]),BELLY[0]))
p.ln([(151,126),(176,128),(200,125),(217,117)],INK,2.2)
spots(p,((150,110,6.4,8,16),(196,104,7,4,26),(168,121,5.6,3,0)))
for x in (174,190,205):p.cel(poly([(x-3.8,132.4),(x+3.8,131),(x+.6,141.6)]),CLAW,(1.2,.8),(.8,.6),2.3)
p.fill(ell(211,113,2.2,1.6,30),INK);p.fill(ell(204,109,1.8,1.4,30),INK)
# eyes bulge clear of the skull, like a newt's
p.cel(circle(188,87,10),SKIN,(2.4,2.4),(1.6,1.4),3.2);p.fill(circle(190,87,6.6),INK);p.fill(circle(190,87,5),'#ffdb3c');p.fill(ell(191.6,87.6,1.6,4,-10),INK)
p.cel(circle(166,86,14),SKIN,(3,3),(2,1.8),3.4);p.fill(circle(169,87,9.6),INK);p.fill(circle(169,87,7.8),'#ffdb3c');p.fill(cat([(162,90),(169,94.8),(176,90),(172,92),(166,92)]),'#ff8a2e');p.fill(ell(171.4,87.4,2.4,6,-10),INK);p.fill(circle(167.4,83.6,1.9),'#fff')
p.cel(cat([(151,83,1),(158,71),(170,71),(184,82,1),(171,80)]),SKIN,(1.8,2),(1.6,1.4),3);p.cel(cat([(181,80,1),(190,75),(200,84,1),(191,82.6)]),SKIN,(1.4,1.6),(1.2,1),2.6)
ORDER=['tail','hind_far','fore_far','body','hind','coals','fore','gills','jaw','head']
