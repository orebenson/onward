"""The First Being: a kneeling maker of ivory plates whose great hand stands on its fingertips. Eight seals ring the palm,
one for each World boss before it and for the sun and moon. Run through tools/draft.py, then pose.py adds the motion."""
import json, math, re, sys
from pathlib import Path
root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root.parents[1] / 'tools'))
import vec
from vec import Part, cat, poly, circle, ell, tube, sample, S, F, INK, publish

ivory = ('#8b7f98', '#dccfc0', '#fff9ea')
shell = ('#6a5f82', '#a99db0', '#d9cfd4')
night = ('#1b1a40', '#2f4a86', '#6fa0d8')
dusk = ('#15132e', '#29305f', '#50639f')
gold = ('#a65a1e', '#f0ab35', '#ffeb9c')
glow = ('#17768c', '#47dfd2', '#e6fff8')
void = '#141127'
parts = {}


def joint(name, x, y, parent=None):
    parts[name] = p = Part(name, (x, y), parent)
    return p


# ---- halo: eight carved arcs, broken where the seals were taken out ----
HX, HY = 76, 56
p = joint('halo', HX, HY + 20, 'torso')
for i in range(8):
    a, b = math.radians(i*45-86), math.radians(i*45-50)
    arc = lambda r, m=6: [(HX+r*math.cos(a+(b-a)*k/m), HY+r*math.sin(a+(b-a)*k/m)) for k in range(m+1)]
    p.cel(poly(arc(52)+arc(37)[::-1]), gold, 3, 2, 3.4, S(arc(44.5), gold[0], 2.6))
p.cel(circle(HX, HY, 35), dusk, 3, 3, 3)
for r in (28, 21):
    p.ln([(HX+r*math.cos(t*.2), HY+r*math.sin(t*.2)) for t in range(32)], night[2], 2)

# ---- mantle: folds of night cloth that stand on the road ----
p = joint('mantle', 74, 186)
p.cel(cat([(6, 188, 1), (12, 150), (26, 108), (48, 78), (92, 74), (112, 100), (112, 188, 1)]), dusk, 4, 3, 4)
for i in range(6):
    x, t = 6+i*16, 50+i*8
    p.cel(cat([(x, 188, 1), (x+4+i*.6, 150), (t-14+i, 106), (t, 80, 1), (t+12, 88), (x+26, 136), (x+20, 188, 1)]), night if i % 2 else dusk, 4, 3, 3.2)
    p.ln([(t-1, 94), (x+16+i*.4, 134), (x+10, 178)], night[2] if i % 2 else night[1], 2.4)
p.cel(poly([(5, 188), (6, 178), (106, 178), (106, 188)]), gold, 3, 2, 3.2)
for i in range(7):
    p.ln([(13+i*14, 180), (13+i*14, 187)], gold[0], 2.4)

# ---- kneeling leg ----
p = joint('foot', 112, 178)
p.cel(cat([(92, 188, 1), (94, 172), (108, 166), (122, 172), (137, 179), (140, 188, 1)]), ivory, 4, 3, 3.6)
for x in (118, 125, 132):
    p.ln([(x, 178), (x+2, 187)], INK, 2.2)
p.cel(poly([(92, 180), (93, 170), (112, 166), (114, 176)]), gold, 2, 2, 2.8)
p = joint('knee', 74, 158, 'torso')
p.cel(cat([(56, 142), (88, 130), (118, 134), (128, 150), (124, 172, 1), (108, 178, 1), (96, 164), (70, 170)]), night, 4, 3, 3.6)
for k in range(4):
    p.ln([(66+k*9, 144-k*2), (86+k*8, 146), (100+k*7, 162+k)], night[2] if k % 2 else night[0], 2.6)
p.cel(cat([(106, 132, 1), (122, 134), (132, 148), (126, 160, 1), (110, 152)]), ivory, 4, 2, 3.2)
p.ln([(113, 138), (122, 146), (121, 153)], ivory[0], 2.6)

