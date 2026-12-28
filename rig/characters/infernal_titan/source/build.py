"""Infernal Titan: a walking lava vent. It leans on one huge basalt fist, columns stand along its back like a cooled flow,
and plates on the heel and fist slide apart over the melt. Build from any working directory. Set CHROMIUM for a system browser."""
import json, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root.parents[1] / 'tools'))
import vec
from vec import Part, cat, poly, INK
parts = []

basalt = ('#373354', '#6a668f', '#c3c4e6')
deep = ('#2a2140', '#51446b', '#978bb4')
crust = ('#6b2333', '#b24a3c', '#ffab74')
lava = ('#dd2f1a', '#ff8422', '#ffec8c')
horn = ('#80604f', '#d8b48a', '#fff3cf')
HOT, GLOW = lava[1], lava[2]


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


def seam(p, pts, w=6):
    """A crack with melt in it."""
    p.ln(pts, INK, w)
    p.ln(pts, HOT, w-3.2)


def column(p, x0, x1, top, base, pal, lean=0, ink=3.5):
    """One cooled basalt column: a lit cap facet over a shaft with a single ridge."""
    a, b, m = x0+lean, x1+lean, (x1-x0)*.3
    block(p, [a, top+5, a+m, top, b-m, top-1, b, top+4, x1, base, x0, base], pal, 4, 3.2, ink)
    p.ln([(a+1.6, top+8.6), (a+m, top+11), (b-1.8, top+7.6)], INK, 2.7)
    p.ln([(a+(x1-x0)*.62, top+15), (x0+(x1-x0)*.62, base-3)], INK, 2.7)


def slab(p, a, b, w0, w1, pal, cuts=(), over=(6, 6), ink=3.6, hot=()):
    """An armoured length of limb. Cuts are plate edges and hot cuts are open seams, at shares of its length."""
    f = vec.Frame(a, b)
    s0, s1 = -over[0], f.L+over[1]
    p.cel(poly([f(s0+4, -w0/2), f(f.L*.5, -(w0+w1)/4-1), f(s1-3, -w1/2), f(s1, -w1/4), f(s1, w1/2-3), f(s1-4, w1/2),
                f(f.L*.45, (w0+w1)/4+1), f(s0+3, w0/2), f(s0, w0/4), f(s0, -w0/2+4)]), pal, 5, 3.8, ink)
    for q in cuts:
        r = (w0+(w1-w0)*q)/2
        p.ln([f(f.L*q, -r), f(f.L*q-1.5, 0), f(f.L*q, r)], INK, 2.9)
        p.ln([f(f.L*q+4, -r+2), f(f.L*q+2.5, 0), f(f.L*q+4, r-4)], pal[2], 2.7)
    for q in hot:
        r = (w0+(w1-w0)*q)/2-1
        seam(p, [f(f.L*q, -r), f(f.L*q+2, 0), f(f.L*q, r)], 6.4)
    return f


# ---- the great arm, behind the head: shoulder, elbow, wrist and a fist that stands on the road ----
SF, EF, WF = (138, 82), (190, 86), (198, 142)
p = joint('arm_far', *SF, 'body')
slab(p, SF, EF, 32, 30, deep, (.62,), (6, 6), hot=(.86,))
p = joint('thumb', 180, 152, 'fist')
block(p, [167, 152, 171, 145, 184, 145, 184, 172, 178, 178, 167, 174], deep, 3.6, 3, 3.4)
p = joint('core', 198, 162, 'fist')                # melt that shows once the fingers part
block(p, [178, 156, 219, 156, 219, 180, 178, 180], lava, 4, 4, 3)
FIST = ((173, 189.6), (189.6, 206.4), (206.4, 223))
for i, (x0, x1) in enumerate(FIST, 1):
    p = joint(f'knuckle_{i}', (x0+x1)/2, 160, 'fist')
    block(p, [x0, 188, x0, 158, x0+4, 153, x1-4, 153, x1, 158, x1, 188], basalt, 4, 3.2, 3.5)
    p.ln([(x0+2, 172), (x0+8.3, 174.4), (x1-2, 172)], INK, 2.8)
    p.ln([(x0+3.4, 176.4), (x0+8.3, 178.6), (x1-3.6, 176.4)], basalt[2], 2.7)
