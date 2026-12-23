"""Draws Tempest Hydra and writes its parts and poses. Set CHROMIUM for a system browser."""
import json, math, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root.parents[1]/'tools'), str(root/'source')]
from vec import INK, F, Part, S, cat, circle, ell, poly, publish, sample, tube

storm = ('#232a5e', '#3d4f96', '#7d9ade')
dusk = ('#1b1f47', '#2e3a75', '#5a72b8')
thunder = ('#35265f', '#5f4596', '#a184d8')
gloom = ('#271b4a', '#463274', '#7a5fb4')
cloud = ('#8189b4', '#c3cbe6', '#ffffff')
billow = ('#a6aed2', '#c3cbe6', '#dfe5f6')  # the same cloud with quieter shadows, for the small lobes
far_cloud = ('#565c86', '#8790b6', '#b9c1dc')
fork = ('#0d5a68', '#1f9ba3', '#86ebdb')
deep = ('#0a4152', '#15707f', '#4cbcb8')
belly = ('#c7a878', '#f3e3b4', '#fffbe8')
bolt = ('#e88a1c', '#ffd23a', '#fff8bd')
far = ('#171a3c', '#28305f', '#46568f')
plate = ('#3a4c90', '#6c8bd6', '#b6cdf6')
scute = '#d3bd8c'  # close to the belly tone, so the seams stay quiet at phone size
bone = ('#b7a58e', '#f1e6cc', '#ffffff')
flesh = ('#5a1440', '#a82f5c', '#ee7486')
PIT = '#24103a'
SOLE = 188  # the straight underside of all four paws
parts = {}


def part(name, x, y, parent=None):
    p = parts[name] = Part(name, (x, y), parent)
    return p


def at(row, q):
    i = max(0, min(len(row)-1.001, q*(len(row)-1)))
    k = int(i)
    return tuple(a+(b-a)*(i-k) for a, b in zip(row[k], row[k+1]))


def length(p, line, widths, n, pals, edge, split=.66, lip=0, start=0):
    """A length of neck or tail: scale bands over a pale scuted belly. Thunder bands billow like cloud, fork bands break in a zigzag."""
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

    g = .5/n
    if edge == 'bolt':
        back = lambda a: [P(a-g*1.1, -.1), P(a+g*.8, .34), P(a-g*.2, split)]
    else:
        back = lambda a: [P(a-g*.8, -.1), P(a+g*.2, .12), P(a+g*.6, .34), P(a+g*.3, .54), P(a-g*.4, split)]
    out = F(poly([P(k/20, -.2) for k in range(-2, 23)]+[P(k/20, 1.2) for k in range(22, -3, -1)]), belly[1])
    out += F(poly([P(k/20, .87) for k in range(-2, 23)]+[P(k/20, 1.2) for k in range(22, -3, -1)]), belly[0])
    for k in range(-1, n+1):
        a, b = k/n, (k+1)/n
        pal = pals[(k+start) % len(pals)]
        out += F(poly(back(a)+back(b)[::-1]), pal[1])
    # One lit ridge and one shaded flank run the whole length.
    out += F(poly([P(k/20, .1) for k in range(-2, 23)]+[P(k/20, .25) for k in range(22, -3, -1)]), pals[0][2])
    out += F(poly([P(k/20, .54) for k in range(-2, 23)]+[P(k/20, split) for k in range(22, -3, -1)]), pals[0][0])
    for k in range(1, n):
        out += S(back(k/n), INK, 2.3) if edge != 'bolt' else f'<path d="{poly(back(k/n))[:-1]}" fill="none" stroke="{INK}" stroke-width="2.3" stroke-linejoin="round"/>'
        out += S([P(k/n, split), P(k/n-g*.4, .84), P(k/n, 1.1)], scute, 2.4)
    out += S([P(k/20, split) for k in range(-2, 23)], INK, 2.4)
    a, b = c[0], c[1]
    d = math.dist(a, b)
    tip = [(a[0]-(b[0]-a[0])/d*lip, a[1]-(b[1]-a[1])/d*lip)] if lip else []
    p.cel(poly(top+low[::-1]+tip), pals[0], 0, 0, 3.6, out)


