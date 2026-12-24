"""Draws Lantern Eel and writes its parts and poses. Set CHROMIUM for a system browser."""
import json, math, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root.parents[1]/'tools'), str(root/'source')]
from vec import INK, F, Part, S, cat, circle, ell, publish, sample, tube

skin = ('#1c5ba6', '#3fa3e0', '#b4efff')
band = ('#40309a', '#7163d8', '#c3b8ff')
belly = ('#9cc0d2', '#e8f8f2', '#ffffff')
web = ('#17698a', '#38b9c4', '#a6f5e4')
ray = ('#a53a68', '#ff7d8c', '#ffd3c4')
bone = ('#b3a9b8', '#f4ecdc', '#ffffff')
gum = ('#5c1d52', '#a83a72', '#f08aa0')
glow = ('#ef9a1f', '#ffdc4f', '#fffbd6')
dark = ('#3f2a10', '#7a4a16', '#a56a22')
GROUND = 188  # the belly's level underside
parts = {}


def part(name, x, y, parent=None):
    p = parts[name] = Part(name, (x, y), parent)
    return p


def at(line, q):
    i = max(0, min(len(line)-1.001, q*(len(line)-1)))
    k = int(i)
    return tuple(a+(b-a)*(i-k) for a, b in zip(line[k], line[k+1]))


def edges(c, wide):
    """Upper and lower edge of a body length. The lower edge is on the right of the direction of travel."""
    L, R = [], []
    for i, (x, y) in enumerate(c):
        (u, v), (s, t) = c[max(0, i-1)], c[min(len(c)-1, i+1)]
        m, r = math.dist((u, v), (s, t)), wide(i/(len(c)-1))/2
        L.append((x+(t-v)/m*r, y-(s-u)/m*r))
        R.append((x-(t-v)/m*r, y+(s-u)/m*r))
    return L, R


def muscle(top, low, n, lean=.05, under=0):
    """Chevrons of muscle folded along the flank, over a pale belly strip when under is set."""
    P = lambda u, v: tuple(a+(b-a)*v for a, b in zip(at(top, u), at(low, u)))
    end = 1-under
    V = lambda u: [P(u-lean, -.1), P(u-lean*.2, end*.2), P(u+lean, end*.45), P(u-lean*.2, end*.75), P(u-lean, end+.04)]
    out = ''
    for k in range(-1, n+1):
        a, b, pal = k/n, (k+1)/n, (skin, band)[k % 2]
        q, w = V(a), V(b+.02)
        out += F(cat([(*z, 1) for z in q+w[::-1]]), pal[1])
        out += F(cat([(*z, 1) for z in (q[2], q[3], P(a-lean, 1.1), P(b-lean, 1.1), w[3], w[2])]), pal[0])
        out += F(cat([(*z, 1) for z in (P(a-lean, -.1), P(b-lean, -.1), P(b-lean*.2, end*.26), P(a-lean*.2, end*.26))]), pal[2])
    for k in range(n+1):
        out += S(V(k/n), INK, 2.3)
    if under:
        Q = [P(k/20, end) for k in range(21)]
        out += F(cat([(*z, 1) for z in Q+[P(1-k/20, 1.2) for k in range(21)]]), belly[1])
        out += F(cat([(*z, 1) for z in [P(k/20, 1-under*.32) for k in range(21)]+[P(1-k/20, 1.2) for k in range(21)]]), belly[0])
        out += S(Q, INK, 2.3)
        for k in range(n):
            u = (k+.5)/n
            out += S([P(u, end), P(u-.012, end+under*.5), P(u, 1.06)], INK, 2.1)
    return out


def organ(p, x, y, a, b, rot=0, pal=glow, ink=2.4):
    p.cel(ell(x, y, a, b, rot), pal, 1.6, 1.3, ink)


