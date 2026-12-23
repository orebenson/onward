"""Draws Amber Stag and writes its parts and poses. Set CHROMIUM for a system browser."""
import json, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root.parents[1]/'tools'), str(root/'source')]
from vec import INK, F, Frame, Part, S, cat, circle, ell, publish, tube

shell = ('#1d3350', '#2f6f82', '#7fd0c4')
under = ('#1a2742', '#2a5068', '#57a0a4')
far = ('#171f38', '#2a4a64', '#5590a2')
amber = ('#c25a1a', '#f79d25', '#ffe07a')
deep = ('#7a2f1c', '#bd5a1e', '#ee9a35')
horn = ('#571b2c', '#a83832', '#f08a56')
horn_far = ('#3e1730', '#74293a', '#b4524a')
wing = ('#6fae9f', '#c4ecc6', '#f7ffe6')
brass = ('#9a5220', '#f0ad3a', '#fff0a0')
GROUND = 188  # every foot's level underside
LIFT = 8  # the body is drawn this much lower than it stands
parts = {}


def part(name, x, y, parent=None):
    p = parts[name] = Part(name, (x, y), parent)
    return p


def pin(p, x, y, r=3.4):
    """A hinge pin in its dark seat."""
    p.fill(circle(x, y, r+2.2), INK)
    p.cel(circle(x, y, r), brass, 1.2, 1, 1.6)


# ---- Legs: level foot, spurred shin and a plated thigh, chained from the sole so the weight can shift over still feet ----
LEGS = {  # hip, knee, ankle
    'back': ((48, 126), (73, 143), (64, 174)), 'centre': ((104, 126), (130, 143), (121, 174)), 'front': ((130, 122), (164, 136), (173, 174)),
    'hind': ((58, 126), (32, 141), (34, 174)), 'mid': ((84, 126), (102, 143), (90, 174)), 'fore': ((116, 118), (150, 138), (147, 174)),
}
for k, (hip, knee, ankle) in LEGS.items():
    near = k in ('hind', 'mid', 'fore')
    x, y = ankle
    s = 1 if near else .88
    skin = shell if near else far
    p = part('foot_'+k, x, y)
    # An amber claw is set into the front of a chitin pad. Both share one straight sole.
    p.cel(cat([(x+1*s, y+1, 1), (x+9*s, y+4), (x+13*s, GROUND, 1), (x, GROUND, 1)]), amber if near else deep, 2.2, 2, 3)
    p.cel(cat([(x-7*s, y-5, 1), (x+6*s, y-5, 1), (x+6*s, y+5), (x+4*s, GROUND, 1), (x-10*s, GROUND, 1), (x-9*s, y+5)]), skin, 2.8, 2.4, 3.2)
    p = part('shin_'+k, *ankle, 'foot_'+k)
    f = Frame(ankle, knee)
    L = f.L
    side = 1 if k in ('hind', 'back') else -1
    for q in (.36, .62):
        p.cel(cat([f(L*q-5, side*2, 1), f(L*q-8, side*13, 1), f(L*q+5, side*3, 1)]), amber if near else deep, 1.4, 1.2, 2.6)
    p.cel(tube([ankle, f(L*.5, 0), knee], [10*s, 11*s, 14*s]), skin, 3, 2.2, 3.3)
    # The upper sleeve laps over the lower one.
    p.cel(cat([f(L*.5, -8.5*s, 1), f(L*.38, 0), f(L*.5, 8.5*s, 1), f(L, 9*s), f(L+7, 0), f(L, -9*s)]), skin, 3, 4, 2.9)
    p = part('thigh_'+k, *knee, 'shin_'+k)
    f = Frame(knee, hip)
    w = {'hind': 25, 'fore': 28}.get(k, 22)
    p.cel(tube([knee, f(f.L*.55, 0), hip], [16*s, w*s, w*s]), skin, 3.8, 2.6, 3.4)
    if k in ('mid', 'fore'):
        # A long amber inlay follows the pull of the limb.
        p.cel(cat([f(f.L*.3, 0, 1), f(f.L*.55, -w*.2), f(f.L+w*.22, -w*.2, 1), f(f.L+w*.22, w*.2, 1), f(f.L*.55, w*.2)]), amber, 3, 2.6, 2.8)
    else:
        # A lapped guard covers the upper half.
        p.cel(cat([f(f.L*.42, -w*.56*s, 1), f(f.L*.26, 0), f(f.L*.42, w*.56*s, 1), f(f.L, w*.6*s), f(f.L+9, 0), f(f.L, -w*.6*s)]), skin, 3.4, 3.2, 3)
        p.cel(cat([f(f.L*.4, 0, 1), f(f.L*.62, -w*.27*s), f(f.L+2, -w*.2*s, 1), f(f.L+2, w*.2*s, 1), f(f.L*.62, w*.27*s)]), amber if near else deep, 2.4, 2.2, 2.4)
    if near:
        pin(p, *knee, 3)
    else:
        p.cel(circle(*knee, 3), deep, 1, 1, 2.4)

