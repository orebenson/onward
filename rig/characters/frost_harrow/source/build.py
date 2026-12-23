"""Draws Frost Harrow and writes its parts and poses. Set CHROMIUM for a system browser."""
import json, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root.parents[1]/'tools'), str(root/'source')]
from vec import INK, F, Frame, Part, S, cat, ell, publish, tube

fur = ('#6d95cf', '#bfe0f5', '#ffffff')
under = ('#36528f', '#6d97d3', '#b4d8f5')
hide = ('#231d42', '#454079', '#807fc0')
ice = ('#2b86b3', '#74d3e6', '#ecffff')
horn = ('#8f3f2e', '#e08a45', '#ffd992')
far_fur = ('#2f4680', '#5f83ba', '#93b7dc')
far_hide = ('#1a1634', '#35305f', '#625f9a')
far_ice = ('#1f5f88', '#4a9dbd', '#92cfde')
far_horn = ('#66303a', '#a5603f', '#d3a06c')
glow = '#ff5d7a'
SOLE = 188  # the straight underside of all four feet
parts = {}


def part(name, x, y, parent=None):
    p = parts[name] = Part(name, (x, y), parent)
    return p


def lock(p, root, tip, w, pal, ink=2.6, split=True, crease=True):
    """One combed lock of frozen fur: wide at the skin, parting into a long point and a short one."""
    f = Frame(root, tip)
    L = f.L
    end = [f(L*.66, w*.12, 1), f(L*.8, w*.52, 1)] if split else [f(L*.72, w*.4)]
    p.cel(cat([f(0, -w*.46), f(L*.5, -w*.52), f(L, -w*.05, 1), *end, f(L*.35, w*.56), f(0, w*.46)]),
          pal, (w*.17, w*.15), (w*.14, w*.12), ink, S([f(L*.34, w*.04), f(L*.68, w*.13)], INK, 2.2) if crease else '')


def locks(p, rows, w, pal, **k):
    for a, b in rows:
        lock(p, a, b, w, pal, **k)


def tine(p, a, b, w, pal, tip=None, ridge=False):
    """A curved harrow tooth, iced over at its point."""
    f = Frame(a, b)
    L = f.L
    inside = S([f(-2, w*.02), f(L*.5, -w*.08)], INK, 2.1) if ridge else ''
    inside += F(cat([f(L*.6, -w*2, 1), f(L*.7, 0, 1), f(L*.58, w*2, 1), f(L*1.2, w*2, 1), f(L*1.2, -w*2, 1)]), tip) if tip else ''
    p.cel(cat([f(-2, -w*.5, 1), f(L*.55, -w*.62), f(L, w*.25, 1), f(L*.5, w*.42), f(-2, w*.5, 1)]), pal, (w*.24, w*.18), (w*.18, w*.14), 2.8, inside)


def harrow(p, bar, tines, pal, tip, cuff):
    """The raking hand: a bowed beam with a row of teeth let into its inner edge."""
    for a, b in tines:
        tine(p, a, b, 10, pal, tip)
    groove = [((a[0]*2+b[0])/3+1, (a[1]*2+b[1])/3) for a, b in zip(bar[1:], bar[2:])]
    p.cel(tube(bar, [17, 16, 14, 8]), pal, 2.8, 2.4, 3.3, S([bar[1], *groove, (bar[3][0], bar[3][1]-8)], INK, 2.2))
    # A split frost cuff grips the beam where it leaves the wrist.
    f = Frame(bar[0], bar[1])
    p.cel(cat([f(-9, -10, 1), f(8, -11), f(15, -5, 1), f(9, 0, 1), f(14, 8, 1), f(-4, 11), f(-11, 4)]), cuff, 2.6, 2.4, 3)


