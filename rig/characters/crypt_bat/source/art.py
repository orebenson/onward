"""Crypt Bat. A grave robber with a skull for a mask, carrying off a soul lantern. Rest-canvas logical units, facing right."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[3]/"tools"))
from vec import *
# palettes: shade, base, light
BONE=("#a98c74","#ead9b4","#fffae2");IRON=("#20243a","#434b63","#8292ae");SOUL=("#3f9a4c","#a4ee6c","#ecffbe");WAX=("#c9a988","#f3e3c2","#fffbe9")
WOOD=("#4a2a2c","#80503a","#bd8656");BRASS=("#8a4a22","#dc9a3a","#ffe08c");CLOTH=("#1f1a30","#3b3452","#675d84");RAG=("#6d5a50","#ae9676","#ddc9a0")
parts=[]
def new(name,pivot,parent=None):
    p=Part(name,pivot,parent);parts.append(p);return p
def rivet(p,x,y,r=2.3,pal=BRASS):p.fill(circle(x,y,r+1.1),INK);p.fill(circle(x,y,r),pal[1]);p.fill(circle(x-.6,y-.7,r*.45),pal[2])
def flame(p,x,y,h,w):
    """Soulfire: ink edge, green body, pale heart."""
    p.cel(cat([(x-w,y),(x-w*.9,y-h*.4),(x-w*.1,y-h,1),(x+w*.35,y-h*.62),(x+w,y-h*.32),(x+w*.8,y)]),SOUL,(1.6,1.2),(1.2,.8),2.6);p.fill(cat([(x-w*.45,y-1),(x-w*.3,y-h*.3),(x,y-h*.58,1),(x+w*.45,y-h*.2),(x+w*.35,y-1)]),"#fbffe6")

FUR=("#2c2142","#54406f","#8c70a6");SKIN=("#5a2442","#a0465f","#dc8084");FAR=("#3c1a36","#6f3150","#9c5068")
def wing(name,pivot,A,B,tips,web,pal,arm):
    # arm A to wrist B, finger bones from the wrist, membrane scalloped between their tips
    p=new(name,pivot,"body")
    pts=[(*A,1),(*B,1)]
    for i,t in enumerate(tips):
        pts.append((*t,1))
        if i<len(web):pts.append(web[i])
    p.cel(cat(pts),pal,(5,4),(2.4,2),3.4,"".join(S([B,((B[0]+t[0])/2+2,(B[1]+t[1])/2-4),t],pal[0],3.4) for t in tips[1:]))
    for t in tips[1:-1]:p.ln([B,((B[0]+t[0])/2+1,(B[1]+t[1])/2-5),t],INK,3.4);p.ln([B,((B[0]+t[0])/2+1,(B[1]+t[1])/2-5),((B[0]+3*t[0])/4,(B[1]+3*t[1])/4)],pal[2],1.4)
    p.cel(tube([A,((A[0]+B[0])/2,(A[1]+B[1])/2+5),B],[15,10,8]),arm,(2,1.8),(1.4,1.2),3.2)
    return p
p=wing("wing_far",(124,112),(124,112),(166,56),[(214,42),(218,92),(186,116),(140,126)],[(204,70),(198,96),(160,112)],FAR,("#231a36","#41315a","#6a5486"))
p.cel(cat([(160,54),(166,38,1),(173,52),(169,60)]),BONE,(1.4,1.2),(1,.8),2.6)
# ---- hooked feet hang the lantern
p=new("foot",(104,142),"body")
p.cel(tube([(96,138),(94,150),(101,160)],[11,8,6]),FUR,(2,1.6),(1.2,1),3);p.cel(tube([(114,138),(118,150),(110,160)],[11,8,6]),FUR,(2,1.6),(1.2,1),3)
for a in ([(99,157),(104,166),(110,163)],[(112,157),(108,167),(101,164)]):p.ln(a,INK,5.6);p.ln(a,BONE[1],2.4)
p=new("lantern",(105,162),"foot")
p.ln([(97,176),(97,166),(105,160),(113,166),(113,176)],INK,5);p.ln([(97,176),(97,166),(105,161),(113,166),(113,176)],BRASS[1],1.9)
p.cel(poly([(92,178),(98,170),(112,170),(118,178)]),IRON,(2,1.6),(1.4,1.2),2.8)
p.cel(cat([(94,178,1),(116,178,1),(118,192),(114,202,1),(96,202,1),(92,192)]),SOUL,(2.4,2),(2,1.6),2.8,F(cat([(101,199),(100,192),(105,181,1),(109,190),(109,199)]),"#fbffe6"))
for x in (101,109):p.ln([(x,178),(x,202)],INK,2)
p.cel(poly([(92,201),(118,201),(115,207),(95,207)]),IRON,(2,1.4),(1.2,1),2.8)
# ---- barrel chest in shaggy tufts, ribs showing through a bald patch
p=new("body",(106,118))
p.cel(cat([(88,92),(106,86),(126,94),(135,112),(130,134,1),(123,132),(119,148,1),(110,141),(103,151,1),(97,141),(87,145,1),(86,133),(76,132,1),(78,110)]),FUR,(5.4,4.4),(3,2.6),3.5)
p.cel(cat([(106,108),(122,106),(127,118),(121,132),(108,135),(99,124)]),SKIN,(2.8,2.4),(1.8,1.6),2.8)
for y,w in ((113,8),(120,10),(127,7)):p.ln([(114-w,y+1),(115,y-1.6),(114+w,y)],INK,5);p.ln([(114-w,y+1),(115,y-1.6),(114+w,y)],BONE[1],2.4)
# ---- jaw, hinged behind the mask
p=new("jaw",(114,100),"head")
p.cel(cat([(106,96,1),(118,106),(134,108),(150,102,1),(148,113),(134,121),(116,117),(106,108)]),SKIN,(2.6,2.6),(1.6,1.6),3.2)
p.fill(poly([(122,108),(126,99),(130,108.4)]),INK);p.fill(poly([(123.6,107.5),(126,102),(128.4,107.8)]),BONE[2]);p.fill(poly([(138,108),(143,97),(147,105)]),INK);p.fill(poly([(140.2,106.4),(142.8,100.6),(145,104.8)]),BONE[2])
# ---- head: tall torn ears, ruff, and a small animal skull worn as a mask
p=new("head",(108,98),"body")
def ear(o,i,pal):p.cel(cat(o),pal,(3.4,3),(2.2,1.8),3.4);p.cel(cat(i),SKIN,(2.6,2.2),(1.2,1),2.4)
ear([(126,70,1),(134,40),(150,18,1),(155,44),(148,74,1)],[(134,66,1),(139,46),(148,30,1),(149,50),(144,68,1)],("#231a36","#41315a","#6a5486"))
ear([(82,82,1),(74,48),(82,12,1),(98,30),(100,41,1),(105,38,1),(116,68,1)],[(89,72,1),(83,48),(86,26,1),(97,42),(106,64,1)],FUR)
p.cel(cat([(82,72),(100,60),(124,58),(142,68),(148,84),(140,100),(118,107),(98,110,1),(97,103),(86,107,1),(87,98),(76,98,1),(79,86)]),FUR,(4.6,4.4),(2.8,2.4),3.5)
p.cel(cat([(98,66),(114,58),(134,62),(150,74),(166,86),(167,95),(156,100,1),(152,95,1),(147,102,1),(142,96,1),(137,103,1),(131,96,1),(118,99),(104,92),(97,80)]),BONE,(3.6,3.4),(2.4,2.2),3.4)
p.ln([(124,60),(121,68),(127,73)],INK,2.2)
p.fill(cat([(104,78,1),(113,72),(124,78,1),(124,89),(114,93),(105,88)]),INK);p.fill(cat([(108,81,1),(121,82,1),(120,88),(113,90),(108,86)]),SOUL[1]);p.fill(circle(116,85.4,2.4),"#fbffe6")
p.fill(cat([(133,78,1),(142,79,1),(145,87),(139,90),(133,86)]),INK);p.fill(cat([(135.4,81.4,1),(141,82.4,1),(141.6,86.6),(136,85.8)]),SOUL[1])
p.fill(poly([(154,87),(160,86),(158,92)]),INK)
p=wing("wing",(88,112),(88,112),(46,52),[(6,30),(-14,86),(16,122),(66,134)],[(0,62),(4,94),(38,118)],SKIN,FUR)
p.cel(cat([(38,50),(44,30,1),(53,47),(51,57)]),BONE,(1.6,1.4),(1.2,1),2.8)
p.fill(cat([(30,102,1),(38,92,1),(40,106,1),(36,113,1)]),INK)
# He hangs in the air: lift the whole drawing clear of the ground.
for p in parts:p.out=['<g transform="translate(0 -30)">',*p.out,"</g>"];p.pivot=(p.pivot[0],p.pivot[1]-30)
ORDER=["wing_far","foot","lantern","body","jaw","head","wing"]
