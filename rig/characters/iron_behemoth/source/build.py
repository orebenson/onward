"""Iron Behemoth: a walking boiler. One big knee carries it, two hammers hang from piston arms, and everything vents.
Build from any working directory. Set CHROMIUM for a system browser."""
import json, math, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root.parents[1] / 'tools'))
import vec
from vec import Part, cat, circle, ell, poly, tube, INK
parts = []

iron = ('#443d63', '#7d7a9c', '#d3def0')
dark = ('#1f1a33', '#443d5e', '#8d87ab')
steel = ('#5b6d98', '#b9cbe6', '#fbffff')
red = ('#7d1c30', '#dc4a31', '#ffa765')
brass = ('#8c4726', '#f0a636', '#fff0a6')
copper = ('#6a2b36', '#c0613f', '#ffb67e')
ember = ('#e0421c', '#ff9d2b', '#fff3a8')
steam = ('#8fa6c8', '#dbe8f6', '#ffffff')


def joint(name, x, y, parent=None, slot=None):
    p = Part(name, (x, y), parent)
    if slot:
        p.slot = slot
    parts.append(p)
    return p


def block(p, xy, pal, s=5, h=3.4, ink=3.3):
    p.cel(poly(list(zip(xy[::2], xy[1::2]))), pal, s, h, ink)


def groove(p, pts, pal, dx=4, dy=0, w=2.8):
    """A cut line with its lit lip beside it."""
    p.ln(pts, INK, w)
    p.ln([(x+dx, y+dy) for x, y in pts], pal[2], w)


def hose(p, pts, w=9):
    """Ribbed pressure hose: bold rings across a copper tube."""
    p.cel(tube(pts, [w, w], False), copper, 2.4, 2, 3)
    c = vec.sample(pts, 12)
    for i in range(6, len(c)-3, 7):
        (x, y), (u, v) = c[i], c[i+1]
        l = math.hypot(u-x, v-y) or 1
        nx, ny = -(v-y)/l*w*.42, (u-x)/l*w*.42
        p.ln([(x-nx, y-ny), (x+nx, y+ny)], INK, 2.4)


def bolt(p, x, y, r=4.4, pal=brass):
    p.cel(circle(x, y, r), pal, 1.6, 1.4, 2.6)


def hammer(p, x, y, pal=iron):
    """A drop hammer. Its face is flat, so it stands level on the road; (x, y) is the wrist, 23 above the face."""
    # Stacked slabs, so every seam runs along the face.
    block(p, [x-26, y+23, x-26, y+1, x-19, y-4, x+19, y-4, x+26, y+1, x+26, y+23], pal, 5, 3.6, 3.6)
    p.ln([(x-19, y+1.5), (x+20, y+1.5)], pal[2], 3)
    block(p, [x-26, y+23, x-26, y+9, x+26, y+9, x+26, y+23], red, 3.6, 3.2, 3.4)
    p.ln([(x-19, y+16.4), (x+19, y+16.4)], INK, 3.2)
    block(p, [x-13, y+3, x-14, y-8, x-8, y-13, x+8, y-13, x+14, y-8, x+13, y+3], brass, 4, 3, 3.3)
    p.ln([(x-7, y-4.4), (x+7, y-4.4)], INK, 3)


def ram(p, a, b, pal, w=17):
    """Bright piston rod from the elbow to the wrist, with its cylinder at the elbow end."""
    f = vec.Frame(a, b)
    L = f.L
    p.cel(poly([f(0, -w*.26), f(L+3, -w*.26), f(L+3, w*.26), f(0, w*.26)]), steel, 2.6, 2.2, 3)
    p.cel(poly([f(-9, -w*.62), f(L*.44, -w*.62), f(L*.44, w*.62), f(-9, w*.62)]), pal, 4, 3, 3.4)
    for s in (.06, .26):
        p.ln([f(L*s, -w*.5), f(L*s, w*.5)], INK, 2.8)
        p.ln([f(L*s+3.6, -w*.44), f(L*s+3.6, w*.3)], pal[2], 2.6)
    return f


