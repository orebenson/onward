"""Stone Giant: a walking stone circle. A crane arm carries a boulder by separate stone fingers over one big planted foot,
and the near hand hangs ready to rake the road. Build from any working directory. Set CHROMIUM for a system browser."""
import json, math, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root.parents[1] / 'tools'))
import vec
from vec import Part, cat, circle, poly, INK
parts = []

stone = ('#75504a', '#b98f6b', '#fbe2b0')
dark = ('#3d2d43', '#745a62', '#bfa49c')
slate = ('#3b4468', '#7a89b4', '#e0eafa')
moss = ('#1d5a40', '#4fa548', '#c9ec6c')
glow = ('#0b8f9c', '#3fe6dc', '#eafffb')


def joint(name, x, y, parent=None, slot=None):
    p = Part(name, (x, y), parent)
    if slot:
        p.slot = slot
    parts.append(p)
    return p


def block(p, xy, pal, s=5, h=3.4, ink=3.4):
    p.cel(poly(list(zip(xy[::2], xy[1::2]))), pal, s, h, ink)


def groove(p, pts, pal, dx=4, dy=0, w=2.8):
    """A cut line with its lit lip beside it."""
    p.ln(pts, INK, w)
    p.ln([(x+dx, y+dy) for x, y in pts], pal[2], w)


def slab(p, a, b, w0, w1, pal, cuts=(), over=(6, 6), ink=3.6):
    """A quarried block along a bone, with chipped corners. Cuts are bedding planes at shares of its length."""
    f = vec.Frame(a, b)
    s0, s1 = -over[0], f.L+over[1]
    p.cel(poly([f(s0+4, -w0/2), f(f.L*.5, -(w0+w1)/4-1), f(s1-3, -w1/2), f(s1, -w1/4), f(s1, w1/2-3), f(s1-4, w1/2),
                f(f.L*.45, (w0+w1)/4+1), f(s0+3, w0/2), f(s0, w0/4), f(s0, -w0/2+4)]), pal, 5, 3.8, ink)
    for q in cuts:
        r = (w0+(w1-w0)*q)/2
        p.ln([f(f.L*q, -r), f(f.L*q-1.5, 0), f(f.L*q, r)], INK, 2.9)
        p.ln([f(f.L*q+4, -r+2), f(f.L*q+2.5, 0), f(f.L*q+4, r-4)], pal[2], 2.7)
    return f


def finger(p, x0, y0, x1, y1, w, pal, tip=False):
    """One phalanx, seated in a dark socket. A fingertip ends in a level pad under a stone nail."""
    if tip:
        block(p, [x0-w*.4, y0-2, x0+w*.4, y0-2, x1+w*.52, y1-4, x1+w*.42, y1, x1-w*.42, y1, x1-w*.52, y1-4], pal, 3, 2.4, 3)
        if y1-y0 > 14:                           # the raking hand has slate nails
            block(p, [x1-w*.4, y1, x1-w*.4, y1-5, x1, y1-8, x1+w*.42, y1-5, x1+w*.4, y1], slate, 2, 1.6, 2.6)
            p.ln([(x0-w*.16, y0+4), (x0+w*.2, y0+4)], INK, 2.6)
        else:
            p.ln([(x1-w*.12, y1-6), (x1+w*.22, y1-6)], pal[2], 2.6)
    else:
        block(p, [x0-w*.52, y0-3, x0-w*.3, y0-5.5, x0+w*.3, y0-5.5, x0+w*.52, y0-3, x1+w*.44, y1+2, x1-w*.44, y1+2], pal, 3, 2.4, 3)
        if y1-y0 > 10:
            p.ln([(x0-w*.2, y0+.5), (x0+w*.24, y0+.5)], INK, 2.6)


# ---- the crane arm, behind the head ----
SF, EF, WF = (134, 62), (160, 23), (200, 34)
p = joint('arm_far', *SF, 'body')
slab(p, SF, EF, 30, 26, dark, (.3, .55, .8))
p = joint('reach_far', *EF, 'arm_far')
slab(p, EF, WF, 26, 22, dark, (.36, .66), (11, 3))

# ---- rear leg, planted ----
p = joint('leg_far', 76, 122)
block(p, [54, 116, 100, 112, 102, 134, 95, 152, 95, 168, 59, 168, 61, 150, 53, 134], dark, 5, 4, 3.6)
for y in (140, 153):
    groove(p, [(63, y), (78, y+2), (92, y)], dark, 0, 4.4)