# ---- hollow torso behind four curved ribs ----
p = joint('torso', 78, 160)
p.cel(cat([(54, 84), (84, 72), (110, 84), (116, 112), (106, 146), (84, 160), (62, 150), (50, 116)]), dusk, 4, 3, 3.8)
p.cel(ell(92, 114, 13, 27, 6), glow, 4, 3, 2.6)
for i in range(4):
    y, r = 92+i*16, 30-i*3
    p.cel(cat([(54+i*3, y-4, 1), (76, y+3), (76+r, y-8, 1), (81+r, y+1), (78, y+13), (56+i*3, y+7, 1)]), ivory, 3.4, 2, 3)
    p.ln([(61+i*3, y+3), (77, y+8), (73+r, y)], ivory[0], 2.2)
p.cel(cat([(70, 90, 1), (80, 86), (84, 112), (81, 148, 1), (73, 144)]), gold, 3, 2, 3)
for y in (100, 114, 128):
    p.ln([(74, y), (81, y+2)], gold[0], 2.4)

# ---- antlers of the first tree, behind the mask ----
p = joint('antler', 88, 34, 'head')
for pts, w in [([(90, 38), (74, 22), (50, 16), (30, 2)], [13, 10, 7, 2]), ([(62, 19), (56, 4), (60, -10)], [8, 6, 2]), ([(44, 13), (30, 18), (18, 18)], [7, 5, 2]),
               ([(98, 34), (96, 12), (106, -10)], [12, 9, 2]), ([(97, 14), (84, 0), (84, -12)], [8, 5, 2])]:
    p.cel(tube(pts, w), shell, 2.2, 1.6, 3.2)
# ---- mask ----
p = joint('neck', 82, 88, 'torso')
for i in range(3):
    p.cel(cat([(66-i, 88-i*7, 1), (84, 94-i*7), (104, 86-i*7, 1), (102, 78-i*7, 1), (84, 85-i*7), (68, 79-i*7, 1)]), gold if i == 1 else dusk, 2.4, 2, 2.8)
p = joint('head', 88, 72, 'neck')
p.cel(cat([(72, 38), (90, 24), (110, 28), (120, 46), (124, 60), (116, 78), (104, 90, 1), (88, 78), (74, 62)]), ivory, 4, 3, 3.8)
p.cel(cat([(74, 38, 1), (88, 26), (104, 25), (100, 40), (104, 52, 1), (90, 48), (78, 52, 1)]), shell, 3, 2, 2.8)
for k in range(3):
    p.ln([(79+k*7, 47-k*1.5), (81+k*7, 37-k*2), (87+k*5, 30-k)], shell[0], 2.4)
p.cel(cat([(82, 56, 1), (94, 50), (104, 56, 1), (96, 62)]), glow, 1.6, 1.4, 3)
p.cel(cat([(110, 55, 1), (117, 50), (122, 54, 1), (116, 60)]), glow, 1.4, 1.2, 2.8)
p.cel(cat([(105, 26, 1), (111, 30), (110, 52), (112, 66), (108, 70, 1), (104, 64), (105, 48)]), gold, 2, 1.6, 2.8)
p.ln([(84, 67), (94, 72), (102, 84)], ivory[0], 2.8)
p.ln([(92, 65), (100, 70), (105, 80)], ivory[0], 2.6)
p.ln([(119, 64), (113, 72), (110, 81)], ivory[0], 2.6)

# ---- arm: over the shoulder, up to the elbow and down into the wrist ----
p = joint('arm', 102, 104, 'torso')
p.cel(tube([(102, 104), (124, 92), (146, 70)], [29, 26, 23]), ivory, 5, 3, 3.6)
for k in range(3):
    x, y = 119+k*8, 97-k*8
    p.ln([(x-8, y-9), (x+1, y-1), (x+7, y+9)], shell[0] if k % 2 else INK, 2.6)
