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


def pin(p, x, y, r):
    p.cel(circle(x, y, r), brass, s=2, h=2, ink=2.4)
    p.ln([(x-2, y+1), (x+2, y-1)], INK, 2)


# Broad splayed supports with cleft basalt toes below sliding shin plates.
for side, x in [('far', 129), ('near', 60)]:
    p = joint('boot_' + side, x, 145)
    slab(p, granite, x-21,123,x+18,119,x+22,160,x+35,169,x+39,188,x-28,188,x-28,163)
    for y in (157, 142, 127):
        slab(p, stone, x-30,y,x-9,y-7,x+22,y-6,x+25,y+10,x-6,y+16,x-27,y+9)
    for j in range(3):
        u = x + j*21 - 25
        slab(p, stone if j else granite, u,175,u+8,168,u+19,168,u+25,186,u+1,186)

p = joint('breast', 92, 136)
slab(p, granite, 24,59,49,35,103,39,144,56,148,106,127,151,62,150,23,105)
for y in (128,109,90,71):
    slab(p, stone, 40,y-12,106,y-1,143,y-12,140,y+6,110,y+21,53,y+12)
slab(p, hide, 46,54,63,51,108,100,142,71,148,86,111,122,98,118)
slab(p, brass, 93,99,108,89,121,104,107,119)
p.fill(poly([(102,103),(108,97),(114,104),(108,110)]), INK)

# Split hardhat. The furnace behind the visor lights the cut vents.
p = joint('helm', 101, 69, 'breast')
slab(p, granite, 66,28,107,16,143,29,149,54,136,82,109,91,78,75)
slab(p, stone, 79,50,123,60,149,49,144,71,124,89,103,85,82,70)
for x in (104,115,126,137):
    y = 66 - abs(120-x)*.4
    p.ln([(x,y),(x-1,y+11)], INK, 5)
    p.ln([(x,y),(x-1,y+6)], '#ff8a25', 2)
slab(p, fire, 80,36,150,32,146,52,125,64,91,54)
p.ln([(124,43),(125,62)], INK, 6)
slab(p, stone, 52,37,61,17,86,7,110,11,118,16,123,11,140,17,149,35,119,49,85,41)
slab(p, brass, 60,30,124,40,150,30,159,35,124,51,58,41)
slab(p, hide, 80,10,92,8,105,18,110,44,96,42,92,23)
p.cel(circle(106,28,12), brass, s=3, h=3, ink=3)
p.cel(circle(107,28,7), fire, s=2, h=3, ink=2)
p.fill(circle(106,26,4), '#ffffcc')

p = joint('arm_far', 133, 81, 'breast')
slab(p, granite, 118,80,126,66,144,67,162,88,163,115,134,124,128,109)
slab(p, stone, 121,71,140,64,153,78,143,98,121,92)
pin(p, 136, 79, 6)

p = joint('gauntlet', 55, 83, 'breast')
slab(p, granite, 22,74,61,61,77,92,79,134,50,147,26,132,16,106)
for y in (108, 93):
    slab(p, granite, 18,y,44,y-12,75,y-7,76,y+6,49,y+13,22,y+20)
slab(p, hide, 12,77,64,53,85,82,62,104,16,110)
slab(p, stone, 6,91,14,57,31,44,48,49,53,44,73,49,85,78,57,97,27,92,13,99)
slab(p, granite, 18,63,40,50,66,55,71,74,46,89,18,85)
pin(p, 44, 70, 12)
p.ln([(16,59),(27,66),(22,73),(31,76)], INK, 3)

p = joint('elbow', 58, 128, 'gauntlet')
slab(p, stone, 36,121,72,108,106,109,111,135,67,154,42,146)
for x in (61,76,91):
    slab(p, hide if x == 76 else granite, x-11,110,x+3,104,x+17,143,x+3,149)
pin(p, 54, 132, 7)

p = joint('pick', 108, 125, 'elbow')
p.cel(tube([(88,130),(189,102)], [13,12]), hide, h=3, ink=3)
# Chipped wedge and blunted hammer poll held by two brass hoops.
slab(p, steel, 160,58,181,48,191,62,187,69,196,68,201,98,203,128,196,147,199,152,190,182,184,134,175,114,168,85,170,77)
slab(p, granite, 156,55,182,42,189,54,161,69)
slab(p, granite, 166,92,198,82,207,116,174,125)
for x,y in [(164,90),(172,117)]:
    slab(p, brass, x,y,x+35,y-11,x+38,y-1,x+3,y+10, ink=2.5)
pin(p, 186, 104, 8)
p.ln([(191,128),(192,141),(189,146)], steel[0], 3)

for side,x,y in [('far',149,113),('near',108,125)]:
    p = joint('grip_' + side, x, y, 'pick')
    slab(p, hide, x-19,y-11,x+4,y-21,x+15,y-15,x+18,y+7,x+11,y+17,x-15,y+17)
    for j in range(3):
        a,b = x-16+10*j,y-9-3*j
        slab(p, stone, a,b,a+9,b-3,a+14,b+18,a+11,b+23,a+3,b+22, ink=2.5)
    slab(p, granite, x-15,y-10,x-9,y-18,x+8,y-20,x+11,y-11,x-7,y-5, ink=2.5)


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

# Hide the far shoulder behind the chest as the hand swings up and past it.
rig['draw_order'].remove('arm_far')
rig['draw_order'].insert(2, 'arm_far')
rig['motion'].update(breast=[1,3,0], helm=[2,3,0], boot_far=[0,-10,0],
                     boot_near=[0,10,0], gauntlet=[2,3,0], elbow=[-2,-4,0],
                     pick=[1,2,0])
rig['prepare'] = dict(breast=-8, helm=6, gauntlet=-31, elbow=20, pick=-46, arm_far=-104)
rig['acts'] = dict(
    idle=dict(lag=dict(helm=.5), breath=dict(breast=.015), track=dict(helm=.25)),
    chop=dict(rests='pick', track={}, swell={}, at=[0,.2,.47,.72,.88,1,1.1,1.4,2],
              turn=dict(breast=[0,-3,-7,-8,-4,0,2,1,0],
                        helm=[0,2,4,6,8,6,3,-3,0],
                        gauntlet=[0,-11,-26,-31,-23,0,1,-4,0],
                        elbow=[0,5,16,20,14,0,-2,4,0],
                        pick=[0,2,-19,-46,-31,0,-4,-9,0],
                        arm_far=[0,-14,-59,-104,-79,0,-5,-16,0])),
    stagger=dict(at=[0,.23,.66,1], swell={},
                 turn=dict(breast=[0,-11,2,0], helm=[0,-14,3,0],
                           gauntlet=[0,12,-3,0], pick=[0,-20,1,0])),
    defeat=dict(at=[0,.22,.7,1], swell={},
                turn=dict(breast=[0,-8,14,19], helm=[0,-13,23,32],
                          gauntlet=[0,-8,3,10], elbow=[0,5,-1,-5],
                          pick=[0,-7,-36,-45], arm_far=[0,-10,-18,-29])))
(root / 'rig.json').write_text(json.dumps(rig, indent=2)+'\n')