for x0, x1, y in ((46, 71, 166), (69, 90, 163), (88, 109, 168)):
    block(p, [x0, 188, x0, y+5, x0+5, y, x1-4, y, x1, y+6, x1, 188], dark, 4, 3.2, 3.4)
    p.ln([(x0+7, y+9), (x1-7, y+9)], INK, 2.8)
    p.ln([(x0+7, y+13), (x1-7, y+13)], dark[2], 2.6)

# ---- the stone circle on its back ----
p = joint('henge', 53, 60, 'body')
block(p, [24, 78, 17, 42, 23, 35, 33, 37, 40, 76], dark, 4, 3.2, 3.5)
groove(p, [(25, 45), (29, 68)], dark, 4.4, 0)
for x, t in ((43, -4), (75, -2)):
    block(p, [x, 72, x+t, 20, x+t+17, 18, x+19, 72], stone, 5, 3.6, 3.6)
    groove(p, [(x+t+6, 28), (x+6.5, 62)], stone, 4.6, 0)
block(p, [31, 22, 32, 10, 38, 6, 92, 1, 99, 6, 99, 16, 94, 19, 36, 25], slate, 5, 3.6, 3.7)
p.ln([(39, 16.6), (66, 13.6), (92, 10.6)], INK, 3)
p.ln([(39, 12.4), (66, 9.4), (92, 6.4)], slate[2], 2.6)

# ---- body: courses of fitted slabs under a turf mantle ----
p = joint('body', 76, 124)
block(p, [56, 116, 134, 112, 137, 130, 122, 142, 66, 142, 52, 132], dark, 5, 4, 3.8)
for x in (74, 86, 98, 110):
    groove(p, [(x, 128), (x+1, 139)], dark)
p.cel(poly([(41, 122), (31, 96), (34, 66), (54, 47), (102, 40), (136, 52), (151, 78), (147, 110), (128, 126), (56, 130)]), stone, 7, 4.4, 4)
for i, y in enumerate((70, 83, 96, 109)):        # bedding planes, bowed with the barrel
    groove(p, [(38+i*1.5, y), (62, y+5), (100, y+5), (142, y-2)], stone, 0, 4.8, 3)
for x, y in ((112, 75), (124, 87), (108, 101)):
    p.ln([(x, y+1), (x-1, y+11)], INK, 2.9)
p.cel(cat([(29, 76, 1), (33, 60), (52, 43), (84, 36), (118, 40), (138, 56, 1), (128, 62), (120, 56, 1), (108, 70), (98, 58, 1),
           (86, 70), (76, 60, 1), (64, 76), (56, 64, 1), (45, 82), (39, 70, 1)]), moss, 4.4, 3.6, 3.6)
for x, y in ((46, 60), (64, 51), (88, 46), (110, 48)):
    p.ln([(x, y), (x-1, y+9)], moss[2], 3)

# ---- front leg: thigh, shin, planted foot ----
HIP, KNEE, ANK = (112, 124), (156, 130), (172, 162)
p = joint('thigh', *HIP, 'body')
slab(p, HIP, KNEE, 32, 27, stone, (.34, .64), (10, 6))
p = joint('shin', *KNEE, 'thigh')
slab(p, KNEE, ANK, 24, 27, dark, (.42, .72), (2, 6))
p = joint('foot', *ANK, 'shin')
block(p, [146, 188, 146, 172, 153, 162, 186, 158, 196, 170, 196, 188], stone, 5, 3.8, 3.8)
groove(p, [(148, 175), (158, 171), (170, 170)], stone, 0, 4.4)
for x0, x1, y in ((164, 180, 168), (179, 195, 170), (194, 209, 173)):    # three toes, each its own stone
    block(p, [x0, 188, x0, y+4, x0+4, y, x1-4, y, x1, y+5, x1, 188], stone, 3.6, 3, 3.3)
    block(p, [x0+3, 188, x0+3, 183, x0+5.5, 180, x1-5.5, 180, x1-3, 183, x1-3, 188], slate, 2, 1.8, 2.7)
