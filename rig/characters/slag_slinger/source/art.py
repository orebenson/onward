"""Slag Slinger. A mole smelter with a crucible on his back and a long ladle of melt. Everything is in rest-canvas logical units, facing right."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[3]/'tools'))
from vec import *
# palettes: shade, base, light
FUR=('#3a3b68','#626a9e','#9caad2');FARFUR=('#2a2a4e','#454b78','#6d77a6');PINK=('#b04a62','#f08c94','#ffc8c2');HIDE=('#5a2f2b','#96573c','#cf8d58');IRON=('#2c3350','#59678a','#a9bdd2')
BRASS=('#94501f','#f2ac3c','#fff0a0');MELT=('#ef5a24','#ffa62e','#fff0a0');CLAW=('#b99c78','#f6e6c0','#fffbe8');WOOD=('#5e3428','#a2683a','#e0ab64');SHIRT=('#1f5a5e','#38968c','#7fd0b4')
parts=[]
def new(name,pivot,parent=None):
    p=Part(name,pivot,parent);parts.append(p);return p
def rivet(p,x,y,r=2.3,pal=BRASS):p.fill(circle(x,y,r+1.1),INK);p.fill(circle(x,y,r),pal[1]);p.fill(circle(x-.6,y-.7,r*.45),pal[2])
def mitt(p,x,y,k,s=1):
    # A digging hand: broad palm, four spade claws.
    for a,b in ((-9,9),(-3,13),(4,13),(10,8)):p.cel(poly([(x+(a-3)*s,y+3*s),(x+(a+3.4)*s,y+3*s),(x+(a+2.4)*s,y+(b+4)*s),(x+(a-.6)*s,y+(b+5)*s)]),CLAW,(1.2,1),(1,.8),2.4)
    p.cel(cat([(x-13*s,y-6*s),(x-3*s,y-13*s),(x+10*s,y-10*s),(x+14*s,y+1*s),(x+6*s,y+9*s),(x-9*s,y+8*s)]),k,(3,3),(1.8,1.6),3.2)

# ---- the crucible he fills up from, roped to his back
p=new('crucible',(58,104),'body')
p.cel(cat([(12,64,1),(64,56,1),(70,84),(64,112),(48,126),(30,126),(16,110),(10,86)]),IRON,(6,5),(3,2.6),3.6,S([(24,74),(24,96),(32,114)],IRON[2],3.4))
p.cel(ell(38,60,28,9,-8),MELT,(2,2.4),(2,1.8),3.2);p.cel(cat([(8,60,1),(38,68),(68,51,1),(69,62,1),(39,79),(9,72,1)]),IRON,(2.4,2.6),(2,1.8),3.2)
p.cel(cat([(14,72,1),(28,75,1),(27,92),(23,101),(20,90),(16,86)]),MELT,(2,1.6),(1.4,1.2),2.8) # a run of slag down the lip
for x,y in ((36,95),(56,90)):rivet(p,x,y,2.6)

p=new('arm_far',(130,112),'body')
p.cel(tube([(128,112),(146,124),(154,128)],[26,24,21]),('#153f46','#256a68','#4c9c8c'),(4,4),(2,1.8),3.4);mitt(p,160,130,('#8d3a54','#cc6c7c','#f0a4a4'),.95)

def foot(name,x,pivot,far):
    p=new(name,pivot);k=FARFUR if far else FUR
    p.cel(cat([(x-15,152,1),(x+15,152,1),(x+14,168),(x+11,178,1),(x-13,178,1),(x-16,166)]),k,(4,2.4),(2,1.8),3.4)
    p.cel(cat([(x-15,176,1),(x-4,172),(x+12,173),(x+24,180),(x+27,188.2,1),(x-16,188.2,1)]),HIDE,(3,2.6),(2,1.8),3.3) # iron-toed clogs
    p.cel(cat([(x+9,173.4,1),(x+20,177),(x+27.4,188.2,1),(x+11,188.2,1)]),IRON,(2,2),(1.6,1.4),2.8)
foot('foot_far',120,(120,158),True);foot('foot_near',82,(84,158),False)

# ---- pear-shaped, sleeves rolled, in an apron burned full of holes
p=new('body',(98,158))
p.cel(cat([(72,92),(98,84),(126,90),(144,112),(149,138),(140,160),(116,170),(82,169),(58,156),(52,132),(58,108)]),SHIRT,(6,6),(3.2,2.8),3.6,S([(66,116),(62,134),(66,150)],SHIRT[0],3.2))
p.cel(cat([(104,96,1),(140,102,1),(150,124),(152,150),(146,176,1),(134,172,1),(124,179,1),(110,174,1),(98,178,1),(88,170,1),(92,146),(100,122)]),HIDE,(4,4),(2.6,2.2),3.4,S([(108,106),(102,130),(98,158)],HIDE[2],2.8))
for x,y,r in ((122,160,5),(138,148,3.8),(108,150,3.4)):p.fill(circle(x,y,r+1.6),'#ff8a2e');p.fill(circle(x,y,r),INK)
p.cel(cat([(110,124,1),(138,125,1),(138,140),(125,145),(111,140)]),HIDE,(2.4,2.4),(1.8,1.6),2.8);p.cel(poly([(116,112),(121,111),(123,130),(117,130)]),IRON,(1.4,1.2),(1,.8),2.4);p.cel(poly([(127,115),(132,115),(131,131),(126,131)]),WOOD,(1.4,1.2),(1,.8),2.4);p.ln([(110,125),(138,126)],INK,3)
p.ln([(58,112),(84,98),(106,98)],INK,9.6);p.ln([(58,112),(84,98),(106,98)],HIDE[1],5.6);p.ln([(56,146),(76,154),(92,154)],INK,9);p.ln([(56,146),(76,154),(92,154)],HIDE[1],5.2) # straps to the crucible
rivet(p,104,99,3)

# ---- velvet head, nose first
p=new('head',(100,96),'body')
p.cel(cat([(66,92),(68,68),(84,50),(108,45),(130,54),(148,70),(168,79),(178,88),(174,98),(152,105),(128,112),(100,114),(78,108)]),FUR,(5,5),(3,2.6),3.6,S([(80,94),(90,104),(104,108)],FUR[0],3))
p.fill(cat([(136,99,1),(152,99),(167,94,1),(160,104),(144,107)]),INK);p.cel(poly([(152,99),(160,97),(158,106),(153,107)]),CLAW,(1.2,1),(.8,.8),2.2) # digger's teeth
for a in ((183,76),(191,83),(191,92),(184,100),(174,101)):p.cel(tube([(177,88),a],[7,5]),PINK,(1.4,1.2),(1,.8),2.6) # star nose
p.cel(circle(177,88,8),PINK,(2.4,2.4),(1.8,1.6),3);p.fill(circle(180,86,1.5),INK);p.fill(circle(179,91,1.4),INK)
for q in ([(152,90),(146,96)],[(144,86),(138,92)]):p.ln(q,FUR[0],2.8)
# leather cap with singed ear flaps
p.cel(cat([(64,86,1),(64,64),(80,46),(106,40),(128,50,1),(116,62),(108,72),(98,96),(92,112,1),(76,112),(68,102)]),HIDE,(4,4),(2.8,2.4),3.5,S([(92,46),(84,66),(82,94)],HIDE[0],3))
p.cel(circle(84,88,9),PINK,(2.6,2.4),(1.8,1.6),3);p.fill(circle(85,89,3.6),PINK[0])
# goggles
p.ln([(70,72),(96,68),(118,66)],INK,10);p.ln([(70,72),(96,68),(118,66)],IRON[0],6)
for x,y,r in ((143,71,9.4),(121,71,13)):
    p.cel(circle(x,y,r+3),BRASS,(3,3),(2,1.8),3.2);p.fill(circle(x,y,r),INK);p.fill(circle(x,y,r-1.8),'#4fd8c4');p.fill(cat([(x-r*.7,y+r*.1),(x-r*.1,y-r*.72),(x+r*.3,y-r*.6),(x-r*.4,y+r*.4)]),'#dcfff4');p.fill(ell(x+r*.28,y+r*.2,r*.26,r*.34),INK)

# ---- the ladle. Own frame along the shaft
p=new('ladle',(90,139),'arm_near')
f=Frame((22,148),(200,125))
p.cel(tube([f(0,0),f(150,0)],[7.6,7],False),WOOD,(1.6,1.8),(1.1,1),3.2);p.cel(circle(*f(-3,0),6),IRON,(2,2),(1.4,1.2),3)
p.cel(tube([f(112,0),f(168,0)],[10,9],False),IRON,(1.8,2.2),(1.4,1.2),3)
x,y=f(176,-4)
for a,b,w in (((x-6,y-8),(x-12,y-26),9),((x+8,y-8),(x+11,y-32),11)):
    g=Frame(a,b);p.cel(cat([g(-4,-w/2),g(g.L*.5,-w*.5),g(g.L,0,1),g(g.L*.5,w*.4),g(-4,w/2)]),MELT,(1.6,1.4),(1.2,1),2.8)
p.cel(ell(x,y-4,21,8,0),MELT,(2,2),(1.8,1.6),3.2);p.cel(cat([(x-23,y-4,1),(x-10,y+1),(x+10,y+1),(x+23,y-4,1),(x+19,y+13),(x+8,y+21),(x-8,y+21),(x-19,y+13)]),IRON,(4,4),(2.4,2.2),3.4)
p.cel(cat([(x+8,y-1,1),(x+18,y-2,1),(x+17,y+10),(x+13,y+18),(x+10,y+9)]),MELT,(1.4,1.2),(1.2,1),2.6)
p=new('arm_near',(74,112),'body')
p.cel(tube([(74,112),(64,128),(78,138)],[32,29,24]),SHIRT,(4.4,4),(2.6,2.4),3.5);p.cel(tube([(72,124),(80,146)],[9,9]),SHIRT,(2,2),(1.4,1.2),3);mitt(p,91,135,PINK)
ORDER=['crucible','arm_far','foot_far','foot_near','body','head','ladle','arm_near']
