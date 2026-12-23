"""Draws Dune Serpent and writes its parts and poses. Set CHROMIUM for a system browser."""
import json, math, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root.parents[1]/'tools'), str(root/'source')]
from vec import INK, F, Part, S, cat, circle, ell, poly, publish, sample, tube

sand = ('#c9742a', '#f4b23c', '#ffe08a')
rust = ('#74301f', '#b5532a', '#ea9145')
cream = ('#c79c7c', '#f6e0b4', '#fffbe6')
web = ('#6c1c46', '#b32f4d', '#f47a5c')
shade = ('#3c183f', '#6c2348', '#a53d55')
lips = ('#a8522a', '#e08a3e', '#ffc676')
bone = ('#c4a58c', '#f7ead0', '#ffffff')
flesh = ('#8c2247', '#e0506f', '#ffb3a8')
venom = ('#0f7f78', '#2ccfa4', '#d2ffe0')
ruby = ('#a3153f', '#f03c5c', '#ffb0a0')
PIT = '#2a1428'
GROUND = 188  # the coil's level underside
parts = {}


def part(name, x, y, parent=None):
    p = parts[name] = Part(name, (x, y), parent)
    return p


def at(line, q):
    i = max(0, min(len(line)-1.001, q*(len(line)-1)))
    k = int(i)
    return tuple(a+(b-a)*(i-k) for a, b in zip(line[k], line[k+1]))


def scales(top, low, n, split, lap, saddle=3, belly=cream):
    """Lapped back plates above broad belly plates between two edges. lap bends each free edge toward the tail."""
    P = lambda u, v: tuple(a+(b-a)*v for a, b in zip(at(top, u), at(low, u)))
    out = ''
    for k in range(n):
        a, b = k/n, (k+1)/n
        pal = rust if saddle and k % saddle == saddle-1 else sand
        plate = cat([(*P(a, -.1), 1), (*P(b+.02, -.1), 1), (*P(b+.02, split), 1), P(a+lap*.3, split*1.04), P(a-lap, split*.62), P(a-lap*.5, split*.25)])
        lit = cat([(*P(a+(b-a)*.3, .07), 1), (*P(b, .07), 1), (*P(b, split*.42), 1), P(a+(b-a)*.25, split*.5)])
        out += F(plate, pal[1])+F(cat([(*P(a-lap, split*.5), 1), (*P(b, split*.66), 1), (*P(b, split*1.1), 1), (*P(a-lap, split*1.1), 1)]), pal[0])
        out += F(lit, pal[2])+S([P(a, -.1), P(a-lap*.5, split*.25), P(a-lap, split*.62), P(a+lap*.3, split*1.02)], INK, 2.3)
    out += F(cat([(*at(P0 := [P(k/20, split) for k in range(21)], 0), 1), *P0[1:-1], (*P0[-1], 1), (*P(1, 1.2), 1), *[P(1-k/10, 1.2) for k in range(1, 10)], (*P(0, 1.2), 1)]), belly[1])
    out += F(cat([(*P(0, split+(1-split)*.72), 1), *[P(k/10, split+(1-split)*.72) for k in range(1, 10)], (*P(1, split+(1-split)*.72), 1),
                  (*P(1, 1.2), 1), *[P(1-k/10, 1.2) for k in range(1, 10)], (*P(0, 1.2), 1)]), belly[0])
    out += S(P0, INK, 2.3)
    for k in range(1, n):
        out += S([P(k/n+lap*.3, split), P(k/n-lap*.2, (split+1)/2), P(k/n+lap*.1, 1.05)], INK, 2.2)
    return out


# ---- Tail: ringed lengths ending in a hooked bone stinger ----
TAIL = [(28, 152), (15, 137), (14, 119), (25, 106)]
for i, (a, b) in enumerate(zip(TAIL, TAIL[1:])):
    p = part('tail'+(f'_{i}' if i else ''), *a, ('coil', 'tail', 'tail_1')[i])
    w = (19, 15, 11.5, 8)
    p.cel(tube([a, b], [w[i], w[i+1]]), (sand, rust, sand)[i], 3, 2, 3.2)
    dx, dy = b[0]-a[0], b[1]-a[1]
    n = math.hypot(dx, dy)
    for q in (.3, .75):
        r = (w[i]+(w[i+1]-w[i])*q)/2-1
        x, y = a[0]+dx*q, a[1]+dy*q
        p.ln([(x-dy/n*r, y+dx/n*r), (x-dx/n*3, y-dy/n*3), (x+dy/n*r, y-dx/n*r)], INK, 2.2)
