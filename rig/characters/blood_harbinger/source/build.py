"""Draws Blood Harbinger and writes its parts and poses. Set CHROMIUM for a system browser."""
import json, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root.parents[1]/'tools'), str(root/'source')]
from vec import INK, F, Frame, Part, S, cat, ell, publish, tube

flight = ('#22101c', '#5d344f', '#c08a9f')
covert = ('#5a1a30', '#a5344b', '#ee8c88')
far = ('#1d0f1c', '#4f2e48', '#a8728f')
far_covert = ('#3d1526', '#7a293f', '#c4626c')
ash = ('#8d6d78', '#d2b9b3', '#fbf1e6')
bone = ('#ad8570', '#eedcba', '#fffceb')
far_bone = ('#75574f', '#ae9480', '#d8c4a6')
sinew = ('#8c1c2c', '#d93f48', '#ff9a8c')
horn = ('#4a2530', '#8a4a4a', '#d3937c')
shank = ('#8f5a4c', '#cf9a78', '#f6d3a8')
far_shank = ('#5b3a38', '#a07560', '#dcb090')
claw = ('#15101f', '#48384f', '#b3a0bb')
pit = '#3a0d1d'
GROUND = 188  # the level underside of both feet, parallel to the ground at hover height
parts = {}


def part(name, x, y, parent=None):
    p = parts[name] = Part(name, (x, y), parent)
    return p


def feather(p, root, tip, w, pal, ink=2.6, tear=1):
    """One matted vane: the blade clumps into a long barb and a shorter one, with a torn gap between."""
    f = Frame(root, tip)
    L = f.L
    d = cat([f(0, -w*.3, 1), f(L*.4, -w*.5), f(L*.78, -w*.42*tear), f(L, -w*.16*tear, 1), f(L*.8, w*.1*tear, 1), f(L*.9, w*.4*tear, 1),
             f(L*.62, w*.5*tear), f(L*.3, w*.46), f(0, w*.3, 1)])
    p.cel(d, pal, (w*.24, w*.2), (w*.2, w*.16), ink)


def row(p, rows, w, pal, **k):
    for a, b in rows:
        feather(p, a, b, w, pal, **k)


def vertebra(p, a, b, w, pal=bone, spur=9):
    """A waisted bone body with a raked spur on its back and a short hook underneath."""
    f = Frame(a, b)
    L = f.L
    p.cel(cat([f(L*.1, -w*.4, 1), f(-L*.12, -w*.5-spur, 1), f(L*.62, -w*.5-1, 1), f(L*1.0, -w*.46), f(L*1.04, w*.44), f(L*.62, w*.36),
               f(L*.3, w*.5+3.5, 1), f(0, w*.5), f(-L*.04, 0)]), pal, 2.6, 2.2, 2.9)


def strand(p, pts, w):
    p.cel(tube(pts, w), sinew, 1.5, 1.3, 2.3)


# ---- Tail: three draggled feathers ----
p = part('tail', 78, 122, 'trunk')
row(p, [((84, 116), (30, 158)), ((90, 124), (62, 182)), ((86, 120), (42, 176))], 21, flight)

# ---- Far wing: a second hooked shoulder behind the neck ----
p = part('hand_far', 112, 24, 'wing_far')
row(p, [((112, 40), (82, 66)), ((110, 30), (68, 42)), ((112, 22), (70, 17)), ((114, 16), (84, -6))], 19, far)
p.cel(cat([(106, 30), (104, 14), (114, 0), (134, -8, 1), (124, 6), (122, 26), (116, 34)]), far_bone, 2.6, 2.2, 3.1)
p = part('wing_far', 124, 86, 'trunk')
row(p, [((116, 56), (88, 90)), ((114, 42), (84, 74))], 21, far_covert)
p.cel(tube([(126, 90), (122, 62), (113, 26)], [17, 12, 14]), far_bone, 3, 2.4, 3.2)

