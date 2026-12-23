"""Draws Bone Colossus and writes its parts and poses. Set CHROMIUM for a system browser."""
import json, math, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root.parents[1]/'tools'), str(root/'source')]
from vec import INK, Frame, Part, cat, circle, poly, publish, tube

bone = ('#a58d7b', '#ecdcb9', '#fffbea')
far_bone = ('#66566a', '#a39092', '#cbbab0')
iron = ('#2d2e50', '#52648f', '#9db0cc')
brass = ('#9c5a24', '#f0b23c', '#ffe6a0')
soul = ('#1f8f86', '#4fe3b4', '#c9ffe6')
HOLLOW = '#2a2038'
SOLE = 188  # the straight underside of both feet and all six fingertips
parts = {}


def part(name, x, y, parent=None):
    p = parts[name] = Part(name, (x, y), parent)
    return p


def block(p, pts, pal, ink=2.8, s=2.8, h=2.2, inside=''):
    p.cel(poly(pts), pal, s, h, ink, inside)


def longbone(p, a, b, w, k, pal, ink=2.8):
    """A shaft with two round condyles at each end and a notch between them."""
    f = Frame(a, b)
    L, r = f.L, k*.42
    p.cel(cat([f(-r*.2, 0, 1), f(-r, -k*.3), f(-r*.1, -k*.56), f(r*1.5, -w*.55), f(L*.5, -w*.46), f(L-r*1.5, -w*.55), f(L+r*.1, -k*.56), f(L+r, -k*.3),
               f(L+r*.2, 0, 1), f(L+r, k*.3), f(L+r*.1, k*.56), f(L-r*1.5, w*.55), f(L*.5, w*.46), f(r*1.5, w*.55), f(-r*.1, k*.56), f(-r, k*.3)]), pal, 2.6, 2.2, ink)


def rivet(p, x, y, r=2.5):
    p.cel(circle(x, y, r), brass, 1.2, 1, 2)


def vertebra(p, c, out, spur, w=17, h=12, pal=bone):
    """A squat drum with a hooked spur on the outside of the curve. `out` is the spur's heading in degrees."""
    a = math.radians(out)
    f = Frame(c, (c[0]+math.cos(a), c[1]+math.sin(a)))
    p.cel(poly([f(2, -4.5), f(w*.5+spur*.55, -4.6), f(w*.5+spur, 2.6), f(w*.5+spur*.4, 4.4), f(2, 5)]), pal, 2.2, 1.8, 2.8)
    p.cel(poly([f(-w/2, -h/2), f(-w*.2, -h*.36), f(w/2, -h/2), f(w/2+1.6, 0), f(w/2, h/2), f(-w*.2, h*.36), f(-w/2, h/2)]), pal, 2.6, 2, 2.8)


def finger(side, i, x, w, pal):
    """Two phalanges. The upper swings at the knuckle, the lower at its own joint and stands on a flat tip."""
    p = part(f'tip{i}_{side}', x, 173, f'finger{i}_{side}')
    block(p, [(x-w+1, 170), (x+w-1, 170), (x+w-.4, 175), (x+w-2.4, 180), (x+w-1.6, SOLE), (x-w+1.6, SOLE), (x-w+2.4, 180), (x-w+.4, 175)], pal, 2.7, 3, 2.2)
    p = part(f'finger{i}_{side}', x, 157, ('gauntlet' if side == 'near' else 'hand_far'))
    block(p, [(x-w+1, 150), (x+w-1, 150), (x+w, 156), (x+w-2.2, 162), (x+w+.4, 170), (x+w-1, 175), (x-w+1, 175), (x-w-.4, 170), (x-w+2.2, 162), (x-w, 156)], pal, 2.7, 3, 2.2)