p = part('tail_3', *TAIL[3], 'tail_2')
p.cel(cat([(18, 108, 1), (17, 96), (25, 84), (42, 76, 1), (36, 88), (35, 98), (32, 111, 1)]), bone, 2.8, 2, 3.2)
p.cel(cat([(16, 107), (25, 101), (35, 106), (33, 114), (24, 113), (17, 113)]), rust, 2, 1.6, 2.8)

# ---- Lower loop: the planted root ----
p = part('coil', 104, 164)
top = sample([(6, 164), (18, 141), (44, 144), (74, 156), (106, 160), (140, 155), (168, 142), (192, 143), (201, 164)], 8)
low = sample([(8, 168), (14, 180), (30, GROUND), (68, GROUND), (106, GROUND), (144, GROUND), (180, GROUND), (195, 179), (200, 168)], 8)
d = cat([(6, 164), (18, 141), (44, 136), (106, 140), (168, 134), (192, 142), (201, 162), (196, 178), (188, 186), (178, GROUND, 1), (31, GROUND, 1), (20, 186), (11, 178)])
p.cel(d, sand, 0, 0, 3.6, scales(top, low, 11, .7, .035))

# ---- Upper loop: far rim, the pit the neck rises from, then the near side ----
p = part('rim', 104, 142, 'coil')
top = sample([(40, 130), (58, 116), (104, 110), (150, 116), (168, 130)], 10)
low = sample([(50, 142), (66, 130), (104, 125), (142, 130), (158, 142)], 10)
p.cel(cat([(38, 138), (46, 121), (72, 112), (104, 109), (138, 112), (162, 121), (170, 138), (150, 154), (104, 158), (58, 154)]), rust, 0, 0, 3.4,
      scales(top, low, 9, .8, -.03, 0, rust)+F(cat([(52, 142), (70, 130), (104, 125), (140, 130), (156, 142), (140, 158), (70, 158)]), PIT))

p = part('loop', 104, 150, 'coil')
top = sample([(35, 140), (46, 125), (62, 133), (84, 141), (106, 143), (128, 140), (148, 132), (162, 124), (174, 140)], 8)
low = sample([(36, 144), (44, 155), (62, 162), (84, 165.5), (106, 166), (128, 165.5), (148, 162), (166, 155), (174, 144)], 8)
p.cel(cat([(35, 141), (46, 125), (62, 133), (84, 141), (106, 143), (128, 140), (148, 132), (162, 124), (174, 140), (166, 155), (148, 162), (106, 166), (62, 162), (44, 155)]),
      sand, 0, 0, 3.6, scales(top, low, 9, .62, .04))

# ---- Neck: three lapped lengths, belly plates to the front ----
NECK = sample([(112, 154), (99, 134), (92, 110), (97, 86), (110, 68)], 12)
WIDE = lambda u: 42-13*u


def neck(name, a, b, n, parent):
    c = [at(NECK, a+(b-a)*k/12) for k in range(13)]
    p = part(name, *c[2], parent)
    L, R = [], []
    for i, (x, y) in enumerate(c):
        (u, v), (s, t) = c[max(0, i-1)], c[min(12, i+1)]
        m, r = math.dist((u, v), (s, t)), WIDE(a+(b-a)*i/12)/2
        L.append((x+(t-v)/m*r, y-(s-u)/m*r))
        R.append((x-(t-v)/m*r, y+(s-u)/m*r))
    # The free lower edge is one broad scute that laps over the length below.
    (x, y), (u, v) = c[0], c[1]
    m = math.dist((x, y), (u, v))
    lip = (x+(x-u)/m*7, y+(y-v)/m*7)
    def P(u, v):  # runs on past the lower edge, so the marks reach the lip
        k = min(0, u)*12
        return tuple(g+(h-g)*v+k*(e-d) for g, h, d, e in zip(at(L, max(0, u)), at(R, max(0, u)), c[0], c[1]))

    inside = F(tube(c, [WIDE(a)+30, WIDE(b)+30]), cream[1])
    inside += F(poly([P(k/12, .84) for k in range(-0, 13)]+[P(1-k/12, 1.3) for k in range(13)]), cream[0])
    for k in range(n):
        q, w = k/n, (k+1)/n
        inside += F(cat([(*P(q, -.2), 1), (*P(w, -.2), 1), (*P(w, .3), 1), P(q+.02, .36), P(q-.1, .16)]), (sand, rust)[k % 2][1])
        inside += F(cat([(*P(q+.09, .06), 1), (*P(w-.05, .06), 1), (*P(w-.05, .2), 1), (*P(q+.09, .2), 1)]), (sand, rust)[k % 2][2])
        if k:
            inside += S([P(q, -.1), P(q-.1, .16), P(q+.02, .34), P(q-.13, .66), P(q, 1.1)], INK, 2.4)
    inside += S([P(k/6, .33) for k in range(-1, 7)], INK, 2.4)
    p.cel(cat([(*L[0], 1), *L[3:-1:3], (*L[-1], 1), (*R[-1], 1), *R[-4:0:-3], (*R[0], 1), lip]), sand, 0, 0, 3.6, inside)