p = joint('forearm', 146, 70, 'arm')
p.cel(tube([(146, 70), (163, 62), (180, 77)], [25, 24, 21]), ivory, 5, 3, 3.6)
p.ln([(152, 72), (163, 68), (174, 76)], shell[0], 2.6)
p.ln([(156, 78), (163, 75), (170, 80)], shell[0], 2.4)
p.cel(ell(145, 69, 11, 12, 20), gold, 3, 2, 3.2)
p.cel(ell(145, 69, 5, 6, 20), glow, 1.6, 1.4, 2.6)
p.cel(tube([(165, 77), (180, 68), (194, 73)], [10, 10, 10]), gold, 2.4, 1.8, 3)
p = joint('pauldron', 98, 98, 'torso')
p.cel(cat([(94, 122, 1), (112, 120), (126, 104, 1), (118, 92), (90, 104)]), shell, 3, 2, 3.2)
p.cel(cat([(82, 116, 1), (106, 114), (124, 96, 1), (114, 84), (82, 98)]), gold, 3, 2, 3.2)
p.cel(cat([(72, 108, 1), (74, 90), (90, 78), (110, 78), (121, 90, 1), (102, 104), (84, 111)]), ivory, 4, 3, 3.6)
p.ln([(81, 101), (89, 89), (106, 85)], ivory[0], 2.8)
p.ln([(90, 102), (97, 95), (110, 91)], ivory[0], 2.6)

# ---- the planted hand ----
CX, CY = 179, 107


def wedge(a, r0, r1):
    """A tile of the ring round the palm, with straight sides that leave an even gap to the next."""
    c, s = math.cos(a), math.sin(a)
    put = lambda u, v: (CX+u*c-v*s, CY+u*s+v*c)
    side = lambda u: u*math.tan(math.pi/8)-1.5
    n = 5
    top = [put(r1*math.cos(t), r1*math.sin(t)) for t in [(k/n*2-1)*math.atan2(side(r1), r1) for k in range(n+1)]]
    return poly([put(r0, -side(r0))]+top+[put(r0, side(r0))])


for i, (kx, tx, lift) in enumerate([(156, 146, 0), (171, 166, 4), (187, 187, 5), (202, 208, 1)]):
    f = joint(f'finger_{i}', kx, 134, 'palm')
    f.cel(tube([(kx, 130), ((kx+tx)/2+(tx-kx)*.35, 146-lift), (tx, 166-lift)], [18, 17, 15]), ivory, 4, 2.6, 3.4)
    f.ln([((kx+tx)/2-4, 148-lift), ((kx+tx)/2+5, 148-lift)], INK, 2.6)
    t = joint(f'tip_{i}', tx, 164-lift, f'finger_{i}')
    y = 164-lift
    t.cel(cat([(tx-7.5, y, 1), (tx, y-3), (tx+7.5, y, 1), (tx+8.5, 178), (tx+8, 188, 1), (tx-8, 188, 1), (tx-8.5, 178)]), ivory, 3.4, 2.4, 3.4)
    t.ln([(tx-4.4, 187), (tx-3, 179), (tx+3, 179), (tx+4.4, 187)], shell[0], 2.6)
    t.cel(poly([(tx-9, y+6), (tx-8.6, y-2), (tx+8.6, y-2), (tx+9, y+6)]), gold, 2, 1.8, 2.8)
p = joint('thumb', 152, 112, 'palm')
p.cel(tube([(154, 108), (138, 122), (133, 142)], [19, 16, 12]), ivory, 4, 2.6, 3.4)
p.ln([(135, 120), (141, 125), (145, 131)], INK, 2.2)
p.cel(tube([(128, 135), (134, 137), (140, 139)], [6, 6, 6]), gold, 1.8, 1.4, 2.6)

p = joint('palm', 179, 76, 'forearm')
p.cel(cat([(163, 74), (194, 72), (211, 86), (215, 108), (211, 134), (196, 143), (179, 145), (160, 143), (146, 132), (143, 108), (148, 86)]), ivory, 5, 3, 3.8)
p.cel(circle(CX, CY, 33.4), gold, 2, 1.6, 2.4)
p.fill(circle(CX, CY, 31.4), void)
for i in range(8):
    a = math.radians(i*45)
    p.fill(wedge(a, 15.4, 29.4), dusk[1])

# ---- the seed, a small green world, under a folded husk ----
p = joint('seed', CX, CY, 'palm')
p.cel(circle(CX, CY, 9.6), ('#155f86', '#36a9d6', '#d2f6ff'), 2.4, 1.8, 2.8,
      F(cat([(CX-9, CY-4), (CX-2, CY-9), (CX+1, CY-3), (CX-3, CY+3), (CX-8, CY+3)]), '#58c465')+F(cat([(CX+3, CY-1), (CX+9, CY-3), (CX+8, CY+6), (CX+2, CY+7)]), '#3a9a57'))