def fit(names, k, about, shift=(0, 0)):
    """Shrink a finished head toward a point and move it, with its pivots."""
    a, b = about[0]*(1-k)+shift[0], about[1]*(1-k)+shift[1]
    for n in names:
        p = parts[n]
        p.out = [f'<g transform="translate({a:.3f} {b:.3f}) scale({k})">', *p.out, '</g>']
        p.pivot = (round(p.pivot[0]*k+a, 1), round(p.pivot[1]*k+b, 1))


def spark(p, pts, pal=bolt, ink=2.8, s=1.8):
    """A solid lightning bolt with a lit edge."""
    p.cel(poly(pts), pal, s, s*.8, ink)


def zag(a, b, w, kink=.5):
    """A bolt from a broad root to a sharp tip, broken once."""
    L = math.dist(a, b)
    u, v = (b[0]-a[0])/L, (b[1]-a[1])/L
    f = lambda s, t: (a[0]+u*s*L-v*t*w, a[1]+v*s*L+u*t*w)
    return [f(0, -.5), f(kink-.04, -.72), f(kink-.1, -.22), f(1, 0), f(kink+.02, .62), f(kink+.08, .12), f(0, .5)]


def wedge(p, x, y, dx, dy, w, pal=bone):
    L = math.hypot(dx, dy)
    u, v = dx/L, dy/L
    f = lambda s, t, *c: (x+u*s*L-v*t, y+v*s*L+u*t, *c)
    p.cel(cat([f(0, -w/2, 1), f(.55, -w*.42), f(1, 0, 1), f(.5, w*.34), f(0, w/2, 1)]), pal, 1.6, 1.2, 2.3)


# ---- Tail: a lash that ends in a forked bolt ----
p = part('prong', 2, 96, 'tail_1')
spark(p, zag((-1, 100), (-18, 58), 15, .5), ink=3)
spark(p, zag((3, 102), (14, 40), 19, .52), ink=3.1)
p = part('tail_1', 8, 126, 'tail')
length(p, [(2, 92), (2, 108), (8, 124), (18, 136)], [14, 18, 22, 25], 3, (storm, dusk), 'cloud')
p = part('tail', 34, 144, 'trunk')
length(p, [(6, 122), (16, 135), (32, 143), (48, 142)], [22, 27, 34, 38], 3, (dusk, storm), 'cloud', lip=4)

# ---- Legs: every chain starts at a planted paw ----
LEGS = {  # hip, knee, ankle
    'hind': ((40, 146), (51, 160), (31, 175)), 'back': ((70, 148), (79, 161), (64, 175)),
    'fore': ((100, 148), (89, 162), (97, 175)), 'front': ((124, 148), (136, 161), (130, 175)),
}
for k, (hip, knee, ankle) in LEGS.items():
    near = k in ('hind', 'fore')
    x, y = ankle
    skin, claw = (storm, bolt) if near else (far, ('#8a5a2a', '#c79a3c', '#e8cf86'))
    p = part('foot_'+k, x, y)
    for cx in (x+2, x+9):
        p.cel(cat([(cx-5, 178, 1), (cx+2, 176), (cx+5, SOLE, 1), (cx-5, SOLE, 1)]), claw, 1.6, 1.6, 2.5)
    p.cel(cat([(x-11, SOLE, 1), (x-11, 178), (x-7, y-7), (x+4, y-7), (x+11, 173), (x+12, 180, 1), (x+4, 180, 1), (x-2, 182, 1), (x-3, SOLE, 1)]), skin, 2.4, 2.2, 3.1)
    p = part('shin_'+k, *ankle, 'foot_'+k)
    p.cel(tube([knee, ankle], [22, 17]), skin, 3, 2.4, 3.1)
    p = part('thigh_'+k, *knee, 'shin_'+k)
    if k == 'hind':
        p.cel(cat([(20, 148), (26, 130), (43, 126), (60, 137), (66, 154), (59, 169), (44, 168), (27, 163)]), storm, 5, 3.2, 3.4)
        # Three scutes lap down the haunch, all swept the same way.
        for x, y in ((40, 158), (38, 145), (36, 132)):
            p.cel(cat([(x-15, y-2, 1), (x-2, y-8), (x+19, y-3, 1), (x+17, y+8), (x+2, y+3), (x-14, y+9, 1)]), plate, (2, 3), 2, 2.8)
    elif k == 'fore':
        p.cel(cat([(82, 146), (89, 132), (107, 131), (117, 145), (111, 160), (97, 171), (82, 168), (79, 156)]), storm, 4.6, 3, 3.4)
        for x, y in ((97, 160), (98, 147), (98, 134)):
            p.cel(cat([(x-16, y-2, 1), (x-1, y-8), (x+18, y-3, 1), (x+16, y+8), (x+1, y+3), (x-15, y+9, 1)]), plate, (2, 3), 2, 2.8)
    else:
        p.cel(tube([hip, knee], [32, 24]), skin, 4, 3, 3.1)