def sleeve(p, a, b, s0, s1, w):
    f = vec.Frame(a, b)
    p.cel(poly([f(s0, -w/2), f(s1, -w/2), f(s1, w/2), f(s0, w/2)]), red, 3.2, 2.6, 3.2)
    m = (s0+s1)/2
    p.ln([f(m-1.6, -w/2), f(m-1.6, w/2)], INK, 2.6)
    p.ln([f(m+1.8, -w/2+2), f(m+1.8, w/2-3)], red[2], 2.6)


# ---- far arm ----
SF, EF, HF = (140, 86), (174, 114), (205, 106)
p = joint('arm_far', *SF, 'body')
p.cel(tube([SF, (158, 102), EF], [26, 23, 20]), dark, 5, 3.6, 3.5)
for x, y in ((153, 95), (163, 101)):
    p.ln([(x+4, y-9), (x, y), (x-5, y+9)], dark[2], 2.8)
p = joint('ram_far', *EF, 'arm_far')
ram(p, EF, HF, dark, 17)
bolt(p, *EF, 6)
p = joint('sleeve_far', *vec.Frame(EF, HF)(16, 0), 'ram_far')
sleeve(p, EF, HF, 11, 20, 18)
p = joint('hammer_far', *HF, 'ram_far')
hammer(p, *HF, dark)

# ---- rear leg, planted ----
p = joint('leg_far', 46, 122)
p.cel(cat([(26, 116, 1), (70, 112, 1), (72, 134), (58, 150), (60, 164, 1), (28, 164, 1), (32, 148), (24, 132)]), dark, 5, 4, 3.6)
for x in (36, 46):
    p.ln([(x, 128), (x+6, 142), (x+3, 160)], INK, 2.8)
    p.ln([(x+5, 128), (x+11, 142), (x+8, 160)], dark[2], 2.8)
block(p, [14, 188, 15, 171, 26, 160, 60, 160, 71, 173, 75, 188], iron, 5, 3.6, 3.6)
block(p, [14, 188, 14.4, 179, 73, 179, 75, 188], red, 3, 2.6, 3.2)
groove(p, [(36, 162), (32, 177)], iron)
groove(p, [(52, 162), (54, 177)], iron)

# ---- boiler ----
p = joint('stacks', 50, 60, 'body')
for x, y, w in ((44, 13, 17), (68, 6, 19)):
    block(p, [x-w/2+2, 72, x-w/2, y+8, x+w/2, y+8, x+w/2+1, 72], dark, 4, 3, 3.4)
    for q in (y+21, y+33):
        p.ln([(x-w/2+2, q), (x, q+2), (x+w/2-2, q)], dark[2], 3)
    block(p, [x-w/2-4, y+11, x-w/2-3, y, x+w/2+3, y, x+w/2+4, y+11], red, 3.4, 2.8, 3.3)
    p.ln([(x-w/2+1, y+5.5), (x+w/2-1, y+5.5)], INK, 3)
p = joint('body', 74, 122)
block(p, [44, 112, 128, 112, 132, 132, 116, 142, 58, 142, 42, 132], dark, 5, 4, 3.8)
for x in (66, 80, 94):
    groove(p, [(x, 128), (x+1, 140)], dark)
p.cel(cat([(24, 118, 1), (13, 96), (18, 66), (42, 45), (84, 38), (124, 46), (146, 70), (148, 104), (136, 124, 1)]), iron, 7, 4.4, 4)
for x, b in ((30, -9), (47, -7), (108, 6)):      # boiler hoops, bowed with the barrel
    y0, y1 = 50+abs(x-80)*.1, 120
    p.cel(cat([(x, y0, 1), (x+8, y0-3, 1), (x+8+b, 84), (x+9, y1, 1), (x+1, y1, 1), (x+b, 84)]), dark, 2.4, 2.4, 2.8)
for i, y in enumerate((58, 70, 82, 94, 106)):   # riveted seams run along the barrel
    groove(p, [(58+i, y), (80, y-2.5), (101, y)], iron, 0, 4.4)
hose(p, [(92, 48), (112, 52), (124, 66), (126, 84)], 9)
# Furnace mouth under the chin: a glowing grate in a red frame.
p.cel(cat([(112, 90, 1), (143, 84, 1), (150, 102), (141, 126, 1), (113, 126, 1), (108, 108)]), red, 4, 3.2, 3.5)
p.cel(cat([(118, 96, 1), (139, 92, 1), (143, 104), (137, 120, 1), (118, 120, 1), (115, 108)]), ember, 3.4, 3, 3)
for y in (101, 108.5, 116):
    p.ln([(117, y+.6), (129, y), (140, y-1.4)], INK, 3.4)

