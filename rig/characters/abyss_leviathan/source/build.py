"""Draws Abyss Leviathan and writes its parts and poses. Set CHROMIUM for a system browser."""
import json, math, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root.parents[1]/'tools'), str(root/'source')]
from vec import INK, F, Part, S, cat, circle, ell, poly, publish, sample, tube

hide = ('#4a1a4e', '#8a2f6f', '#cf5f94')
band = ('#34123f', '#632257', '#a03f7c')
pale = ('#c98aa6', '#f6cfd2', '#fff3ea')
web = ('#126a7c', '#2bb3ae', '#9af0d2')
far_web = ('#0f3f5a', '#1c6a7f', '#4aa9a6')
spar = ('#3a1546', '#74285f', '#d06c9a')
coral = ('#b3263c', '#f2573f', '#ffb27a')
far_coral = ('#6d1a3c', '#a5323f', '#d9634f')
flesh = ('#5a1236', '#a52848', '#e8656a')
# Alpha in the fill: gums, mouth and scenery show through the teeth.
glass = ('#6fd6e8c8', '#b8f4f6b8', '#ffffffe0')
glow = ('#9bd32a', '#eaff5c', '#ffffff')
PIT = '#260a26'
GROUND = 188  # the straight underside of the chest and the tail pad
parts = {}


def part(name, x, y, parent=None):
    p = parts[name] = Part(name, (x, y), parent)
    return p


def at(row, q):
    i = max(0, min(len(row)-1.001, q*(len(row)-1)))
    k = int(i)
    return tuple(a+(b-a)*(i-k) for a, b in zip(row[k], row[k+1]))


def light(p, x, y, r=4.2):
    """A light organ: a lens seated in a dark cup."""
    p.fill(circle(x, y, r+1.8), INK)
    p.cel(circle(x, y, r), glow, 1.6, 1.4, 0)


def trunk(p, line, widths, n, lamps=(), split=.64, lap=.05, lip=0):
    """A length of eel body: chevron muscle bands on the back, a pleated pale belly and light organs on the seam."""
    c = sample(line, 10)
    m = len(c)-1
    top, low = [], []
    for i, (x, y) in enumerate(c):
        (u, v), (s, t) = c[max(0, i-1)], c[min(m, i+1)]
        d, q = math.dist((u, v), (s, t)), i/m*(len(widths)-1)
        k = min(len(widths)-2, int(q))
        r = (widths[k]+(widths[k+1]-widths[k])*(q-k))/2
        top.append((x+(t-v)/d*r, y-(s-u)/d*r))
        low.append((x-(t-v)/d*r, y+(s-u)/d*r))

    def P(u, v):
        x, y = tuple(a+(b-a)*v for a, b in zip(at(top, u), at(low, u)))
        e = u if u < 0 else max(0, u-1)
        g, h = (c[0], c[1]) if u < 0 else (c[-2], c[-1])
        return x+(h[0]-g[0])*e*m, y+(h[1]-g[1])*e*m

    back = lambda a: [P(a, -.1), P(a+lap*.9, .16), P(a+lap*1.6, .34), P(a+lap*.4, .52), P(a, split)]
    out = F(poly([P(k/20, v) for k in range(-2, 23) for v in (-.2,)]+[P(k/20, 1.2) for k in range(22, -3, -1)]), pale[1])
    out += F(poly([P(k/20, .86) for k in range(-2, 23)]+[P(k/20, 1.2) for k in range(22, -3, -1)]), pale[0])
    for k in range(-1, n+1):
        a, b = k/n, (k+1)/n
        pal = (hide, band)[k % 2]
        out += F(poly(back(a)+back(b)[::-1]), pal[1])
        out += F(poly([P(a+lap, .1), P(b+lap, .1), P(b+lap*1.6, .3), P(a+lap*1.6, .3)]), pal[2])
        out += F(poly([P(a+lap*.4, .5), P(b+lap*.4, .5), P(b, split), P(a, split)]), pal[0])
    for k in range(0, n+1):
        out += S(back(k/n), INK, 2.3)
        if k % 2:
            out += S([P(k/n, split), P(k/n-lap*.5, .82), P(k/n, 1.1)], INK, 2.3)
    out += S([P(k/20, split) for k in range(-2, 23)], INK, 2.4)
    flat = lambda q: (q[0], min(q[1], GROUND))
    a, b = c[0], c[1]
    d = math.dist(a, b)
    start = [(a[0]-(b[0]-a[0])/d*lip, a[1]-(b[1]-a[1])/d*lip)] if lip else []
    p.cel(poly([flat(q) for q in top+low[::-1]+start]), hide, 0, 0, 3.6, out)
    for u in lamps:
        light(p, *P(u, split))


