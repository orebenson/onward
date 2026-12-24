"""Run with python source/build.py from thorn_elder. Set CHROMIUM for system Chrome."""
import json, re, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parents[3]
sys.path.insert(0,str(root/'tools'))
from vec import Part, INK, leaf, tube, ell, cat, poly, circle

oak = ('#482335','#975237','#efac58')
sap = ('#73363a','#d57b36','#ffdf83')
moss = ('#103f42','#268453','#bde45c')
lime = ('#426132','#96c936','#fffb99')
rose = ('#801646','#f23865','#ffac94')
heart = ('#dc4260','#ffd75c','#ffffcd')
parts = []

def joint(name,x,y,parent=None):
    p = Part(name,(x,y),parent)
    parts.append(p)
    return p

def limb(p,path,width,pal=oak,floor=None):
    d=tube(path,width)
    # Press the outline flat so its ink ends on the ground line at y 190.
    if floor: d=re.sub(r'(\S+) (\d+\.\d+)',lambda m:f'{m[1]} {min(float(m[2]),floor):.2f}',d)
    p.cel(d,pal,s=5,h=2.5,ink=3)
    p.fill(tube(path[:3] if floor else path,[1,4,1],False),pal[0])

def knot(p,x,y,r):
    p.cel(ell(x,y,r,r*1.25,25),sap,ink=2)
    p.fill(ell(x,y,r*.65,r*.87,25),INK)
    p.fill(ell(x+1,y+1,r*.34,r*.52,25),lime[1])

def spray(p,x,y,d):
    for i,(u,v) in enumerate([(5,-25),(23,-18),(25,3)]):
        leaf(p,[(x,y),(x+d*u*.46,y+v*.7),(x+d*u,y+v)],12,[moss,lime,moss][i],ink=2)

# Taproot flares out into split, weight-bearing toes.
for side,d,x in [('east',1,110),('west',-1,78)]:
    p=joint(side,x,141)
    for i in range(3):
        a=x+d*(59-i*22)
        limb(p,[(x,139),(a-12*d,156),(a,176),(a+d*17,189)],[29,25,20,8],floor=188.5)
        leaf(p,[(x,142),(a-15*d,158),(a+4*d,177)],11,sap,ink=2)
        knot(p,a-10*d,163,4)
    spray(p,x+d*31,157,d)
p=joint('bole',91,142)
limb(p,[(93,140),(77,103),(88,74)],[48,68,41])
for i in range(5):
    x=52+i*14
    leaf(p,[(81+i*4,88),(x+2,123),(x-9,155)],21,oak if i%2 else sap)
knot(p,85,127,11)
spray(p,56,128,-1)

# The long bough bears the flower. A hooked thorn hangs under its heel.
p=joint('bough',105,109,'bole')
limb(p,[(101,107),(132,126),(160,111),(161,77)],[36,31,26,19])
leaf(p,[(119,113),(141,119),(166,98)],15,moss)
leaf(p,[(149,128),(173,140),(187,182)],21,sap)
leaf(p,[(159,127),(181,121),(196,106)],13,lime)
knot(p,159,117,10)
spray(p,137,137,1)
p=joint('palm',160,84,'bough')
p.cel(ell(157,79,25,22),oak)
for d in [-1,1]:
    leaf(p,[(159,95),(158+d*17,81),(157+d*30,65)],17,moss)
knot(p,157,86,8)
p=joint('bud',157,67,'palm')
p.cel(cat([(157,14,1),(177,46),(158,68),(138,48)]),rose)
p.cel(ell(157,44,11,17),heart,ink=2)
p.fill(ell(154,39,4,7),heart[2])
for d,side in [(-1,'inner'),(1,'outer')]:
    p=joint(side,157+d*4,68,'palm')
    leaf(p,[(157+d*3,67),(157+d*18,53),(157+d*26,27)],18,rose)
    leaf(p,[(157,72),(157+d*14,64),(157+d*28,49)],13,lime,ink=2)
    p=joint(side+'_finger',157+d*15,80,'palm')
    limb(p,[(157+d*15,80),(157+d*34,61),(157+d*35,39)],[16,14,7])
    leaf(p,[(157+d*35,47),(157+d*39,32),(157+d*31,16)],12,sap,ink=2)
    knot(p,157+d*33,59,5)

# Split lightning scar framing an amber eye beneath a broken crown.
p=joint('crown',81,87,'bole')
for x,y,d in [(59,68,-1),(84,56,1)]:
    limb(p,[(x,y),(x+12*d,38),(x+23*d,12)],[22,16,2])
    leaf(p,[(x+9*d,43),(x+26*d,41),(x+40*d,24)],12,sap)
    spray(p,x+13*d,36,-d)
p.cel(cat([(39,48,1),(71,56),(101,42,1),(113,82),(89,111,1),(47,91)]),oak)
p.fill(cat([(50,66),(105,57,1),(95,94),(69,95)]),INK)
p.cel(ell(86,78,15,12,-20),lime,ink=2)
p.fill(ell(90,77,4,9),INK).fill(circle(85,74,3),'#fff')
for x,y in [(40,49),(60,42),(79,40)]:
    leaf(p,[(x,y),(x+9,y+17),(x+25,y+25)],20,sap)
for x in [65,79,93]:
    leaf(p,[(x,90),(x-1,101),(x-8,119-(x-65)*.35)],15,moss)
spray(p,54,71,-1)
knot(p,53,81,8)

out=root/'characters/thorn_elder'
rig=json.loads((out/'rig.json').read_text())
rig.update(parts={},bones={},parents={},draw_order=[p.name for p in parts])
rig['points']['bud']=[157,44]
with tempfile.TemporaryDirectory() as tmp:
    svg={p.name:'<svg xmlns="http://www.w3.org/2000/svg" width="960" height="880" viewBox="-10 -10 240 220">'+''.join(p.out)+'</svg>' for p in parts}
    Path(tmp,'svgs.json').write_text(json.dumps(svg))
    subprocess.run(['node',root/'characters/reed_hydra/source/raster.mjs'],cwd=tmp,check=True)
    for p in parts:
        im=Image.open(Path(tmp,'raw',p.name+'.png'))
        l,t,r,b=im.getchannel('A').getbbox()
        l,t,r,b=l//4,t//4,-(-r//4),-(-b//4)
        im.crop((4*l,4*t,4*r,4*b)).save(out/'parts'/(p.name+'.png'))
        x,y=p.pivot
        rig['parts'][p.name]=dict(bone=p.name,size=[r-l,b-t],anchor=[x+10-l,y+10-t],rotation=0)
        rig['bones'][p.name]=[x,y]
        if p.parent: rig['parents'][p.name]=p.parent
if set(rig['motion'])!=set(rig['bones']):
    rig['motion']={k:[0,0,0] for k in rig['bones']}
    rig['prepare']={k:0 for k in rig['bones']}
(out/'rig.json').write_text(json.dumps(rig,indent=2)+'\n')