# ---- Wing cases: chitin frames glazed with amber, hinged at the shoulder ----
CASE = [(108, 60, 1), (92, 45), (64, 42), (36, 58), (17, 88), (8, 128, 1), (34, 137), (70, 135), (102, 124, 1), (112, 92)]
p = part('case_far', 93, 79, 'trunk')
p.cel(cat([(x+5, y-8, *c) for x, y, *c in CASE]), deep, 4, 3.6, 3.7)
p.ln([(104, 46), (66, 36), (30, 66), (16, 104)], INK, 2.6)

# ---- Abdomen: lapped rings under a folded hind wing ----
p = part('trunk', 84, 126+LIFT, 'thigh_mid')
p.cel(cat([(134, 78), (100, 62), (62, 64), (32, 84), (16, 116), (16, 134, 1), (36, 151), (70, 160), (108, 160), (138, 148)]), under, 5, 3.6, 3.7)
for x, y, x2, y2 in ((38, 82, 30, 149), (52, 72, 47, 155), (67, 68, 64, 159), (81, 66, 79, 160), (95, 66, 94, 160), (109, 66, 109, 160), (122, 70, 124, 156)):
    p.ln([(x, y), (x-9, (y+y2)/2), (x2, y2)], INK, 2.8)
    p.ln([(x+5, y+4), (x-4, (y+y2)/2), (x2+5, y2-1)], shell[2], 5)
p = part('wing', 93, 81, 'trunk')
p.cel(cat([(110, 74, 1), (88, 60), (60, 60), (36, 76), (20, 108), (20, 124), (40, 126), (76, 118), (108, 100, 1)]), wing, 3.6, 3, 3.1,
      S([(104, 84), (70, 74), (32, 88)], INK, 2)+S([(104, 88), (70, 92), (22, 114)], INK, 2)+S([(66, 74), (58, 95)], INK, 1.8)+S([(46, 80), (38, 107)], INK, 1.8))

p = part('case_near', 93, 79, 'trunk')
p.cel(cat(CASE), shell, 5, 4, 3.8)
# Three panes between the ribs, each lit through from the upper left and darkest where the resin is thickest.
def pane(pts, glow, inside=''):
    d = cat(pts)
    p.cel(d, amber, (5, 5), (3, 3), 2.8, F(cat(glow), amber[2])+inside)

leaf = '#2c5a4a'
bug = '#4a1e2c'
pane([(100, 59, 1), (84, 51), (64, 50), (42, 62), (30, 76, 1), (60, 72), (102, 76, 1)],
     [(92, 58, 1), (66, 54), (44, 66, 1), (64, 64)],
     F(ell(78, 66, 3.4, 3.4), '#fff6cf')+F(ell(87, 68, 2, 2), '#fff6cf'))