def fan(p, roots, tips, pal, w=4.2, dip=.8, rays=spar, ink=3.1):
    """A real fin: tapering rays with webbing slung between their tips."""
    mix = lambda a, b, k: tuple(s+(t-s)*k for s, t in zip(a, b))
    edge = [(*tips[0], 1)]
    for r, s, t, u in zip(roots, roots[1:], tips, tips[1:]):
        edge += [mix(mix(r, s, .5), mix(t, u, .5), dip), (*u, 1)]
    d = cat([(*roots[0], 1), *edge, (*roots[-1], 1)])
    rim = [mix(r, t, .66) for r, t in zip(roots, tips)]
    inner = [mix(r, t, .36) for r, t in zip(roots, tips)]
    inside = F(poly([*tips, *rim[::-1]]), pal[0])+F(poly([*rim, *inner[::-1]]), pal[2])
    p.cel(d, pal, 0, 0, ink, inside)
    for r, t in zip(roots, tips):
        p.cel(tube([r, mix(r, t, .5), mix(r, t, .97)], [w, w*.85, w*.4]), rays, 1.3, 1, 2)


def frill(p, a, b, w, pal, bow=0):
    """One gill plume: a fleshy stalk with rows of soft filaments swept toward its tip, like a frilled shark crossed with an axolotl."""
    L = math.dist(a, b)
    u = ((b[0]-a[0])/L, (b[1]-a[1])/L)
    f = lambda s, t: (a[0]+u[0]*s*L-u[1]*(t+bow*math.sin(s*3.14)), a[1]+u[1]*s*L+u[0]*(t+bow*math.sin(s*3.14)))
    for q, r in ((.74, .7), (.44, 1), (.14, .85)):
        for side in (-1, 1):
            p.cel(tube([f(q-.06, 0), f(q+.1, side*w*.36*r), f(q+.34, side*w*.56*r)], [8, 9.5, 5.5]), pal, 1.8, 1.6, 2.4)
    p.cel(tube([f(-.05, 0), f(.5, 0), f(1.08, 0)], [11, 9.5, 6]), (pal[1], pal[2], '#ffe3b8' if pal is coral else pal[2]), 2, 1.4, 2.6)


# ---- Tail: a planted pad with a raised fluke ----
p = part('fluke', 12, 176, 'pad')
fan(p, [(14, 170), (12, 173), (10, 176), (9, 179)], [(6, 122), (-10, 132), (-17, 152), (-18, 174)], web)
p = part('pad', 24, 174)
trunk(p, [(4, 180), (18, 178), (30, 166), (33, 154)], [14, 25, 28, 27], 3)

# ---- Spine: an arch of three lengths from the tail pad to the chest ----
HUMP = [(32, 164), (40, 128), (74, 118), (98, 156)]
p = part('crest', 30, 131, 'hump')
fan(p, [(27, 146), (32, 130), (42, 118)], [(4, 116), (6, 94), (22, 76)], web)
p = part('crest_1', 62, 112, 'hump_1')
fan(p, [(44, 116), (56, 108), (70, 107), (82, 114)], [(30, 74), (50, 62), (72, 64), (90, 78)], web)
p = part('hump', *HUMP[0], 'pad')
trunk(p, [(31, 170), (32, 150), (39, 130), (50, 119)], [27, 29, 32, 33], 4, (.42,), lip=4)
p = part('hump_1', *HUMP[1], 'hump')
trunk(p, [(36, 134), (46, 121), (62, 114), (78, 121), (86, 132)], [31, 33, 35, 37, 38], 4, (.3, .7), lip=3)
p = part('hump_2', *HUMP[2], 'hump_1')
trunk(p, [(72, 116), (84, 130), (92, 148), (102, 166)], [36, 38, 40, 42], 4, (.55,), lip=3)