# ---- Fins: each ray is a joint with its own clear web. The web shows the ray behind it ----
def fin(name, rays, foot, w=5.4, clear=.78):
    for i, (base, bend, tip, parent) in enumerate(rays):
        p = part(name+(f'_{i}' if i else ''), *base, parent)
        prev = rays[i-1][:3] if i else foot
        mix = lambda q, k: tuple(a+(b-a)*k for a, b in zip(q[0], q[1]))
        R, Q = sample([base, bend, tip], 8), sample(list(prev), 8)
        E = lambda u, v: mix((at(R, v), at(Q, v)), u)
        sag = [E(1.05, .86), E(.8, .76), E(.5, .7), E(.2, .8)]
        d = cat([(*base, 1), E(0, .5), (*E(0, .93), 1), *sag[::-1], (*E(1.05, .5), 1), (*prev[0], 1)])
        p.out.append(f'<g opacity="{clear}">')
        p.cel(d, web, 2, 1.6, 0, F(cat([(*E(-.1, .62), 1), E(.5, .5), (*E(1.2, .62), 1), (*E(1.2, 1.2), 1), (*E(-.1, 1.2), 1)]), web[0])
              + F(cat([(*E(.5, .12), 1), E(.3, .32), (*E(.5, .5), 1), E(.72, .32)]), web[2]))
        p.out.append('</g>')
        p.out.append(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>')
        p.cel(tube([base, bend, tip], [w, w*.85, w*.5]), ray, 1.5, 1.2, 2.5)
        p.cel(circle(*base, w*.78), bone, 1.6, 1.2, 2.5)


# ---- Tail: tapers up behind the belly into a leaf fan ----
TAIL = [(36, 168), (18, 160), (13, 143), (20, 128)]
W = (27, 20, 15, 11)
for i, (a, b) in enumerate(zip(TAIL, TAIL[1:])):
    p = part('tail'+(f'_{i}' if i else ''), *a, ('belly', 'tail', 'tail_1')[i])
    p.cel(tube([a, b], [W[i], W[i+1]]), (skin, band, skin)[i], 3.4, 2.4, 3.3)
    dx, dy = b[0]-a[0], b[1]-a[1]
    n = math.hypot(dx, dy)
    x, y, r = a[0]+dx*.62, a[1]+dy*.62, (W[i]+W[i+1])/4-1
    p.ln([(x-dy/n*r-dx/n*3, y+dx/n*r-dy/n*3), (x+dx/n*3, y+dy/n*3), (x+dy/n*r-dx/n*3, y-dx/n*r-dy/n*3)], INK, 2.3)
fin('fan', [((21, 127), (17, 113), (4, 99), 'tail_2'), ((22, 126), (25, 110), (22, 92), 'tail_2'), ((23, 127), (35, 116), (42, 100), 'tail_2')],
    ((19, 128), (9, 122), (-3, 116)), 4.6)

# ---- Belly: the planted length. It runs to the right and turns up under the next bend ----
p = part('belly', 104, 170)
top = sample([(16, 166), (32, 151), (60, 150), (100, 151), (140, 150), (166, 142), (178, 128), (192, 126)], 8)
low = sample([(18, 172), (28, 184), (50, GROUND), (84, GROUND), (118, GROUND), (152, GROUND), (182, 184), (201, 160)], 8)
d = cat([(16, 168), (22, 156), (36, 149), (60, 147), (110, 147), (146, 144), (166, 132), (182, 126), (196, 136), (201, 156), (195, 175), (184, 185), (172, GROUND, 1), (38, GROUND, 1), (26, 184), (18, 176)])
p.cel(d, skin, 0, 0, 3.7, muscle(top, low, 11, .02, .3))

# ---- Loop: the spine doubles back to the left over the belly, then rises ----
p = part('loop', 176, 146, 'belly')
c = sample([(182, 148), (168, 135), (142, 130), (112, 133), (82, 132), (60, 120), (56, 102)], 10)
L, R = edges(c, lambda u: 37-3*u)
d = cat([(196, 148), *R[5:-1:6], (*R[-1], 1), (*L[-1], 1), *L[-6:4:-6], (178, 162)])
p.cel(d, skin, 0, 0, 3.7, muscle(R, L, 10, -.03))
for u in (.2, .36, .52):
    x, y = at(c, u)
    organ(p, x, y+1, 5.6, 4.6)

# ---- Neck: three lapped lengths, pale throat plates to the front ----
NECK = sample([(58, 124), (54, 100), (62, 78), (82, 62), (108, 56)], 12)
WIDE = lambda u: 38-5*u


def neck(name, a, b, n, parent):
    c = [at(NECK, a+(b-a)*k/12) for k in range(13)]
    p = part(name, *c[2], parent)
    L, R = edges(c, lambda u: WIDE(a+(b-a)*u))
    (x, y), (u, v) = c[0], c[1]
    m = math.dist((x, y), (u, v))
    lip = (x+(x-u)/m*7, y+(y-v)/m*7)
    back = [(q[0]+(c[0][0]-c[2][0])*1.1, q[1]+(c[0][1]-c[2][1])*1.1) for q in (L[0], R[0])]
    p.cel(cat([(*L[0], 1), *L[3:-1:3], (*L[-1], 1), (*R[-1], 1), *R[-4:0:-3], (*R[0], 1), lip]), skin, 0, 0, 3.7,
          muscle([back[0]]+L, [back[1]]+R, n, .06, .36))


for args in (('neck', 0, .46, 3, 'loop'), ('neck_1', .32, .74, 3, 'neck'), ('neck_2', .6, 1, 3, 'neck_1')):
    neck(*args)

# ---- Sail along the outside of the neck, and the near paddle over the bend ----
fin('sail', [((38, 112), (24, 112), (8, 100), 'neck'), ((37, 97), (22, 90), (8, 74), 'neck'), ((42, 81), (29, 70), (18, 50), 'neck_1'),
             ((53, 66), (44, 50), (37, 28), 'neck_1'), ((70, 53), (65, 36), (62, 14), 'neck_2'), ((89, 44), (90, 28), (90, 10), 'neck_2')],
    ((44, 124), (34, 126), (22, 122)))
fin('paddle', [((74, 116), (90, 134), (92, 158), 'loop'), ((76, 114), (100, 126), (114, 146), 'loop'), ((77, 111), (104, 113), (126, 126), 'loop')],
    ((71, 118), (72, 138), (66, 158)), 5.6, .84)

# ---- Jaw: needles stand outside the lip ----
p = part('jaw', 116, 74, 'head')
def needle(p, x, y, h, w=3.6, lean=0):
    p.cel(cat([(x-w, y, 1), (x+w, y, 1), (x+w*.6+lean*.5, y-h*.5), (x+lean, y-h, 1), (x-w*.6+lean*.5, y-h*.5)]), bone, 1.6, 1.1, 2.3)


p.cel(cat([(112, 70), (124, 70), (138, 84), (160, 88), (182, 80, 1), (176, 92), (150, 100), (126, 92)]), gum, 2.4, 2, 2.8)
for x, y, h in ((149, 92, 14), (164, 90, 18)):
    needle(p, x, y, h, 3.4)
p.cel(cat([(104, 72), (112, 74), (124, 86), (142, 95), (162, 94), (178, 86), (190, 74, 1), (193, 88), (184, 102), (164, 112), (138, 111), (116, 101), (104, 87)]), skin, 4, 2.6, 3.7,
      F(cat([(100, 92, 1), (120, 98), (140, 106), (164, 107), (196, 92, 1), (196, 120, 1), (110, 120, 1)]), belly[1])
      + F(cat([(100, 98, 1), (120, 104), (142, 111), (196, 104, 1), (196, 120, 1), (110, 120, 1)]), belly[0])
      + S([(100, 91), (120, 98), (140, 105.5), (164, 106), (192, 93)], INK, 2.3)
      + ''.join(S([(x, y), (x-2, y+9)], INK, 2.1) for x, y in ((124, 100), (138, 105), (152, 107), (166, 106), (178, 101))))
needle(p, 180, 88, 25, 4.2, 2)

# ---- Head ----
p = part('head', 108, 60, 'neck_2')
p.cel(cat([(116, 74), (150, 62), (176, 62), (160, 74), (138, 80), (122, 84)]), gum, 2, 1.8, 2.8)
for x, y, h, w in ((172, 63, 20, 3.8), (159, 65, 16, 3.4), (146, 69, 13, 3.2)):
    needle(p, x, y, -h, w)
p.cel(cat([(84, 64), (88, 46), (100, 34), (118, 27), (138, 28), (156, 37), (170, 48), (182, 59), (180, 68, 1), (160, 67), (142, 73), (126, 84, 1), (108, 92), (92, 84)]), skin, 4, 3, 3.8,
      F(cat([(80, 30, 1), (98, 32), (110, 44), (112, 60), (106, 78), (108, 96, 1), (80, 96, 1)]), band[1])
      + F(cat([(80, 70, 1), (108, 72), (108, 96, 1), (80, 96, 1)]), band[0]))
p.cel(cat([(120, 82, 1), (136, 70), (158, 60), (181, 58, 1), (181, 68, 1), (160, 67), (142, 73), (127, 84, 1)]), belly, 2.6, 1.6, 2.5)
# Gill plates lap back from the cheek. Each keeps a dark lamp socket.
GILLS = ((90, 62), (100, 63.5), (110, 65))
for i, (x, y) in enumerate(GILLS):
    p.cel(cat([(x-3, y-17, 1), (x+5, y-15), (x+8, y), (x+4, y+16), (x-3, y+17, 1), (x-7, y)]), band if i % 2 else skin, 2, 1.8, 2.6)
    p.cel(cat([(x-.5, y-12), (x+3.5, y), (x-.5, y+12), (x-3.5, y)]), dark, 0, 0, 2)
for pts in ([(110, 30), (122, 27), (126, 36), (114, 40)], [(124, 26), (140, 27), (142, 36), (128, 36)], [(146, 34), (160, 41), (158, 49), (146, 42)]):
    p.cel(cat([(*q, 1) for q in pts]), band, 2, 1.8, 2.5)
p.cel(circle(136, 51, 12.4), bone, 2.4, 1.8, 3)
p.cel(circle(137, 51, 8.4), ('#0f7f78', '#2ccfa4', '#d2ffe0'), 2, 1.6, 2.4)
p.fill(ell(138.5, 51, 3, 6.6), INK)
p.fill(circle(134, 47, 2.6), '#ffffff')
p.cel(cat([(118, 44, 1), (128, 36), (142, 36), (154, 49, 1), (142, 43), (130, 43)]), band, 2, 1.6, 2.8)
p.fill(ell(171, 56, 3.2, 2, 35), INK)

# ---- Lamps: they shrink into their sockets when dark and swell when the light passes ----
for i, (x, y) in enumerate(GILLS):
    q = part('gill'+(f'_{i}' if i else ''), x, y, 'head')
    q.cel(cat([(x-.5, y-13), (x+4.6, y), (x-.5, y+13), (x-4.6, y)]), glow, 1.4, 1.4, 2.2)

# ---- Stalk and lantern: three spine lengths hang the lamp ahead of the jaw ----
ROD = sample([(124, 33), (129, 10), (152, 0), (178, 4), (193, 22)], 12)
J = (0, .3, .66, 1)
for i in range(3):
    c = [at(ROD, J[i]+(J[i+1]-J[i])*k/8) for k in range(9)]
    p = part('stalk'+(f'_{i}' if i else ''), *c[0], ('head', 'stalk', 'stalk_1')[i])
    p.cel(tube(c[::4], [(10, 8.4, 7.2)[i], (8.4, 7.2, 6)[i]]), (ray, band, ray)[i], 2, 1.6, 2.9)
    for q in (.35, .7):
        (x, y), (u, v) = at(c, q), at(c, q+.1)
        m, r = math.dist((x, y), (u, v)), (4.4, 3.7, 3.1)[i]
        p.ln([(x+(v-y)/m*r, y-(u-x)/m*r), (x-(v-y)/m*r, y+(u-x)/m*r)], INK, 2.1)
for name, q, bone_ in (('bead', .33, 'stalk_1'), ('bead_1', .68, 'stalk_2')):
    x, y = at(ROD, q)
    organ(part(name, x, y, bone_), x, y, 5.6, 5.6)
p = part('lantern', *ROD[-1], 'stalk_2')
for x, tip in ((186, (180, 58)), (194, (194, 64)), (202, (207, 58))):  # trailing filaments
    p.cel(tube([(x, 44), ((x+tip[0])/2+(x-194)*.3, 52), tip], [5, 4, 2]), ray, 1.2, 1, 2.3)
p.cel(circle(194, 37, 14), dark, 3, 2.4, 3.4)
p = part('lamp', 194, 37, 'lantern')
p.cel(circle(194, 37, 11), glow, 3.4, 2.6, 2.6)
p.fill(cat([(194, 28.5, 1), (196, 35), (202, 37, 1), (196, 39), (194, 45.5, 1), (192, 39), (186, 37, 1), (192, 35)]), glow[2])
p = part('cap', 193, 22, 'lantern')
p.cel(cat([(187, 19), (193, 16), (200, 19), (208, 31, 1), (203, 42, 1), (200, 30), (194, 27), (188, 30), (185, 42, 1), (180, 31, 1)]), bone, 2, 1.6, 2.8)

if __name__ == '__main__':
    line = lambda n, k: [n+(f'_{i}' if i else '') for i in range(k)]
    order = [*line('fan', 3)[::-1], *line('tail', 3)[::-1], 'belly', *line('sail', 6)[::-1], 'loop', 'neck', 'neck_1', 'neck_2', *line('paddle', 3)[::-1],
             'jaw', 'stalk', 'head', *line('gill', 3), 'stalk_1', 'stalk_2', 'bead', 'bead_1', 'lantern', 'lamp', 'cap']
    rig = publish(root, parts.values(), order)
    if not rig['close']:
        del rig['close']
    import pose
    pose.write(rig)
    (root/'rig.json').write_text(json.dumps(rig, indent=1)+'\n')