p = joint('reach_far', *EF, 'arm_far')
slab(p, EF, WF, 31, 34, basalt, (.3,), (8, 0), hot=(.56,))
p = joint('elbow', *EF, 'arm_far')
column(p, 193, 206, 57, 84, deep, 5)
column(p, 180, 194, 63, 86, basalt, 3)
p.cel(poly([(172, 88), (175, 77), (187, 71), (203, 74), (210, 86), (205, 98), (190, 103), (177, 99)]), crust, 5, 3.8, 3.7)
groove(p, [(181, 87), (191, 84.4), (202, 88)], crust, 0, 4.4)


def back_of_fist(p, worn):
    p.cel(poly([(172, 162), (173, 147), (183, 138), (213, 137), (223, 146), (224, 161), (214, 166), (198, 163), (182, 167)]), crust, 5, 3.8, 3.8)
    if worn:                                       # the crust has burst and hangs open over the melt
        p.fill(poly([(178, 158), (182, 146), (193, 143), (198, 148), (207, 142), (218, 149), (217, 159), (206, 156), (199, 160), (189, 157)]), INK)
        p.cel(poly([(182, 155), (185, 148.6), (192, 146.6), (198, 152), (207, 146), (214.6, 151), (214, 155.6), (206, 152.6), (199, 156.6), (190, 153.6)]), lava, 2, 2, 0)
    else:
        groove(p, [(178, 153), (198, 149), (219, 152)], crust, 0, 4.6)


p = joint('fist', *WF, 'reach_far')
back_of_fist(p, False)
p = joint('fist_burst', *WF, slot='fist')
back_of_fist(p, True)
p = joint('cuff', 198, 137, 'reach_far')           # the pressure ring: lava swells between two collars
p.cel(poly([(179, 134), (184, 128), (213, 127), (218, 133), (214, 141), (183, 142)]), lava, 3, 3, 3.6)
p.ln([(182, 135.4), (198, 133.6), (215, 134.6)], INK, 2.8)

# ---- rear leg, planted ----
p = joint('leg_far', 74, 122)
block(p, [52, 114, 96, 110, 97, 134, 90, 152, 91, 168, 56, 168, 57, 150, 50, 134], deep, 5, 4, 3.6)
seam(p, [(55, 142), (73, 146), (92, 141)], 6.4)
groove(p, [(59, 155), (74, 158), (89, 154)], deep, 0, 4.4)
for x0, x1, y in ((40, 65, 166), (65, 91, 163)):
    block(p, [x0, 188, x0, y+6, x0+6, y, x1-5, y, x1, y+6, x1, 188], deep, 4, 3.4, 3.5)
    groove(p, [(x0+5, y+11), (x1-6, y+11)], deep, 0, 4.4)

# ---- cooled columns along the back, with the vent between them ----
p = joint('crown', 66, 66, 'body')
column(p, 25, 39, 53, 90, deep, -9)
column(p, 88, 104, 25, 66, deep, -1)
column(p, 38, 54, 30, 80, basalt, -7)
p.cel(cat([(52, 74, 1), (50, 26, 1), (57, 17), (62, 22), (68, 12), (75, 21), (82, 17), (85, 28, 1), (86, 70, 1)]), lava, 4, 3.4, 3.5)
column(p, 71, 88, 32, 72, basalt, -3)
column(p, 53, 65, 40, 76, basalt, -3)

# ---- body: a hunched barrel of courses, open at the belly ----
p = joint('body', 76, 124)
block(p, [54, 116, 122, 112, 128, 128, 116, 141, 66, 141, 50, 131], deep, 5, 4, 3.8)
for x in (76, 90, 104):
    groove(p, [(x, 128), (x+1, 138)], deep)