# ---- Trunk: both necks leave the same deep chest ----
p = part('trunk', 100, 148, 'thigh_fore')
body = cat([(20, 146), (30, 128), (54, 119), (86, 116), (114, 118), (132, 130), (138, 146), (130, 160), (106, 168), (72, 167), (42, 165), (24, 158)])
inside = F(cat([(98, 172, 1), (112, 157), (142, 134, 1), (160, 180, 1), (98, 180, 1)]), belly[1])
inside += S([(98, 172), (112, 157), (142, 134)], INK, 2.4)
p.cel(body, storm, 5, 4, 3.7, inside)
# A saddle plate closes the gap between the two neck roots and the haunch.
for x, y in ((66, 130),):
    p.cel(cat([(x-15, y-6, 1), (x-6, y-14), (x+11, y-12, 1), (x+8, y), (x+10, y+9, 1), (x-6, y+10)]), dusk, (3, 4), 2.8, 2.8)

# ---- Fork: the lightning head, slim and quick, on the far neck ----
FORK = [(74, 136), (59, 104), (53, 72), (63, 43)]
p = part('barb', 52, 114, 'fork')
spark(p, zag((54, 118), (20, 94), 18), ink=3)
p = part('barb_1', 45, 81, 'fork_1')
spark(p, zag((47, 84), (12, 62), 17), ink=3)
p = part('fork', *FORK[0], 'trunk')
length(p, [(86, 154), (71, 130), (61, 110), (55, 88)], [46, 42, 38, 35], 4, (fork, deep), 'bolt')
p = part('fork_1', *FORK[1], 'fork')
length(p, [(60, 106), (54, 88), (52, 70), (57, 54)], [36, 35, 33, 31], 3, (fork, deep), 'bolt', lip=4)
p = part('fork_2', *FORK[2], 'fork_1')
length(p, [(52, 74), (55, 58), (67, 42), (88, 33)], [33, 32, 30, 28], 3, (deep, fork), 'bolt', lip=4)
p = part('horn_far', 98, 20, 'fork_head')
spark(p, zag((100, 22), (76, -16), 12), ('#a8641c', '#d9a638', '#f3dc8c'))
p = part('fork_jaw', 98, 48, 'fork_head')
p.fill(cat([(92, 38), (120, 38), (158, 42), (152, 54), (118, 58), (98, 54)]), PIT)
p.cel(tube([(100, 52), (124, 53), (156, 50)], [9, 10, 7]), flesh, 0, 0, 0)
p.cel(cat([(90, 40), (102, 50), (124, 56), (150, 56), (163, 50, 1), (162, 58), (146, 66), (120, 67), (98, 60), (88, 50)]), fork, 0, 0, 3.4,
      F(cat([(84, 54, 1), (112, 60), (140, 61), (170, 54, 1), (170, 74, 1), (84, 74, 1)]), belly[1])
      + S([(84, 54), (112, 60), (140, 61), (166, 55)], INK, 2.2)
      + S([(122, 62), (119, 70)], scute, 2.4))
