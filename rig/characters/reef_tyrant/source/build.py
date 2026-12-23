"""Draws Reef Tyrant and writes its parts and poses. Set CHROMIUM for a system browser."""
import json, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root.parents[1]/'tools'), str(root/'source')]
from vec import INK, F, Frame, Part, S, cat, circle, ell, publish, tube

shell = ('#96233c', '#de4a3c', '#ffa062')
plum = ('#4c1a40', '#86294c', '#cf4f5c')
cream = ('#c4937c', '#f6ddb2', '#fffbe6')
ivory = ('#a88f96', '#efe2cc', '#ffffff')
coral = ('#0f6f7c', '#27bfa8', '#b8ffe0')
amber = ('#d9781f', '#ffc83a', '#fff3a0')
flesh = ('#7c1f45', '#d8486a', '#ffab9c')
PIT = '#2a1428'
GROUND = 188  # every sole's level underside
parts = {}


def part(name, x, y, parent=None):
    p = parts[name] = Part(name, (x, y), parent)
    return p


def spike(p, x, y, dx, dy, w, pal=cream):
    """A cone seated across its base, leaning to its tip."""
    m = (dx*dx+dy*dy)**.5
    a, b = -dy/m*w, dx/m*w
    p.cel(cat([(x-a, y-b, 1), (x+dx*.5-a*.45, y+dy*.5-b*.45), (x+dx, y+dy, 1), (x+dx*.45+a*.6, y+dy*.45+b*.6), (x+a, y+b, 1)]), pal, 2, 1.4, 2.9)


def barnacle(p, x, y, r):
    """Ribbed cone with a dark mouth."""
    p.cel(cat([(x-r*1.15, y+r*.8, 1), (x-r*.62, y-r*.6, 1), (x+r*.62, y-r*.6, 1), (x+r*1.15, y+r*.8, 1), (x, y+r*1.1)]), ivory, (r*.5, .6), 1.4, 2.9,
          S([(x+r*.05, y-r*.3), (x+r*.1, y+r*1.1)], INK, 2.3))
    p.fill(ell(x, y-r*.6, r*.75, r*.42), INK)


def hinge(p, x, y, r):
    """Exposed ball joint: pale collar, dark seam, pin."""
    p.cel(circle(x, y, r), cream, 1.8, 1.3, 2.7)
    p.fill(circle(x, y, r*.4), INK)


# ---- Legs: planted foot, shin and thigh, so the shell can shift over soles that never move ----
LEGS = {  # hip, knee, ankle
    'a': ((64, 130), (38, 148), (27, 177)), 'b': ((86, 136), (75, 156), (70, 177)),
    'c': ((126, 136), (137, 156), (141, 177)), 'd': ((148, 130), (174, 148), (185, 177)),
}
for k, (hip, knee, ankle) in LEGS.items():
    side = -1 if k in 'ab' else 1
    x, y = ankle
    p = part('foot_'+k, x, y)
    p.cel(cat([(x-6, y-6, 1), (x+6, y-6, 1), (x+9, y+3), (x+12, GROUND, 1), (x-12, GROUND, 1), (x-9, y+3)]), cream, (3, 0), 2, 3.2,
          S([(x-3, y+3), (x-4, GROUND)], INK, 2.2)+S([(x+4, y+3), (x+5, GROUND)], INK, 2.2))
    p = part('shin_'+k, *ankle, 'foot_'+k)
    f = Frame(ankle, knee)
    p.cel(tube([ankle, f(f.L*.5, side*1.5), knee], [11, 13, 14]), shell, 3, 2.2, 3.3)
    p.cel(cat([f(f.L*.3, -6.5, 1), f(f.L*.42, 0), f(f.L*.3, 6.5, 1), f(-3, 6, 1), f(-5, 0), f(-3, -6, 1)]), plum, 2, 1.6, 2.6)
    p = part('thigh_'+k, *knee, 'shin_'+k)
    f = Frame(knee, hip)
    spike(p, *f(4, side*5), side*7, -9, 4)
    p.cel(tube([knee, f(f.L*.5, side*2), hip], [14, 17, 17]), plum, 3.2, 2.4, 3.4)
    p.ln([f(f.L*.42, -8), f(f.L*.34, 0), f(f.L*.42, 8)], INK, 2.4)
    hinge(p, *knee, 5)

# ---- Coral crown rooted in the shell's back ----
p = part('coral', 82, 66, 'carapace')
for pts, w in (([(84, 74), (78, 58), (64, 48), (59, 37)], [14, 12, 10, 8]), ([(77, 58), (78, 46), (85, 36)], [10, 9, 8]), ([(67, 51), (54, 52), (45, 45)], [9, 8, 7])):
    p.cel(tube(pts, w), coral, 2.4, 1.8, 3.1)
p.fill(tube([(84, 74), (78, 58), (64, 48)], [8, 7, 5]), coral[1])
p.cel(tube([(98, 72), (104, 56), (101, 42)], [12, 10, 8]), coral, 2.4, 1.8, 3.1)
p.cel(tube([(104, 57), (115, 50), (118, 40)], [9, 8, 7]), coral, 2.2, 1.6, 3)