p = joint('husk', CX, CY, 'palm')
p.cel(circle(CX, CY, 11.4), gold, 2.4, 1.8, 2.8)
for a in range(0, 360, 120):
    f = vec.Frame((CX, CY), (CX+math.cos(math.radians(a)), CY+math.sin(math.radians(a))))
    p.ln([f(0, 0), f(5, 1), f(9.4, 6)], INK, 2.4)
p = joint('husk_open', CX, CY, 'palm')
p.slot = 'husk'
for a in range(0, 360, 60):
    f = vec.Frame((CX, CY), (CX+math.cos(math.radians(a+30)), CY+math.sin(math.radians(a+30))))
    p.cel(cat([f(9.4, -5, 1), f(14, -5), f(20, 0, 1), f(14, 5), f(9.4, 5, 1), f(10.6, 0)]), gold, 1.8, 1.4, 2.6)

# ---- eight seals ----
SEALS = ['serpent', 'mountain', 'king', 'abyss', 'moon', 'sun', 'colossus', 'watcher']
HUE = dict(colossus=('#9a4a1c', '#f59a2e', '#ffe59a'), serpent=('#0f5a4c', '#23b07e', '#a6f7a0'), mountain=('#3c4a63', '#8fa6bd', '#e6f1f6'),
           king=('#5b2a86', '#9a55cf', '#e5b6ff'), abyss=('#8a2456', '#e04f86', '#ffb8c8'), watcher=('#8d2320', '#ea5a36', '#ffd07a'),
           moon=('#3d4f96', '#86a8ee', '#f0f6ff'), sun=('#b0701a', '#ffd23f', '#fffbd0'))
MARK = {'colossus': lambda x, y: poly([(x, y-6), (x+4.4, y), (x, y+6), (x-4.4, y)]),
        'mountain': lambda x, y: poly([(x-6.4, y+4), (x-1.6, y-5.4), (x+1.4, y-.6), (x+3.2, y-3), (x+6.4, y+4)]),
        'king': lambda x, y: poly([(x-5.4, y+4), (x-5.8, y-3.6), (x-2.4, y), (x, y-5.4), (x+2.4, y), (x+5.8, y-3.6), (x+5.4, y+4)]),
        'abyss': lambda x, y: cat([(x, y-6.4, 1), (x+3, y), (x, y+6.4, 1), (x-3, y)]),
        'moon': lambda x, y: cat([(x+2.4, y-6, 1), (x-5.4, y-1), (x+2.4, y+6, 1), (x-1, y)]),
        'sun': lambda x, y: circle(x, y, 4),
        'watcher': lambda x, y: cat([(x-5.6, y, 1), (x, y-4), (x+5.6, y, 1), (x, y+4)])}
at = {}
for i, name in enumerate(SEALS):
    a = math.radians(45+i*45)
    x, y = CX+23.4*math.cos(a), CY+23.4*math.sin(a)
    at[name] = (x, y)
    p = joint('seal_'+name, round(x, 2), round(y, 2), 'palm')
    p.cel(wedge(a, 14.4, 30.4), HUE[name], 2.4, 1.8, 2)
    if name == 'serpent':
        p.ln([(x-5.4, y+3), (x-1.8, y-3), (x+1.8, y+3), (x+5.4, y-3)], INK, 2.6)
    else:
        p.fill(MARK[name](x, y), INK)
x, y = at['watcher']
p = joint('lens', round(x, 2), round(y, 2), 'palm')
p.slot = 'seal_watcher'
p.cel(wedge(0, 14.4, 30.4), HUE['watcher'], 2.4, 1.8, 2)
p.cel(circle(x, y, 9), gold, 2, 1.8, 3)
p.cel(circle(x, y, 6.6), HUE['watcher'], 1.8, 1.4, 2.2)
p.fill(ell(x, y, 1.9, 5), INK)
p.fill(circle(x-2.4, y-2.6, 1.4), '#fffbea')