p = part('fork_head', 92, 38, 'fork_2')
for x, y, h, w in ((136, 42, 12, 10), (164, 42, 21, 10)):
    wedge(p, x, y, -2, h, w)
p.cel(cat([(82, 48), (78, 32), (86, 18), (104, 12), (124, 17), (146, 24), (168, 30), (178, 40), (174, 51, 1), (166, 45), (144, 44), (122, 44), (110, 50), (100, 60), (88, 58)]), fork, 3, 0, 3.6,
      F(cat([(84, 22), (104, 12), (126, 16), (172, 30, 1), (150, 31), (122, 27), (100, 24), (84, 34, 1)]), fork[2])
      + F(cat([(110, 50, 1), (122, 39), (146, 38), (182, 42, 1), (182, 56, 1), (110, 56, 1)]), belly[1])
      + S([(108, 48), (122, 38), (146, 37), (180, 41)], INK, 2.3))
# Cheek plates break like a bolt where the jaw is hinged.
p.cel(poly([(78, 26), (95, 28), (106, 46), (104, 62), (86, 58), (78, 44)]), deep, 2.8, 0, 2.8)
p.fill(poly([(106, 32), (120, 22), (140, 32), (130, 38), (114, 38)]), INK)
p.cel(cat([(110, 32), (120, 26), (134, 32, 1), (126, 36), (115, 36)]), bolt, 1.2, 1.2, 0)
p.fill(ell(123, 31, 1.8, 5), INK)
p.cel(poly([(94, 22), (116, 17), (146, 32), (124, 28), (104, 31)]), deep, 0, 0, 2.7)
p.fill(ell(166, 35, 3, 1.8, 25), INK)
p = part('horn', 92, 22, 'fork_head')
spark(p, zag((98, 27), (46, 14), 14, .5), ink=3)
spark(p, zag((103, 21), (62, -10), 15, .5), ink=3)
fit(['horn_far', 'fork_jaw', 'fork_head', 'horn'], .97, (92, 38), (-5, -2))

# ---- Anvil: the thunder head, blunt and heavy, on the near neck ----
ANVIL = [(108, 144), (97, 118), (118, 95), (146, 106)]
p = part('anvil', *ANVIL[0], 'trunk')
length(p, [(116, 160), (105, 144), (97, 126), (99, 108)], [54, 52, 49, 46], 3, (thunder, gloom), 'cloud')
p = part('anvil_1', *ANVIL[1], 'anvil')
length(p, [(97, 124), (100, 106), (112, 95), (128, 94)], [49, 47, 45, 43], 3, (gloom, thunder), 'cloud', lip=4)
p = part('anvil_2', *ANVIL[2], 'anvil_1')
length(p, [(110, 95), (124, 92), (138, 98), (152, 110)], [45, 43, 42, 42], 2, (gloom, thunder), 'cloud', lip=4)
p = part('anvil_jaw', 144, 118, 'anvil_head')
p.fill(cat([(138, 104), (170, 104), (212, 108), (208, 124), (170, 130), (146, 124)]), PIT)
p.cel(tube([(148, 121), (176, 126), (206, 121)], [10, 12, 9]), flesh, 0, 0, 0)
p.cel(cat([(134, 110), (148, 118), (170, 126), (194, 126), (212, 118, 1), (220, 126), (214, 141), (192, 148), (162, 145), (142, 134), (132, 122)]), thunder, 0, 0, 3.6,
      F(cat([(126, 128, 1), (156, 135), (188, 138), (226, 128, 1), (226, 160, 1), (126, 160, 1)]), belly[1])
      + F(cat([(130, 138, 1), (160, 141), (190, 143), (226, 136, 1), (226, 160, 1), (126, 160, 1)]), belly[0])
      + S([(126, 125), (156, 134), (188, 137), (224, 128)], INK, 2.4)
      + ''.join(S([(x, 138), (x-4, 152)], scute, 2.6) for x in (168, 192)))