p.cel(poly([(40, 120), (28, 98), (30, 74), (46, 57), (98, 48), (138, 56), (153, 78), (150, 106), (132, 125), (58, 129)]), basalt, 7, 4.4, 4)
for y in (80, 92, 104):
    groove(p, [(33+(y-80)*.2, y), (46, y+4.4), (62, y+6)], basalt, 0, 4.8, 3)
p.cel(poly([(104, 122), (100, 104), (112, 90), (146, 88), (147, 105), (131, 121)]), lava, 5, 5, 3.6)
for x in (109, 121, 133):                          # ribs cross the furnace
    block(p, [x, 86, x+7, 86, x+6-(x-109)*.1, 122-(x-109)*.16, x-1-(x-109)*.1, 123-(x-109)*.16], deep, 2.6, 2.4, 2.9)

# ---- front leg and the heel that strikes ----
HIP, KNEE, ANK = (102, 122), (143, 128), (139, 160)
p = joint('thigh', *HIP, 'body')
slab(p, HIP, KNEE, 32, 28, basalt, (.3,), (10, 6), hot=(.62,))
p = joint('shin', *KNEE, 'thigh')
slab(p, KNEE, ANK, 25, 28, deep, (.52,), (2, 8))
p = joint('foot', *ANK, 'shin')                    # a level sole with the melt lying on it
block(p, [113, 181, 115, 157, 156, 157, 167, 173, 167, 181], lava, 4, 4, 3.4)
block(p, [111, 188, 111, 181, 113.6, 179, 166.4, 179, 169, 181, 169, 188], basalt, 3, 2, 3.4)
p = joint('heel_plate', 121, 164, 'foot')
block(p, [111, 172, 111, 162, 116, 154, 127, 154, 127, 172], basalt, 3.6, 3, 3.4)
groove(p, [(113, 163), (125.4, 163)], basalt, 0, 4.2)
p = joint('toe_plate', 157, 166, 'foot')
block(p, [152.6, 172, 152.6, 158, 159, 158, 169, 166, 169, 172], basalt, 3.4, 3, 3.4)
p.ln([(155, 165.4), (162, 165.4)], INK, 2.7)
p = joint('arch_plate', 140, 162, 'foot')
block(p, [131, 172, 130.4, 158, 134, 151, 146, 151, 149, 158, 148.6, 172], crust, 3.6, 3.2, 3.4)
groove(p, [(132.6, 162), (140, 159.4), (147, 162)], crust, 0, 4.2)
p = joint('knee', *KNEE, 'shin')
p.cel(poly([(128, 126), (132, 114), (146, 109), (159, 116), (162, 129), (153, 141), (137, 141)]), crust, 5, 3.6, 3.7)
groove(p, [(135, 125), (146, 122), (156, 125)], crust, 0, 4.6)

# ---- head: an anvil brow with one prow horn over a furnace mouth ----
p = joint('head', 124, 72, 'body')
block(p, [106, 80, 105, 54, 114, 43, 164, 43, 174, 58, 176, 76, 164, 92, 120, 92], basalt, 6, 4, 4)
for y in (62, 74):
    groove(p, [(109, y), (118, y+1.6), (127, y)], basalt, 0, 4.6)
block(p, [131, 53, 176, 53, 177, 69, 133, 70], ('#1b1324', '#2a1530', '#2a1530'), 0, 0, 3)
p.cel(poly([(136, 56), (154, 62), (152, 68.4), (139, 67)]), lava, 1.6, 1.4, 0)
p.cel(poly([(164, 62), (176, 57), (175.4, 66.4), (165, 68)]), lava, 1.4, 1.2, 0)
p.cel(poly([(128, 78), (177, 74), (178, 92), (128, 93)]), lava, 3, 3, 3)
p.cel(cat([(140, 42, 1), (152, 32), (166, 20), (180, 3, 1), (181, 22), (174, 38), (164, 50, 1)]), horn, 4.4, 3.4, 3.7)
p.ln([(152, 33), (160, 37), (168, 46)], INK, 2.9)
p.ln([(164, 22), (171, 26), (178, 32)], INK, 2.9)
p.cel(poly([(102, 56), (104, 42), (114, 34), (146, 38), (172, 41), (186, 51), (184, 59), (156, 58), (130, 54), (116, 59)]), crust, 5, 3.8, 3.9)
groove(p, [(111, 46), (142, 46.4), (176, 50)], crust, 0, 4.4)
p = joint('jaw', 128, 84, 'head')
for x, y in ((138, 78), (153, 76), (168, 75)):
    p.cel(poly([(x-4.6, 92), (x-3, y+4), (x, y), (x+3.4, y+4), (x+5, 92)]), horn, 2.4, 2, 2.9)
