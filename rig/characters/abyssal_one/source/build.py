# Build from any working directory. Set CHROMIUM for a system browser.
import io, json, os, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root.parents[1] / 'tools'))
from vec import Part, poly, circle, tube, INK
parts = []


def joint(name, x, y, parent=None):
    p = Part(name, (x, y), parent)
    parts.append(p)
    return p
from vec import cat, ell, leaf, S, F
import math

skin = ('#291d53','#654396','#b288e9')
fin = ('#381e57','#ae427e','#ff96aa')
deep = ('#171732','#373064','#7771b5')
glow = ('#147295','#38d5ce','#dafff6')
gold = ('#c24937','#ffa736','#fff7a2')

# A cuttlefish mantle ringed with folded swimming fins.
p = joint('mantle', 96, 134)
for i in range(8):
    x,y = 33+i*13, 70-35*math.sin(i*.36)
    leaf(p, [(x+4,y+26),(x-12,y+6),(x-14,y-18)],22,fin,ink=3.3,mid=True)
p.cel(cat([(21,98),(35,57),(73,28),(120,31),(157,60),(170,109),(140,148),(57,146)]),deep,6,4,4)
for i in range(6):
    x = 22+i*13
    p.cel(cat([(x,129,1),(x+2,77-i*4),(x+29,46-i*3),(x+52,39-i*2,1),
               (x+26,71),(x+18,115),(x+7,141,1)]),skin,5,3,3)
    p.ln([(x+6,111),(x+10,81-i*3),(x+26,58-i*3)],deep[0],2.6)
    p.cel(ell(x+9,118-i*6,4,7,17),glow,2,2,2)

# Four flared muscular anchors. A flattened lip carries the animal's weight.
for i,(x,d) in enumerate([(25,-1),(65,-1),(105,1),(145,1)]):
    p = joint('anchor_'+str(i), x, 155)
    p.cel(cat([(x-16,188,1),(x-11,170),(x-15,142),(x+14,140),
               (x+11,169),(x+17,188,1)]),deep,5,4,3.7)
    for y in (176,164,152):
        p.cel(cat([(x-13,y+3,1),(x-7,y-10),(x+11,y-9),(x+13,y+4,1),
                   (x,y-1)]),skin,4,3,2.6)
    p.cel(poly([(x-18,188),(x-13,179),(x+12,179),(x+18,188)]),fin,3,2,3.4)
    p = joint('web_'+str(i), x, 125,'mantle')
    p.cel(tube([(x+18,114),(x-4*d,133),(x,151)],[47,34,23]),skin,6,4,3.5)
    for j in range(3):
        p.ln([(x+15-j*8,119),(x+8-j*8,134),(x+6-j*6,147)],deep[0],3)
    p.cel(ell(x,151,10,7),fin,3,2,2.5)
    p.fill(ell(x,152,6,3),deep[0])

# Suspended amber lens and a corrugated retractable hood.
p = joint('eye',118,100,'mantle')
p.cel(ell(118,95,49,42),fin,6,4,4)
p.cel(ell(118,98,43,31),deep,6,4,3)
p.cel(ell(118,98,36,24),gold,6,4,3)
for i in range(24):
    a = i*math.pi/12
    p.ln([(118+r*math.cos(a),98+r*.66*math.sin(a)) for r in (23,32)],gold[0],2)
p.cel(ell(121,98,16,22),glow,4,3,3)
p.fill(cat([(122,77,1),(131,97),(122,119,1),(115,98)]),deep[0])
p.fill(circle(114,88,2),'#fffbea')
for sign,name in [(-1,'hood'),(1,'lid')]:
    p=joint(name,78,98+sign*22,'eye')
    for i in range(3):
        a,b=98+sign*(10+i*5),98+sign*(40+i*6)
        p.cel(cat([(67,a,1),(85,b-sign*6),(121,b),(154,b-sign*9),(169,a,1),
                   (142,b-sign*16),(106,b-sign*14)]),skin if i!=1 else fin,4,3,2.6)