# ---- Legs: every chain starts at a planted foot, with the knee carried high like a harvestman's ----
LEGS = {  # hip, knee, ankle
    'hind': ((70, 138), (45, 124), (36, 172)), 'back': ((92, 136), (74, 126), (80, 172)),
    'fore': ((112, 140), (138, 129), (124, 172)), 'front': ((132, 134), (160, 126), (164, 172)),
}
for k, (hip, knee, ankle) in LEGS.items():
    near = k in ('hind', 'fore')
    side = -1 if k in ('hind', 'back') else 1
    x, y = ankle
    skin, plate, hair, nail = (hide, ice, fur, horn) if near else (far_hide, far_ice, far_fur, far_horn)
    # Two broad horn toes and a heel share one straight underside.
    p = part('foot_'+k, x, y)
    p.cel(cat([(x-13, SOLE, 1), (x-12, 179), (x-6, y-6), (x+7, y-6), (x+13, 179), (x+13, SOLE, 1)]), skin, 2.4, 2.2, 3.1)
    p.cel(cat([(x+1, SOLE, 1), (x+3, 179), (x+10, 176), (x+18, 181), (x+20, SOLE, 1)]), nail, 2, 2, 2.8)
    p = part('shin_'+k, x, y, 'foot_'+k)
    p.cel(tube([ankle, ((x+knee[0])/2+side*2, (y+knee[1])/2), knee], [12, 13, 18]), skin, 2.6, 2.4, 3.2)
    f = Frame(knee, ankle)
    # A frost greave runs down the outer face to a spur.
    p.cel(cat([f(2, -9*side, 1), f(5, 4*side), f(26, 2*side), f(36, -4*side, 1), f(30, -13*side, 1), f(18, -9*side)]), plate, 2.2, 2, 2.8)
    lock(p, (x+1, y-17), (x-8, y+7), 17, hair, split=False, crease=False)
    p = part('thigh_'+k, *knee, 'shin_'+k)
    p.cel(tube([hip, ((hip[0]+knee[0])/2, (hip[1]+knee[1])/2-3), knee], [22, 22, 17]), skin, 3, 3, 3.4)
    a, b = knee
    p.cel(cat([(a-9*side, b-10, 1), (a+1*side, b-14), (a+10*side, b-7, 1), (a+8*side, b+5, 1), (a+1*side, b, 1), (a-7*side, b+5, 1)]), plate, 2.4, 2.2, 2.9)

# ---- Trunk: high shoulders falling to a low rump, hung with combed rows of frozen fur ----
p = part('trunk', 112, 140, 'thigh_fore')
p.cel(cat([(32, 116), (46, 90), (74, 70), (106, 58), (136, 62), (154, 82), (156, 110), (142, 134), (112, 150), (72, 148), (42, 136)]), hide, 5, 4, 3.6)
locks(p, [((68, 126), (54, 164)), ((94, 128), (82, 167)), ((136, 124), (124, 163))], 25, under, split=False, crease=False)
locks(p, [((48, 104), (20, 140)), ((70, 104), (46, 151)), ((94, 104), (72, 154)), ((118, 104), (97, 154)), ((140, 104), (121, 150))], 27, fur)
p = part('skirt', 112, 128, 'trunk')
locks(p, [((118, 116), (98, 157)), ((78, 120), (58, 160))], 27, fur)

# ---- Frost plates: three lapped shields, each fringed with ice teeth and carrying one raked spine ----
for n, spine, edge, facet in (
    (3, ((52, 82), (22, 62)), [(30, 110, 1), (36, 88), (60, 70, 1), (76, 90, 1), (68, 99, 1), (56, 120, 1), (50, 104, 1)], [(44, 96), (58, 86), (72, 92)]),
    (2, ((76, 64), (42, 34)), [(56, 92, 1), (62, 68), (90, 50, 1), (108, 78, 1), (100, 88, 1), (87, 112, 1), (79, 93, 1)], [(70, 84), (86, 72), (102, 80)]),
    (1, ((106, 52), (76, 12)), [(88, 82, 1), (92, 52), (122, 40, 1), (146, 58, 1), (142, 80, 1), (134, 86, 1), (121, 108, 1), (112, 86, 1)], [(102, 74), (120, 62), (140, 70)])):
    p = part(f'plate_{n}', *facet[1], 'trunk')
    tine(p, *spine, 18, ice, ridge=True)
    p.cel(cat(edge), ice, 4, 3.4, 3.5, S(facet, INK, 2.4)+F(cat([(facet[0][0], facet[0][1]+5, 1), (facet[1][0], facet[1][1]+5, 1), (facet[1][0]+2, facet[1][1]+16, 1)]), ice[0]))