# ---- close marks: only the camera's own crops ever show these ----
def raw(p, pts, c, w):
    p.out.append(f'<path d="{vec.line(pts)}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>')


def fine(p):
    # Keep the ordinary outline, then thin every inner line to the camera's own scale.
    rim = [o for o in p.out if 'fill="none"' in o and f'stroke="{INK}"' in o and 'Z"' in o]
    p.out = [o.replace('fill="none"', f'fill="{INK}"') for o in rim] + [re.sub(r'stroke-width="([\d.]+)"', lambda m: f'stroke-width="{float(m[1])*.42:.2f}"', o) for o in p.out]
    x, y = p.pivot
    ring = lambda r, a=0, b=360, sx=1, sy=1, n=24, dx=0, dy=0: [(x+dx+r*sx*math.cos(math.radians(a+(b-a)*k/n)), y+dy+r*sy*math.sin(math.radians(a+(b-a)*k/n))) for k in range(n+1)]
    if p.name.startswith('tip_'):
        # A maker's print: whorls like strata, broken by one glowing fault.
        p.out = [o for o in p.out if shell[0] not in o]
        for k in range(8):
            r = .9+k*1.02
            raw(p, [(x-r*.9, 187.4)]+[(x+r*.9*math.cos(math.radians(a)), 182+r*1.12*math.sin(math.radians(a))) for a in range(180, 361, 15)]+[(x+r*.9, 187.4)], ivory[0] if k % 2 else INK, .5)
        for k in range(9):
            raw(p, [(x-7.6+k*1.9, y-1), (x-7.6+k*1.9, y+5)], gold[0], .5)
        raw(p, [(x-8.4, y+2), (x+8.4, y+2)], gold[2], .4)
        for w, c in ((1.3, INK), (.7, glow[1])):
            raw(p, [(x+7.6, 172), (x+4.6, 174.4), (x+5.2, 177), (x+2.4, 180), (x+3, 183)], c, w)
    elif p.name == 'lens':
        for k in range(20):
            raw(p, ring(7.4, k*18, k*18+.1, n=1)+ring(8.4, k*18, k*18+.1, n=1), gold[0], .5)
        for k in range(44):
            a = k*360/44
            raw(p, ring(2.6+k % 2*.6, a, a+.1, n=1)+ring(5.6, a, a+.1, n=1), [HUE['watcher'][0], HUE['watcher'][2]][k % 2], .34)
        p.cel(ell(x, y, 2, 5.2), ('#0d0a1c', '#241c3e', '#5a4a86'), .5, .4, .5)
        raw(p, [(x-.5, y-4), (x-.8, y), (x-.5, y+4)], '#7a68ae', .3)
        raw(p, [(x+8.4, y-3), (x+5, y-2.2), (x+4.2, y-4.4), (x+2.4, y-3.4)], INK, .8)
        raw(p, [(x+7, y+5), (x+4.4, y+3.4), (x+3.4, y+5)], INK, .7)
        p.fill(ell(x-2.8, y-2.8, 1.5, 1, -40), '#fffbea')
    elif p.name == 'palm':
        # A star chart is cut into the bed of the palm: rings of ticks and lines from seal to seal.
        for r in (12.4, 13.6, 30.2):
            raw(p, [(CX+r*math.cos(t*.1), CY+r*math.sin(t*.1)) for t in range(64)], dusk[2], .4)
        for k in range(96):
            a = k*math.tau/96
            raw(p, [(CX+q*math.cos(a), CY+q*math.sin(a)) for q in (14.2, 14.9+k % 3*.5)], dusk[2], .34)
            raw(p, [(CX+q*math.cos(a), CY+q*math.sin(a)) for q in (29.6, 28.6-k % 3*.6)], dusk[2], .34)
            raw(p, [(CX+q*math.cos(a), CY+q*math.sin(a)) for q in (32, 33)], gold[0], .4)
        for k in range(8):
            for d in (1, 2, 3):
                raw(p, [(CX+22.5*math.cos(q*math.tau/8), CY+22.5*math.sin(q*math.tau/8)) for q in (k, k+d)], night[1], .5)
    elif p.name.startswith('seal_'):
        a = math.atan2(y-CY, x-CX)
        for k in range(9):
            t = a+(k-4)*.075
            raw(p, [(CX+q*math.cos(t), CY+q*math.sin(t)) for q in (15.6, 17.2)], HUE[p.name[5:]][0], .4)
            raw(p, [(CX+q*math.cos(t), CY+q*math.sin(t)) for q in (28, 29.6)], HUE[p.name[5:]][0], .4)
    elif p.name == 'husk':
        for k in range(48):
            t = k*math.tau/48
            raw(p, [(x+q*math.cos(t), y+q*math.sin(t)) for q in (9, 10.6)], gold[0], .4)
    elif p.name == 'husk_open':
        for a in range(30, 390, 60):
            f = vec.Frame((x, y), (x+math.cos(math.radians(a)), y+math.sin(math.radians(a))))
            for t in (-3.4, -1.7, 0, 1.7, 3.4):
                raw(p, [f(11, t), f(14, t*.95), f(18.4-abs(t)*.8, t*.4)], gold[0], .4)
    elif p.name == 'seed':
        for k in range(-5, 6):
            raw(p, [(x-9*math.cos(k*.24), y+k*1.6), (x-3, y+k*1.6+.9), (x+3, y+k*1.6), (x+9*math.cos(k*.24), y+k*1.6+.6)], '#1d739b' if k % 2 else '#b9ecf7', .4)
        for cx, cy, w, h, c in [(-4.4, -3, 3.4, 3, '#2f8a4a'), (5, 2.6, 2.4, 2.6, '#23713f')]:
            for k in range(3):
                q = 1-k*.3
                raw(p, [(x+cx+w*q*math.cos(t*.42), y+cy+h*q*math.sin(t*.42)) for t in range(16)], c, .5)
        p.cel(cat([(x, y+5, 1), (x-1.4, y), (x-.6, y-5), (x+.5, y-5), (x+1.3, y)]), ('#7a4a1c', '#d6943c', '#ffe08a'), .5, .4, .5)
        for s in (-1, 1):
            p.cel(cat([(x, y-4, 1), (x+s*2.6, y-7), (x+s*5, y-5.6, 1), (x+s*2.6, y-3.4)]), ('#2f8a4a', '#7ddf6a', '#e6ffb0'), .5, .4, .5)
        p.fill(ell(x-5.4, y-5.4, 1.4, .9, -45), '#f4ffff')


