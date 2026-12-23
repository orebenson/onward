"""Draws Mire King and writes its parts and poses. Set CHROMIUM for a system browser."""
import json, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root.parents[1]/'tools'), str(root/'source')]
from vec import INK, F, Frame, Part, S, cat, circle, ell, publish, tube

hide = ('#1d4a45', '#3f7f4b', '#93c659')
far = ('#152f3b', '#28524a', '#477b52')
wart = ('#6f7f2c', '#c9c24c', '#fbf7a0')
belly = ('#a37a4c', '#e2c47e', '#fdf0bd')
sac = ('#a5304a', '#ea6a45', '#ffc36b')
web = ('#125062', '#2b8f94', '#7ddcc0')
bone = ('#b39a7c', '#f3e3bd', '#fffdf0')
bronze = ('#6d3326', '#b9672f', '#f6b551')
verdigris = '#5fd0b0'
wet = '#d8f7b0'
GROUND = 188  # every foot's level underside
parts = {}


def part(name, x, y, parent=None):
    p = parts[name] = Part(name, (x, y), parent)
    return p


def gland(p, x, y, r, pal=wart, ink=2.5):
    """A raised wart: a lit dome in a dark collar."""
    p.cel(ell(x, y, r, r*.84, -20), pal, r*.42, r*.3, ink)


# ---- Legs: a flat webbed foot is the root, then a shank and a thigh folded back over it ----
LEGS = {  # hip, knee, ankle
    'hind': ((42, 122), (82, 140), (30, 168)), 'back': ((76, 126), (106, 146), (82, 168)),
    'fore': ((116, 114), (97, 144), (118, 168)), 'front': ((150, 118), (142, 146), (166, 168)),
}
FEET = {'hind': (13, 67), 'back': (75, 100), 'fore': (108, 153), 'front': (161, 200)}
for k, (hip, knee, ankle) in LEGS.items():
    near = k in ('hind', 'fore')
    skin, (x, y), (a, b) = hide if near else far, ankle, FEET[k]
    p = part('foot_'+k, x, y)
    # Jointed toe bones fan through the skin and end in bare knuckles. The whole underside is one straight edge.
    # The teal web shows between them.
    tips = {'hind': (.5, .93), 'back': (.92,), 'fore': (.45, .92), 'front': (.93,)}[k]
    toes, start = '', x-2
    for q in tips:
        t = a+(b-a)*q
        toes += F(cat([(start, GROUND+3, 1), (x+4, y+3, 1), (t, GROUND+3, 1)]), web[1])
        start = t
    for q in tips:
        t = a+(b-a)*q
        ray = [(x+3, y+1), ((x+t)/2+3, y+6), (t-1, GROUND-5)]
        toes += S(ray, INK, 11.5)+S(ray, bone[1] if near else bone[0], 5.6)+S([(ray[1][0]-2, ray[1][1]-5), (ray[1][0]+1, ray[1][1]+4)], INK, 2.6)+F(ell(t-1, GROUND-3, 8, 7.4), INK)+F(ell(t-.6, GROUND-2.5, 5.2, 4.9), bone[1])
    p.cel(cat([(a, GROUND, 1), (a+1, GROUND-9), (x-9, y-5, 1), (x+8, y-6, 1), (x+(b-x)*.55, GROUND-17), (b-1, GROUND-9), (b, GROUND, 1)]), skin, 1.5, 2.6, 3.4, toes)
    p = part('shin_'+k, *ankle, 'foot_'+k)
    f = Frame(ankle, knee)
    p.cel(tube([ankle, f(f.L*.5, 2), knee], [14, 18, 23] if k == 'hind' else [13, 15, 18]), skin, 3, 2.6, 3.4)
    if near:
        # Wet folds wrap the wrist.
        for s in (8, 15):
            p.ln([f(s, -7), f(s+2, 0), f(s, 7)], INK, 2.3)
    p = part('thigh_'+k, *knee, 'shin_'+k)
    if k == 'hind':
        p.cel(cat([(20, 118), (32, 101), (54, 98), (78, 114), (95, 134), (90, 149), (70, 152), (42, 149), (24, 137)]), hide, 5, 3.6, 3.7,
              F(cat([(28, 119, 1), (38, 106), (56, 104), (70, 114, 1), (54, 115), (38, 124, 1)]), hide[2])
              + S([(88, 128), (78, 134), (74, 151)], INK, 2.5)+S([(40, 149), (56, 140), (72, 140)], INK, 2.5))
        p.ln([(29, 113), (35, 107)], wet, 3.6)
        gland(p, 38, 130, 7.4)
        gland(p, 59, 125, 9)
    elif k == 'fore':
        p.cel(cat([(96, 116), (102, 98), (120, 94), (134, 106), (133, 124), (116, 141), (104, 156), (88, 153), (86, 138)]), hide, 4.6, 3.4, 3.7,
              F(cat([(102, 114, 1), (108, 102), (120, 99), (124, 105, 1), (112, 113), (104, 126, 1)]), hide[2])
              + S([(88, 140), (99, 141), (106, 153)], INK, 2.5))
        p.ln([(103, 110), (107, 104)], wet, 3.4)
        gland(p, 116, 118, 8.4)
    else:
        f = Frame(knee, hip)
        p.cel(tube([knee, f(f.L*.5, 0), hip], [19, 24, 28]), skin, 4, 2.6, 3.5)

