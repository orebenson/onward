"""Draws Sunbreaker and writes its parts and poses. Set CHROMIUM for a system browser."""
import json, math, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root.parents[1]/'tools'), str(root/'source')]
from vec import INK, Frame, Part, circle, poly, publish, tube

gold = ('#a8571c', '#f0a62f', '#ffe791')
far_gold = ('#7f3d1c', '#c47a26', '#efb552')
bronze = ('#85301f', '#d96a32', '#ffb070')
far_bronze = ('#5e2328', '#a3482c', '#dc8248')
slag = ('#33283f', '#5f5270', '#a596b5')
far_slag = ('#221b2e', '#40364d', '#6d607d')
ember = ('#c22f1d', '#ff7a1f', '#ffd257')
SOLE = 188  # the straight underside of both feet
parts = {}


def part(name, x, y, parent=None):
    p = parts[name] = Part(name, (x, y), parent)
    return p


def block(p, pts, pal, ink=2.8, s=2.6, h=2.2, inside=''):
    p.cel(poly(pts), pal, s, h, ink, inside)


def crack(p, pts, w=2.6):
    """Heat showing through a split in the slag."""
    p.ln(pts, INK, w+2.6)
    p.ln(pts, '#ff9a2b', w)


def ray(p, c, a, r0, r1, w, pal, ink=2.6):
    """One pointed ray of the sun mark, a degrees round from straight up."""
    f = Frame(c, (c[0]+math.sin(math.radians(a)), c[1]-math.cos(math.radians(a))))
    block(p, [f(r0, -w/2), f(r1, 0), f(r0, w/2)], pal, ink, 1.8, 1.4)


# ---- Halo: a cast sun plate on his back. One ray has snapped and slag has set in the break ----
HUB = (112, 46)
p = part('halo', *HUB, 'chest')
at = lambda a, r: (HUB[0]+r*math.sin(math.radians(a)), HUB[1]-r*math.cos(math.radians(a)))
for i, a in enumerate((-100, -67, -33, 0, 33, 67, 100)):
    if i == 1:
        block(p, [at(a-15, 28), at(a-11, 46), at(a, 41), at(a+9, 48), at(a+15, 28)], slag)
    else:
        block(p, [at(a-15, 34), at(a, 60 if i % 2 else 55), at(a+15, 34)], ember if i == 3 else gold, 2.8, 3.8, 2.6)
block(p, [at(a, 37) for a in range(0, 360, 18)], gold, 3, 3.4, 2.8)
block(p, [at(a, 27) for a in range(0, 360, 24)], bronze, 2.8, 3, 2.4)

# ---- Legs: stepped bronze greaves in slag boots ----
LEGS = {'far': ((132, 136), (147, 153), (134, 169)), 'near': ((86, 136), (99, 153), (80, 169))}
for k, (hip, knee, ankle) in LEGS.items():
    a, b, c = (gold, bronze, slag) if k == 'near' else (far_gold, far_bronze, far_slag)
    x, y = ankle
    p = part('foot_'+k, x, y)
    block(p, [(x-13, y-5), (x+11, y-5), (x+18, y+4), (x+25, y+7), (x+28, SOLE), (x-16, SOLE)], c, 3, 3, 2.6)
    block(p, [(x-15, y+1), (x+16, y+1), (x+19, y+8), (x-16, y+8)], b, 2.6)
    block(p, [(x+8, y+3), (x+23, y+5), (x+28, SOLE), (x+6, SOLE)], a, 2.8, 2.8, 2.4)
    p = part('shin_'+k, x, y, 'foot_'+k)
    block(p, [(knee[0]-15, knee[1]-6), (knee[0]+10, knee[1]-6), (x+15, y+4), (x-15, y+4)], b, 2.8)
    p = part('thigh_'+k, *knee, 'shin_'+k)
    u, v = hip
    block(p, [(u-15, v-8), (u+15, v-8), (knee[0]+13, knee[1]-2), (knee[0]+9, knee[1]+7), (knee[0]-12, knee[1]+7), (knee[0]-15, knee[1]-2)], a)
    block(p, [(u-16, v), (u+17, v), (u+20, v+9), (u-12, v+9)], c, 2.6)