neck('neck', 0, .44, 3, 'coil')
neck('neck_1', .3, .74, 3, 'neck')
neck('neck_2', .6, 1, 3, 'neck_1')


# ---- Hood: every rib is a joint carrying its own web, tucked under the rib below ----
def hood(name, ribs, foot, pal, spar, w):
    for i, (base, bend, tip, parent) in enumerate(ribs):
        p = part(name+(f'_{i}' if i else ''), *base, parent)
        prev = ribs[i-1][:3] if i else foot
        mix = lambda q, k: tuple(a+(b-a)*k for a, b in zip(q[0], q[1]))
        R, Q = sample([base, bend, tip], 8), sample(list(prev), 8)
        E = lambda u, v: mix((at(R, v), at(Q, v)), u)
        sag = [E(1.12, .88), E(.8, .8), E(.5, .77), E(.2, .84)]
        d = cat([(*base, 1), E(0, .5), (*E(0, .92), 1), *sag[::-1], (*E(1.12, .5), 1), (*prev[0], 1)])
        glow = F(cat([(*E(-.1, .72), 1), E(.5, .58), (*E(1.2, .72), 1), (*E(1.2, 1.2), 1), (*E(-.1, 1.2), 1)]), pal[0])
        glow += F(cat([(*E(.45, .16), 1), E(.3, .38), (*E(.45, .56), 1), E(.68, .38)]), pal[2])
        p.cel(d, pal, 2.4, 1.8, 3.3, glow)
        p.cel(tube([base, bend, tip], [w, w*.85, w*.4]), spar, 1.8, 1.3, 2.7)
        p.cel(circle(*base, w*.62), spar, 1.6, 1.2, 2.5)


hood('hood', [((90, 118), (66, 118), (45, 122), 'neck_1'), ((88, 107), (58, 99), (35, 94), 'neck_1'), ((90, 95), (62, 79), (38, 62), 'neck_1'),
              ((96, 83), (74, 60), (54, 36), 'neck_2'), ((103, 74), (92, 48), (80, 20), 'neck_2')],
     ((93, 126), (82, 134), (68, 137)), web, bone, 7.4)
hood('veil', [((106, 112), (128, 118), (150, 128), 'neck_1'), ((106, 98), (130, 102), (156, 108), 'neck_1')],
     ((108, 124), (116, 132), (126, 140)), shade, rust, 6.4)

# ---- Mouth ----
p = part('tongue', 138, 97, 'jaw')
p.cel(cat([(134, 93), (150, 97), (166, 97), (180, 90), (194, 88, 1), (185, 95), (195, 101, 1), (181, 99), (166, 104), (148, 104)]), venom, 1.8, 1.4, 2.6)

p = part('jaw', 121, 89, 'head')
for x, y, h in ((172, 110, 13), (160, 109, 8)):
    p.cel(cat([(x-4, y+2, 1), (x+4, y+1, 1), (x+2.4, y-h, 1)]), bone, 1.4, 1, 2.2)
p.cel(cat([(112, 84), (124, 82), (134, 94), (152, 104), (178, 104, 1), (178, 113), (164, 121), (142, 119), (122, 108), (111, 96)]), lips, 3.4, 2, 3.5)
p.cel(cat([(116, 86), (125, 84), (136, 96), (154, 105), (172, 107, 1), (158, 111), (138, 107), (122, 98)]), flesh, 2, 1.8, 2.6)
for x, y in ((138, 109), (156, 113)):
    p.ln([(x, y), (x-3, y+7)], INK, 2.3)

