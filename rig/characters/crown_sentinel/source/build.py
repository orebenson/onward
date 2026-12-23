# Build from any working directory. Set CHROMIUM for a system browser. pose.py adds the motion.
import json, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root.parents[1] / 'tools'))
from vec import Part, Frame, poly, circle, publish, INK

violet = ('#33276b', '#6a53c4', '#c0b0ff')
deep = ('#211a42', '#43378a', '#8474d2')
gold = ('#8f4f14', '#f0ad2b', '#ffeea6')
ruby = ('#6e1233', '#cf2f55', '#ff9aa0')
steel = ('#4a5878', '#9db3cf', '#f4fbff')
dark = ('#120c1c', '#1d1530', '#2d2348')
parts = {}


def joint(name, x, y, parent=None):
    parts[name] = p = Part(name, (x, y), parent)
    return p


def slab(p, pal, *xy, ink=3.2, s=4, h=3):
    p.cel(poly(zip(xy[::2], xy[1::2])), pal, s=s, h=h, ink=ink)


def gem(p, x, y, r):
    slab(p, ruby, x,y-r*1.25, x+r,y, x,y+r*1.25, x-r,y, ink=2.6, s=2.5, h=2.5)


# A torn cloak hangs from the near shoulder and swings after the body.
p = joint('cape', 56, 82)
p.parent = 'breast'
slab(p, ruby, 44,72,92,78,92,160,78,172,66,160,54,177,42,164,28,180,20,164,4,170,14,136,24,104)
for a, b in [((36,98),(17,160)), ((50,100),(39,160)), ((66,100),(63,154))]:
    p.ln([a, ((a[0]+b[0])/2-2, (a[1]+b[1])/2), b], ruby[0], 6)

# Two spread legs: cuisse, winged knee, fluted greave and a lamed sabaton on a dead level sole.
for side, x in [('far', 128), ('near', 60)]:
    p = joint('boot_' + side, x, 138)
    slab(p, deep, x-20,124,x+18,124,x+20,150,x+16,168,x-20,168,x-22,148)
    slab(p, violet, x-19,152,x+3,150,x+21,154,x+20,176,x-20,176)
    slab(p, gold, x-19,161,x+19,161,x+19,169,x-19,169, ink=2.6, s=2, h=2)
    slab(p, violet, x-26,172,x+16,168,x+28,175,x+33,188,x-28,188)
    for u in (4,):
        slab(p, violet, x+u-3,169+(u>5)*2,x+u+10,170+(u>5)*2,x+u+17,186,x+u+1,186, ink=2.4)
    slab(p, gold, x-28,180,x-9,178,x-4,188,x-28,188, ink=2.6, s=2, h=2)
    slab(p, gold, x-25,140,x-6,134,x+2,126,x+9,134,x+25,138,x+16,152,x+2,158,x-14,153)

# Hanging tassets close the gap between the waist and the legs.
p = joint('hips', 95, 134)
slab(p, deep, 58,116,132,116,140,142,118,150,95,154,70,150,50,142)
for x in (56, 116):
    slab(p, violet, x,124,x+20,122,x+25,148,x+11,156,x-4,148)
slab(p, ruby, 80,124,112,124,115,156,106,166,97,158,88,167,77,157)

# Narrow waist under a keeled breastplate and a split gorget.
p = joint('breast', 95, 126, 'hips')
slab(p, deep, 68,98,128,98,126,130,96,137,66,130)
slab(p, gold, 62,122,95,129,130,122,130,132,96,140,62,132)
slab(p, violet, 50,70,84,62,126,62,143,76,140,98,118,113,96,117,72,111,52,96)
slab(p, deep, 104,72,142,76,139,97,118,111,108,104, ink=2.6)
slab(p, gold, 74,68,88,66,104,88,132,68,142,74,140,82,112,106,98,106,80,86, ink=2.8)
gem(p, 105, 97, 9)

p = joint('plate_far', 134, 80, 'breast')
slab(p, violet, 118,82,146,82,160,96,156,108,140,104,122,100)
slab(p, violet, 114,70,128,62,146,66,161,80,158,94,140,90,120,90)
slab(p, gold, 114,70,122,54,130,62,140,50,146,64,157,60,161,80,144,74,126,72, ink=2.8, s=3)

p = joint('arm_far', 130, 86, 'breast')
slab(p, deep, 118,78,140,76,144,92,124,116,102,112,104,96)
p = joint('vambrace_far', 111, 106, 'arm_far')
slab(p, violet, 100,98,114,92,140,96,148,110,142,121,112,119,100,113)

# Helm: a dark socket behind the visor, gold brow band and cheek guard.
p = joint('helm', 106, 72, 'breast')
slab(p, deep, 84,60,130,58,134,82,112,90,86,82)
slab(p, violet, 78,32,96,20,130,22,146,34,148,60,134,76,106,82,86,74,76,54)
slab(p, dark, 104,40,150,38,150,60,136,66,108,62, ink=2)
slab(p, ruby, 113,48,128,52,127,59,116,57, ink=0, s=1, h=1)
slab(p, ruby, 137,52,147,47,146,55,138,58, ink=0, s=1, h=1)
p.fill(poly([(117,51),(125,53),(124,56),(119,55)]), '#fff0c0')
p.fill(poly([(140,53),(145,50),(145,53),(140,56)]), '#fff0c0')
slab(p, deep, 78,48,98,46,104,74,96,84,82,74, ink=2.8)