# ---- Trunk: a slag hearth with hung plates ----
p = part('trunk', 86, 136, 'thigh_near')
block(p, [(68, 120), (152, 120), (154, 140), (140, 152), (80, 152), (64, 140)], slag, 3)
for name, x, w, pal, lip in (('tasset_far', 141, 27, far_bronze, far_gold), ('tasset_near', 78, 33, bronze, gold)):
    p = part(name, x, 136, 'trunk')
    block(p, [(x-w/2, 130), (x+w/2, 130), (x+w/2+3, 160), (x, 168), (x-w/2-4, 158)], lip)
    block(p, [(x-w/2, 130), (x+w/2, 130), (x+w/2+1, 151), (x, 159), (x-w/2-2, 150)], pal)
p = part('apron', 111, 138, 'trunk')
block(p, [(97, 132), (126, 132), (127, 162), (119, 157), (112, 174), (104, 160), (96, 164)], slag, 2.8, 3)
crack(p, [(112, 146), (109, 153), (113, 161)])
p = part('belt', 110, 132, 'trunk')
block(p, [(64, 124), (110, 128), (156, 124), (156, 137), (110, 142), (64, 137)], gold, 2.8, 3, 2.2)

# ---- Chest: a hooped bronze furnace ----
p = part('chest', 108, 124, 'trunk')
block(p, [(100, 62), (103, 40), (121, 40), (124, 62)], slag)
block(p, [(62, 74), (82, 58), (146, 58), (162, 76), (162, 106), (150, 128), (78, 128), (62, 110)], bronze, 3, 3.6, 3)
for y in (84, 105):
    block(p, [(61, y), (90, y+2), (90, y+13), (63, y+10)], gold, 2.6, 2.4, 1.8)
    block(p, [(146, y+1), (163, y+1), (161, y+13), (146, y+13)], far_gold, 2.6, 2.4, 1.8)
block(p, [(83, 131), (83, 90), (96, 71), (138, 71), (151, 90), (151, 131)], slag, 3, 3, 2.6)
p.fill(poly([(90, 127), (90, 92), (100, 78), (134, 78), (144, 92), (144, 127)]), INK)
p.fill(poly([(93, 126), (93, 93), (102, 81), (132, 81), (141, 93), (141, 126)]), '#8c1f22')
p = part('fire', 117, 127, 'chest')
block(p, [(94, 127), (94, 104), (101, 111), (106, 90), (113, 101), (119, 83), (125, 101), (131, 91), (134, 110), (140, 103), (140, 127)], ember, 2.6, 0, 0)
p.fill(poly([(100, 125), (102, 116), (107, 119), (110, 105), (115, 113), (120, 98), (124, 113), (129, 106), (131, 119), (135, 116), (135, 125)]), '#ffd257')
p.fill(poly([(108, 125), (112, 117), (115, 120), (120, 109), (123, 120), (127, 117), (128, 125)]), '#fff7d0')
SUN = (117, 90)
for k, s in (('near', -1), ('far', 1)):
    p = part('door_'+k, 117+s*23, 124, 'chest')
    pal, trim = (slag, gold) if s < 0 else (far_slag, far_gold)
    block(p, [(117, 76), (117+s*18, 76), (117+s*28, 91), (117+s*28, 129), (117, 129)], pal, 2.8, 3, 2.4)
    ray(p, SUN, s*90, 9, 24, 15, trim)
    for r, tone in ((12.5, trim), (7.5, ember)):
        half = [(SUN[0]+s*r*math.sin(math.radians(a)), SUN[1]-r*math.cos(math.radians(a))) for a in range(0, 181, 30)]
        block(p, half, tone, 2.6, 2, 1.8)
    block(p, [(117, 103), (117+s*28, 103), (117+s*28, 113), (117, 113)], gold, 2.8, 2.6, 2.2)
    block(p, [(117+s*3, 118), (117+s*25, 118), (117+s*25, 125), (117+s*3, 125)], ember, 2.6, 0, 2)  # draught slot

# ---- Far arm ----
SHOULDER, ELBOW, GRIP = (150, 88), (169, 127), (193, 140)
p = part('upper_far', *SHOULDER, 'chest')
f = Frame(SHOULDER, ELBOW)
block(p, [f(-6, -13), f(f.L+4, -10), f(f.L+9, 0), f(f.L+4, 11), f(-6, 13)], far_bronze)
block(p, [f(20, -14), f(29, -14), f(29, 14), f(20, 14)], far_gold, 2.6, 2, 1.6)
p = part('pauldron_far', 150, 80, 'chest')
block(p, [(140, 68), (158, 64), (173, 78), (177, 96), (160, 101), (140, 96)], far_gold)
block(p, [(138, 74), (146, 58), (153, 62), (163, 52), (168, 66), (177, 74), (173, 84), (164, 78), (156, 90), (148, 78)], slag)