# ---- Legs: bare bone, the near shin still in its iron greave ----
LEGS = {'far': ((82, 137), (110, 148), (94, 173)), 'near': ((55, 138), (82, 149), (56, 173))}
ARMS = {'far': ((136, 90), (187, 107), (195, 147)), 'near': ((108, 86), (113, 128), (148, 145))}
for k, (hip, knee, ankle) in LEGS.items():
    near, pal = k == 'near', bone if k == 'near' else far_bone
    x, y = ankle
    p = part('foot_'+k, x, y)
    for i, d in enumerate((21, 13)):  # toes, the outer one behind
        block(p, [(x+2, y+4), (x+d-4, y+4), (x+d-1, y+8), (x+d, SOLE), (x+1, SOLE)], pal, 2.7, 2.6, 2.2)
    block(p, [(x-9, y-5), (x+7, y-5), (x+9, y+4), (x+5, SOLE), (x-14, SOLE), (x-15, y+7)], pal, 2.8, 3, 2.6)
    p = part('shin_'+k, x, y, 'foot_'+k)
    longbone(p, knee, ankle, 9.5, 17, pal)
    if near:
        f = Frame(knee, ankle)
        block(p, [f(5, -9), f(9, -11), f(f.L-7, -7), f(f.L-4, 0), f(f.L-7, 7), f(9, 10), f(5, 7)], iron, 2.8, 3.2, 2.6)
        rivet(p, *f(13, 0))
    p = part('thigh_'+k, *knee, 'shin_'+k)
    longbone(p, hip, knee, 11, 19, pal)

# ---- Far arm: bare bone, planted ahead ----
a, b, c = ARMS['far']
p = part('upper_far', *a, 'ribcage')
longbone(p, a, b, 11, 19, far_bone)
p = part('hand_far', *c, 'lower_far')
block(p, [(186, 142), (205, 142), (215, 153), (213, 160), (203, 157), (196, 162), (189, 157), (179, 160), (177, 153)], far_bone, 2.8, 3, 2.4)
for i, x in enumerate((183, 196, 209)):
    finger('far', i, x, 6, far_bone)
p = part('lower_far', *b, 'upper_far')
f = Frame(b, c)
p.cel(tube([f(3, 5), f(f.L*.5, 8), f(f.L-1, 5)], [8, 6, 8]), far_bone, 2.2, 1.8, 2.7)
longbone(p, f(0, -2), f(f.L, -3), 8.5, 16, far_bone)

# ---- Spine: pelvis, two loose lumbar drums, the thorax and the neck ----
p = part('pelvis', 55, 138, 'thigh_near')
block(p, [(66, 124), (84, 126), (93, 136), (88, 147), (72, 146)], far_bone, 2.8, 3, 2.4)
p.cel(cat([(36, 118, 1), (48, 115), (62, 121, 1), (72, 132), (74, 145, 1), (62, 153), (50, 150), (47, 140), (38, 132)]), bone, 3.4, 2.8, 3)
p.cel(cat([(45, 124), (56, 125), (62, 133), (53, 134)]), (HOLLOW,)*3, 0, 0, 2)
p.cel(circle(57, 141, 5), (HOLLOW,)*3, 0, 0, 2)
p = part('lumbar', 49, 124, 'pelvis')
p.fill(tube([(50, 126), (45, 112), (45, 94)], [9, 9, 9]), INK)
vertebra(p, (48, 118), 168, 12, 18)
vertebra(p, (45, 104), 180, 14, 18)
p = part('ribcage', 45, 93, 'lumbar')
p.cel(tube([(98, 72), (120, 78), (137, 90)], [9, 9, 12]), far_bone, 2.4, 2, 2.8)  # far collarbone
p.fill(cat([(47, 90), (56, 70), (78, 55), (104, 58), (113, 78), (112, 102), (96, 120), (74, 127), (56, 112)]), HOLLOW, f'stroke="{INK}" stroke-width="3"')
for q in ([(62, 70), (56, 88), (64, 106)], [(78, 62), (73, 84), (80, 112)], [(94, 60), (91, 80), (96, 106)]):
    p.cel(tube(q, [7, 6.5, 4]), ('#4b3d58', '#75646f', '#75646f'), 1.6, 1, 0)