# Tapered lash with inset cups on the inside of each bend.
for name,chain in [('limb_far',[(134,131),(157,115),(180,130),(176,176)]),
                   ('limb_near',[(141,139),(169,92),(202,112),(206,176)])]:
    parent="mantle"
    for j,(a,b) in enumerate(zip(chain,chain[1:])):
        key=name+('_'+str(j) if j else '')
        p=joint(key,*a,parent)
        parent=key
        w=32-6*j
        mid=((a[0]+b[0])/2+5,(a[1]+b[1])/2-5)
        p.cel(tube([a,mid,b],[w,w-2,w-6]),skin,5,3.5,3.4)
        p.ln([a,mid,b],deep[0],3)
        if j==2:
            p.cel(poly([(b[0]-9,170),(b[0]+8,170),(b[0]+12,188),(b[0]-12,188)]),fin,4,3,3.6)
            p.ln([(b[0]-8,178),(b[0],180),(b[0]+8,178)],INK,3)
            p.ln([(b[0]-8,183),(b[0],185),(b[0]+8,183)],glow[1],2.6)
        for n in range(4 if j==2 else 2):
            u=n/(4 if j==2 else 2)
            x=a[0]*(1-u)+b[0]*u-4+4*math.sin(u*math.pi)
            y=a[1]*(1-u)+b[1]*u+4
            p.cel(ell(x,y,7,6,-25),fin,3,2,2.5)
            p.fill(ell(x,y,4,3,-25),deep[0])
            p.fill(ell(x-1,y+1,2,1.3,-25),glow[1])
rig = json.loads((root / 'rig.json').read_text())
rig.update(parts={}, bones={}, parents={}, draw_order=[], motion={}, prepare={})
# The focused camera sees about 20 screen pixels per logical unit.
# Draw radial iris fibres and the valve rings inside each suction cup.
def fine(p):
    import vec
    # Close marks are measured in twentieths of a unit.
    def stroke(points,c,width):
        p.out.append(f'<path d="{vec.line(points)}" fill="none" stroke="{c}" stroke-width="{width}" stroke-linecap="round"/>')
    if p.name == 'eye':
        for i in range(80):
            a = math.tau*i/80
            stroke([(123+r*math.cos(a),98+r*1.49*math.sin(a)) for r in (5+i%3*.4,10,14.5)],
                 ['#278197','#89f6e7','#304265'][i%3],.45)
        p.cel(ell(123,98,6,17),deep,1,.65,.65)
        for i in range(14):
            stroke([(118+i*.76,84+abs(i-6)*1.06),(117+i*.87,98),(118+i*.76,112-abs(i-6)*1.06)],
                 [deep[0],skin[2],skin[0]][i%3],.42)
        p.fill(ell(116,94,1.1,1.3,-30),'#fffbea')
        p.fill(circle(118,97,.67),glow[2])
        return
    x,y = (206,176) if 'near' in p.name else (176,176)
    for i in range(9):
        u=x-9+i*2.2
        stroke([(u-1,157+i%3),(u+1.7,171),(u-1,179),(u,185)],deep[0],1.2)
        stroke([(u-.1,158+i%3),(u+2.6,171),(u,179),(u+1,185)],skin[2],.48)
    for cx,cy,r in [(x-3,y-9,5),(x+2,y+1,7.7)]:
        for k,pal in [(1,skin),(.83,fin),(.64,deep),(.49,glow),(.31,deep)]:
            p.cel(ell(cx,cy,r*k,r*k*.89,-30),pal,.64,.43,.48)
        for i in range(28):
            a=i*math.tau/28
            stroke([(cx+r*t*math.cos(a),cy+r*t*.89*math.sin(a)) for t in (.67,.78,.88)],
                 INK if i%2 else fin[2],.32)
        p.fill(ell(cx-1,cy-1,1,.6,-30),glow[2])

rig['close']={}
(root/'close').mkdir(exist_ok=True)
for phase in rig['colossal']:
    if phase['point']=='eye':
        phase['omit']=['mantle','web_2','web_3','limb_near','limb_near_1','limb_near_2']
    else:
        phase['omit']=['anchor_3','web_3']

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
        if name in ('eye','limb_near_2','limb_far_2'):
            fine(p)
            scale=20
            w,h=(r-l)*scale,(b-t)*scale
            page.set_viewport_size(dict(width=w,height=h))
            svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{l-10} {t-10} {r-l} {b-t}">' + ''.join(p.out)+'</svg>'
            page.set_content('<style>body{margin:0}</style>'+svg)
            page.screenshot(path=str(root/'close'/(name+'.png')),omit_background=True)
            page.set_viewport_size(dict(width=960,height=840))
            rig['close'][name]=dict(scale=scale)
    browser.close()
(root / 'rig.json').write_text(json.dumps(rig, indent=2)+'\n')