# ---- Head: a small cast mask sunk between the shoulders, over a beard of cooled drips ----
p = part('head', 118, 66, 'chest')
block(p, [(101, 32), (112, 19), (138, 19), (149, 32), (150, 56), (140, 66), (110, 66), (101, 56)], gold, 3, 3.2, 2.6)
p.fill(poly([(107, 38), (128, 44), (150, 36), (151, 56), (134, 56), (129, 60), (123, 56), (108, 54)]), INK)
for pts, core in (([(109, 41), (125, 46), (123, 54), (110, 52)], [(112, 44.5), (122, 48), (121, 51.5), (113, 50)]),
                  ([(150, 40), (133, 46), (134, 54), (149, 52)], [(147.5, 43.5), (135.5, 48), (136, 51.5), (147, 50)])):
    p.fill(poly(pts), '#ff6a1c')
    p.fill(poly(core), '#fff0a0')
block(p, [(124, 14), (133, 14), (134, 40), (128.5, 47), (123, 40)], ember, 2.6, 2.4, 1.6)
p = part('brow', 116, 34, 'head')
block(p, [(97, 36), (102, 23), (124, 32), (128, 39), (133, 32), (147, 23), (153, 34), (131, 46), (126, 46)], slag, 2.8)
p = part('jaw', 114, 60, 'head')
block(p, [(100, 52), (114, 57), (122, 57), (128, 64), (135, 57), (152, 53), (152, 66), (145, 71), (139, 68), (131, 78), (124, 70), (117, 76), (111, 69), (103, 71)], slag, 2.8, 3, 2.4)

# ---- Maul: a banded slag block, forge-hot on the striking face, with sun rays for a back spike ----
H = Frame((188.5, 180), (203, 36))
g = (GRIP[0]-H.A[0])*H.u[0]+(GRIP[1]-H.A[1])*H.u[1]
p = part('lower_far', *ELBOW, 'upper_far')
f = Frame(ELBOW, GRIP)
block(p, [f(-9, -9), f(0, -14), f(f.L+2, -10), f(f.L+2, 10), f(0, 14), f(-9, 9)], far_slag)
block(p, [f(5, -15), f(14, -14), f(14, 14), f(5, 15)], far_gold, 2.6, 2, 1.6)
p = part('maul', *GRIP, 'lower_far')
block(p, [H(g-15, -15), H(g+13, -15), H(g+17, -4), H(g+14, 4), H(g-16, 4)], far_bronze)
p.cel(tube([H(0, 0), H(H.L, 0)], [9, 9], False), bronze, 2.2, 1.8, 2.8)
for s in (52, 64, 76):
    block(p, [H(s, -6), H(s+6, -6), H(s+8, 6), H(s+2, 6)], gold, 2.4, 1.6, 1.4)
block(p, [H(-4, -7), H(8, -7), H(8, 7), H(-4, 7)], gold, 2.6)
for s, tip in ((99, 88), (112, 112), (125, 136)):
    block(p, [H(s-7, -20), H(tip, -43 if s == 112 else -37), H(s+7, -20)], gold, 2.6, 2.4, 1.6)
block(p, [H(92, -21), H(92, 17), H(132, 17), H(132, -21)], slag, 3, 3.2, 2.6)
block(p, [H(89, -23), H(89, -13), H(135, -13), H(135, -23)], gold, 2.6, 2.2, 1.8)
block(p, [H(91, 8), H(84, 19), H(140, 19), H(133, 8)], gold, 2.8, 2.4, 2)
block(p, [H(84, 19), H(87, 31), H(137, 31), H(140, 19)], ember, 2.8, 3, 2.4)
p.cel(poly([H(112+9*math.cos(a*math.pi/4), -2.5+7.5*math.sin(a*math.pi/4)) for a in range(8)]), ember, 1.8, 1.8, 2.6)
block(p, [H(135, -6), H(135, 6), H(148, 0)], gold, 2.6)
p = part('grip', *GRIP, 'maul')
for i, s in enumerate((-11, 0, 11)):
    w = 11 if i == 1 else 10
    block(p, [H(g+s-5.5, -8), H(g+s-5.5, w-2), H(g+s-3, w), H(g+s+3, w), H(g+s+5.5, w-2), H(g+s+5.5, -8), H(g+s+3, -11), H(g+s-3, -11)], bronze, 2.5, 1.8, 1.6)