# The crest is a broken crown. Its blades overlap and rake back over the near shoulder.
p = joint('crest', 104, 32, 'helm')
for a in [(72,42,38,4,72,10,96,38), (84,38,64,-12,96,4,112,36), (102,36,96,-14,122,8,130,36), (122,36,130,2,144,18,150,36)]:
    slab(p, gold, *a)
    x0, y0, x1, y1, x2, y2, x3, y3 = a
    mx, my = (x0+x3)/2, (y0+y3)/2 - 3
    slab(p, violet, x0*.5+mx*.5,y0-7, x1*.62+mx*.38,y1*.62+my*.38, x2*.5+mx*.5,y2*.5+my*.5, mx+4,my-2, ink=2, s=2, h=2)
slab(p, gold, 70,32,110,26,154,30,154,42,136,45,112,41,72,46)
gem(p, 132, 35, 7)

p = joint('visor', 104, 58, 'helm')
slab(p, steel, 96,52,110,50,120,62,152,57,163,69,146,86,122,92,104,82)
slab(p, violet, 100,70,124,76,150,70,157,72,146,86,122,92,104,82, ink=2.6)
for x in (126, 140):
    p.ln([(x,67),(x+1,81)], INK, 4.5)
p.cel(circle(104, 59, 7), gold, s=2, h=2, ink=2.6)

# Greataxe. Everything sits on one frame so pose.py can swing it from the near grip.
A = Frame((122,132), (122+64.3,132-76.6))
B = lambda *st: [c for s, t in zip(st[::2], st[1::2]) for c in A(s, t)]
p = joint('axe', 122, 132, 'elbow')
slab(p, deep, *B(-30,-4.5, 108,-4.5, 108,4.5, -30,4.5))
for s in (-14,):
    slab(p, gold, *B(s-3,-6, s+3,-6, s+3,6, s-3,6), ink=2.2, s=1.5, h=1.5)
slab(p, gold, *B(-40,0, -33,-8, -25,-6, -25,6, -33,8), s=2.5, h=2)
slab(p, gold, *B(66,-3, 58,-22, 72,-14, 83,-28, 94,-14, 108,-22, 102,-3))
slab(p, steel, *B(64,2, 62,14, 48,34, 64,42, 84,45, 104,42, 122,32, 107,15, 105,2))
p.fill(poly(zip(*[iter(B(53,33.5, 66,31, 84,33, 103,31, 116,31.5, 103,39.5, 84,42.5, 65,39.5))]*2)), '#ffffff')
slab(p, violet, *B(67,0, 70,14, 78,25, 84,18, 91,25, 99,14, 102,0), ink=2.6)
slab(p, gold, *B(62,-7, 107,-7, 107,6, 62,6), ink=2.8, s=2.5, h=2.5)
gem(p, *A(84.5, 0), 6)

for side, s in [('near', 0), ('far', 30)]:
    g = A(s, 0)
    p = joint('grip_' + side, g[0], g[1], 'axe')
    slab(p, violet, *B(s-10,-11, s+8,-12, s+11,2, s+9,10, s-9,11, s-12,2))
    slab(p, gold, *B(s-10,-11, s+8,-12, s+10,-3, s-11,-2), ink=2.6, s=2, h=2)
    p.ln([A(s, 2), A(s, 9)], INK, 2.6)

p = joint('arm', 60, 90, 'breast')
slab(p, deep, 44,86,76,82,92,124,86,142,66,142,58,126)
p = joint('elbow', 76, 129.5, 'arm')
slab(p, violet, 64,118,84,114,112,118,124,126,120,144,96,150,68,146)
slab(p, gold, 104,113,117,117,115,149,101,151, ink=2.8, s=2.5)
slab(p, gold, 58,130,66,114,80,112,90,128,82,146,66,146)

# Offset pauldron: lower lames slide under a crowned upper plate.
p = joint('lames', 58, 98, 'pauldron')
slab(p, violet, 22,110,72,106,84,116,74,134,48,138,26,130)
slab(p, gold, 24,123,50,130,76,124,74,134,48,139,26,131, ink=2.6, s=2, h=2)
slab(p, violet, 12,92,72,88,88,104,78,120,48,123,16,114)
slab(p, gold, 11,104,46,113,82,107,78,119,48,123,16,115, ink=2.6, s=2, h=2)
p = joint('pauldron', 58, 86, 'breast')
slab(p, gold, 10,70,-2,30,22,44,30,20,48,42,68,28,82,68,46,74)
slab(p, violet, 4,70,30,56,66,56,90,78,84,102,46,108,8,98,-2,84)
slab(p, gold, -1,86,44,95,87,88,84,102,46,109,8,99, ink=2.8, s=2.5, h=2)
slab(p, deep, 20,72,34,64,60,64,74,78,62,90,32,88, ink=2.8)
gem(p, 47, 77, 9)

order = ['cape', 'boot_far', 'boot_near', 'arm_far', 'hips', 'breast', 'plate_far', 'vambrace_far', 'axe', 'grip_far',
         'helm', 'visor', 'crest', 'arm', 'elbow', 'grip_near', 'lames', 'pauldron']
rig = publish(root, parts.values(), order)
rig.pop('close')
(root / 'close').rmdir()
import pose
pose.write(rig, A(84, 45))
(root / 'rig.json').write_text(json.dumps(rig, indent=1)+'\n')
