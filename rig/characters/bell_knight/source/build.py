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


# Heavy bronze ribs, oxidised recesses and a cyan resonance crystal.
patina = ('#113143', '#20707b', '#60ebe1')
crystal = ('#087691', '#35e6de', '#e5fff4')
bronze = ('#632634', '#b9582e', '#fea847')
mail = ('#202137', '#42455f', '#8a93a9')

# A stepped ankle guard overlaps each stack of toe lames.
for side,x in [('far',121),('near',62)]:
    p=joint('boot_'+side, x,144)
    slab(p,mail,x-20,128,x+21,127,x+20,166,x-24,165)
    slab(p,bronze,x-24,156,x+12,157,x+38,169,x+40,188,x-24,188)
    for j in range(3):
        a=x+4+11*j
        slab(p,brass,a,155+5*j,a+12,158+5*j,a+16,184,a+4,184,ink=2.5)
    slab(p,crystal,x-24,177,x+39,177,x+40,188,x-24,188)
    slab(p,brass,x-26,142,x-2,131,x+22,143,x+14,165,x-2,174,x-24,163)
    slab(p,bronze,x-18,147,x-3,139,x+12,146,x-2,165,ink=2.4)
    p.ln([(x-3,143),(x-2,162)],brass[2],3)

p=joint('breast',100,127)
slab(p,mail,46,86,122,67,154,99,139,147,86,157,48,137)
for j in range(1):
    for x in range(59+7*j,139,20):
        p.cel(tube([(x-8,126+j*10),(x,144+j*10),(x+8,126+j*10)],[8,8,8]),steel,s=2,h=2,ink=2)
slab(p,bronze,54,80,103,63,146,81,147,120,110,138,57,118)
slab(p,brass,59,103,105,117,144,102,144,116,107,131,59,116)
slab(p,patina,84,94,111,82,137,96,110,124)
slab(p,crystal,95,98,110,89,125,98,110,115,ink=2.5)

# Behind the bell opening, the recessed yoke carries a freely pivoting striker.
p=joint('helm',117,75,'breast')
slab(p,bronze,89,30,98,8,129,8,139,29)
slab(p,mail,103,25,109,14,120,14,124,25,ink=2.5)
slab(p,bronze,59,77,75,39,91,24,132,20,150,33,158,63,172,88,140,98,87,95)
slab(p,mail,75,83,90,52,143,51,157,85,118,98)
slab(p,steel,85,80,98,58,135,58,148,82,119,95)
slab(p,mail,96,79,104,65,132,65,141,81,117,91,ink=2.5)
p=joint('clapper',117,61,'helm')
slab(p,brass,112,54,122,54,121,87,114,87,ink=2.6)
p.cel(circle(117,88,11),brass,4,3,3)
p.cel(circle(117,88,5),crystal,2,2,2.3)

p=joint('visor',117,50,'helm')
slab(p,brass,68,56,77,33,96,21,129,18,148,30,157,54,119,67)
for x in (81,94,107):
    slab(p,bronze,x,52,x+5,31,x+17,27,x+12,55,ink=2.5)
slab(p,mail,88,39,128,48,153,34,155,52,131,64,95,57)
slab(p,crystal,98,45,125,51,128,59,103,53,ink=2)
slab(p,crystal,135,51,151,41,149,51,135,58,ink=2)
for x,d in [(90,-1),(146,1)]:
    slab(p,brass,x+15*d,48,x,57,x+5*d,79,x+17*d,84,x+25*d,80)
    slab(p,brass,x+21*d,70,x+4*d,70,x-1*d,85,x+27*d,81)
    slab(p,brass,x+30*d,80,x-1*d,83,x-3*d,96,x+32*d,90)
    p.ln([(x+6*d,86),(x+23*d,84)],bronze[0],2.5)

# Articulated lance arm. The point sits at the original damage socket.
p=joint('arm_far',140,99,'breast')
slab(p,mail,122,94,147,80,173,99,172,128,144,140,128,121)
for y in (93,104,115):
    slab(p,bronze,134,y+7,159,y-5,170,y+2,145,y+16,ink=2.5)