vertebra(p, (46, 89), 190, 16, 18)
vertebra(p, (53, 74), 212, 18, 18)
vertebra(p, (65, 62), 232, 18, 18)
vertebra(p, (80, 54), 250, 16, 17)
RIBS = [[(82, 60), (101, 66), (111, 80), (107, 95)], [(67, 68), (88, 76), (101, 92), (96, 109)],
        [(56, 80), (76, 89), (89, 104), (83, 120)], [(49, 94), (64, 102), (76, 115), (69, 129)]]
for i, q in enumerate(RIBS):
    p = part(f'rib_{i+1}', *q[0], 'ribcage')
    p.cel(tube(q, [9.5, 9.5, 8.5, 4.5]), bone, 2.4, 2, 2.8)
p = part('neck', 86, 53, 'ribcage')
p.fill(tube([(84, 53), (100, 54), (114, 60)], [9, 9, 9]), INK)
vertebra(p, (94, 53), 268, 11, 15, 12)
vertebra(p, (107, 57), 285, 7, 15, 12)

# ---- Skull: three plates on zigzag seams, clamped with brass staples. The sockets run deep under the brow ----
p = part('mandible', 125, 71, 'skull')
p.fill(poly([(130, 72), (174, 76), (172, 94), (138, 96)]), HOLLOW)
for i, x in enumerate((144, 153, 162, 170)):
    block(p, [(x-3.8, 94), (x-3, 84), (x+3, 84), (x+3.8, 94)], bone, 2.2, 2, 1.6)
p.cel(poly([(117, 70), (131, 72), (137, 88), (176, 90), (177, 100), (170, 108), (140, 108), (126, 97)]), bone, 3.6, 2.8, 3.2)
p.ln([(156, 100), (156, 107)], INK, 2)
p = part('skull', 113, 62, 'neck')
for i, x in enumerate((142, 151, 160, 169)):
    block(p, [(x-4.2, 74), (x+4.2, 74), (x+3.4, 87), (x-3.4, 87)], bone, 2.4, 2.2, 1.6)
dome = cat([(104, 66, 1), (98, 46), (106, 26), (130, 14), (157, 15), (174, 28), (178, 45, 1), (175, 58, 1), (180, 72, 1), (175, 80, 1), (138, 80, 1), (131, 73, 1), (116, 74, 1)])
back = poly([(90, 0), (128, 0), (124, 20), (130, 26), (120, 33), (126, 41), (116, 47), (119, 56), (110, 60), (108, 90), (90, 90)])
p.cel(dome, bone, 4, 3.2, 0, f'<path d="{back}" fill="#cdb79a"/>')
p.fill(dome, 'none', f'stroke="{INK}" stroke-width="3.6" stroke-linejoin="round"')
p.fill('M127 14L124 20L130 26L120 33L126 41L116 47L119 56L109 61', 'none', f'stroke="{INK}" stroke-width="2.6" stroke-linejoin="round"')
p.fill('M151 14L148 21L153 26L149 32', 'none', f'stroke="{INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"')
for (x, y), t in (((125, 30), 22), ((119, 48), 14)):  # staples
    f = Frame((x, y), (x+math.cos(math.radians(t)), y+math.sin(math.radians(t))))
    p.cel(poly([f(-6.5, -3), f(6.5, -3), f(6.5, 3), f(-6.5, 3)]), brass, 1.8, 1.6, 2.4)
