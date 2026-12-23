"""Draws Orc Warchief and writes its parts and poses. Set CHROMIUM for a system browser."""
import json, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root.parents[1]/'tools'), str(root/'source')]
from vec import INK, Frame, Part, cat, ell, poly, publish, tube

skin = ('#4a6b2f', '#8cb045', '#d3e680')
far_skin = ('#37522c', '#688a3a', '#9fbb5c')
iron = ('#272b48', '#525c84', '#a3b1d6')
far_iron = ('#20233b', '#3e466a', '#7682aa')
steel = ('#7687ad', '#c3d0e6', '#ffffff')
red = ('#6b1a33', '#cb323c', '#ff8468')
gold = ('#94571f', '#f0b03a', '#ffe99a')
hide = ('#4c2b2b', '#8d583b', '#cf9660')
fur = ('#2b1c2b', '#5b3a3d', '#96664f')
bone = ('#a68a78', '#ecdab4', '#fffbe8')
SOLE = 188  # the straight underside of both boots
parts = {}


def part(name, x, y, parent=None):
    p = parts[name] = Part(name, (x, y), parent)
    return p


def block(p, pts, pal, ink=2.8, s=2.4, h=2., inside=''):
    p.cel(poly(pts), pal, s, h, ink, inside)


def horn(p, pts, w, pal=bone, ink=2.8):
    p.cel(tube(pts, w, False), pal, 2.4, 2, ink)


def pelt(p, top, drips, ink=2.8):
    p.cel(poly(top+drips[::-1]), fur, 2.8, 2.4, ink)


def wrap(p, f, s0, s1, w, pal, n, tilt=2.2, ink=2.4):
    """Straps wound side by side round a limb or haft."""
    d = (s1-s0)/n
    for i in range(n):
        a, b = s0+i*d, s0+(i+1)*d
        block(p, [f(a+tilt, -w/2), f(b+tilt, -w/2), f(b-tilt, w/2), f(a-tilt, w/2)], pal, ink, 1.6, 1.4)


# ---- Legs: hide boots with iron toes ----
LEGS = {'far': ((132, 140), (146, 156), (132, 170)), 'near': ((86, 140), (98, 156), (78, 170))}
for k, (hip, knee, ankle) in LEGS.items():
    near = k == 'near'
    a, b, c = (hide, iron, skin) if near else (('#3c2328', '#6c4333', '#9c6e4c'), far_iron, far_skin)
    x, y = ankle
    p = part('foot_'+k, x, y)
    block(p, [(x-13, y-6), (x+11, y-6), (x+15, y+4), (x+25, y+8), (x+28, SOLE), (x-15, SOLE)], a, 3)
    block(p, [(x+10, y+4), (x+23, y+6), (x+28, SOLE), (x+9, SOLE)], b, 2.8, 2.6, 2.4)
    p = part('shin_'+k, x, y, 'foot_'+k)
    block(p, [(knee[0]-14, knee[1]-6), (knee[0]+10, knee[1]-6), (x+13, y+3), (x-14, y+3)], fur, 2.8)
    p = part('thigh_'+k, *knee, 'shin_'+k)
    (u, v) = hip
    block(p, [(u-15, v-8), (u+15, v-8), (knee[0]+11, knee[1]+2), (knee[0]-1, knee[1]+7), (knee[0]-14, knee[1]+2)], c)

# ---- Standard: a pole lashed to his back, a crossbar and a cloth torn into three tails ----
p = part('standard', 88, 116, 'chest')
f = Frame((90, 124), (60, 0))
p.cel(tube([f(0, 0), f(f.L, 0)], [7, 6], False), hide, 1.8, 1.6, 2.8)
wrap(p, f, 60, 78, 9, red, 3)
block(p, [f(f.L-6, -5), f(f.L+4, -7), f(f.L+18, 0), f(f.L+4, 7), f(f.L-6, 5)], gold)
for name, x, pts in (('tail_back', 42, [(29, 36), (54, 34), (56, 56), (50, 74), (43, 62), (33, 72)]),
                     ('tail_front', 78, [(66, 32), (92, 28), (94, 54), (86, 68), (79, 56), (70, 62)])):
    p = part(name, x, 40, 'banner')
    block(p, pts, ('#4d1430', '#8d2337', '#c9484a'), 2.8)
    p.ln([(x+1, 40), (x+1, 62)], INK, 2.4)