p=joint('lance',157,118,'arm_far')
slab(p,bronze,140,96,149,89,182,148,171,155)
slab(p,brass,139,143,151,123,191,108,205,114,201,128,163,145)
slab(p,patina,162,126,190,113,200,116,191,123,165,137,ink=2.2)
slab(p,steel,159,141,192,127,199,144,187,187,158,156)
slab(p,patina,169,144,187,136,187,169,ink=2.5)
p.ln([(188,140),(192,146),(188,160)],steel[2],2.2)
p=joint('grip',157,118,'lance')
slab(p,patina,128,102,156,86,183,114,155,136,133,127)
p.ln([(131,104),(137,120),(149,130)],crystal[1],3.2)
for j in range(3):
    x,y=139+7*j,105+9*j
    slab(p,steel,x,y,x+18,y-13,x+27,y-6,x+6,y+9,ink=2.5)

p=joint('gauntlet',63,86,'breast')
slab(p,mail,20,81,75,69,86,102,70,146,43,151,13,121)
for y in (120,104,88):
    slab(p,bronze,14,y,48,y+12,76,y+4,72,y+21,43,y+29,12,y+14)
    p.ln([(18,y+8),(43,y+20),(66,y+14)],brass[2],3)
slab(p,brass,60,54,84,78,71,103,42,115,9,95,15,70)
slab(p,bronze,25,76,55,62,71,80,64,96,43,105,21,93)
slab(p,patina,28,81,48,69,64,81,54,96,37,97)
slab(p,crystal,34,83,48,76,57,82,49,93,ink=2.5)
p=joint('fist',44,147,'gauntlet')
slab(p,mail,19,127,45,144,69,135,72,156,43,167,17,151)
for x in (17,29,41,53):
    y=142-abs(41-x)*.44
    slab(p,brass,x,y,x+13,y+3,x+15,y+20,x+5,y+18,ink=2.5)
rig = json.loads((root / 'rig.json').read_text())
rig.update(parts={}, bones={}, parents={}, draw_order=[], motion={}, prepare={})
rig["points"]["look"]=[130,51]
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

# The two rim contacts follow the existing bell cues. Only the lance
# lands a damaging blow, at beat 1 on the shared combat clock.
rig['motion'].update(boot_near=[0,10,0], boot_far=[0,-10,0], breast=[.7,2,0],
                     helm=[1,3,0], clapper=[7,16,0], arm_far=[1.5,5,0],
                     lance=[1,3,0], gauntlet=[-2,-6,0], fist=[2,3,0])
rig['prepare'] = dict(breast=-6, helm=5, arm_far=-24, lance=-12, gauntlet=10)
rig['acts'] = dict(
    idle=dict(lag=dict(helm=.6, clapper=1.3, fist=.8), breath=dict(breast=.009),
              track=dict(helm=.16)),
    thrust=dict(rests='lance', track={}, swell={},
                over={'slots':['clapper'],'before':'gauntlet','from':.36,'until':.68},
                at=[0,.15,.3,.53,.7,.86,1,1.16,1.52,2],
                turn=dict(breast=[0,-1,-2,-4,-6,-5,0,0,-2,0],
                          helm=[0,-4,1,9,5,2,0,5,-2,0],
                          clapper=[0,34,9,-37,4,19,0,-16,7,0],
                          arm_far=[0,-2,-6,-3,-24,-12,0,1,-3,0],
                          lance=[0,-2,-6,-8,-12,-13,0,1,-5,0],
                          gauntlet=[0,2,4,7,10,7,0,-6,3,0],
                          fist=[0,-3,-7,-12,-15,-7,0,9,-3,0])),
    stagger=dict(at=[0,.25,.7,1], swell={},
                 turn=dict(breast=[0,-9,2,0],helm=[0,-14,4,0],
                           clapper=[0,30,-20,0],lance=[0,-12,4,0])),
    defeat=dict(at=[0,.21,.63,1], swell={},
                turn=dict(breast=[0,-8,-20,-33],helm=[0,-14,5,24],
                          gauntlet=[0,20,27,36],clapper=[0,33,-28,19],
                          arm_far=[0,-14,-18,3],lance=[0,-15,0,20])))
(root / 'rig.json').write_text(json.dumps(rig, indent=2)+'\n')