block(p, [116, 80, 127, 78, 133, 87, 180, 85, 184, 94, 175, 107, 136, 108, 119, 97], basalt, 5, 3.6, 3.8)
groove(p, [(135, 96), (155, 97.6), (176, 94.6)], basalt, 0, 4.4)

# ---- near arm, held in against the ribs ----
SN, EN, WN = (76, 82), (72, 124), (112, 124)
p = joint('arm_near', *SN, 'body')
slab(p, SN, EN, 32, 30, deep, (.66,))
p = joint('reach_near', *EN, 'arm_near')
f = slab(p, EN, WN, 31, 30, basalt, (.18,), (13, 2), hot=(.5,))
p = joint('hand', *WN, 'reach_near')
block(p, [104, 112, 110, 107, 126, 108, 133, 116, 133, 134, 126, 141, 109, 140, 104, 134], deep, 4.4, 3.6, 3.6)
for y in (119, 129):
    seam(p, [(118, y), (131, y)], 5.8)
p = joint('pauldron', 76, 80, 'body')
p.cel(poly([(41, 96), (43, 70), (58, 57), (96, 56), (110, 71), (111, 94), (96, 105), (56, 106)]), crust, 6, 4.4, 4)
p.cel(poly([(53, 90), (56, 75), (68, 67), (88, 67), (99, 76), (99, 90), (87, 96), (65, 97)]), basalt, 5, 3.8, 3.5)
seam(p, [(56, 84), (66, 80), (73, 84), (82, 79), (97, 83)], 6.6)
seam(p, [(73, 84), (78, 95)], 6.4)
seam(p, [(82, 79), (85, 69)], 6.4)

DRAW = ['arm_far', 'thumb', 'core', 'knuckle_1', 'knuckle_2', 'knuckle_3', 'reach_far', 'cuff', 'fist', 'elbow', 'leg_far', 'crown', 'body',
        'thigh', 'shin', 'foot', 'heel_plate', 'toe_plate', 'arch_plate', 'knee', 'head', 'jaw', 'arm_near', 'reach_near', 'hand', 'pauldron']
CLOSE = ('thumb', 'core', 'knuckle_1', 'knuckle_2', 'knuckle_3', 'reach_far', 'cuff', 'fist', 'fist_burst', 'shin', 'foot', 'heel_plate',
         'toe_plate', 'arch_plate', 'knee')