p.cel(poly([(155, 165), (160, 154), (172, 150), (186, 154), (190, 163), (182, 169), (164, 170)]), dark, 4, 3, 3.4)
p.ln([(163, 162), (173, 160), (183, 162)], glow[1], 3)
p = joint('knee', *KNEE, 'shin')
p.cel(poly([(141, 128), (146, 115), (160, 111), (172, 118), (174, 132), (166, 143), (150, 143)]), stone, 5, 3.6, 3.6)
groove(p, [(148, 127), (158, 124.4), (168, 127)], stone, 0, 4.4)

# ---- head: a dolmen face. Cap stone, two uprights, eyes in the dark between ----
p = joint('jaw', 136, 84, 'head')
block(p, [122, 78, 174, 78, 179, 90, 171, 102, 136, 102, 124, 92], stone, 5, 3.6, 3.7)
groove(p, [(130, 88), (150, 90.6), (172, 88)], stone, 0, 4.4)
for x in (145, 158):
    p.ln([(x, 81), (x+.5, 87)], INK, 2.8)
p = joint('head', 124, 72, 'body')
block(p, [108, 82, 108, 54, 116, 46, 170, 46, 174, 62, 180, 78, 172, 84, 118, 86], stone, 6, 4, 4)
block(p, [130, 50, 175, 50, 176, 71, 131, 73], ('#1b1324', '#2a1d38', '#2a1d38'), 0, 0, 3)
p.cel(poly([(135, 56), (151, 61), (150, 68), (137, 67)]), glow, 1.6, 1.4, 0)
p.cel(poly([(163, 61), (174, 56), (173.6, 66), (163.6, 68)]), glow, 1.4, 1.2, 0)
for y in (60, 71):
    groove(p, [(112, y), (119, y+1.4), (126, y)], stone, 0, 4.4)
block(p, [153, 54, 161, 54, 167, 77, 150, 78], stone, 3.6, 3, 3.2)       # nose stone
p.cel(poly([(104, 55), (106, 42), (116, 33), (172, 36), (183, 46), (181, 53), (150, 55), (130, 53)]), slate, 5, 3.8, 3.9)
p.ln([(113, 48.6), (144, 49.4), (174, 48.8)], INK, 3)
p.ln([(114, 44.4), (144, 45.2), (173, 44.6)], slate[2], 2.7)
p.cel(cat([(104, 48, 1), (108, 36), (126, 28), (150, 31), (164, 38, 1), (154, 42), (144, 38, 1), (134, 47), (124, 39, 1), (114, 52)]), moss, 3.4, 3, 3.3)

# ---- the boulder and the claw that carries it ----
XB = 200
p = joint('thumb_far', 188, 44, 'palm_far')
block(p, [182, 40, 193, 38, 188, 54, 183, 70, 173, 66, 176, 52], dark, 3, 2.6, 3.2)


def rock(p, broken):
    p.cel(poly([(178, 62), (186, 49), (214, 47), (226, 59), (228, 79), (221, 97), (182, 97), (174, 82)]), slate, 6, 4, 4)
    for y in (64, 77, 88):
        groove(p, [(180, y), (201, y+2.6), (222, y-1)], slate, 0, 4.6)
    if broken:                                   # the fall split it, and pale rock shows in the break
        block(p, [200, 97, 192, 87, 200, 80, 192, 66, 204, 74, 211, 81, 203, 88, 211, 97], ('#1b1324', '#1b1324', '#1b1324'), 0, 0, 2)
        p.ln([(205, 94), (199, 87.4), (205, 81), (200, 75)], glow[1], 2.8)
    else:
        p.ln([(206, 80), (200, 87)], INK, 2.8)


p = joint('boulder', XB, 52, 'palm_far')
rock(p, False)
p = joint('boulder_split', XB, 52, slot='boulder')
rock(p, True)
p = joint('palm_far', *WF, 'reach_far')
p.cel(poly([(181, 47), (183, 31), (193, 21), (213, 23), (223, 35), (224, 47), (213, 53), (191, 53)]), stone, 5, 3.6, 3.7)
groove(p, [(187, 37), (202, 33), (218, 37)], stone, 0, 4.4)
CLAW = ((187, 182), (202.5, 202), (218, 222))    # knuckle and tip across the boulder
for i, (x, u) in enumerate(CLAW, 1):
    p = joint(f'claw_{i}', x, 48, 'palm_far')
    finger(p, x, 49, (x+u)/2, 58, 10.4, stone)
    p = joint(f'claw_tip_{i}', (x+u)/2, 59, f'claw_{i}')
    finger(p, (x+u)/2, 60, u, 72, 9.6, stone, True)