# Cheek arch with the hollow behind it
p.cel(poly([(116, 64), (128, 60), (134, 70), (124, 73)]), (HOLLOW,)*3, 0, 0, 2.2)
p.cel(poly([(129, 38), (143, 42), (154, 47), (155, 58), (148, 65), (136, 64), (130, 54)]), (INK,)*3, 0, 0, 2.6)
p.cel(poly([(162, 48), (175, 42), (174, 58), (168, 63), (162, 58)]), (INK,)*3, 0, 0, 2.6)
p.fill(circle(144, 54, 6), soul[0]); p.fill(circle(144, 54, 4.8), soul[1]); p.fill(circle(143, 52.5, 2), '#fff')
p.fill(circle(169, 53, 4.2), soul[0]); p.fill(circle(169, 53, 3.2), soul[1])
p.fill(poly([(158, 60), (163, 71), (158, 69), (153, 71)]), INK)
p.cel(poly([(124, 32), (142, 34), (157, 43), (160, 47), (178, 35), (179, 42), (162, 54), (154, 53), (141, 44), (127, 41)]), bone, 2.4, 2.2, 2.6)
p.cel(poly([(130, 61), (138, 66), (150, 67), (149, 73), (134, 74), (116, 69), (117, 63)]), bone, 2.4, 2, 2.4)

# ---- Near arm: bare humerus, then the riveted gauntlet with finger bones out of its open end ----
a, b, c = ARMS['near']
for i, x in enumerate((132, 148, 164)):
    finger('near', i, x, 7, bone)
p = part('gauntlet', *c, 'lower_near')
block(p, [(133, 136), (159, 136), (173, 146), (176, 158), (170, 165), (126, 165), (120, 158), (124, 146)], iron, 3.2, 4, 3.4)
block(p, [(121, 155), (175, 155), (174, 165), (167, 168), (159, 163), (148, 168), (137, 163), (129, 168), (122, 165)], brass, 2.8, 2.6, 2.4)
for x in (136, 148, 160):
    rivet(p, x, 148)
p = part('lower_near', *b, 'upper_near')
f = Frame(b, c)
longbone(p, f(0, 0), f(f.L*.6, 0), 11, 19, bone)
block(p, [f(11, -17), f(16, -19), f(f.L+1, -14), f(f.L+4, 0), f(f.L+1, 14), f(16, 18), f(11, 15)], iron, 3.2, 4, 3.4)
block(p, [f(9, -18), f(17, -20), f(18, 0), f(17, 19), f(9, 17), f(10, 0)], brass, 2.8, 2.6, 2.4)
rivet(p, *f(26, -7)); rivet(p, *f(26, 7))
p = part('upper_near', *a, 'ribcage')
longbone(p, a, b, 12, 21, bone)
p = part('pauldron', 104, 82, 'ribcage')
p.cel(cat([(86, 82, 1), (94, 69), (108, 65), (121, 71), (128, 85, 1), (117, 92, 1), (108, 100, 1), (96, 93, 1)]), iron, 4, 3.4, 3.2)
block(p, [(84, 80), (97, 88), (108, 94), (118, 86), (130, 82), (127, 93), (109, 106), (92, 96)], brass, 2.8, 2.6, 2.4)
rivet(p, 107, 78, 3)

if __name__ == '__main__':
    fingers = lambda s: [f'{n}{i}_{s}' for i in range(3) for n in ('tip', 'finger')]
    order = ['upper_far', *fingers('far'), 'hand_far', 'lower_far', 'foot_far', 'shin_far', 'thigh_far', 'lumbar', 'pelvis', 'foot_near', 'shin_near', 'thigh_near',
             'neck', 'ribcage', 'rib_4', 'rib_3', 'rib_2', 'rib_1', 'mandible', 'skull', *fingers('near'), 'lower_near', 'gauntlet', 'upper_near', 'pauldron']
    rig = publish(root, parts.values(), order)
    if not rig['close']:
        del rig['close']
    if (root/'source'/'pose.py').exists():
        import pose
        pose.write(rig, LEGS, ARMS)
    (root/'rig.json').write_text(json.dumps(rig, indent=1)+'\n')