# ---- Chest: the second planted span, curling up into the neck ----
p = part('chest', 126, 164)
trunk(p, [(84, 172), (104, 168), (128, 164), (144, 148), (143, 126)], [38, 44, 50, 52, 46], 7, (.68,), lip=6)
p = part('neck', 144, 140, 'chest')
trunk(p, [(145, 146), (139, 126), (130, 106), (128, 84)], [47, 46, 43, 38], 4, (.4,), lip=5)

# ---- Side fins ----
p = part('fin_far', 158, 146, 'chest')
fan(p, [(156, 138), (158, 147), (156, 155)], [(206, 138), (209, 162), (188, 183)], far_web, 6, .84, rays=band)
p = part('fin', 130, 150, 'chest')
fan(p, [(134, 138), (128, 143), (127, 150), (132, 157)], [(82, 122), (64, 146), (74, 170), (106, 184)], web, 6.4, .84)
p.cel(cat([(148, 144), (138, 134), (122, 133), (112, 134, 1), (118, 141, 1), (106, 146, 1), (117, 151, 1), (110, 159, 1), (124, 158, 1), (126, 168, 1), (138, 163), (147, 154)]), hide, 3.4, 2.6, 3.1,
      S([(124, 141), (136, 143), (140, 150)], hide[2], 3)+S([(122, 151), (133, 153), (136, 159)], INK, 2.4))


# ---- Gill frills, rooted behind the jaw ----
FRILL = [((122, 80), (70, 46), 28), ((122, 91), (58, 80), 28), ((124, 101), (66, 112), 26)]
for i, (a, b, w) in enumerate(FRILL):
    p = part('gill'+(f'_{i}' if i else ''), *a, 'head')
    frill(p, a, b, w, coral, (-5, -2, 4)[i])
p = part('gill_far', 128, 60, 'head')
frill(p, (136, 58), (98, 20), 26, far_coral, -4)

# ---- Jaws ----
def tooth(p, x, y, dx, dy, w):
    """A hollow glass fang with its pulp showing at the root."""
    L = math.hypot(dx, dy)
    u, v = dx/L, dy/L
    f = lambda s, t, *c: (x+u*s*L-v*t, y+v*s*L+u*t, *c)
    p.cel(cat([f(0, -w/2, 1), f(.5, -w*.42-1.4), f(1, 0, 1), f(.5, w*.34-1.4), f(0, w/2, 1)]), glass, 1.8, 1.4, 2.3)
    p.fill(cat([f(0, -w*.22, 1), f(.42, -1), f(0, w*.22, 1)]), '#e0708a')


p = part('barbel', 196, 122, 'jaw')
p.ln([(196, 120), (204, 134), (199, 148)], INK, 6.4)
p.ln([(196, 120), (204, 134), (199, 148)], hide[2], 2.6)
light(p, 198, 153, 5.6)
p = part('jaw', 136, 92, 'head')
p.fill(cat([(130, 84), (150, 80), (182, 84), (200, 104, 1), (170, 116), (140, 108)]), PIT)
for x, y, h, w in ((166, 104, 18, 8), (182, 107, 24, 9)):
    tooth(p, x, y, 2, -h, w)
p.cel(cat([(124, 86), (136, 84), (150, 100), (172, 108), (196, 108), (210, 100, 1), (218, 106), (212, 120), (192, 128), (162, 125), (138, 114), (124, 100)]), hide, 0, 0, 3.6,
      F(cat([(120, 104, 1), (150, 113), (182, 118), (222, 112, 1), (222, 140, 1), (120, 140, 1)]), pale[1])
      + F(cat([(130, 116, 1), (160, 121), (190, 123), (222, 116, 1), (222, 140, 1), (120, 140, 1)]), pale[0])
      + F(cat([(134, 86, 1), (150, 100), (172, 108), (196, 108, 1), (190, 113), (168, 112), (146, 104), (132, 92, 1)]), hide[2])
      + S([(120, 101), (138, 109), (162, 116), (186, 117), (220, 111)], INK, 2.3)
      + ''.join(S([(x, y), (x-4, y+14)], INK, 2.1) for x, y in ((152, 113), (166, 116), (180, 117), (194, 116))))