# ---- Trunk: a slumped, wart-ridged back over a creased pale belly ----
p = part('trunk', 116, 114, 'thigh_fore')
for x, y, r in ((21, 109, 6.5), (33, 91, 8.5), (51, 76, 9.5), (72, 64, 10.5), (95, 56, 9.5)):
    gland(p, x, y, r, ink=3.2)
p.cel(cat([(15, 134), (20, 110), (44, 84), (78, 68), (112, 60), (148, 74), (160, 108), (152, 146), (122, 163), (70, 165), (28, 155)]), hide, 5, 4, 3.8,
      F(cat([(24, 170, 1), (60, 150, 1), (92, 142), (124, 128, 1), (170, 120, 1), (170, 180, 1)]), belly[1])
      + S([(60, 150), (92, 142), (124, 128)], INK, 2.7)
      + S([(78, 146), (88, 156), (86, 168)], INK, 2.4)+S([(128, 128), (138, 146), (134, 166)], INK, 2.4)
      + F(cat([(32, 108, 1), (52, 90), (78, 78, 1), (68, 90), (46, 108, 1)]), hide[2])
      + S([(66, 78), (70, 90), (62, 100)], INK, 2.6))
for x, y, r in ((82, 97, 8.6),):
    gland(p, x, y, r)

# ---- Throat sac: ribbed skin that fills with air under the jaw ----
p = part('sac', 158, 130, 'jaw')
d = cat([(134, 126, 1), (160, 122), (192, 124, 1), (199, 140), (188, 158), (166, 165), (144, 157), (133, 142)])
p.cel(d, sac, 4, 3, 3.6, ''.join(S(q, INK, 2.4) for q in (
    [(146, 124), (143, 142), (152, 161)], [(162, 124), (162, 144), (167, 164)], [(178, 124), (182, 142), (183, 160)]))
    + F(cat([(148, 134, 1), (156, 131), (157, 148), (150, 146, 1)]), sac[2])+F(cat([(166, 133, 1), (175, 131), (177, 146), (168, 150, 1)]), sac[2]))

# ---- Crown: corroded bronze whose band has sunk under the scalp ----
p = part('crown', 128, 62, 'head')
for pts in ([(102, 56, 1), (103, 26, 1), (120, 44, 1)], [(137, 44, 1), (146, 12, 1), (156, 42, 1)]):
    p.cel(cat(pts), (bronze[0], '#8f4c2c', bronze[1]), 2.4, 2, 3.1)
p.cel(cat([(96, 82, 1), (81, 40, 1), (106, 53, 1), (121, 4, 1), (137, 44, 1), (161, 20, 1), (160, 66, 1), (130, 82, 1)]), bronze, 4.4, 3.4, 3.6,
      F(cat([(81, 40, 1), (106, 53, 1), (101, 62), (94, 60), (88, 68, 1)]), verdigris)
      + F(cat([(121, 4, 1), (128, 23, 1), (122, 30), (114, 27, 1)]), verdigris)
      + S([(90, 69), (124, 56), (162, 48)], INK, 2.8))
