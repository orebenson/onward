"""Kiln Golem. A potter's kiln that got up: brick dome, firing door for a mouth, an anvil for a fist. Everything is in rest-canvas logical units, facing right."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[3]/'tools'))
from vec import *
# palettes: shade, base, light
CLAY=('#a88a86','#e0ccb0','#fff4d8');FARCLAY=('#7d6470','#ae958e','#d2bfa8');TILE=('#1f4a86','#3d8ac0','#98dcea');IRON=('#262c48','#4e5a7c','#9fb2ca');FARIRON=('#1e2239','#3a4362','#6d7c98')
FIRE=('#ef5a24','#ffa62e','#fff0a0');BRASS=('#94501f','#f2ac3c','#fff0a0');SOOT='#54404e'
parts=[]
def new(name,pivot,parent=None):
    p=Part(name,pivot,parent);parts.append(p);return p
def rivet(p,x,y,r=2.3,pal=BRASS):p.fill(circle(x,y,r+1.1),INK);p.fill(circle(x,y,r),pal[1]);p.fill(circle(x-.6,y-.7,r*.45),pal[2])
def lick(p,x,y,h,w,b=0):
    p.cel(cat([(x-w/2,y),(x-w*.52,y-h*.4),(x+b,y-h,1),(x+w*.3,y-h*.55),(x+w*.5,y-h*.3),(x+w/2,y)]),FIRE,(2,1.8),(1.6,1.4),3);p.fill(cat([(x-w*.24,y),(x-w*.18,y-h*.28),(x+b*.4,y-h*.58,1),(x+w*.24,y-h*.2),(x+w*.22,y)]),'#fff8cc')

def arm(name,fist,S0,E0,H,far):
    # Clay flue pipe, iron collar, then whatever the smith left bolted on the end.
    k=FARCLAY if far else CLAY;m=FARIRON if far else IRON;p=new(name,S0,'body');(sx,sy),(ex,ey),(hx,hy)=S0,E0,H
    p.cel(tube([S0,E0],[31,27]),k,(4,4),(2.4,2.2),3.5)
    f=Frame(S0,E0);p.cel(poly([f(f.L*.42,-17),f(f.L*.72,-16.4),f(f.L*.72,16.4),f(f.L*.42,17)]),TILE if not far else ('#183a68','#2f6a96','#6db0c4'),(3,3),(2,1.8),3)
    p=new(fist,E0,name)
    p.cel(tube([E0,(hx,hy-12)],[25,23]),k,(3.6,3),(2.2,1.8),3.4);p.cel(circle(ex,ey,10),m,(3,3),(2,1.8),3.2);rivet(p,ex,ey,3.2)
    return p,m,hx,hy
p,m,x,y=arm('arm_far','tongs',(140,98),(168,120),(176,156),True)
p.cel(poly([(x-15,y-16),(x+15,y-16),(x+16,y-4),(x-16,y-4)]),m,(3,3),(2,1.8),3.2)
for s in (-1,1):p.cel(cat([(x+s*4,y-5,1),(x+s*17,y-5,1),(x+s*21,y+12),(x+s*8,y+27,1),(x+s*4,y+21,1),(x+s*10,y+9)]),m,(2.6,2.4),(1.8,1.6),3.2)

def leg(name,x,pivot,far):
    p=new(name,pivot);k=FARCLAY if far else CLAY;m=FARIRON if far else IRON
    p.cel(poly([(x-17,146),(x+17,146),(x+18,178),(x-18,178)]),k,(5,3),(2.4,2.2),3.5,S([(x-18,163),(x+18,163)],SOOT,2.6)+S([(x-3,163),(x-3,179)],SOOT,2.6)+S([(x+5,145),(x+5,163)],SOOT,2.6))
    p.cel(poly([(x-21,175),(x+17,175),(x+27,181),(x+29,188.2),(x-22,188.2)]),m,(3,3),(2.2,2),3.4);rivet(p,x-11,181.6,2);rivet(p,x+7,181.6,2)
leg('leg_far',128,(126,152),True);leg('leg_near',80,(82,152),False)

# ---- chimney first, so the dome sits in front of its foot
p=new('chimney',(82,62),'body')
lick(p,59,20,30,17,-6);lick(p,79,16,38,22,-7)
p.cel(poly([(55,26),(89,18),(104,66),(66,74)]),CLAY,(5,4),(2.6,2.2),3.5,S([(55,44),(100,34)],SOOT,2.6)+S([(60,60),(106,50)],SOOT,2.6)+S([(74,40),(78,56)],SOOT,2.6)+S([(88,36),(84,20)],SOOT,2.6))
p.cel(poly([(46,20),(91,9),(94,22),(49,33)]),IRON,(3,3),(2.2,2),3.3)

p=new('body',(104,152))
D=cat([(48,158,1),(43,128),(48,94),(66,66),(94,54),(124,56),(148,74),(160,102),(161,132),(156,158,1)])
bricks=''
for i,y in enumerate((76,94,112)): # courses of brick, broken by the door
    bricks+=S([(36,y+4),(70,y),(110,y-2),(170,y+2)],SOOT,2.6)
    for x in range(44+(i%2)*13,170,27):bricks+=S([(x,y+2),(x+1,y-16)],SOOT,2.6)
p.cel(D,CLAY,(8,6),(3.6,3),3.7,bricks)
p.cel(cat([(43,124,1),(74,130),(120,131),(162,124,1),(161,144,1),(120,151),(74,150),(45,144,1)]),TILE,(3,4),(2.4,2.2),3.4,''.join(F(poly([(x,132-abs(x-104)*.04),(x+7,140-abs(x-104)*.04),(x,148-abs(x-104)*.04),(x-7,140-abs(x-104)*.04)]),CLAY[2]) for x in (56,76))) # glazed frieze
p.cel(poly([(44,150),(160,150),(163,164),(41,164)]),IRON,(3,3.4),(2.4,2.2),3.4)
for x in (54,74,94,114,134,152):rivet(p,x,157,2.2)
# vents for eyes under an iron lintel
for q,r in (([(98,76,1),(120,82,1),(119,94),(107,95),(99,88)],0),([(136,83,1),(153,78,1),(153,89),(146,95),(137,93)],1)):
    p.fill(cat(q),INK);cx=sum(a[0] for a in q)/5;cy=sum(a[1] for a in q)/5;p.fill(cat([(cx+(a[0]-cx)*.72,cy+(a[1]-cy)*.66)+tuple(a[2:]) for a in q]),'#ffb52e');p.fill(ell(cx+2,cy+.6,4,3),'#fff8cc')
p.cel(poly([(88,64),(122,72),(130,79),(138,73),(160,66),(162,78),(139,86),(129,90),(120,85),(89,76)]),IRON,(2.6,2.8),(2,1.8),3.3);rivet(p,98,71,2.1);rivet(p,152,74,2.1)
# the firing arch
p.cel(cat([(93,146,1),(93,118),(106,102),(130,98),(150,104),(159,120),(159,146,1)]),TILE,(3,3),(2.2,2),3.4)
p.fill(cat([(101,145,1),(101,120),(112,109),(130,106),(145,111),(152,122),(152,145,1)]),INK);p.fill(cat([(104,143,1),(104,122),(114,112),(130,109),(143,114),(149,124),(149,143,1)]),'#c93a1c')
for x,h,w in ((113,24,15),(140,23,15),(127,30,18)):lick(p,x,143,h,w)
# ---- the grate hangs from the lintel and lifts like an upper lip
p=new('grate',(127,106),'body')
for x in (109,121,133,145):p.cel(poly([(x-3,107),(x+3,107),(x+3,130),(x,138),(x-3,130)]),IRON,(1.4,1.4),(1.2,1),2.6)
p.cel(poly([(100,103),(153,103),(153,111),(100,111)]),IRON,(2.4,2.4),(1.8,1.6),3);p.cel(poly([(103,120),(151,120),(151,125),(103,125)]),IRON,(1.6,1.6),(1.2,1),2.6)

p,m,x,y=arm('arm_near','anvil',(66,96),(46,126),(60,158),False)
p.cel(poly([(x-9,y-22),(x+11,y-22),(x+12,y-12),(x-10,y-12)]),BRASS,(2.4,2.4),(1.8,1.6),3)
p.cel(cat([(x-30,y-14,1),(x+22,y-14,1),(x+46,y-9,1),(x+31,y+3),(x+16,y+7),(x+12,y+14,1),(x+22,y+27,1),(x-22,y+27,1),(x-13,y+14,1),(x-14,y+6),(x-30,y+4,1)]),IRON,(4,4.4),(2.8,2.6),3.6,F(poly([(x-32,y-16),(x+44,y-16),(x+24,y-7),(x-32,y-7)]),IRON[2]))
p.fill(circle(x,y+3,4.6),INK);p.fill(circle(x,y+3,3),'#ffa62e')
ORDER=['arm_far','tongs','leg_far','leg_near','chimney','body','grate','arm_near','anvil']