tooth(p, 203, 107, 7, -45, 10)
p = part('head', 128, 86, 'neck')
p.cel(cat([(130, 84), (160, 76), (206, 74, 1), (200, 84), (170, 90), (140, 98)]), flesh, 2, 1.8, 2.8)
for x, y, h, w in ((156, 82, 20, 8), (174, 80, 26, 9), (192, 78, 16, 7)):
    tooth(p, x, y, -2, h, w)
p.cel(cat([(110, 92), (108, 70), (120, 52), (142, 42), (168, 43), (192, 53), (210, 66), (213, 78, 1), (190, 79), (164, 82), (146, 90), (136, 104), (120, 104)]), hide, 0, 0, 3.7,
      F(cat([(112, 62), (124, 46), (144, 38), (176, 40), (200, 54, 1), (176, 52), (148, 50), (126, 58), (114, 74, 1)]), hide[2])
      + F(cat([(150, 82, 1), (172, 72), (198, 68), (220, 72, 1), (220, 90, 1), (150, 94, 1)]), pale[1])
      + F(cat([(150, 88, 1), (172, 78), (198, 75), (220, 77, 1), (220, 90, 1), (150, 94, 1)]), pale[0])
      + S([(144, 90), (156, 78), (176, 71), (198, 68), (216, 71)], INK, 2.4)
      + S([(172, 72), (171, 84)], INK, 2)+S([(186, 70), (186, 82)], INK, 2))
# Overlapping gill cover, hinge and skull plates.
for x, pal in ((113, band), (122, hide), (131, band)):
    p.cel(cat([(x-3, 62, 1), (x+8, 64), (x+14, 80), (x+7, 98), (x-3, 107, 1), (x-2, 94), (x+2, 80), (x-1, 70)]), pal, 2.6, 2.2, 2.8)
for x, y in ((150, 44), (134, 49)):
    p.cel(cat([(x-9, y+9, 1), (x-6, y-2), (x+8, y-6, 1), (x+14, y+2), (x+6, y+10, 1)]), band, 2.2, 1.8, 2.7)
# Eye: a huge deep-water lens under a hooked brow, with a searchlight organ below it.
p.fill(cat([(148, 62), (160, 52), (178, 54), (187, 64, 1), (178, 74), (160, 76)]), INK)
p.cel(cat([(153, 63), (162, 57), (175, 58), (182, 65, 1), (174, 71), (161, 72)]), ('#1c8fa0', '#5fe8dc', '#e8fff4'), 2, 1.6, 0)
p.fill(ell(171, 66, 2.8, 6), INK)
p.fill(circle(163, 64, 2.3), '#ffffff')
p.cel(cat([(140, 54, 1), (154, 44), (174, 47), (196, 66, 1), (182, 63), (162, 57)]), band, 2.2, 1.8, 2.9)
p.cel(cat([(146, 78, 1), (156, 77), (164, 80, 1), (155, 84)]), glow, 1.4, 1.2, 2.4)
p.fill(ell(203, 65, 3, 2, 35), INK)


ORDER = ['fluke', 'crest', 'crest_1', 'pad', 'hump_2', 'hump', 'hump_1', 'fin_far', 'gill_far', 'chest', 'neck', 'barbel', 'jaw',
         'gill_2', 'gill_1', 'gill', 'head', 'fin']
if __name__ == '__main__':
    rig = publish(root, parts.values(), ORDER)
    if not rig['close']:
        del rig['close']
    if (root/'source'/'pose.py').exists():
        import pose
        pose.write(rig, HUMP)
    (root/'rig.json').write_text(json.dumps(rig, indent=1)+'\n')