p = part('banner', 63, 14, 'standard')
block(p, [(29, 18), (92, 9), (94, 44), (84, 58), (77, 44), (63, 60), (48, 46), (39, 60), (28, 48)], red, 3, 3)
# Deep folds, with his mark sewn on: one long fang
for a, b in ((29, 40), (81, 93)):
    block(p, [(a, 16), (b, 14), (b+1, 48), ((a+b)/2, 58), (a, 46)], ('#4d1430', '#8d2337', '#c9484a'), 2.8, 2, 1.6)
block(p, [(52, 18), (71, 15), (71, 38), (62, 54), (53, 40)], bone, 2.8, 3, 2.4)
p.cel(tube([(24, 19), (95, 9)], [6.5, 6.5], False), hide, 1.6, 1.4, 2.8)
for x, y in ((37, 17), (62, 14), (84, 11)):
    block(p, [(x-3, y-6), (x+3, y-6), (x+4, y+7), (x-2, y+7)], hide, 2.2, 1.2, 1.2)

# ---- Far upper arm ----
SHOULDER, ELBOW, GRIP = (134, 106), (164, 144), (193, 142)
p = part('upper_far', *SHOULDER, 'chest')
f = Frame(SHOULDER, ELBOW)
block(p, [f(-8, -14), f(20, -16), f(f.L+6, -11), f(f.L+10, 2), f(f.L+4, 11), f(16, 14), f(-8, 13)], far_skin)
wrap(p, f, 24, 34, 31, red, 1, 1)

# ---- Trunk: bare belly over a studded war belt, with plates and rags hung from it ----
p = part('rag', 112, 144, 'trunk')
block(p, [(90, 140), (137, 140), (138, 168), (127, 180), (119, 172), (108, 172), (101, 180), (90, 168)], red, 2.8, 3)
p = part('trunk', 86, 140, 'thigh_near')
block(p, [(66, 112), (150, 112), (156, 128), (150, 146), (70, 146), (60, 130)], skin, 3, 3.4, 2.6)
for x, w, pal in ((60, 37, iron), (130, 27, far_iron)):
    block(p, [(x, 144), (x+w, 144), (x+w+2, 168), (x-5, 164)], gold, 2.8, 2.6)
    block(p, [(x, 144), (x+w, 144), (x+w+1, 159), (x-3, 155)], pal, 2.8)
block(p, [(58, 133), (108, 136), (156, 132), (156, 147), (108, 151), (60, 147)], hide, 2.8, 2.8, 2.2)
# Belt trophy: the fang from the banner again, on a gold clasp
p = part('trophy', 113, 143, 'trunk')
block(p, [(105, 144), (122, 144), (122, 162), (113.5, 176), (105, 162)], bone, 2.8, 3.4, 2.4)
block(p, [(94, 134), (132, 134), (132, 147), (113, 151), (94, 147)], gold, 2.8, 2.6, 2)
# ---- Chest: lapped iron over hide, a strap of fangs, and a wolf pelt over the hump ----
p = part('chest', 104, 122, 'trunk')
block(p, [(60, 82), (78, 68), (130, 68), (152, 90), (154, 116), (132, 128), (84, 128), (62, 114)], hide, 3)
block(p, [(66, 108), (152, 108), (153, 123), (110, 127), (65, 124)], red, 2.8, 2.8)
pelt(p, [(52, 92), (58, 72), (78, 58), (108, 54), (136, 66)], [(48, 96), (64, 112), (84, 114), (97, 112), (112, 115), (126, 112), (138, 96)], 3)

# ---- Head: a long underbite slung low, with a half-helm and a bristle crest ----
p = part('ear', 120, 78, 'head')
block(p, [(126, 62), (108, 58), (82, 44), (90, 62), (106, 76), (126, 80)], skin, 2.8, 4, 2.2)
p = part('crest', 142, 52, 'brow')
for tip, a, b in (((98, 34), 108, 126), ((112, 14), 116, 137), ((184, 32), 162, 180), ((138, 2), 128, 150), ((167, 10), 146, 168)):
    m = (a+b)/2
    block(p, [(a, 60), (a+(tip[0]-m)*.45, 40), tip, (b+(tip[0]-m)*.3, 40), (b, 60)], red, 2.8, 4.5, 2.2)
