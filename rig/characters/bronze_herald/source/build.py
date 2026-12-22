# Build from any working directory. Set CHROMIUM for a system browser.
import io, json, os, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root.parents[1] / 'tools'))
from vec import Part, poly, circle, tube, INK
import math
from vec import ell, cat

bronze = ('#763537','#ca7141','#ffc878')
brass = ('#89382c','#ee9c42','#fff1ad')
steel = ('#29213b','#50445e','#a6969c')
patina = ('#103341','#167171','#77e2c8')
cloth = ('#541836','#b52848','#ff8360')
light = ('#058181','#57efd7','#effffe')
parts = []


def joint(name, x, y, parent=None):
    p = Part(name, (x, y), parent)
    parts.append(p)
    return p


def slab(p, pal, *xy, ink=3.4):
    p.cel(poly(zip(xy[::2], xy[1::2])), pal, s=4, h=3.3, ink=ink)


def pin(p, x, y, r):
    p.cel(circle(x, y, r), brass, s=2, h=2, ink=2.4)
    p.ln([(x-2, y+1), (x+2, y-1)], INK, 2)

# A backward streaming standard echoes the long horsehair comb.
p = joint('standard', 76, 71, 'breast')
for i in range(3):
    a,b = 9+8*i,141+9*i
    p.cel(cat([(72,62),(38,84),(a,b,1),(a+20,b-16,1),(a+18,b-5,1),(72,102)]),
          cloth if i!=1 else patina,5,3,3.2)

# Split greaves meet a common horizontal sole at 190.
for side,x in [('far',119),('near',56)]:
    p = joint('boot_'+side,x,144)
    slab(p,steel,x-17,130,x+20,129,x+19,166,x+35,174,x+36,188,x-24,188,x-22,163,ink=4)
    slab(p,bronze,x-23,181,x-19,161,x+8,155,x+33,171,x+36,181)
    for j in range(2):
        a=x+4+j*13
        slab(p,brass,a,162+j*4,a+10,163+j*5,a+16,181,a+5,181,ink=2.6)
    slab(p,patina,x-22,157,x-24,125,x+18,124,x+13,157,x-4,171)
    slab(p,bronze,x-22,144,x-24,123,x+18,119,x+16,145,x-1,157)
    slab(p,brass,x-19,130,x-1,140,x+15,129,x-1,151,ink=2.6)

p = joint('breast',95,130)
slab(p,steel,48,67,107,48,145,76,144,129,108,151,55,122)
for y in (131,116,101):
    slab(p,bronze,49,y-16,108,y-11,143,y-20,139,y+4,104,y+21,46,y+5)
slab(p,patina,47,69,82,51,143,64,147,102,112,119,48,96)
slab(p,brass,51,54,109,70,139,54,146,76,110,94,61,77)

# A slit of enamel set deep under a heavy brow. Vents fan out at the cheek.
p = joint('helm',104,69,'breast')
slab(p,bronze,71,32,99,18,134,21,149,42,143,76,125,92,86,75)
slab(p,steel,82,39,126,45,148,36,145,60,127,78,91,62)
slab(p,light,95,48,124,54,122,62,ink=2.4)
slab(p,light,132,53,145,47,132,61,ink=2.4)
slab(p,brass,73,41,94,24,127,20,148,30,152,42,128,50,90,43)
slab(p,bronze,89,46,108,61,122,66,127,87,99,79,89,65)
for x in (99,106,113):
    p.ln([(x,61+(x-99)*.5),(x+2,73+(x-99)*.4)],INK,2.6)
slab(p,brass,122,45,132,44,137,64,129,76,124,64)
pin(p,86,46,10)
p = joint('crest',99,31,'helm')
slab(p,steel,49,4,97,5,120,18,104,35,79,28,47,30,15,47)
for i in range(5):
    x,y=91-i*13,5+i*2
    slab(p,cloth,x-8,y,x+5,y,x+20,25,x+9,27,x-28,39+i*3,ink=3)
slab(p,brass,73,24,103,17,118,26,102,34,72,36)

# The elbow pins the forearm under overlapping shells.
p = joint('gauntlet',68,82,'breast')
slab(p,steel,29,78,77,64,100,108,82,141,49,138)
for y in (116,103,90):
    slab(p,bronze,34,y-8,76,y-15,94,y+6,56,y+18,38,y+12)