def fine(p):
    """Marks for the focused camera: flow bands, chips and skin on the melt that would only be noise on the ordinary parts."""
    def cut(pts, c=INK, w=.8):
        p.out.append(f'<path d="{vec.line(pts)}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>')

    def lip(pts, c, dy=1.1, w=.8):
        cut(pts, INK, w)
        cut([(x, y+dy) for x, y in pts], c, w*.9)

    n = p.name
    if n.startswith('knuckle'):
        x0, x1 = FIST[int(n[-1])-1]
        for y in (161, 163.6, 166.2, 168.8, 181.4, 184):
            lip([(x0+4, y), (x0+8, y+1), (x1-5, y)], basalt[2])
        if n != 'knuckle_2':                     # two fingers have cracked under the weight
            pts = [(x0+11, 158), (x0+7.6, 163), (x0+11.4, 167), (x0+8.6, 171)]
            cut(pts, INK, 2.2)
            cut(pts, HOT, .9)
    elif n.startswith('fist'):
        for q in (0, 2.4):
            lip([(185, 140.4+q), (198, 139.4+q), (211, 140+q)], crust[2])
        if n == 'fist':
            for q in (0, 2.4):
                lip([(177, 158+q), (187, 156.6+q), (197, 156.4+q)], crust[2])
                lip([(202, 156.6+q), (210, 157.6+q), (220, 157+q)], crust[2])
        else:
            for x in (186, 191, 205, 210):
                cut([(x-2.4, 149), (x, 151), (x-1, 153.4)], INK, 1.1)
            for q in (0, 2.2, 4.4):
                lip([(195.6, 157.6+q), (199, 156.8+q), (202.4, 157.6+q)], crust[2])
            for q in (0, 2.4):
                lip([(176, 160+q), (184, 161.4+q), (192, 160.6+q)], crust[2])
                lip([(206, 160+q), (212, 161+q), (220, 157.4+q)], crust[2])
    elif n == 'cuff':
        for q in range(8):
            cut([(184.6+q*3.8, 129.6), (184+q*3.9, 132)], lava[0 if q % 2 else 2], 1.1)
            cut([(185+q*3.8, 137.4), (185.6+q*3.7, 139.8)], lava[0 if q % 2 else 2], 1.1)
    elif n == 'core':
        for q in range(4):
            cut([(181, 160+q*5), (198, 162+q*5), (216, 160+q*5)], lava[0], 1.2)
    elif n in ('reach_far', 'shin'):
        a, b, w, c = (EF, WF, 12, basalt) if n == 'reach_far' else (KNEE, ANK, 10, deep)
        g = vec.Frame(a, b)
        for s in ((40, 42.6, 45.2, 47.8, 50.4) if n == 'reach_far' else (4, 7, 10, 13, 22, 25, 28)):
            cut([g(s, -w), g(s-.8, 0), g(s, w)], c[2] if int(s) % 2 else c[0], .9)
    elif n == 'thumb':
        for q in range(7):
            lip([(170.6, 151+q*3.2), (177, 151+q*3.2)], deep[2])
    elif n == 'foot':
        for q in (0, 2.2):
            lip([(115, 182.6+q), (140, 183+q), (165, 182.6+q)], basalt[2])
        for x, y, l in ((115, 175.6, 7), (126, 174.6, 4), (133, 176.2, 9), (146, 174.9, 5), (154, 176, 8)):    # skin on the melt
            cut([(x, y), (x+l/2, y+.7), (x+l, y-.2)], INK, 1)
            cut([(x+l*.3, y+1.3), (x+l, y+1.1)], lava[2], .8)
        for x in (129, 150.8):
            for q in range(4):
                cut([(x-1, 158+q*4), (x+1, 159.4+q*4)], INK, 1)
    elif n == 'heel_plate':
        for y in (157, 159.4, 169.4):
            lip([(115.6, y), (120, y+.8), (124.4, y)], basalt[2])
    elif n == 'toe_plate':
        for y, x in ((161, 158.6), (168.4, 165.6)):
            lip([(155.4, y), (x, y)], basalt[2])
    elif n == 'arch_plate':
        for q in (0, 2.4):
            lip([(135, 154+q), (140, 153+q), (145.6, 154+q)], crust[2])
            lip([(133.6, 167.4+q), (140, 166.2+q), (146.4, 167.4+q)], crust[2])
    elif n == 'knee':
        for q in (0, 2.4, 4.8):
            lip([(134+q*.2, 117+q), (145, 113.4+q), (156, 118+q)], crust[2])
            lip([(135, 132+q), (146, 130.6+q), (156, 132.4+q)], crust[2])


rig = vec.publish(root, parts, DRAW, CLOSE, fine, 22)
import pose  # noqa: E402
pose.write(rig)
(root / 'rig.json').write_text(json.dumps(rig, indent=2)+'\n')