# ---- near arm ----
SN, EN, WN = (82, 76), (94, 128), (146, 96)
p = joint('arm_near', *SN, 'body')
slab(p, SN, EN, 35, 32, stone, (.5, .74))
p = joint('reach_near', *EN, 'arm_near')
f = slab(p, EN, WN, 34, 27, stone, (.14, .28, .76), (13, 4))
p.cel(poly([f(23, -17), f(37, -16), f(38, 0), f(37, 16), f(23, 17), f(22, 0)]), slate, 4, 3, 3.4)    # a carved band
p.ln([f(30, -9), f(30.6, 0), f(30, 9)], glow[1], 3.2)
p = joint('thumb', 149, 102, 'hand')
block(p, [142, 98, 154, 98, 157, 114, 156, 130, 146, 130, 146, 114], dark, 3, 2.6, 3.2)
FINGERS = ((192, 195), (178, 180), (164, 165))
for i, (x, u) in enumerate(FINGERS, 1):
    p = joint(f'finger_{i}', x, 104, 'hand')
    finger(p, x, 105, (x+u)/2, 119, 12.6, stone)
    p = joint(f'tip_{i}', (x+u)/2, 120, f'finger_{i}')
    finger(p, (x+u)/2, 121, u, 138, 12.2, stone, True)


def back_of_hand(p, worn):
    p.cel(poly([(137, 106), (134, 92), (142, 82), (174, 80), (192, 86), (200, 97), (199, 106), (160, 108)]), stone, 5, 3.8, 3.8)
    p.cel(poly([(145, 97), (150, 87), (170, 85), (183, 90), (177, 97), (158, 100)]), slate, 3.6, 3, 3.2)
    if worn:                                     # the carved plate has sheared and the light inside shows
        p.fill(poly([(152, 83), (163, 88), (159, 93), (171, 102), (164, 103), (152, 94), (156, 90), (149, 86)]), INK)
        p.fill(poly([(155, 86), (160, 88.6), (156.6, 92.6), (165, 100), (155, 94), (158, 90)]), glow[1])
    else:
        p.ln([(153, 93), (163, 91), (174, 91.6)], glow[1], 3)
    for x, _ in FINGERS:                         # knuckle sockets
        p.ln([(x-4, 103), (x+4, 103)], INK, 3.2)


p = joint('hand', *WN, 'reach_near')
back_of_hand(p, False)
p = joint('hand_worn', *WN, slot='hand')
back_of_hand(p, True)
p = joint('pauldron', 82, 74, 'body')
p.cel(poly([(47, 92), (49, 66), (64, 52), (100, 51), (115, 66), (116, 90), (101, 101), (61, 102)]), slate, 6, 4.4, 4)
p.ln([(56, 90), (82, 93), (109, 89)], INK, 3)
p.ln([(57, 94.6), (82, 97.4), (105, 94)], slate[2], 2.7)
SPIRAL = [(82+r*math.cos(a), 72+r*.86*math.sin(a)) for a, r in ((i*.5, 3+i*.72) for i in range(18))]
p.ln(SPIRAL, INK, 5.6)
p.ln(SPIRAL, glow[1], 2.6)

DRAW = ['arm_far', 'reach_far', 'leg_far', 'henge', 'body', 'thigh', 'shin', 'foot', 'knee', 'jaw', 'head', 'thumb_far', 'boulder', 'claw_1',
        'claw_tip_1', 'claw_2', 'claw_tip_2', 'claw_3', 'claw_tip_3', 'palm_far', 'arm_near', 'reach_near', 'thumb', 'finger_3', 'tip_3',
        'finger_2', 'tip_2', 'finger_1', 'tip_1', 'hand', 'pauldron']
CLOSE = ('palm_far', 'foot', 'shin', 'knee', 'boulder', 'boulder_split', 'hand', 'hand_worn', 'jaw', 'reach_near', 'thumb', 'thigh',
         *(f'{n}_{i}' for n in ('claw', 'claw_tip', 'finger', 'tip') for i in (1, 2, 3)))