# ---- Shell: pale sternum below, then plates lapped from the flanks in to the brow ----
p = part('carapace', 126, 136, 'thigh_c')
for x, y, dx, dy, w in ((62, 74, -14, -18, 7), (44, 90, -19, -12, 7), (36, 106, -20, -2, 6), (122, 62, 5, -22, 7), (143, 68, 12, -21, 7), (162, 84, 19, -15, 7), (174, 102, 17, -5, 6)):
    spike(p, x, y, dx, dy, w)
ribs = F(cat([(40, 116, 1), (76, 124), (106, 126), (136, 124), (172, 116, 1), (166, 152, 1), (46, 152, 1)]), cream[1])
ribs += F(cat([(50, 134, 1), (80, 141), (106, 143), (132, 141), (162, 134, 1), (156, 154, 1), (56, 154, 1)]), cream[0])
ribs += S([(38, 116), (76, 124), (106, 126), (136, 124), (174, 116)], INK, 2.6)
for x in (58, 74, 138, 154):
    ribs += S([(x, 121 if 60 < x < 150 else 119), (x+(106-x)*.2, 150)], INK, 2.6)
ribs += F(ell(114, 131, 9, 17), PIT)
p.cel(cat([(36, 108), (60, 98), (106, 96), (152, 98), (176, 108), (168, 128), (146, 143), (106, 149), (66, 143), (44, 128)]), plum, 0, 0, 3.6, ribs)


def plate(edge, lit, rings, pal=shell):
    """One lapped shell plate. rings are growth lines; below the last the plate turns under into shade."""
    low = rings[-1]
    inside = F(cat([(*low[0], 1), *low[1:-1], (*low[-1], 1), (low[-1][0], 125, 1), (low[0][0], 125, 1)]), pal[0])+F(cat(lit), pal[2])
    p.cel(cat(edge), pal, 0, 2.4, 3.5, inside+''.join(S([(x, y+2.8) for x, y in r], pal[2], 3.4)+S(r, INK, 2.4) for r in rings))


plate([(64, 66), (42, 82), (30, 110, 1), (42, 117), (62, 118), (74, 106, 1)], [(58, 72, 1), (46, 82), (40, 93, 1), (56, 90, 1)],
      [[(32, 101), (50, 100), (70, 100)]], plum)
plate([(148, 66), (170, 82), (182, 110, 1), (170, 117), (150, 118), (138, 106, 1)], [(150, 72, 1), (164, 82), (170, 93, 1), (154, 90, 1)],
      [[(180, 101), (162, 100), (140, 100)]], plum)
plate([(96, 55), (72, 59), (54, 74), (50, 104, 1), (62, 111), (80, 111), (100, 102, 1)], [(88, 60, 1), (70, 65), (60, 76, 1), (92, 73, 1)],
      [[(50, 81), (72, 78), (100, 80)], [(48, 95), (70, 93), (100, 95)]])
plate([(116, 55), (140, 59), (158, 74), (162, 104, 1), (150, 111), (132, 111), (110, 102, 1)], [(122, 60, 1), (142, 65), (152, 76, 1), (120, 73, 1)],
      [[(162, 81), (140, 78), (110, 80)], [(164, 95), (142, 93), (110, 95)]])
plate([(92, 57), (106, 50), (121, 57), (130, 78), (128, 96, 1), (114, 124, 1), (102, 100), (90, 96, 1), (86, 78)], [(97, 57, 1), (106, 53), (116, 58, 1), (118, 65, 1), (95, 65, 1)],
      [[(84, 74), (107, 69), (133, 74)], [(84, 89), (108, 85), (133, 89)]])
barnacle(p, 62, 74, 12)
barnacle(p, 148, 72, 10)

# ---- Face: stalked eyes under spurred lids, and hinged mouth doors over a dark throat ----
for name, x, m in (('jaw', 114, 1), ('jaw_1', 114, -1)):
    q = lambda a, b, *c: (x-m*a, b, *c)
    p = part(name, *q(15, 124), 'carapace')
    p.cel(tube([q(9, 138), q(15, 149), q(7, 156)], [8, 7, 3]), cream, 1.6, 1.2, 2.7)
    p.cel(cat([q(23, 119, 1), q(10, 115), q(1, 122, 1), q(5, 130, 1), q(1, 137, 1), q(4, 146, 1), q(14, 146), q(22, 135)]), shell, 3, 2.4, 3.2)
    p.cel(cat([q(9, 118, 1), q(1, 122, 1), q(5, 130, 1), q(1, 137, 1), q(4, 146, 1), q(10, 145, 1), q(9, 132)]), cream, 0, 0, 2.4)