# ---- Legs: shaggy thigh, bare shank, a flat foot and toes that close on their own joint ----
LEGS = {  # hip, knee, ankle
    'far': ((130, 122), (152, 143), (150, 170)), 'near': ((94, 124), (108, 146), (88, 170)),
}
for k, (hip, knee, ankle) in LEGS.items():
    near = k == 'near'
    pal, (x, y) = shank if near else far_shank, ankle
    p = part('shin_'+k, *knee, 'thigh_'+k)
    f = Frame(knee, ankle)
    p.cel(tube([knee, f(f.L*.5, 1), ankle], [15, 10, 14]), pal, 2.4, 2.2, 3.3,
          S([f(17, -9), f(19, 0), f(17, 9)], INK, 2.1))
    # Palm with the hind talon. The underside is one straight edge.
    p = part('foot_'+k, x, y, 'shin_'+k)
    p.cel(cat([(x-9, 176, 1), (x-18, 177), (x-26, GROUND, 1), (x-9, GROUND, 1)]), claw, 1.8, 1.8, 2.8)
    p.cel(cat([(x-14, GROUND, 1), (x-13, 177), (x-7, y-5), (x+6, y-5), (x+13, 178), (x+13, GROUND, 1)]), pal, 2.4, 2.2, 3.2)
    p = part('toes_'+k, x+6, 179, 'foot_'+k)
    for reach, high in ((26, 172), (12, 176)):
        e = x+reach
        p.cel(cat([(e-3, high+2, 1), (e+8, high+4), (e+17, GROUND, 1), (e-4, GROUND, 1)]), claw, 1.8, 1.8, 2.8)
        p.cel(cat([(x-1, GROUND, 1), (x, high+1), (x+reach*.45, high-1), (e-1, high), (e+3, high+8), (e, GROUND, 1)]), pal, 2.4, 2.2, 3.1,
              S([(x+reach*.55, high-3), (x+reach*.55+2, high+6), (x+reach*.55, 192)], INK, 2.1))
    p = part('thigh_'+k, *hip, 'trunk')
    vane, top = (flight, covert) if near else (far, far_covert)
    (a, b), (c, d) = hip, knee
    p.cel(tube([hip, ((a+c)/2+2, (b+d)/2-2), knee], [32, 27, 15]), vane, 3, 3, 3.4)
    row(p, [((c-5, d-22), (c-13, d+12)), ((c+6, d-22), (c+7, d+11)), ((c, d-20), (c-3, d+15))], 16, vane)
    row(p, [((a-6, b-8), (a-9, b+25)), ((a+10, b-8), (a+17, b+21))], 21, top)

# ---- Sinew hanging out of the open belly ----
p = part('gut', 122, 136, 'trunk')
strand(p, [(113, 132), (116, 146), (111, 160)], [7, 5, 6])
strand(p, [(131, 128), (132, 146), (128, 157)], [7, 5, 5.5])
strand(p, [(122, 132), (125, 152), (121, 172)], [8, 6, 7])

# ---- Trunk: feathered back, open breast with ribs over a dark hollow ----
p = part('trunk', 106, 110)
p.cel(cat([(66, 124), (74, 96), (98, 76), (126, 74), (146, 86), (152, 108), (143, 130), (122, 141), (84, 140)]), flight, 4, 3, 3.7)
p.cel(cat([(108, 96, 1), (126, 86), (146, 90), (151, 108), (142, 129), (122, 139), (108, 134, 1), (102, 114)]), (pit, '#6b1628', '#a02a38'), 3, 1, 2.8)
for a, m, b in (((104, 99), (128, 95), (149, 101)), ((102, 112), (128, 109), (150, 115)), ((104, 126), (124, 123), (143, 128))):
    p.cel(tube([a, m, b], [9, 8, 7]), bone, 2.4, 2, 2.6)
p.cel(cat([(142, 86, 1), (152, 91), (158, 108), (154, 126), (143, 139), (135, 137), (138, 126), (146, 114), (147, 102)]), bone, 2.8, 2.2, 3)
row(p, [((104, 92), (90, 130)), ((94, 98), (68, 134))], 24, covert)

# ---- Neck: three links of bare vertebrae strung on a red cord ----
NECK = [(134, 94), (163, 90), (178, 65), (165, 37)]
for i, (a, b) in enumerate(zip(NECK, NECK[1:]), 1):
    p = part(f'neck_{i}', *a, f'neck_{i-1}' if i > 1 else 'trunk')
    f = Frame(a, b)
    p.cel(tube([f(-1, 5), f(f.L+1, 5)], [8, 8]), sinew, 1.5, 1.3, 2.3)
    for q in (0, .5):
        vertebra(p, f(f.L*q, 0), f(f.L*(q+.5)-1, 0), 17-i, spur=9-i)
p = part('drape', 168, 80, 'neck_2')
strand(p, [(173, 76), (178, 90), (174, 110)], [7, 5, 6])
strand(p, [(166, 82), (169, 97), (164, 116)], [7, 5, 6])

# ---- Ruff: draggled ashen collar over the root of the neck ----
p = part('ruff', 128, 90, 'trunk')
row(p, [((132, 80), (104, 66)), ((128, 80), (99, 84)), ((142, 80), (154, 106)), ((128, 82), (108, 104)), ((134, 78), (133, 111))], 21, ash)