pane([(103, 82, 1), (60, 78), (26, 84, 1), (18, 104, 1), (56, 102), (104, 100, 1)],
     [(98, 85, 1), (60, 82), (34, 87, 1), (28, 97, 1), (52, 93), (66, 92)],
     # A fern frond.
     S([(30, 98), (56, 92), (86, 91)], leaf, 2.6)
     + ''.join(F(cat([(x, y, 1), (x-7, y-4), (x-9, y-8, 1), (x-1, y-6)]), leaf)+F(cat([(x, y, 1), (x-8, y+2), (x-10, y+6, 1), (x-1, y+5)]), leaf) for x, y in ((84, 91), (74, 91), (64, 92), (54, 93), (44, 95))))
pane([(104, 106, 1), (58, 108), (16, 110, 1), (13, 124, 1), (34, 130), (68, 129), (99, 119, 1)],
     [(98, 109, 1), (60, 112), (22, 113, 1), (20, 119, 1), (44, 119), (74, 116)],
     # A trapped ant.
     ''.join(S(q, bug, 2) for q in ([(52, 119), (47, 112)], [(56, 119), (58, 111)], [(52, 121), (45, 127)], [(56, 121), (60, 128)], [(66, 117), (72, 112)]))
     + F(ell(46, 120, 6, 4.2, -6), bug)+F(ell(55, 120, 3.4, 3), bug)+F(ell(63, 119, 4.2, 3.6), bug)
     + F(ell(84, 116, 2.6, 2.6), '#fff6cf'))
# Hinge pins hold the frame along its front edge.
pin(p, 93, 79, 3.4)
pin(p, 94, 103, 3.4)

# ---- Pronotum: a saddle plate lapped over a collar, with a bubbled amber boss ----
p = part('pronotum', 118, 104, 'trunk')
p.cel(cat([(128, 62, 1), (144, 70), (152, 100), (147, 130), (134, 144, 1), (124, 120), (122, 84)]), under, 3.6, 3, 3.4)
p.cel(cat([(98, 44, 1), (112, 55), (130, 56), (140, 74), (142, 104), (134, 130), (118, 146, 1), (102, 138), (96, 124, 1), (104, 104), (102, 76)]), shell, 5, 4, 3.8,
      F(cat([(103, 54, 1), (113, 62), (126, 62, 1), (120, 74), (108, 78, 1)]), shell[2]))
p.ln([(108, 60), (115, 86), (113, 112), (104, 134)], INK, 2.7)
p.cel(cat([(124, 78, 1), (134, 88, 1), (134, 108, 1), (124, 120, 1), (117, 106, 1), (117, 90, 1)]), amber, 3.4, 3, 3,
      S([(125, 82), (125, 98), (123, 115)], INK, 2)+F(ell(121, 95, 1.9, 2.4), '#fff6cf'))
pin(p, 124, 66, 2.8)


# ---- Head: brow and cheek plates round a sunken eye, with a jaw hinged above and below the mouth ----
def antenna(p, x, y, pal, ink):
    p.ln([(x, y), (x-7, y-22), (x-4, y-32)], INK, 6.4)
    p.ln([(x, y), (x-7, y-22), (x-4, y-32)], pal[1], 2.4)
    # The club opens in three leaves.
    for dx, dy in ((-15, -13), (-4, -19), (9, -16)):
        p.cel(tube([(x-4, y-32), (x-4+dx*.6, y-32+dy*.6), (x-4+dx, y-32+dy)], [4, 7, 6]), pal, 1.4, 1.2, 2.6)


p = part('antenna_far', 156, 86, 'head')
antenna(p, 157, 86, deep, 3)


def tooth(p, pts, pal):
    p.cel(cat(pts), pal, 1.8, 1.6, 2.8)


p = part('jaw_far', 166, 102, 'head')
# The upper jaw throws a tine forward like an antler. Its amber teeth face the lower jaw.
tooth(p, [(183, 72, 1), (193, 84), (191, 98, 1), (176, 90, 1)], amber)
tooth(p, [(204, 61, 1), (212, 73), (211, 87, 1), (195, 73, 1)], amber)
p.cel(cat([(156, 104), (162, 82), (178, 58), (184, 42), (182, 20, 1), (196, 34), (200, 49), (216, 50), (232, 78, 1), (212, 68), (198, 72), (186, 82), (180, 100), (172, 112), (160, 113)]), horn, 4.4, 3.4, 3.7,
      F(cat([(164, 88, 1), (182, 62), (188, 44), (187, 32, 1), (194, 48), (190, 62), (172, 88, 1)]), horn[2]))
