"""Draws Storm Roc and writes its parts and poses. Set CHROMIUM for a system browser."""
import json, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root.parents[1]/'tools'), str(root/'source')]
from vec import INK, F, Frame, Part, S, cat, ell, publish, tube

flight = ('#232c55', '#3d5288', '#7f9fcb')
covert = ('#3f5590', '#6d8fc4', '#c3dcf0')
silver = ('#8088ae', '#cbd9ea', '#fbfeff')
far = ('#1b2145', '#2c3a68', '#506a9d')
far_covert = ('#28345f', '#415788', '#7a96c2')
breast = ('#a08a94', '#e9d8c4', '#fffaf0')
gold = ('#b8702a', '#f6b73c', '#ffe88c')
far_gold = ('#7f4a2c', '#bd7c32', '#e6ae52')
claw = ('#15142a', '#343a5c', '#8b98bd')
storm = '#5cf0c4'
far_storm = '#2f9f95'
GROUND = 188  # the level underside of both feet, parallel to the ground at hover height
parts = {}


def part(name, x, y, parent=None):
    p = parts[name] = Part(name, (x, y), parent)
    return p


def feather(p, root, tip, w, pal, band=None, shaft=None, ink=2.5, point=.12, at=.7):
    """One separate vane: narrow quill, broad blade, angled tip. band colours the tip from `at` outward."""
    f = Frame(root, tip)
    L = f.L
    d = cat([f(0, -w*.3, 1), f(L*.4, -w*.5), f(L*.72, -w*.48), f(L, w*point, 1), f(L*.8, w*.5), f(L*.4, w*.5), f(0, w*.3, 1)])
    inside = ''
    if band:
        inside += F(cat([f(L*at, -w, 1), f(L*(at+.1), 0), f(L*at, w, 1), f(L*1.1, w, 1), f(L*1.1, -w, 1)]), band)
    if shaft:
        inside += S([f(L*.1, 0), f(L*.86, w*.06)], shaft, 1.9)
    p.cel(d, pal, (w*.2, w*.16), (w*.16, w*.13), ink, inside)


def row(p, rows, w, pal, **k):
    for a, b in rows:
        feather(p, a, b, w, pal, **k)


# ---- Tail: a fan of separate long feathers under a row of coverts ----
p = part('tail', 70, 120, 'trunk')
row(p, [((74, 118), (6, 116)), ((76, 130), (24, 166))], 19, flight, band=storm, at=.76)
row(p, [((75, 124), (6, 142))], 21, flight, band=storm, at=.76)
row(p, [((88, 120), (40, 137))], 25, covert)

# ---- Far wing: raised behind the neck ----
p = part('hand_far', 122, 40, 'wing_far')
row(p, [((112, 46), (78, 12)), ((126, 46), (146, 2)), ((114, 44), (98, 0)), ((120, 46), (123, 0))], 21, far, band=far_storm, at=.76)
row(p, [((112, 56), (95, 24)), ((122, 56), (121, 20))], 21, far_covert)
p = part('wing_far', 130, 90, 'trunk')
p.cel(tube([(128, 92), (113, 69), (114, 45)], [26, 23, 19]), far_covert, 3, 2.4, 3.2,
      S([(98, 66), (111, 61), (126, 63)], INK, 2.3))