# ---- Near arm: a plated forearm as thick as his leg, and a slag gauntlet ----
ARM, BEND, WRIST = (64, 90), (36, 118), (44, 146)
p = part('fist', *WRIST, 'lower_near')
x = WRIST[0]
block(p, [(x-14, 142), (x+15, 142), (x+20, 154), (x+18, 170), (x-16, 170), (x-20, 156)], slag, 2.8)
for i in range(3):
    a = x-19+i*12.6
    block(p, [(a+1, 164), (a+12, 164), (a+12, 175), (a+9, 180), (a+4, 180), (a+1, 175)], bronze, 2.8, 2.6, 2)
block(p, [(x-22, 160), (x+22, 160), (x+21, 170), (x-21, 170)], slag, 2.8, 2.4, 2)
block(p, [(x-18, 147), (x+18, 147), (x+22, 161), (x-22, 161)], gold, 2.8, 2.6, 2.2)
p = part('lower_near', *BEND, 'upper_near')
f = Frame(BEND, WRIST)
block(p, [f(-6, -14), f(4, -19), f(28, -16), f(28, 16), f(4, 19), f(-6, 14)], slag, 3)
crack(p, [f(9, 9), f(15, 3), f(13, -4), f(19, -9)])
block(p, [f(22, -18), f(31, -17), f(31, 17), f(22, 18)], gold, 2.6, 2, 1.6)
p = part('upper_near', *ARM, 'chest')
f = Frame(ARM, BEND)
block(p, [f(-8, -16), f(f.L, -13), f(f.L+9, -4), f(f.L+9, 6), f(f.L, 14), f(-8, 16)], bronze, 3, 3, 2.4)
p = part('cop', *BEND, 'lower_near')
x, y = BEND
block(p, [(x-17, y-2), (x-8, y-13), (x+7, y-13), (x+15, y-1), (x+6, y+11), (x-9, y+11)], gold, 2.8, 2.6, 2)

# ---- Near pauldron: two gold lames under a cap of slag that set as it ran ----
p = part('lames', 68, 92, 'chest')
block(p, [(32, 96), (88, 92), (92, 108), (62, 117), (28, 113)], bronze)
block(p, [(33, 82), (90, 78), (93, 96), (62, 104), (28, 100)], gold, 2.8, 3, 2.4)
p = part('crust', 66, 82, 'lames')
block(p, [(28, 86), (34, 56), (52, 42), (76, 42), (92, 56), (96, 84), (62, 92)], gold, 3, 4, 3)
block(p, [(64, 62), (69, 32), (80, 47), (92, 56), (98, 76), (90, 86), (78, 92), (67, 80)], slag, 2.8, 3.4, 2.8)
block(p, [(26, 90), (30, 66), (39, 60), (36, 40), (52, 54), (62, 60), (60, 78), (48, 94), (38, 84)], slag, 2.8, 3.4, 2.8)
crack(p, [(41, 66), (48, 70), (46, 79)], 3.4)
crack(p, [(76, 58), (80, 66), (77, 75)], 3.4)

if __name__ == '__main__':
    order = ['halo', 'foot_far', 'shin_far', 'thigh_far', 'upper_far', 'foot_near', 'shin_near', 'thigh_near',
             'apron', 'trunk', 'tasset_far', 'tasset_near', 'belt', 'chest', 'fire', 'door_far', 'door_near', 'pauldron_far',
             'head', 'jaw', 'brow', 'lower_far', 'maul', 'grip', 'upper_near', 'lower_near', 'fist', 'cop', 'lames', 'crust']
    rig = publish(root, parts.values(), order)
    if not rig['close']:
        del rig['close']
    if (root/'source'/'pose.py').exists():
        import pose
        pose.write(rig, LEGS)
    (root/'rig.json').write_text(json.dumps(rig, indent=1)+'\n')