p.cel(cat([(121, 32, 1), (130, 43, 1), (124, 57, 1), (114, 46, 1)]), ('#7a1f45', '#d63a5c', '#ff9c94'), 2.4, 2.2, 2.8)

# ---- Head: heavy skull over a hinged jaw full of broken pegs ----
def peg(p, x, y, dx, dy, w, pal=bone):
    p.cel(cat([(x-w, y, 1), (x+dx, y+dy, 1), (x+w, y, 1)]), pal, 1.6, 1.2, 2.5)


p = part('jaw', 136, 116, 'head')
p.cel(cat([(126, 108, 1), (150, 106, 1), (206, 100, 1), (212, 116, 1), (202, 131), (172, 138), (142, 134), (126, 122)]), hide, 4, 2.6, 3.6,
      F(cat([(130, 100, 1), (206, 96, 1), (209, 115, 1), (180, 121), (150, 117, 1)]), '#3a1030')
      + F(cat([(156, 116, 1), (170, 107), (192, 106), (202, 115, 1), (180, 121)]), '#e0486a')
      + F(cat([(142, 126, 1), (172, 131), (206, 119, 1), (206, 124, 1), (172, 136), (146, 131, 1)]), hide[2]))
for x, y, h, w in ((166, 121, 11, 5.6), (197, 117, 15, 6)):
    peg(p, x, y, -1, -h, w)
p = part('head', 128, 100, 'trunk')
p.cel(cat([(174, 66), (180, 50), (194, 48), (204, 58), (202, 76, 1), (180, 80, 1)]), far, 2.6, 2.2, 3.3)
p.fill(ell(195, 66, 9.4, 8.6), INK)
p.cel(ell(195, 67, 6.6, 6), ('#d2622a', '#ffb52e', '#fff08a'), 1.4, 1.6, 0)
p.cel(cat([(181, 68, 1), (182, 52), (195, 48), (207, 58), (207, 69, 1), (195, 62)]), far, 2, 2, 3)
for x, y, dx, h, w in ((151, 107, 0, 9, 5), (181, 101, 1, 15, 6.2)):
    peg(p, x, y, dx, h, w)
# The scalp climbs over the crown's band in two fused folds.
p.cel(cat([(106, 104), (98, 84), (98, 74), (107, 68), (117, 75, 1), (124, 63), (134, 60), (143, 66, 1), (150, 50), (166, 48), (178, 60), (190, 74), (208, 82), (215, 94, 1), (204, 101), (176, 106), (150, 112), (134, 124, 1), (114, 120)]), hide, 4, 3.4, 3.8,
      F(cat([(212, 90, 1), (190, 94), (160, 98), (134, 116, 1), (138, 130, 1), (214, 106, 1)]), belly[1])
      + S([(212, 90), (190, 94), (160, 98), (134, 116)], INK, 2.5)
      + F(cat([(180, 72, 1), (192, 80), (206, 86, 1), (188, 87), (176, 82, 1)]), hide[2]))
p.fill(ell(203, 85, 2.6, 2, 25), INK)
# Bulging eye under a thick lid.
p.fill(ell(163, 70, 15.5, 14.5), INK)
p.cel(ell(163, 71, 12.4, 11.6), ('#d2622a', '#ffb52e', '#fff08a'), 2.6, 2.4, 0)
p.fill(cat([(159, 73), (166, 69), (173, 72), (166, 76)]), INK)
p.cel(cat([(145, 74, 1), (146, 56), (160, 50), (175, 58), (181, 71, 1), (164, 64)]), hide, 2.4, 2.4, 3.2)
p.ln([(154, 57), (161, 54.5)], wet, 3.2)
gland(p, 121, 90, 10.4)
gland(p, 140, 84, 6.4)


if __name__ == '__main__':
    order = [f'{n}_{k}' for k in ('back', 'front') for n in ('foot', 'shin', 'thigh')]
    order += ['trunk', 'foot_hind', 'shin_hind', 'thigh_hind', 'foot_fore', 'shin_fore', 'sac', 'jaw', 'crown', 'head', 'thigh_fore']
    rig = publish(root, parts.values(), order)
    if not rig['close']:
        del rig['close']
    if (root/'source'/'pose.py').exists():
        import pose
        pose.write(rig, LEGS)
    (root/'rig.json').write_text(json.dumps(rig, indent=1)+'\n')