slab(p,bronze,15,91,24,61,55,47,86,58,97,81,79,104,60,92,41,97)
slab(p,brass,19,83,34,60,60,54,84,65,95,83,56,70)
slab(p,patina,29,83,56,65,79,83,57,103)
pin(p,56,82,11)
p = joint('elbow',69,126,'gauntlet')
slab(p,steel,51,119,75,104,138,97,153,129,85,151,57,144)
slab(p,bronze,72,110,127,101,140,131,80,148)
slab(p,brass,54,120,67,111,84,118,86,135,69,144,52,135)
pin(p,69,127,9)
for x in (91,111):
    p = joint('strap_'+str(x),x,120,'elbow')
    slab(p,patina,x-11,104,x+2,101,x+14,142,x,147)
    slab(p,brass,x-6,116,x+6,112,x+10,124,x-3,128,ink=2.5)
    p.ln([(x,116),(x+3,124)],INK,2.6)

# A cast shield with a fluted bronze rim, pointed sun rays and an inset glass boss.
p = joint('lance',138,117,'elbow')
slab(p,steel,124,85,155,81,166,153,132,144)
for x,pal in [(157,steel),(165,bronze),(171,brass)]:
    p.cel(ell(x,117,42,64,-9),pal,5,4,3.6)
p.cel(ell(171,117,35,55,-9),patina,5,3,3)
def radial(i,r):
    a=math.pi*i/6
    return (171+31*math.cos(a)*r+8*math.sin(a)*r,117+51*math.sin(a)*r)
for i in range(12):
    p.cel(poly([radial(i-.6,.51),radial(i,1),radial(i+.6,.51),radial(i,.36)]),
          brass if i%2 else bronze,3,2,2.4)
p.cel(ell(173,117,21,30,-9),bronze,5,4,3.6)
p.cel(ell(175,117,15,23,-9),steel,4,3,3)
slab(p,light,174,98,187,117,178,136,163,116)
p.fill(poly([(174,104),(183,117),(176,119)]),patina[1])
rig = json.loads((root / 'rig.json').read_text())
rig.update(parts={}, bones={}, parents={}, draw_order=[], motion={}, prepare={})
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
rig['points'].update(look=[116,55], bar=[109,-14])
rig['motion'].update(breast=[.6,2,8], helm=[1,1,-5], crest=[2,3,4],
                     standard=[2,5,6], gauntlet=[-1,2,-10], elbow=[.6,-2,9], lance=[-.5,-1,-6])
# Guard until .55, compress toward the rear boot, release into the outer rim.
# At contact, rim pixel (179,181) meets the original field point (187,187).
rig['acts'] = dict(
    idle=dict(lag=dict(crest=.7,standard=.9,elbow=.45), breath={}, track=dict(helm=.3)),
    bash=dict(rests='lance',track={},swell={},
              at=[0,.2,.45,.55,.76,.90,1,1.14,1.45,2],
              turn=dict(breast=[0,-3,-4,-4,-8,-3,8,6,-1,0],
                        helm=[0,6,7,7,9,6,-5,-5,2,0],
                        crest=[0,-6,-4,0,-6,-3,4,8,-3,0],
                        standard=[0,8,10,9,15,3,6,-6,-4,0],
                        gauntlet=[0,8,10,9,17,7,-10,-6,4,0],
                        elbow=[0,-16,-21,-19,-16,-4,9,7,-4,0],
                        strap_91=[0,6,8,7,10,8,-4,-6,2,0],
                        strap_111=[0,4,6,7,9,10,-3,-4,2,0],
                        lance=[0,6,8,10,14,5,-6,-8,1,0])),
    stagger=dict(at=[0,.2,.65,1],swell={},
                 turn=dict(breast=[0,-6,2,0],helm=[0,-8,4,0],crest=[0,12,-6,0],
                           gauntlet=[0,8,-2,0],elbow=[0,-5,2,0],lance=[0,6,-3,0])),
    defeat=dict(at=[0,.3,.7,1],swell={},
                turn=dict(breast=[0,-5,-17,-26],helm=[0,-5,10,22],
                          crest=[0,12,-8,-18],gauntlet=[0,8,25,34],elbow=[0,-4,-15,-23],
                          lance=[0,4,13,24],standard=[0,8,18,24])))
bash=rig['acts']['bash']
rig['prepare']={k:v[4] for k,v in bash['turn'].items()}
(root / 'rig.json').write_text(json.dumps(rig, indent=2)+'\n')