# ---- Skull: drawn along its own axis, nose down ----
f = Frame((165, 21), (165+57.2, 21+33))
p = part('jaw', *f(15, 11), 'head')
p.cel(cat([f(8, 6, 1), f(20, 9), f(40, 15), f(57, 19, 1), f(59, 26, 1), f(42, 28), f(22, 24), f(9, 17)]), bone, 2.6, 2.2, 3.1,
      F(cat([f(16, 0, 1), f(62, 10, 1), f(60, 19, 1), f(38, 19), f(20, 14, 1)]), pit))
p.cel(cat([f(40, 17, 1), f(57, 18, 1), f(60, 27, 1), f(44, 29, 1), f(47, 23, 1)]), horn, 2, 1.8, 2.6)
p.cel(tube([f(17, 6), f(22, 20)], [6, 6]), sinew, 1.4, 1.2, 2.2)
p = part('head', 166, 37, 'neck_3')
p.cel(cat([f(-3, 4), f(0, -11), f(14, -19), f(29, -17), f(39, -9), f(52, -9), f(52, 10, 1), f(38, 10, 1), f(31, 17, 1), f(22, 12), f(12, 17, 1), f(2, 13)]), bone, 3.4, 2.8, 3.6)
# Dark horn sheath over the hooked bill, chipped where it meets the bone.
p.cel(cat([f(40, -11, 1), f(54, -10), f(66, -3), f(71, 11), f(65, 27, 1), f(60, 14), f(52, 11, 1), f(49, 16, 1), f(43, 11, 1), f(46, 4, 1), f(39, -2, 1)]), horn, 3, 2.8, 3.4)
p.fill(cat([f(49, -3, 1), f(58, -1), f(60, 4, 1), f(52, 2)]), INK)
p.fill(cat([f(13, -8, 1), f(33, -4, 1), f(34, 4), f(26, 9), f(15, 5)]), INK)
p.fill(ell(*f(26, 1), 5.4, 5.4), '#e0262f')
p.fill(ell(*f(26.6, .6), 2.8, 2.8), '#ffd75e')
p.cel(cat([f(8, -9, 1), f(20, -13), f(38, -5, 1), f(33, -1, 1), f(20, -6), f(11, -4, 1)]), bone, 1.6, 1.8, 2.4)

# ---- Near wing: bare arm bones along the top, matted feathers hanging like a cloak ----
p = part('hand', 50, 28, 'elbow')
row(p, [((52, 24), (4, 14)), ((48, 26), (-12, 40)), ((48, 32), (-14, 68)), ((52, 38), (-8, 95))], 21, flight)
row(p, [((56, 26), (24, 22)), ((56, 34), (18, 50)), ((60, 42), (28, 74))], 18, covert)
p.cel(cat([(56, 38), (45, 36), (40, 24), (46, 10), (62, 0), (80, 0, 1), (64, 9), (57, 20), (62, 32)]), bone, 3, 2.6, 3.3)
p = part('elbow', 82, 66, 'arm')
row(p, [((54, 46), (4, 118)), ((64, 56), (18, 138)), ((74, 66), (36, 150))], 22, flight)
row(p, [((56, 42), (26, 90)), ((66, 52), (38, 106)), ((78, 62), (54, 118))], 20, covert)
p.cel(tube([(80, 72), (62, 57), (50, 32)], [10, 8, 9]), bone, 2.4, 2, 2.9)
p.cel(tube([(88, 64), (72, 44), (54, 26)], [12, 9, 11]), bone, 2.6, 2.2, 3.1)
p = part('arm', 116, 92, 'trunk')
row(p, [((88, 74), (58, 142)), ((102, 82), (78, 146))], 22, flight)
row(p, [((92, 72), (72, 114)), ((108, 82), (92, 122))], 21, covert)
p.cel(tube([(118, 92), (102, 79), (82, 66)], [22, 14, 20]), bone, 3.6, 3, 3.4,
      S([(110, 97), (109, 87), (117, 80)], INK, 2.3)+S([(92, 81), (90, 73), (94, 64)], INK, 2.3))


ORDER = ['tail', 'hand_far', 'wing_far', 'shin_far', 'foot_far', 'toes_far', 'thigh_far', 'gut', 'trunk', 'shin_near', 'foot_near', 'toes_near',
         'thigh_near', 'drape', 'neck_1', 'neck_2', 'neck_3', 'ruff', 'jaw', 'head', 'hand', 'elbow', 'arm']
if __name__ == '__main__':
    rig = publish(root, parts.values(), ORDER)
    if not rig['close']:
        del rig['close']
    if (root/'source'/'pose.py').exists():
        import pose
        pose.write(rig, LEGS)
    (root/'rig.json').write_text(json.dumps(rig, indent=1)+'\n')