p.ln([(182, 85), (192, 70), (204, 61), (215, 60)], INK, 2.6)
for q in ([(163, 85), (172, 86), (180, 93)], [(170, 73), (180, 75), (187, 81)]):
    p.ln(q, INK, 2.5)

p = part('head', 142, 106, 'pronotum')
p.cel(cat([(130, 92), (140, 78), (160, 76), (174, 92), (178, 112), (174, 132), (160, 146), (142, 142), (130, 126)]), shell, 4.4, 3.2, 3.7)
# Mouth brush between the jaws.
p.cel(cat([(172, 106, 1), (186, 110, 1), (180, 114, 1), (188, 120, 1), (178, 122, 1), (180, 130, 1), (168, 126, 1)]), brass, 2, 1.8, 2.8)
p.fill(cat([(142, 100, 1), (156, 95), (173, 104, 1), (172, 118), (158, 124), (145, 116)]), INK)
p.cel(cat([(150, 103, 1), (168, 109, 1), (164, 117), (154, 117)]), ('#c2184a', '#ff4668', '#ffb08a'), 1.6, 1.6, 1.4)
p.fill(ell(161, 110.5, 2.2, 4.2, 8), INK)
p.fill(circle(156.5, 107.5, 1.5), '#fff')
p.cel(cat([(134, 82, 1), (150, 74), (166, 82), (178, 102, 1), (172, 109, 1), (158, 99), (142, 99, 1)]), shell, 3, 2.8, 3.3,
      S([(154, 76), (160, 86), (158, 98)], INK, 2.4))
p.cel(cat([(134, 112, 1), (146, 118), (164, 124, 1), (162, 138), (150, 144), (138, 134)]), shell, 3, 2.8, 3.2)

p = part('jaw_near', 160, 130, 'head')
tooth(p, [(178, 138, 1), (177, 126), (184, 114, 1), (192, 134, 1)], amber)
tooth(p, [(196, 142, 1), (198, 128), (206, 117, 1), (211, 134, 1)], amber)
p.cel(cat([(150, 128), (160, 120), (172, 124), (182, 134), (198, 138), (214, 128), (227, 106, 1), (232, 128), (222, 148), (204, 160), (180, 160), (160, 149), (150, 139)]), horn, 4.4, 3.4, 3.7,
      F(cat([(166, 126, 1), (182, 140), (202, 143), (218, 130), (226, 114, 1), (222, 136), (204, 150), (180, 148)]), horn[2]))
p.ln([(191, 151), (206, 149), (219, 138)], INK, 2.6)
for q in ([(173, 126), (173, 140), (166, 151)], [(184, 136), (184, 148), (178, 158)]):
    p.ln(q, INK, 2.5)
pin(p, 160, 131, 4)
p = part('antenna', 146, 86, 'head')
antenna(p, 146, 87, amber, 3)

for p in parts.values():
    if p.name.split('_')[0] not in ('foot', 'shin', 'thigh'):
        p.pivot = (p.pivot[0], p.pivot[1]-LIFT)
        p.out = [f'<g transform="translate(0 {-LIFT})">', *p.out, '</g>']

if __name__ == '__main__':
    order = [f'{n}_{k}' for k in ('back', 'centre', 'front') for n in ('foot', 'shin', 'thigh')]
    order += ['case_far', 'trunk', 'wing']+[f'{n}_{k}' for k in ('hind', 'mid') for n in ('foot', 'shin', 'thigh')]
    order += ['case_near', 'pronotum', 'foot_fore', 'shin_fore', 'thigh_fore', 'antenna_far', 'jaw_far', 'head', 'jaw_near', 'antenna']
    rig = publish(root, parts.values(), order)
    if not rig['close']:
        del rig['close']
    if (root/'source'/'pose.py').exists():
        import pose
        pose.write(rig, LEGS)
    (root/'rig.json').write_text(json.dumps(rig, indent=1)+'\n')