# ---- Legs: feathered thigh, scaled shank, a flat foot and toes that close on their own joint ----
LEGS = {  # hip, knee, ankle
    'far': ((132, 118), (157, 141), (158, 170)), 'near': ((90, 120), (101, 143), (84, 170)),
}
for k, (hip, knee, ankle) in LEGS.items():
    near = k == 'near'
    pal, (x, y) = gold if near else far_gold, ankle
    p = part('shin_'+k, *knee, 'thigh_'+k)
    f = Frame(knee, ankle)
    p.cel(tube([knee, f(f.L*.5, 1), ankle], [16, 13, 15]), pal, 2.4, 2.2, 3.3,
          ''.join(S([f(s, -9), f(s+2.6, 0), f(s, 9)], INK, 2.1) for s in (10, 18.5)))
    # Palm with the hind talon. The underside is one straight edge.
    p = part('foot_'+k, x, y, 'shin_'+k)
    p.cel(cat([(x-10, 177, 1), (x-17, 178), (x-23, GROUND, 1), (x-10, GROUND, 1)]), claw, 1.6, 1.8, 2.8)
    p.cel(cat([(x-15, GROUND, 1), (x-14, 177), (x-8, y-4), (x+6, y-5), (x+14, 178), (x+14, GROUND, 1)]), pal, 2.4, 2.2, 3.2,
          '')
    p = part('toes_'+k, x+6, 179, 'foot_'+k)
    for reach, high in ((29, 171), (14, 175)):
        e = x+reach
        p.cel(cat([(e-3, high+3, 1), (e+6, high+5), (e+12, GROUND, 1), (e-4, GROUND, 1)]), claw, 1.6, 1.8, 2.8)
        p.cel(cat([(x-1, GROUND, 1), (x, high+1), (x+reach*.45, high-1), (e-2, high+1), (e+2, high+9), (e, GROUND, 1)]), pal, 2.4, 2.2, 3.1,
              ''.join(S([(x+reach*q, high-3), (x+reach*q+2, high+6), (x+reach*q, 192)], INK, 2.1) for q in ((.42, .76) if reach > 20 else (.55,))))
    p = part('thigh_'+k, *hip, 'trunk')
    vane, tip = (flight, covert) if near else (far, far_covert)
    (a, b), (c, d) = hip, knee
    p.cel(tube([hip, ((a+c)/2+2, (b+d)/2-2), knee], [34, 30, 17]), vane, 3, 3, 3.4)
    row(p, [((c+3, d-24), (c+1, d+7))], 23, vane)
    row(p, [((a-5, b-4), (a-6, b+24)), ((a+12, b-4), (a+20, b+19))], 22, tip)

# ---- Trunk: dark mantle over rows of pale breast feathers ----
p = part('trunk', 106, 108)
p.cel(cat([(64, 122), (76, 96), (100, 80), (128, 76), (148, 88), (152, 108), (138, 130), (110, 142), (80, 138)]), breast, 4, 3, 3.7)
row(p, [((104, 112), (78, 142)), ((122, 112), (102, 147)), ((142, 100), (127, 142))], 26, breast)
row(p, [((92, 100), (60, 126)), ((100, 88), (70, 110))], 22, flight)

# ---- Neck: long lance hackles in two rows ----
p = part('neck', 130, 96, 'trunk')
p.cel(cat([(116, 92), (122, 70), (140, 50), (164, 52), (170, 74), (158, 98), (140, 108), (122, 104)]), silver, 4, 3, 3.6)
row(p, [((132, 72), (106, 112)), ((160, 76), (149, 118)), ((146, 74), (128, 124))], 24, silver, point=0, band=covert[1], at=.64)
row(p, [((140, 48), (110, 80)), ((158, 62), (138, 98))], 25, silver, point=0)

# ---- Head: hooked beak, lower jaw and tongue ----
p = part('jaw', 170, 74, 'head')
p.cel(cat([(160, 70, 1), (176, 76), (194, 84, 1), (198, 92, 1), (186, 98), (168, 94), (156, 82)]), gold, 2.8, 2.2, 3.3,
      F(cat([(160, 66, 1), (200, 70, 1), (200, 88, 1), (182, 91), (164, 82, 1)]), '#3a1030'))
p.cel(cat([(166, 78, 1), (180, 77), (192, 80), (202, 77, 1), (196, 88), (180, 88, 1)]), ('#9c2447', '#e84f68', '#ffa99c'), 1.8, 1.8, 2.5)
p = part('crest', 146, 48, 'head')
row(p, [((158, 52), (114, 56)), ((158, 46), (106, 34)), ((162, 42), (120, 14))], 18, silver, point=0, band=covert[1], at=.62)
p = part('head', 154, 64, 'neck')
# Upper beak: cutting edge with a tooth, then a deep hook past the lower jaw.
p.cel(cat([(172, 46, 1), (188, 44), (204, 52), (212, 68), (208, 90, 1), (199, 76), (190, 74, 1), (186, 79, 1), (180, 73), (166, 73, 1)]), gold, 3.4, 3.2, 3.6,
      S([(178, 66), (192, 64), (202, 71)], INK, 2.3))
