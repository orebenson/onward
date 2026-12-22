# Build from any working directory. Set CHROMIUM for a system browser.
import io, json, os, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root.parents[1] / 'tools'))
from vec import Part, poly, circle, tube, INK, cat, ell
import base64, math
parts = []


def joint(name, x, y, parent=None):
    p = Part(name, (x, y), parent)
    parts.append(p)
    return p


def slab(p, pal, *xy, ink=3.4):
    p.cel(poly(zip(xy[::2], xy[1::2])), pal, s=4, h=3.3, ink=ink)


fleece = ('#302565','#5c53ad','#b9afff')
wool = ('#414790','#9595ee','#eee5ff')
night = ('#151734','#323261','#6466b4')
horn = ('#a54a27','#f3a336','#fff598')
bronze = ('#6e2d31','#bf6233','#ffce63')
star = ('#157288','#5ee3eb','#fcffff')

def glint(p,x,y,r):
    p.cel(poly([(x+dx*r,y+dy*r) for dx,dy in ((0,-1.2),(.37,-.36),(1,0),(.32,.35),
                                               (0,1.2),(-.36,.33),(-1,0),(-.35,-.32))]),star,2,1.7,2.6)

# Each planted hoof has a straight split sole beneath the fetlock.
def leg(name,x,hip,far):
    p=joint(name,x,157)
    w=14 if far else 18
    color=fleece if far else wool
    slab(p,fleece,x-w,188,x-w+2,174,x-11,162,x+10,162,x+w,175,x+w+3,188)
    p.ln([(x+5,172),(x+2,183),(x+2,187)],INK,3)
    p.ln([(x-12,184),(x-7,175),(x-1,174)],wool[2],3.3)
    p.ln([(x+9,175),(x+12,184)],horn[2],3)
    p.ln([(x-2,184),(x,178)],fleece[2],2.8)
    slab(p,bronze if far else horn,x-15,165,x-11,154,x+11,152,x+14,164,x+1,170)
    p=joint(name+'_hock',x,157,name)
    p.cel(tube([(x,150),(x-4,143),(hip,110)],[19,25,34]),color,5,4,3.6)
    p.ln([(x+6,155),(x+3,142),(hip+4,122)],night[0],3.7)
    p.ln([(x-4,155),(x-7,142),(hip-4,122)],wool[2],3.4)
    p=joint(name+'_thigh',hip,119,name+'_hock')
    p.cel(cat([(hip-22,89),(hip+18,86),(hip+23,116),(hip+9,139,1),
               (hip-7,132),(hip-19,124)]),color,6,4,3.5)
    p.ln([(hip+13,107),(hip+9,123),(hip-2,119)],night[0],3)

leg('back',65,56,True)
leg('front',157,146,True)
p=joint('hump',82,107)
p.cel(cat([(18,88),(48,52),(96,42),(148,60),(161,106),(138,134),
           (65,134),(31,121)]),night,7,4,4)
p=joint('tail',27,84,'hump')
p.cel(cat([(34,93),(10,87),(3,60,1),(13,65,1),(13,42,1),(36,63)]),wool,5,3,3.5)
p.ln([(14,60),(21,77),(31,81)],fleece[0],3)
leg('hind',24,43,False)
leg('fore',113,119,False)

# Stacked curls wrap around the brisket, pulled into long tips by the run.
def lock(p,x,y,w,h,pal):
    def at(a,b):return (x+a*w,y+b*h)
    p.cel(cat([(*at(-.84,.74),1),at(-.65,.13),at(0,-.32),at(.54,-.24),
               at(.52,.36),(*at(.22,.98),1),(*at(-.12,.56),1)]),pal,5,4,3.4)
    p.ln([at(-.44,.41),at(-.12,.07),at(.2,.04),at(.18,.42)],fleece[0],2.8)

p=joint('ruff',82,88,'hump')
for x,y,w,h in [(36,83,32,34),(63,95,30,37),(92,104,32,36),(124,102,29,43)]:
    lock(p,x,y,w,h,fleece)
for x,y,w,h in [(40,60,32,31),(64,58,34,39),(87,72,30,36),(112,76,31,41)]:
    lock(p,x,y,w,h,wool)
for x,y in [(64,39),(89,32),(113,36)]:
    lock(p,x,y,26,28,fleece)
glint(p,53,87,9)
glint(p,85,106,7)

p=joint('neck',112,86,'hump')
p.cel(tube([(108,94),(133,73),(157,85)],[58,61,57]),fleece,5,4,4)
p=joint('far_horn',158,61,'neck')
p.cel(cat([(151,72),(154,34),(184,23),(208,47),(201,86),
           (184,92,1),(192,58),(176,49),(172,74)]),bronze,6,4,4)
for x,y in [(181,27),(191,34),(198,50),(197,65)]:
    p.ln([(x-6,y+11),(x+6,y+4)],INK,2.8)