def eye(name, x, y, s):
    p = part(name, x-s*2, y+15, 'carapace')
    p.cel(tube([(x-s*2, y+14), (x, y+3)], [13, 14]), shell, 2, 1.6, 2.9)
    p.cel(circle(x, y, 12), amber, 2.8, 2, 3.2)
    p.fill(ell(x+2.5, y+1, 3.2, 8, 8), INK)
    p.fill(circle(x-4, y-1, 2.8), '#ffffff')
    p.cel(cat([(x+s*17, y-17, 1), (x+s*2, y-14), (x-s*14, y-1, 1), (x-s*2, y-3.5), (x+s*13, y-6, 1)]), shell, 1.8, 1.8, 2.9)


eye('eye_far', 94, 107, -1)
eye('eye', 134, 107, 1)


# ---- Claws: arm, wrist, serrated palm and a movable finger on a bare hinge ----
def claw(n, shoulder, elbow, wrist, tip, k, s):
    """s puts the movable finger on the inner side."""
    p = part('arm'+n, *shoulder, 'carapace')
    f = Frame(shoulder, elbow)
    p.cel(tube([shoulder, f(f.L*.5, -s*2), elbow], [17*k, 19*k, 17*k]), plum, 3.2, 2.4, 3.4)
    p.ln([f(f.L*.5, -9*k), f(f.L*.62, 0), f(f.L*.5, 9*k)], INK, 2.4)
    p = part('wrist'+n, *elbow, 'arm'+n)
    f = Frame(elbow, wrist)
    spike(p, *f(4, s*6*k), s*9, 7, 4.5)
    p.cel(tube([elbow, wrist], [20*k, 17*k]), shell, 3.2, 2.4, 3.4)
    p.ln([f(9*k, -10*k), f(12*k, 0), f(9*k, 10*k)], INK, 2.6)
    f = Frame(wrist, tip)
    g = lambda a, b, *c: f(a*k, b*k*s, *c)
    p = part('claw'+n, *wrist, 'wrist'+n)
    for a, b, h in ((15, 21, 10), (33, 22, 9)):
        x, y = g(a, b)
        u, v = g(a+4, b+h)
        spike(p, x, y, u-x, v-y, 5.5*k)
    inside = F(cat([g(4, 30, 1), g(10, 17), g(30, 16), g(50, 17), g(70, 8, 1), g(76, 30, 1)]), shell[0])
    inside += F(cat([g(12, -17, 1), g(24, -17), g(27, -4), g(13, 0, 1)]), shell[2])+F(cat([g(36, 3, 1), g(54, 11, 1), g(48, 14), g(34, 12, 1)]), shell[2])
    inside += S([g(10, 17), g(30, 16), g(50, 17), g(70, 9)], INK, 2.5)+S([g(27, 1), g(31, 9), g(29, 17)], INK, 2.5)
    p.cel(cat([g(-3, -8, 1), g(6, -19), g(22, -23), g(33, -17, 1), g(35, -5, 1), g(42, -1, 1), g(43, 5, 1), g(50, 3, 1), g(52, 9, 1), g(59, 6, 1), g(61, 10, 1), g(72, 6, 1),
               g(64, 19), g(46, 24), g(24, 25), g(6, 19), g(-3, 8, 1)]), shell, 3.4, 2.4, 3.6, inside)
    p.cel(cat([g(56, 6, 1), g(61, 10, 1), g(72, 6, 1), g(65, 18), g(56, 22, 1), g(59, 13)]), ivory, 2, 1.4, 2.7)
    p.cel(cat([g(-5, -9, 1), g(7, -17, 1), g(10, -4), g(9, 6), g(6, 18, 1), g(-5, 9, 1)]), plum, 2.4, 1.8, 3)
    p = part('finger'+n, *g(29, -14), 'claw'+n)
    p.cel(cat([g(24, -21, 1), g(38, -31), g(56, -28), g(72, -10, 1), g(61, -13, 1), g(58, -8, 1), g(52, -15, 1), g(48, -9, 1), g(43, -14, 1), g(37, -7, 1), g(27, -8, 1)]), shell, 3, 2.2, 3.5,
          F(cat([g(36, -28, 1), g(52, -26), g(56, -20, 1), g(38, -21, 1)]), shell[2]))
    p.cel(cat([g(57, -27, 1), g(66, -20), g(72, -10, 1), g(61, -13, 1), g(60, -18)]), ivory, 2, 1.4, 2.7)
    hinge(p, *g(29, -14), 7*k)


claw('_1', (62, 122), (36, 134), (26, 116), (18, 60), 1, -1)
claw('', (148, 122), (178, 135), (188, 116), (197, 42), 1.17, 1)

if __name__ == '__main__':
    order = [f'{n}_{k}' for k in 'bcad' for n in ('thigh', 'foot', 'shin')]
    order += ['coral', 'arm_1', 'arm', 'carapace', 'jaw', 'jaw_1', 'eye_far', 'eye', 'claw_1', 'finger_1', 'wrist_1', 'claw', 'finger', 'wrist']
    rig = publish(root, parts.values(), order)
    if not rig['close']:
        del rig['close']
    try:
        import pose
        pose.write(rig)
    except ModuleNotFoundError:
        pass
    (root/'rig.json').write_text(json.dumps(rig, indent=1)+'\n')