# ---- front leg: thigh, shin, seized knee ----
HIP, KNEE, ANK = (112, 124), (160, 126), (174, 160)
p = joint('thigh', *HIP, 'body')
p.cel(tube([(110, 123), (136, 119), (160, 126)], [32, 28, 24]), iron, 5, 3.8, 3.6)
groove(p, [(131, 107), (128, 121), (131, 134)], iron, 5, 0, 3.2)
bolt(p, 109, 124, 8, red)
p.ln([(105, 124), (113, 124)], INK, 3)
p = joint('shin', *KNEE, 'thigh')
f = vec.Frame(KNEE, ANK)
p.cel(poly([f(0, -13), f(18, -13), f(18, 13), f(0, 13)]), dark, 4, 3, 3.4)
p.cel(poly([f(16, -5), f(41, -5), f(41, 5), f(16, 5)]), dark, 2, 2, 2.6)
for t in (-7.5, 7.5):       # twin rods slide under the sleeve
    p.cel(poly([f(8, t-3.8), f(39, t-3.8), f(39, t+3.8), f(8, t+3.8)]), steel, 2.4, 2, 2.8)
p = joint('sleeve', *f(20, 0), 'shin')
p.cel(poly([f(17, -14), f(27, -14), f(27, 14), f(17, 14)]), brass, 3, 2.6, 3.2)
p.ln([f(22, -13), f(22, 12)], INK, 2.8)
p = joint('boot', *ANK, 'shin')
block(p, [150, 188, 150, 172, 160, 157, 189, 157, 202, 169, 213, 177, 215, 188], iron, 5, 3.8, 3.8)
block(p, [183, 184, 184, 165, 191, 160, 204, 171, 212, 178, 214, 186], red, 4, 3.2, 3.3)     # stepped toe plates
block(p, [168, 183, 168, 163, 177, 159, 189, 163, 192, 183], iron, 4, 3.4, 3.2)
block(p, [150, 188, 150, 180, 214, 180, 215, 188], dark, 3, 2.6, 3.2)
p.ln([(156, 184), (208, 184)], dark[2], 2.8)
p.cel(cat([(161, 170, 1), (161, 156), (173, 150), (186, 156), (186, 170, 1), (174, 175)]), brass, 4, 3, 3.3)
p.cel(circle(174, 162, 6), dark, 2, 1.8, 2.8)
p = joint('hose', 119, 113, 'thigh')
hose(p, [(119, 116), (123, 103), (134, 98), (144, 103), (149, 117)], 8.4)


def kneecap(p, hot):
    x, y = KNEE
    p.cel(circle(x+1, y+1, 17), dark, 4, 3.2, 3.6)
    p.cel(cat([(x-8, y-1), (x+4, y-5), (x+17, y-2), (x+16, y+7), (x+2, y+9), (x-9, y+6)]), ember if hot else copper, 3, 2.6, 2.8)
    p.ln([(x-7, y+3), (x+4, y+1.6), (x+16, y+3)], INK if not hot else ember[2], 3)
    # Split cap: a brow plate and a lower cup clamp the burning axle between them.
    p.cel(cat([(x-15, y-3, 1), (x-13, y-15), (x+2, y-21, 1), (x+16, y-13), (x+19, y-3, 1), (x+3, y-7)]), red, 3.6, 3, 3.3)
    p.cel(cat([(x-13, y+8, 1), (x+2, y+11), (x+17, y+8, 1), (x+11, y+18), (x+1, y+21, 1), (x-9, y+17)]), iron, 3.4, 2.8, 3.3)
    p.ln([(x+2, y-18), (x+2.6, y-10)], INK, 3)
    if hot:         # the brow plate has sheared and heat shows through
        p.fill(poly([(x+6, y-20), (x+11, y-13), (x+7, y-11), (x+13, y-3), (x+4, y-9), (x+7, y-13)]), INK)
        p.fill(poly([(x+7, y-17), (x+9, y-13), (x+6.4, y-11), (x+9, y-7), (x+5.4, y-9.6), (x+7.6, y-13)]), ember[1])