p.ln([(196,73),(202,59),(200,49)],horn[2],3.3)
p=joint('jaw',160,107,'neck')
slab(p,night,143,96,176,106,201,137,195,150,168,148,143,126)
p.ln([(153,124),(168,139),(184,142),(192,139)],wool[2],3.6)
p=joint('head',145,84,'neck')
slab(p,fleece,117,78,143,53,178,51,192,86,211,118,197,136,172,127,143,110)
slab(p,night,160,82,187,83,196,106,173,100)
slab(p,horn,165,88,187,89,185,97,174,96,ink=2.5)
p.fill(ell(179,92,4.6,1.7,10),INK)
slab(p,wool,152,62,176,53,193,72,174,86,153,82)
glint(p,173,69,10)
slab(p,night,178,113,201,102,215,120,206,137,177,132)
p.cel(ell(196,119,7,5,-28),bronze,2,2,2.5)
p.fill(ell(197,119,4,2,-28),INK)
p.ln([(181,126),(193,130),(203,128)],fleece[2],2.5)
p.ln([(154,99),(164,110),(175,116)],fleece[2],3.8)
p.ln([(149,103),(161,116),(173,123)],night[0],3.4)
p.ln([(163,95),(175,104),(188,107)],wool[1],2.7)
p=joint('ear',121,78,'neck')
slab(p,night,132,90,101,89,73,61,100,60,129,72)
slab(p,fleece,114,81,96,77,88,66,111,71,ink=2.2)

# An expanding spiral of overlapping horn sheaths narrows to a cyan keystone.
p=joint('horn',133,73,'head')
p.cel(ell(105,65,43,48,-20),night,6,4,4)
def spiral(t,offset=0):
    a=math.radians(t)
    r=52-(t+40)*.091+offset
    return 105+r*math.cos(a),66-r*math.sin(a)
p.ln([(82,96),(99,101),(119,97),(137,87)],wool[2],4.7)
for i,t in enumerate(range(-35,365,23)):
    w=16-i*.43
    p.cel(poly([spiral(t,-w),spiral(t+3,w-4),spiral(t+14,w),
                spiral(t+26,w-2),spiral(t+31,-w+2),spiral(t+13,-w-2)]),
          horn if i%4 else bronze,3.4,3.2,3.1)
    if i<11:
        p.ln([spiral(t+9,w-6),spiral(t+15,w-4),spiral(t+21,w-5)],horn[2],2.5)
p.cel(circle(105,66,18),night,4,3,3)
glint(p,105,66,14)
rig = json.loads((root / 'rig.json').read_text())
rig.update(parts={}, bones={}, parents={}, draw_order=[], motion={}, prepare={})
with sync_playwright() as driver:
    browser = driver.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page = browser.new_page(viewport={'width': 960, 'height': 840})
    for p in parts:
        svg = '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="840" viewBox="-10 -10 240 210">' + ''.join(p.out) + '</svg>'
        png = page.evaluate("""async data => {
            const image = new Image();
            image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(data);
            await image.decode();
            const canvas = document.createElement('canvas');
            canvas.width = image.width;
            canvas.height = image.height;
            canvas.getContext('2d').drawImage(image, 0, 0);
            return canvas.toDataURL().split(',')[1];
        }""", svg)
        im = Image.open(io.BytesIO(base64.b64decode(png)))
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
# The stifle folds over the anchored hock, then straightens as the ram bounds.
# At full extension the muzzle (215,120) lands at x=191 after the standard
# pounce offset (14 / .75). The game adds its existing rush distance.
rig['motion'].update(hump=[.75,2,6.37],neck=[1.2,2,32.93], ear=[4,5,0],
                     jaw=[.9,1,-11],ruff=[1.6,3,0],tail=[5,9,0])
rig['prepare']=dict(hind_hock=-16,back_hock=-11,fore_hock=8,front_hock=7,
                    hump=-3,neck=24,ear=-16,jaw=9,tail=-18)
rig['acts']=dict(
    idle=dict(lag=dict(ear=.55,tail=.7,ruff=.35), breath=dict(ruff=.018,hump=.012),
              track=dict(head=.19)),
    charge=dict(rests='neck',track={},swell={},
                at=[0,.16,.34,.68,.8,.93,1,1.13,1.54,2],
                turn=dict(hump=[0,-2,-2,-3,0,4,6.37,5,2,0],
                          neck=[0,-6,14,24,26,30,32.93,30,8,0],
                          head=[0,-3,2,1,0,0,0,0,-4,0],
                          jaw=[0,3,6,9,2,-8,-11,-9,4,0],
                          ear=[0,8,-9,-16,-17,-20,-21,-15,3,0],
                          tail=[0,7,-11,-18,-9,16,19,10,-5,0],
                          ruff=[0,2,5,6,4,-4,-7,-3,4,0],
                          hind_hock=[0,-2,-7,-16,-10,6,9,6,-4,0],
                          back_hock=[0,-1,-5,-11,-8,4,7,5,-3,0],
                          hind_thigh=[0,4,12,24,14,-8,-12,-10,6,0],
                          fore_hock=[0,3,6,8,6,-7,-10,-8,4,0],
                          front_hock=[0,2,5,7,5,-4,-6,-5,3,0])),
    stagger=dict(at=[0,.25,.64,1],swell={},
                 turn=dict(neck=[0,-12,3,0],ear=[0,18,-4,0],jaw=[0,9,3,0])),
    defeat=dict(at=[0,.23,.72,1],swell={},
                turn=dict(hump=[0,-3,5,6],neck=[0,-10,27,32],
                          jaw=[0,5,-4,-10],tail=[0,-12,16,20],ear=[0,7,21,24])))
(root / 'rig.json').write_text(json.dumps(rig, indent=2)+'\n')