p = part('head', 118, 98, 'chest')
block(p, [(112, 68), (122, 56), (172, 56), (182, 68), (184, 100), (174, 108), (122, 108), (112, 98)], skin, 3)
p.fill(poly([(122, 97), (182, 95), (184, 110), (122, 110)]), INK)
p.fill(poly([(120, 72), (150, 78), (184, 70), (185, 88), (150, 93), (122, 91)]), INK)
for pts, core in (([(126, 76), (147, 82), (147, 91), (128, 89)], [(130, 80), (146, 85), (146, 88), (131, 85.5)]),
                  ([(167, 83), (183, 78), (183, 86), (168, 90)], [(170, 85.5), (182, 81), (182, 83.5), (170, 88)])):
    p.fill(poly(pts), '#ff4a3a')
    p.fill(poly(core), '#ffe27a')
block(p, [(151, 76), (165, 76), (173, 92), (166, 99), (150, 99), (143, 92)], skin, 2.8)
p = part('brow', 122, 66, 'head')
block(p, [(108, 60), (122, 45), (150, 41), (174, 46), (187, 60), (187, 70), (158, 78), (108, 74)], iron, 3, 3.2, 2.6)
block(p, [(109, 51), (142, 50), (158, 58), (174, 49), (186, 56), (188, 64), (158, 74), (107, 64)], ('#525c84', '#7f8cb8', '#c3d0e6'), 2.8, 2.6, 2)
block(p, [(107, 61), (142, 63), (158, 71), (176, 61), (188, 60), (188, 72), (176, 74), (158, 84), (142, 76), (107, 75)], gold, 2.8, 2.8, 2.2)
p = part('jaw', 120, 100, 'head')
block(p, [(110, 92), (120, 104), (140, 108), (170, 108), (184, 102), (192, 96), (193, 112), (182, 126), (164, 132), (136, 130), (116, 118)], skin, 3, 3.4, 2.6)
block(p, [(134, 117), (180, 116), (172, 128), (164, 134), (136, 132)], iron, 2.8)
# The near tusk is ringed and split. The far one lost its tip.
horn(p, [(134, 120), (124, 104), (120, 86), (128, 64)], [21, 19, 14, .6])
block(p, [(113, 104), (133, 97), (136, 106), (117, 113)], gold, 2.4, 1.6, 1.4)
block(p, [(170, 118), (173, 100), (179, 82), (185, 87), (192, 81), (196, 102), (190, 118)], bone, 2.8)
p.ln([(185, 89), (183, 101), (185, 110)], INK, 2.6)

# ---- Axe: a lashed iron wedge on a bound haft, four fingers and a thumb closed round it ----
H = Frame((188.5, 178), (203, 36))
g = (GRIP[0]-H.A[0])*H.u[0]+(GRIP[1]-H.A[1])*H.u[1]
p = part('lower_far', *ELBOW, 'upper_far')
f = Frame(ELBOW, GRIP)
block(p, [f(-9, -8), f(0, -13), f(f.L+2, -9), f(f.L+2, 9), f(0, 13), f(-9, 8)], far_skin)
block(p, [f(-10, -12), f(0, -15), f(18, -13), f(18, 13), f(0, 15), f(-10, 12)], iron)
p = part('axe', *GRIP, 'lower_far')
block(p, [H(g-15, -15), H(g+13, -15), H(g+17, -4), H(g+14, 4), H(g-16, 4)], far_skin)
p.cel(tube([H(0, 0), H(H.L, 0)], [8, 8], False), hide, 2, 1.6, 2.8)
wrap(p, H, 5, g-16, 11, red, 1)
wrap(p, H, g+19, 90, 11, red, 3, 2.6)
block(p, [H(-5, -7), H(4, -7), H(4, 7), H(-5, 7), H(-10, 0)], gold, 2.6)
block(p, [H(104, -4), H(98, -15), H(110, -26), H(122, -15), H(120, -4)], iron)
block(p, [H(100, 2), H(91, 15), H(70, 27), H(88, 36), H(110, 38), H(132, 35), H(151, 24), H(130, 13), H(124, 2)], iron, 3, 3, 2.6)
block(p, [H(70, 27), H(90, 21), H(110, 20), H(133, 19), H(151, 24), H(132, 35), H(117, 37.4), H(111, 31), H(105, 37.8), H(88, 36)], steel, 2.6, 2.6, 2.2)
for s in (99, 113):
    block(p, [H(s, -8), H(s+10, -8), H(s+10, 9), H(s, 9)], gold, 2.6, 2, 1.8)