def fine(p):
    """Marks for the focused camera: chisel strokes, bedding and chips that would only be noise on the ordinary parts."""
    def cut(pts, c=INK, w=.8):
        p.out.append(f'<path d="{vec.line(pts)}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>')

    def lip(pts, c, dy=1.2, w=.8):
        cut(pts, INK, w)
        cut([(x, y+dy) for x, y in pts], c, w*.9)

    n = p.name
    if n == 'foot':
        for x0, x1, y in ((164, 180, 168), (179, 195, 170), (194, 209, 173)):
            for q in (2.8, 5.4, 8)[:3 if y < 172 else 2]:
                lip([(x0+4, y+q), (x1-5, y+q)], stone[2])
            for q in range(4):
                cut([(x0+5.4+q*1.7, 182.6), (x0+5.4+q*1.7, 185.6)], slate[0 if q % 2 else 2], .8)
        for q in (0, 2.6, 5.2, 7.8):
            lip([(149, 179+q), (155, 177.6+q), (161, 177.4+q)], stone[2])
        for q in (0, 2.4, 6.4, 8.8):
            lip([(161, 155.6+q), (173, 153.6+q), (185, 155.8+q)], dark[2])
    elif n == 'shin':
        g = vec.Frame(KNEE, ANK)
        for s in range(4, 34, 3):
            cut([g(s, -10), g(s-.6, 0), g(s, 10)], dark[2] if s % 2 else dark[0], .8)
    elif n == 'knee':
        for q in (0, 2.4, 4.8):
            lip([(148, 119.6+q), (158, 116.4+q), (169, 120+q)], stone[2])
            lip([(147, 134.6+q), (158, 133+q), (169, 135+q)], stone[2])
    elif n == 'thigh':
        g = vec.Frame(HIP, KNEE)
        for s in range(3, 44, 4):
            cut([g(s, -13), g(s-.8, 0), g(s, 13)], stone[2] if s % 8 < 4 else stone[0], .9)
    elif n.startswith('boulder'):
        for y in (58.6, 71, 73, 82.4, 84.4, 92.4, 94.4):
            for x0, x1 in ((180, 192), (212, 222)):
                lip([(x0, y), ((x0+x1)/2, y+1), (x1, y+.8)], slate[2])
    elif n.startswith('hand'):
        for q in (0, 2.2, 13.4, 15.8, 18.2):
            lip([(141+q*.1, 86.6+q), (146, 84.6+q)] if q < 3 else [(139, 82+q), (144, 83+q)], stone[2])
        for q in (0, 2.2, 4.4):
            lip([(183+q, 86.6+q*1.4), (188+q*.8, 89+q*1.3), (193+q*.6, 93+q*1.2)], stone[2])
        for q in range(9):
            cut([(153+q*2.6, 87+abs(q-5)*.1), (152+q*2.6, 89.4)], slate[2 if q % 2 else 0], .8)
            cut([(152+q*2.6, 95.4), (151+q*2.6, 97.6)], slate[2 if q % 2 else 0], .8)
    elif n == 'jaw':
        for q in (0, 2.4, 4.8):
            lip([(132, 95+q), (150, 96.2+q*.9), (169, 95+q)], stone[2])
            lip([(162, 80+q), (174, 80+q)], stone[2])
    elif n == 'reach_near':
        for s in (4, 7, 10, 13, 45, 48, 51, 54, 57):
            cut([f(s, -12), f(s-.8, 0), f(s, 12)], stone[2] if s % 2 else stone[0], .9)
    elif n == 'palm_far':
        for q in (0, 2.2, 4.4):
            lip([(190, 42+q), (202, 40+q), (216, 42+q)], stone[2])
    elif n == 'thumb':
        for q in range(6):
            lip([(147.6+q*.3, 106+q*3.6), (152+q*.3, 106+q*3.6)], dark[2])
    else:                                        # phalanges
        i = int(n[-1])-1
        far, tip = n.startswith('claw'), 'tip' in n
        x, u = (CLAW if far else FINGERS)[i]
        y = (59 if tip else 49) if far else (121 if tip else 106)
        cx = (x+3*u)/4 if tip else (3*x+u)/4
        for q in ((1.4, 3.6, 5.8, 8) if tip else (3, 5, 7)):
            lip([(cx-2.6, y+q), (cx+2.4, y+q)], stone[2], 1, .7)
        if not far:
            cut([(cx+4, y+2), (cx+4, y+8)], stone[0], .8)


rig = vec.publish(root, parts, DRAW, CLOSE, fine, 17)
import pose  # noqa: E402
pose.write(rig)
(root / 'rig.json').write_text(json.dumps(rig, indent=2)+'\n')