# ---- Head: a low wedge skull under a frost brow, with a threshing jaw and an iced beard ----
p = part('beard', 158, 120, 'jaw')
locks(p, [((168, 122), (164, 154)), ((156, 118), (146, 150))], 17, fur)
p = part('jaw', 156, 114, 'head')
p.cel(cat([(150, 108), (166, 118), (182, 124, 1), (186, 117, 1), (191, 125, 1), (197, 117, 1), (203, 124, 1), (212, 116, 1), (210, 130), (196, 139), (174, 136), (154, 124)]), horn, 3, 2.4, 3.3)
p = part('head', 148, 100, 'trunk')
p.cel(cat([(136, 96), (148, 80), (172, 80), (192, 94), (206, 112, 1), (200, 121, 1), (194, 115, 1), (188, 122, 1), (181, 115, 1), (172, 119), (152, 116), (138, 110)]), hide, 4, 3.2, 3.6)
p.fill(cat([(163, 94, 1), (180, 96), (196, 107, 1), (185, 113), (168, 109)]), INK)
p.cel(cat([(168, 98, 1), (191, 106.5, 1), (181, 110), (171, 106)]), ('#c92f57', glow, '#ffe0c4'), 1.2, 1.4, 0)
tine(p, (156, 84), (132, 62), 12, horn)
p.cel(cat([(142, 88, 1), (156, 72), (178, 74), (196, 88), (208, 106, 1), (196, 104, 1), (188, 98, 1), (182, 101, 1), (174, 93, 1), (165, 99, 1), (158, 92, 1), (148, 100, 1)]), ice, 3.4, 2.8, 3.4,
      S([(162, 74), (170, 84), (190, 94)], INK, 2.2))
p = part('mane', 142, 104, 'trunk')
locks(p, [((150, 98), (136, 140)), ((136, 96), (114, 132))], 24, fur)

# ---- Raking arms ----
p = part('arm_far', 146, 116, 'trunk')
p.cel(tube([(146, 116), (166, 134), (188, 148)], [20, 18, 15]), far_hide, 3, 2.6, 3.2)
p = part('elbow_far', 188, 148, 'arm_far')
p.cel(tube([(188, 148), (202, 142), (214, 128)], [16, 15, 12]), far_hide, 2.8, 2.4, 3.2)
locks(p, [((198, 144), (186, 166))], 14, far_fur)
p = part('rake_far', 214, 128, 'elbow_far')
harrow(p, [(214, 128), (229, 131), (236, 148), (232, 172)], [((230, 138), (212, 150)), ((234, 153), (214, 163)), ((231, 169), (213, 176))], far_horn, far_ice[1], far_ice)

p = part('arm', 130, 94, 'trunk')
p.cel(tube([(130, 94), (138, 68), (160, 40)], [28, 24, 18]), hide, 4, 3.2, 3.6)
locks(p, [((146, 62), (116, 80)), ((138, 82), (110, 106))], 24, fur)
p = part('elbow', 160, 40, 'arm')
p.cel(tube([(160, 40), (180, 30), (202, 22)], [20, 18, 13]), hide, 3, 2.6, 3.4)
locks(p, [((182, 32), (162, 66))], 19, fur)
p.cel(cat([(149, 40, 1), (158, 25), (180, 17), (194, 18, 1), (186, 25, 1), (190, 31, 1), (174, 33), (166, 45, 1), (160, 50, 1)]), ice, 2.8, 2.4, 3.1)
p = part('rake', 202, 22, 'elbow')
harrow(p, [(202, 22), (221, 30), (231, 56), (225, 94)], [((221, 36), (198, 54)), ((228, 54), (204, 72)), ((229, 72), (207, 90)), ((225, 91), (207, 107))], horn, ice[1], ice)


if __name__ == '__main__':
    order = ['arm_far', 'elbow_far', 'rake_far']
    order += [f'{n}_{k}' for k in ('back', 'front') for n in ('foot', 'shin', 'thigh')]
    order += ['trunk'] + [f'{n}_{k}' for k in ('hind', 'fore') for n in ('foot', 'shin', 'thigh')]
    order += ['skirt', 'plate_3', 'plate_2', 'plate_1', 'beard', 'jaw', 'head', 'mane', 'arm', 'elbow', 'rake']
    rig = publish(root, parts.values(), order)
    if not rig['close']:
        del rig['close']
    if (root/'source'/'pose.py').exists():
        import pose
        pose.write(rig, LEGS)
    (root/'rig.json').write_text(json.dumps(rig, indent=1)+'\n')