p = joint('knee', *KNEE, 'shin')
kneecap(p, False)
p = joint('knee_hot', *KNEE, slot='knee')
kneecap(p, True)
p = joint('steam', 152, 110, 'knee')
PUFFS = [(151, 107, 4), (147, 100, 5.4), (156, 98, 5), (150, 91, 7), (160, 89, 4.6)]
for x, y, r in PUFFS:
    p.fill(circle(x, y, r+1.6), INK)
for x, y, r in PUFFS:
    p.fill(circle(x, y, r), steam[1])
for x, y, r in PUFFS:
    p.fill(circle(x-r*.2, y-r*.22, r*.6), steam[2])

# ---- head: a locomotive bull with a cowcatcher jaw ----
p = joint('horn_far', 158, 38, 'head')
p.cel(tube([(154, 42), (172, 32), (186, 18), (186, 2)], [17, 14, 9, 2]), brass, 3, 2.6, 3.4)
for a, b in (((169, 26), (175, 38)), ((178, 18), (188, 26))):
    p.ln([a, b], INK, 2.8)
p = joint('jaw', 142, 74, 'head')
p.cel(cat([(132, 68, 1), (186, 70, 1), (199, 90, 1), (176, 96, 1), (146, 90, 1)]), dark, 4, 3, 3.5)
for i in range(5):       # cowcatcher slats fan out to the plough edge
    x = 146+i*8.6
    p.ln([(x, 74), (x+5+i*1.4, 88)], brass[1] if i % 2 == 0 else INK, 3.4)
p = joint('head', 128, 64, 'body')
p.cel(cat([(116, 74, 1), (114, 50), (128, 32), (150, 27), (172, 38, 1), (178, 54, 1), (196, 62, 1), (197, 78, 1), (170, 80), (140, 80)]), iron, 6, 4, 4)
p.cel(cat([(122, 46), (134, 34), (150, 31), (160, 45, 1), (146, 50), (138, 62, 1), (124, 62)]), dark, 4, 3.2, 3)
groove(p, [(128, 58), (133, 46), (146, 38)], dark, 5, 2.6)
block(p, [172, 57, 194, 63, 195, 78, 173, 79], red, 3.6, 3, 3.3)
p.ln([(177, 69), (190, 71)], INK, 3.2)
groove(p, [(124, 71), (142, 73), (166, 72)], iron, 0, 4.6)
p.fill(cat([(143, 57, 1), (156, 50), (176, 55, 1), (173, 64, 1), (152, 67)]), INK)
p.cel(cat([(149, 58.6, 1), (158, 55), (173, 58, 1), (169, 62.4, 1), (155, 63.6)]), ember, 2, 1.8, 0)
p.cel(cat([(140, 52, 1), (152, 43), (178, 49, 1), (177, 56, 1), (156, 51)]), brass, 3, 2.6, 3.2)
p = joint('horn_near', 140, 42, 'head')
p.cel(tube([(134, 45), (150, 30), (160, 14), (156, -2)], [21, 17, 11, 2]), brass, 4, 3, 3.6)
for a, b in (((141, 32), (155, 41)), ((149, 20), (164, 27))):
    p.ln([a, b], INK, 3)

# ---- near arm ----
SN, EN, HN = (76, 80), (50, 122), (112, 165)
p = joint('arm_near', *SN, 'body')
p.cel(tube([SN, (60, 98), EN], [36, 31, 27]), iron, 6, 4, 3.8)
for y in (102, 111):
    groove(p, [(42, y-5), (56, y+1), (70, y+5)], iron, -2, 5)