p = part('anvil_head', 138, 102, 'anvil_2')
for x, y, h, w in ((174, 111, 20, 17),):
    wedge(p, x, y, -1, h, w)
p.cel(cat([(128, 122), (122, 100), (130, 84), (154, 76), (186, 80), (208, 86), (220, 97), (219, 115, 1), (204, 115), (180, 113), (162, 117), (150, 128), (138, 130)]), thunder, 3, 0, 3.7,
      F(cat([(160, 120, 1), (178, 106), (204, 107), (226, 107, 1), (226, 124, 1), (160, 124, 1)]), belly[1])
      + S([(156, 120), (178, 106), (204, 107), (224, 107)], INK, 2.4))
p.cel(cat([(196, 90, 1), (206, 82), (218, 90), (221, 102, 1), (208, 102)]), gloom, 2.2, 0, 2.7)
p.fill(ell(212, 97, 3.4, 2.2, 20), INK)
p.fill(poly([(156, 98), (168, 88), (192, 96), (184, 104), (164, 105)]), INK)
p.cel(cat([(162, 98), (170, 93), (186, 97, 1), (180, 101), (167, 102)]), bolt, 1.2, 1.2, 0)
p.fill(ell(175, 97, 1.9, 4.8), INK)
# Underbite tusk, outside the lip.
p = part('tusk', 206, 124, 'anvil_jaw')
wedge(p, 205, 127, 7, -34, 12)
p = part('mane_far', 130, 92, 'anvil_head')
p.cel(cat([(102, 86), (104, 70), (118, 62), (134, 66), (140, 80), (128, 92), (112, 94)]), far_cloud, 4, 2.6, 3)
# The crown is an anvil cloud: a flat top over billows that hang along the brow.
p = part('crown', 146, 88, 'anvil_head')
p.cel(cat([(118, 78), (134, 74), (150, 76), (168, 74), (186, 76), (190, 86), (178, 90), (170, 96), (158, 90), (146, 96), (134, 92), (122, 92)]), billow, (3, 6), 0, 3)
p.cel(cat([(100, 62, 1), (124, 58), (160, 59), (204, 66, 1), (201, 76), (188, 80), (178, 77), (164, 82), (150, 77), (134, 82), (120, 76), (106, 74)]), cloud, (2, 7), 2.4, 3.4)
p = part('mane', 130, 106, 'anvil_head')
for d in ([(116, 80), (102, 84), (97, 96), (106, 106), (124, 106), (134, 94), (128, 82)], [(108, 98), (96, 106), (97, 120), (110, 126), (126, 122), (132, 108), (122, 99)],
          [(114, 118), (104, 128), (109, 140), (123, 144), (136, 136), (138, 122), (128, 116)]):
    p.cel(cat(d), billow, (4, 6), 2.8, 3.2)
p.cel(cat([(124, 88), (138, 90), (148, 104), (146, 122), (134, 130), (124, 122), (130, 108)]), gloom, 3.4, 0, 3)
fit(['anvil_jaw', 'anvil_head', 'tusk', 'mane_far', 'crown', 'mane'], .88, (222, 146))


if __name__ == '__main__':
    order = ['prong', 'tail_1', 'tail', 'thigh_back', 'shin_back', 'foot_back', 'thigh_front', 'shin_front', 'foot_front',
             'barb', 'barb_1', 'fork', 'fork_1', 'fork_2', 'horn_far', 'fork_jaw', 'fork_head', 'horn',
             'trunk', 'shin_hind', 'foot_hind', 'thigh_hind',
             'mane_far', 'anvil', 'anvil_1', 'anvil_2', 'shin_fore', 'foot_fore', 'thigh_fore', 'anvil_jaw', 'anvil_head', 'tusk', 'crown', 'mane']
    rig = publish(root, parts.values(), order)
    if not rig['close']:
        del rig['close']
    if (root/'source'/'pose.py').exists():
        import pose
        pose.write(rig, LEGS)
    (root/'rig.json').write_text(json.dumps(rig, indent=1)+'\n')