p = part('gland', 113, 88, 'head')
p.cel(cat([(105, 84), (118, 82), (129, 92), (131, 104), (122, 113), (109, 110), (102, 98)]), venom, (4, 5), 3, 3.4)
p.ln([(112, 90), (112, 99), (118, 107)], venom[0], 2.6)
p.fill(ell(121, 96, 3, 5, -25), venom[2])

# ---- Head ----
def horn(name, dx, dy, pal):
    p = part(name, 119+dx, 50+dy, 'head')
    q = [(x+dx, y+dy) for x, y in ((121, 53), (115, 38), (101, 28), (82, 27))]
    p.cel(tube(q, [16, 13.5, 9.5, 2.4]), pal, 3, 2.2, 3.3)
    c = sample(q, 10)
    for k in (7, 14):
        (x, y), (u, v) = c[k], c[k+1]
        m, r = math.dist((x, y), (u, v)), 6.6-k*.12
        p.ln([(x+(v-y)/m*r, y-(u-x)/m*r), (x+(u-x)/m*3, y+(v-y)/m*3), (x-(v-y)/m*r, y+(u-x)/m*r)], INK, 2.3)


horn('horn_far', 19, -5, shade)
p = part('head', 108, 72, 'neck_2')
p.cel(cat([(120, 80), (160, 76), (178, 82), (150, 92), (128, 96)]), flesh, 2, 1.6, 2.8)
for x, y, h, w in ((172, 83, 19, 4.6), (156, 85, 25, 5.4)):  # folding fangs in gum sheaths
    p.cel(cat([(x-w, y-3, 1), (x+w, y-4, 1), (x+w*.7, y+h*.5), (x-w*.5, y+h, 1), (x-w*.7, y+h*.5)]), bone, 1.8, 1.4, 2.6)
    p.cel(cat([(x-w-2, y-5), (x+w+2, y-6), (x+w+1, y+3, 1), (x, y+1), (x-w-1, y+5, 1)]), flesh, 1.4, 1.2, 2.3)
p.cel(cat([(98, 74), (100, 58), (114, 47), (134, 45), (156, 52), (176, 62), (187, 73), (186, 84, 1), (164, 83), (144, 87), (128, 96, 1), (110, 92)]), sand, 3.6, 3, 3.7)
p.cel(cat([(118, 87, 1), (138, 79), (162, 75), (187, 74, 1), (186, 84, 1), (164, 83), (144, 87), (128, 96, 1)]), lips, 2.8, 2, 2.7)
for x, y in ((143, 78), (166, 76)):
    p.ln([(x+2, y), (x-4, y+9)], INK, 2.2)
for x, y in ((150, 50), (134, 45), (117, 46)):  # crown plates lap back from the snout
    p.cel(cat([(x-10, y+6, 1), (x-3, y-3), (x+11, y-1, 1), (x+15, y+7), (x+3, y+12, 1), (x-6, y+11)]), rust, 2.4, 2, 2.8)
for x, y in ((106, 66), (113, 77)):  # cheek plates
    p.cel(cat([(x-7, y-6, 1), (x+3, y-7), (x+9, y+1, 1), (x+3, y+8), (x-5, y+7, 1)]), rust, 2, 1.8, 2.6)
p.cel(cat([(122, 66, 1), (134, 58), (148, 61), (157, 70, 1), (147, 77), (131, 76)]), ruby, 2.4, 2, 3.2)
p.fill(cat([(142, 59, 1), (145.5, 68), (140, 78, 1), (136.5, 68)]), INK)
p.fill(circle(133, 66, 2.6), '#ffffff')
p.cel(cat([(116, 63, 1), (129, 52), (148, 55), (164, 68, 1), (149, 63), (133, 61)]), rust, 2, 1.5, 2.9)
p.fill(ell(176, 69, 3.4, 2.2, 30), INK)
horn('horn', 0, 0, bone)

if __name__ == '__main__':
    line = lambda n, k: [n+(f'_{i}' if i else '') for i in range(k)]
    order = [*line('tail', 4)[::-1], 'coil', 'rim', 'neck', 'loop', *line('veil', 2)[::-1], *line('hood', 5)[::-1], 'neck_1', 'neck_2',
             'horn_far', 'tongue', 'jaw', 'gland', 'head', 'horn']
    rig = publish(root, parts.values(), order)
    if not rig['close']:
        del rig['close']
    import pose
    pose.write(rig)
    (root/'rig.json').write_text(json.dumps(rig, indent=1)+'\n')