p = joint('ram_near', *EN, 'arm_near')
ram(p, EN, HN, iron, 26)
p.cel(circle(*EN, 12), red, 4, 3, 3.5)
p.cel(circle(EN[0], EN[1], 5), dark, 1.6, 1.4, 2.6)
p = joint('sleeve_near', *vec.Frame(EN, HN)(40, 0), 'ram_near')
sleeve(p, EN, HN, 33, 46, 26)
p = joint('hammer_near', *HN, 'ram_near')
hammer(p, *HN)
p = joint('pauldron', 76, 78, 'body')
p.cel(cat([(44, 90, 1), (46, 64), (64, 50), (90, 52), (106, 70), (104, 92, 1), (76, 100)]), red, 6, 4.4, 3.9)
p.cel(cat([(46, 90, 1), (60, 83), (90, 84), (103, 92, 1), (92, 101), (76, 105, 1), (58, 101)]), iron, 4, 3, 3.3)
p.cel(circle(76, 70, 14), brass, 3.4, 3, 3.3)
p.cel(circle(76, 70, 8.6), ('#a9b7cc', '#eef4fb', '#ffffff'), 2, 1.6, 2.6)
p = joint('needle', 76, 72, 'pauldron')
p.ln([(76, 73), (71, 65)], INK, 3.4)

DRAW = ['arm_far', 'ram_far', 'sleeve_far', 'hammer_far', 'leg_far', 'stacks', 'body', 'thigh', 'shin', 'sleeve', 'boot', 'hose',
        'knee', 'steam', 'horn_far', 'jaw', 'head', 'horn_near', 'arm_near', 'ram_near', 'sleeve_near', 'hammer_near', 'pauldron', 'needle']
CLOSE = ('boot', 'shin', 'sleeve', 'knee', 'knee_hot', 'thigh', 'hose', 'arm_far', 'ram_far', 'sleeve_far', 'hammer_far', 'hammer_near', 'body', 'jaw', 'head', 'steam')