order = ['halo', 'mantle', 'foot', 'knee', 'torso', 'neck', 'antler', 'head', 'arm', 'thumb', *(f'{k}_{i}' for i in range(4) for k in ('finger', 'tip')),
         'forearm', 'palm', 'seed', 'husk', *('seal_'+n for n in SEALS), 'pauldron']
rig_file = root / 'rig.json'
if not rig_file.exists():
    rig_file.write_text('{"id":"first_being"}')
rig = publish(root, list(parts.values()), order, ['tip_2', 'tip_3', 'finger_3', 'palm', 'lens', *('seal_'+n for n in SEALS[:-1]), 'seed', 'husk', 'husk_open'], fine)
rig.update(enemy='big', combat=dict(family='first_being', chapter='W9', height=104, unlock=36500, scale=1, style='slam', health=1.8, power=1.8,
                                    speed=1, windup=1.3, recovery=.75, cooldown=1.25, frontExtent=128),
           points=dict(fingers=[208, 186], lens=[202.4, 115], seed=[CX, 116]))
rig['colossal'] = [dict(at=1, point='fingers', pattern='touch', label='GROUNDED FINGERTIPS'),
                   dict(at=.65, point='lens', pattern='focus', label='BROKEN SEAL', swap=dict(seal_watcher='lens')),
                   dict(at=.3, point='seed', pattern='creation', label='SEED OF THE WORLD', swap=dict(seal_watcher='lens', husk='husk_open'))]
rig_file.write_text(json.dumps(rig, indent=2)+'\n')
sys.path.insert(0, str(Path(__file__).parent))
if (Path(__file__).parent / 'pose.py').exists():
    import pose  # noqa: F401