p = part('grip', *GRIP, 'axe')
for i, s in enumerate((-11, 0, 11)):
    w = 11 if i == 1 else 10
    block(p, [H(g+s-5.5, -8), H(g+s-5.5, w-2), H(g+s-3, w), H(g+s+3, w), H(g+s+5.5, w-2), H(g+s+5.5, -8), H(g+s+3, -11), H(g+s-3, -11)], skin, 2.5, 1.8, 1.6)

# ---- Near arm: bare, with splints on the forearm and a shut fist ----
ARM, BEND, WRIST = (76, 100), (44, 126), (50, 148)
p = part('fist', *WRIST, 'lower_near')
x = WRIST[0]
block(p, [(x-13, 146), (x+14, 146), (x+18, 156), (x+17, 172), (x-15, 172), (x-19, 158)], skin, 2.8)
for i in range(3):
    a = x-19+i*12.4
    block(p, [(a+2, 151), (a+10, 151), (a+12, 156), (a+11.4, 175), (a+9, 179), (a+3, 179), (a, 175), (a, 156)], skin, 2.8, 2.6, 2)
p = part('lower_near', *BEND, 'upper_near')
f = Frame(BEND, WRIST)
block(p, [f(-10, -8), f(0, -14), f(24, -14), f(24, 14), f(0, 15), f(-10, 9)], skin)
block(p, [f(3, -18), f(24, -15), f(24, 16), f(3, 18)], iron)
for s in (2, 19):
    block(p, [f(s, -18), f(s+7, -17), f(s+7, 17), f(s, 18)], gold, 2.4, 1.6, 1.4)
p = part('upper_near', *ARM, 'chest')
f = Frame(ARM, BEND)
block(p, [f(-8, -17), f(14, -19), f(f.L, -14), f(f.L+9, -5), f(f.L+8, 8), f(f.L-4, 14), f(12, 17), f(-8, 15)], skin, 3, 3, 2.4)

# ---- Pauldron: three lames under the horned skull of something he killed ----
p = part('lames', 78, 98, 'chest')
for x0, y0, x1, y1, pal in ((34, 115, 92, 127, iron), (34, 102, 96, 115, red), (38, 92, 100, 106, iron)):
    block(p, [(x0+4, y0-8), (x1-4, y0-8), (x1, y0+4), ((x0+x1)/2+4, y1+1), (x0-2, y0+5)], pal)
p = part('skull', 78, 88, 'lames')
horn(p, [(58, 74), (40, 76), (24, 66), (18, 44)], [17, 16, 11, .6])
for q in ([(44, 68), (43, 83)], [(33, 64), (28, 77)]):
    p.ln(q, INK, 2.2)
block(p, [(48, 72), (62, 60), (90, 60), (104, 72), (101, 88), (92, 95), (90, 112), (82, 118), (70, 118), (62, 112), (60, 95), (51, 88)], bone, 3, 3.4, 2.6)
block(p, [(69, 60), (83, 60), (80, 92), (76, 104), (72, 92)], red, 2.6, 2.4, 1.8)
for q in ([(54, 77), (68, 83), (68, 94), (57, 88)], [(98, 77), (84, 83), (84, 94), (95, 88)]):
    p.fill(poly(q), INK)

if __name__ == '__main__':
    order = ['standard', 'tail_back', 'tail_front', 'banner', 'foot_far', 'shin_far', 'thigh_far', 'upper_far',
             'foot_near', 'shin_near', 'thigh_near', 'rag', 'trunk', 'trophy', 'chest', 'crest', 'ear', 'head', 'brow', 'jaw', 'lower_far', 'axe', 'grip',
             'upper_near', 'lower_near', 'fist', 'lames', 'skull']
    rig = publish(root, parts.values(), order)
    if not rig['close']:
        del rig['close']
    if (root/'source'/'pose.py').exists():
        import pose
        pose.write(rig, LEGS)
    (root/'rig.json').write_text(json.dumps(rig, indent=1)+'\n')