p.cel(cat([(144, 68), (140, 52), (150, 38), (166, 35), (180, 42), (184, 54, 1), (178, 74, 1), (164, 80), (152, 80)]), silver, 3.6, 3, 3.7,
      F(cat([(156, 62, 1), (174, 64), (176, 78, 1), (160, 84, 1), (148, 74)]), covert[1]))
p.cel(cat([(177, 46, 1), (187, 45), (190, 56), (183, 67, 1), (176, 60)]), ('#c98a2e', '#ffe07a', '#fff6c8'), 2, 1.8, 2.6)
p.fill(ell(184, 55, 2.4, 2), INK)
p.fill(cat([(152, 52, 1), (178, 58, 1), (173, 69), (162, 69)]), INK)
p.cel(cat([(157, 56, 1), (174, 60, 1), (170, 66), (163, 65)]), ('#e2702a', '#ffc93c', '#fff3a0'), 1.2, 1.4, 0)
p.fill(ell(168, 61.5, 2.1, 3.2), INK)
p.cel(cat([(146, 48, 1), (160, 45), (182, 56, 1), (176, 60, 1), (160, 55), (150, 55, 1)]), flight, 1.8, 2, 2.6)

# ---- Near wing: upper arm, forearm and hand, each with its own rows ----
p = part('hand', 62, 46, 'elbow')
row(p, [((46, 28), (31, 0)), ((47, 32), (11, 8)), ((49, 38), (2, 27)), ((54, 45), (2, 50)), ((60, 52), (8, 72))], 20, flight, band=storm, at=.78)
row(p, [((58, 34), (29, 24)), ((64, 46), (27, 46))], 19, covert)
p.cel(tube([(64, 48), (50, 33), (39, 17)], [15, 12, 7]), silver, 2.6, 2.4, 3.2)
p = part('elbow', 92, 72, 'arm')
row(p, [((66, 52), (16, 92)), ((76, 61), (28, 108)), ((87, 70), (44, 119))], 21, flight, band=storm, at=.8)
row(p, [((68, 46), (34, 73)), ((80, 56), (47, 86)), ((92, 67), (62, 99))], 20, covert)
p.cel(tube([(94, 72), (77, 57), (61, 44)], [18, 15, 16]), silver, 3, 2.6, 3.3,
      S([(62, 57), (71, 53), (74, 43)], INK, 2.3)+S([(74, 67), (83, 63), (86, 53)], INK, 2.3))
p = part('arm', 118, 96, 'trunk')
row(p, [((98, 80), (61, 127)), ((110, 88), (80, 132))], 21, flight, band=storm, at=.8)
row(p, [((104, 76), (77, 109)), ((118, 88), (96, 119))], 21, covert)
p.cel(tube([(120, 96), (107, 82), (91, 69)], [23, 21, 18]), silver, 4, 3, 3.5,
      S([(89, 82), (99, 79), (104, 67)], INK, 2.4)+S([(101, 96), (112, 92), (118, 80)], INK, 2.4))


if __name__ == '__main__':
    order = ['tail', 'hand_far', 'wing_far', 'shin_far', 'foot_far', 'toes_far', 'thigh_far', 'trunk', 'shin_near', 'foot_near', 'toes_near',
             'thigh_near', 'neck', 'crest', 'jaw', 'head', 'hand', 'elbow', 'arm']
    rig = publish(root, parts.values(), order)
    if not rig['close']:
        del rig['close']
    if (root/'source'/'pose.py').exists():
        import pose
        pose.write(rig, LEGS)
    (root/'rig.json').write_text(json.dumps(rig, indent=1)+'\n')