def fine(p):
    """Marks for the focused camera, which shows about seven screen pixels a unit: wear, machining and small fixings
    that would only be noise on the ordinary parts."""
    def cut(pts, c=INK, w=.8):
        p.out.append(f'<path d="{vec.line(pts)}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>')

    def lip(pts, c, dy=1.2, w=.8):
        cut(pts, INK, w)
        cut([(x, y+dy) for x, y in pts], c, w*.9)

    def stud(x, y, r=1.7, pal=brass):
        p.cel(circle(x, y, r), pal, .6, .5, .8)

    if p.name == 'boot':
        for i in range(20):                                   # cast tread
            x = 153.5+i*3
            cut([(x, 183), (x+.4, 186)], INK if i % 2 else dark[0], .9)
        for q in (0, 3.2, 6.4, 9.6):                          # toe plates, ground along the slope
            lip([(187, 168+q), (190.6, 166+q), (194, 168.6+q*.9)], red[2])
        for q in (0, 2.6, 5.2):
            lip([(199, 171.4+q), (203, 174.4+q*.8), (206.6, 176.6+q*.5)], red[2], 1.1, .7)
        for q in (0, 3, 6):
            lip([(153, 174+q), (157, 171+q), (161, 170.6+q)], iron[2])
        for q in range(4):
            cut([(179.6+q*2.6, 171.5), (180.4+q*2.6, 178)], [INK, iron[2]][q % 2], .9)
        cut([(164, 158), (173.5, 153), (183.6, 157.6), (183.4, 168.6), (174, 172.2), (164, 168.6), (164, 158)], brass[0], 1)
        for i in range(6):
            a = i*math.tau/6+.5
            stud(174+8.8*math.cos(a), 162+8*math.sin(a), 1.3, steel)
        cut([(170.6, 162), (177.4, 162)], steel[1], 1.2)
    elif p.name == 'shin':
        for t in (-9.4, -5.6, 5.6, 9.4):
            cut([f(12, t), f(38, t)], steel[2] if t in (-9.4, 5.6) else steel[0], .8)
        for s in (29, 31.4, 33.8, 36.2):
            for t in (-7.5, 7.5):
                cut([f(s, t-3), f(s, t+3)], steel[0], .7)
    elif p.name == 'sleeve':
        for s in (18.8, 20.2, 23.8, 25.4):
            cut([f(s, -12), f(s, 12)], brass[0 if s < 21 else 2], .8)
    elif p.name.startswith('knee'):
        x, y = KNEE
        for q in (0, 2.4, 4.8, 7.2):                          # filed arcs follow the brow
            lip([(x-12+q*.2, y-12.4+q), (x-6, y-15.6+q), (x-.6, y-17.6+q)], red[2], 1.1)
            lip([(x+5, y-16.4+q), (x+10.6, y-13.4+q), (x+16, y-10+q*.8)], red[2], 1.1)
            lip([(x-9.4+q*.6, y+11+q), (x+2, y+13.4+q), (x+13.4-q*.6, y+11+q)], iron[2], 1.1)
        for i in range(9):                                    # splined axle
            cut([(x-6+i*2.7, y-1.6), (x-6+i*2.7, y+6.6)], ember[0] if p.name == 'knee_hot' else copper[0], .8)
        stud(x-10, y-6, 1.6)
        stud(x+15.4, y-5.6, 1.6)
    elif p.name == 'steam':
        for x, y, r in PUFFS:                                 # curling edges
            cut([(x+r*.72*math.cos(a), y+r*.72*math.sin(a)) for a in (-.3, .3, .9, 1.5)], steam[0], .9)
    elif p.name == 'thigh':
        for q in range(7):
            lip([(114+q*.3, 111+q*3.8), (121, 110.4+q*3.8), (126, 110+q*3.8)], iron[2], 1.3)
            lip([(138, 109.6+q*3.6), (144, 111+q*3.5), (150, 113.4+q*3.2)], iron[2], 1.3)
    elif p.name == 'hose':                                    # braided jacket
        c = vec.sample([(119, 116), (123, 103), (134, 98), (144, 103), (149, 117)], 14)
        for i in range(2, len(c)-2):
            (x, y), (u, v) = c[i-1], c[i+1]
            l = math.hypot(u-x, v-y)
            nx, ny = -(v-y)/l*2.8, (u-x)/l*2.8
            cut([(x-nx, y-ny), (u+nx, v+ny)], copper[2] if i % 2 else copper[0], .7)
    elif p.name == 'body':
        for y in (98.4, 104, 106, 111.6, 113.6, 118.4):       # heat ripples between the grate bars
            cut([(120, y), (129, y-.6), (139, y-1.8)], ember[2] if y in (104, 111.6, 118.4) else ember[0], .9)
        for x, y in ((115, 93), (128, 90), (141, 88), (146, 98), (147, 107), (142, 118)):
            stud(x, y, 1.4)
    elif p.name == 'jaw':
        for i in range(5):
            x = 146+i*8.6
            cut([(x+1.2, 74), (x+6.2+i*1.4, 87)], brass[2] if i % 2 == 0 else dark[2], .9)
            cut([(x+4.2, 76), (x+8.6+i*1.4, 88)], dark[2], .8)
        cut([(148, 88.6), (176, 93.6), (195, 88.8)], dark[2], 1)
    elif p.name.startswith('hammer'):
        x, y = p.pivot
        pal = iron if p.name == 'hammer_near' else dark
        for i in range(17):
            cut([(x-22+i*2.75, y+19), (x-22+i*2.75, y+21)], red[2] if i % 2 else INK, .9)
        for q in (11.6, 13.4):
            cut([(x-22, y+q), (x+22, y+q)], red[2] if q < 12 else red[0], .8)
        for s in (-1, 1):
            for q in (4, 6.2):
                cut([(x+s*4, y+q), (x+s*23, y+q)], pal[0] if q < 5 else pal[2], .8)
            stud(x+s*22, y+3.6, 1.3)
        for q in range(5):
            if q != 2:
                cut([(x-10, y-9+q*2.4), (x+10, y-9+q*2.4)], brass[0 if q % 2 else 2], .7)
    elif p.name == 'arm_far':
        for i in range(6):
            x, y = 146+i*4.4, 92+i*3.2
            lip([(x+5, y-7), (x+1.4, y), (x-3.6, y+7)], dark[2], 1.2)
    elif p.name == 'ram_far':
        g = vec.Frame(EF, HF)
        for s in (-6, -3.6, 2.4, 7.6):
            cut([g(s, -8), g(s, 8)], dark[2], .8)
        for s in (22, 24.4, 26.8):
            cut([g(s, -3.4), g(s, 3.4)], steel[0], .8)


rig = vec.publish(root, parts, DRAW, CLOSE, fine, 14)
import pose  # noqa: E402
pose.write(rig)
(root / 'rig.json').write_text(json.dumps(rig, indent=2)+'\n')
