import math
# Build from any working directory. Set CHROMIUM for a system browser.
import io, json, os, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root.parents[1] / 'tools'))
from vec import Part, poly, circle, tube, INK

stone = ('#42364e', '#81768b', '#dbceb7')
granite = ('#322b43', '#625774', '#b3a5ab')
hide = ('#431e31', '#954034', '#f18747')
brass = ('#852e24', '#ea7c31', '#ffdc79')
steel = ('#35405a', '#81a2b8', '#eefbff')
fire = ('#ea491e', '#ff9e16', '#fff8a2')
parts = []


def joint(name, x, y, parent=None):
    p = Part(name, (x, y), parent)
    parts.append(p)
    return p


def slab(p, pal, *xy, ink=3.4):
    p.cel(poly(zip(xy[::2], xy[1::2])), pal, s=4, h=3.3, ink=ink)

from vec import ell, cat, leaf
jade = ('#093644','#167464','#56ddaa')
moss = ('#26534b','#78ac43','#ddf570')
shell = ('#203345','#375776','#93b2be')
ochre = ('#8a3926','#e28834','#ffdf7c')
silk = ('#803337','#c44c39','#ff9974')
aqua = ('#15787f','#60efd0','#edfff9')

# Three descending loops terminate at a broad ventral scale.
p = joint('coils',90,163)
p.cel(cat([(16,188,1),(9,164),(41,141),(105,132),(160,143),
           (178,166),(145,188,1)]),jade,7,4,4)
for x in range(26,150,18):
    slab(p,moss,x-7,184,x-14,167,x+5,153,x+13,159,x+3,171,x+6,184,ink=2.8)
for j,(x,y) in enumerate([(16,164),(35,142),(56,122)]):
    p.cel(cat([(x,y,1),(x+30,y-30),(122,y-29),(156,y-9),
               (154,y+4,1),(109,y-4),(x+35,y-3)]),jade,6,4,3.5)
    for i in range((145-x)//16):
        a=x+14+16*i
        b=y-10-11*math.sin(math.pi*(a-x)/(155-x))
        slab(p,jade,a-8,b,a-3,b-7,a+10,b-5,a+6,b+7,a-3,b+11,ink=2.2)
    p.ln([(x+12,y-3),(x+44,y-11),(112,y-11),(150,y)],jade[2],2.5)

p=joint('torso',92,125,'coils')
slab(p,shell,50,83,71,63,103,65,127,87,116,125,79,142,55,127)
for x,y in [(64,119),(62,104),(59,89)]:
    slab(p,ochre,x,y-11,96,y,122,y-11,115,y+5,92,y+16,x,y+3,ink=3)
    p.ln([(x+8,y-2),(92,y+9),(112,y-1)],INK,2.2)
# A cobra hood fringed in plated reeds, with a slit of daylight at the jaw.
p=joint('hood',87,78,'torso')
p.cel(cat([(53,103,1),(25,73),(34,35),(67,13),(105,19),
           (130,45),(115,82),(77,78)]),jade,7,4,4)
for i in range(5):
    x,y=36+i*5,75-i*12
    leaf(p,[(82,66),(x+8,y+7),(x-15,y-10)],16,moss,ink=3)
slab(p,shell,61,31,96,14,118,22,131,44,116,65,100,61,89,82,65,68)
slab(p,moss,85,58,116,49,142,56,146,69,129,75,118,72,103,81,91,71)
slab(p,shell,83,44,124,47,120,60,101,64)
slab(p,aqua,94,50,118,50,112,57,104,57,ink=2)
slab(p,ochre,72,37,98,24,115,31,137,47,108,46,88,50)
slab(p,ochre,76,46,90,26,84,6,68,29,68,57)
slab(p,shell,92,68,114,74,139,68,129,79,101,84,ink=2.5)
for x in (122,134):
    slab(p,aqua,x-4,69,x+3,68,x,80,ink=2)
p.ln([(129,59),(134,61)],INK,3)

p=joint('bow',114,92,'torso')
slab(p,shell,104,79,128,80,151,103,176,126,168,145,144,131,112,115)
for x,y in [(148,114),(135,102),(122,90)]:
    slab(p,ochre,x-10,y+10,x-7,y-14,x+11,y-11,x+20,y+6,x+8,y+19,ink=3)
p.cel(ell(166,143,13,12),jade,4,3,3)

# A horn bow in two flexible halves and two strings sharing the nock.
for name,tip,control in [('upper',(191,56),(208,92)),('lower',(110,174),(134,172))]:
    p=joint(name,166,143,'bow')
    points=[(166,143),control,tip]
    p.cel(tube(points,[14,12,4]),ochre,4,3,3.3)
    p.ln(points,INK,2)
    p.cel(ell(*tip,5,5),aqua,2,2,2.6)
    p=joint('cord_'+name,83,97,'fingers')
    p.cel(tube([(83,97),tip],[2.5,2.5]),aqua,0,0,1.1)

p=joint('arrow',83,97,'fingers')
p.cel(tube([(83,97),(198,161)],[5,4]),aqua,2,1,2)
slab(p,aqua,184,144,208,167,176,165,189,158,ink=2.6)
slab(p,silk,80,95,64,77,82,85,98,105,73,103,59,92,ink=2.6)
p=joint('elbow',69,82,'torso')
slab(p,shell,59,72,77,92,47,115,17,116,14,100,33,82)
for x,y in [(53,80),(41,85),(28,91)]:
    slab(p,shell,x-9,y,x+4,y-9,x+15,y-4,x+17,y+17,x+2,y+12,x-8,y+15)
p=joint('draw',25,106,'elbow')
slab(p,jade,20,94,57,94,81,86,91,103,49,121,24,118)
for x in (53,39,25):
    slab(p,ochre,x-5,95,x+6,89,x+17,103,x+11,120,x-4,119,x+1,106,ink=2.8)
p=joint('fingers',83,97,'draw')
p.cel(ell(79,98,14,12),moss,4,3,3.3)
for y in (88,96,104):
    p.cel(ell(85,y,9,5,-12),jade,2.5,2,2.5)

rig = json.loads((root / 'rig.json').read_text())
rig.update(parts={}, bones={}, parents={}, draw_order=[], motion={}, prepare={})
rig["points"]["look"]=[110,54]
with sync_playwright() as driver:
    browser = driver.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page = browser.new_page(viewport={'width': 960, 'height': 840})
    for p in parts:
        svg = '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="840" viewBox="-10 -10 240 210">' + ''.join(p.out) + '</svg>'
        page.set_content('<style>body{margin:0}</style>' + svg)
        im = Image.open(io.BytesIO(page.screenshot(omit_background=True)))
        l,t,r,b = im.getbbox()
        l,t,r,b = l//4,t//4,(r+3)//4,(b+3)//4
        name = p.name
        im.crop((4*l,4*t,4*r,4*b)).save(root / 'parts' / (name+'.png'), optimize=True)
        rig['parts'][name] = dict(bone=name, size=[r-l,b-t], anchor=[p.pivot[0]+10-l,p.pivot[1]+10-t], rotation=0)
        rig['bones'][name] = p.pivot
        rig['draw_order'].append(name)
        if p.parent:
            rig['parents'][name] = p.parent
        rig['motion'][name] = [0,0,0]
    browser.close()
(root / 'rig.json').write_text(json.dumps(rig, indent=2)+'\n')
