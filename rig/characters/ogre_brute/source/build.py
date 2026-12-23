"""Draws Ogre Brute and writes its parts and poses. Set CHROMIUM for a system browser."""
import json, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root.parents[1]/'tools'), str(root/'source')]
from vec import INK, F, Frame, Part, cat, ell, poly, publish, tube

slate = ('#41364f', '#7b7183', '#bdb3bb')
sand = ('#754a49', '#b98663', '#f0cb95')
far_slate = ('#30283f', '#5a5068', '#897f93')
far_sand = ('#553741', '#8a614f', '#bd9470')
moss = ('#2b6136', '#57a03e', '#b9e55f')
wood = ('#4f3029', '#93613b', '#dba665')
bone = ('#a08a7c', '#eddcb8', '#fffbea')
glow = ('#d4481c', '#ff8a2a', '#ffe27a')
SOLE = 188  # the straight underside of both feet and all six fingers
parts = {}


def part(name, x, y, parent=None):
    p = parts[name] = Part(name, (x, y), parent)
    return p


def block(p, pts, pal, ink=2.8, s=2.6, h=2.2, inside=''):
    p.cel(poly(pts), pal, s, h, ink, inside)


def bed(p, x0, x1, y0, y1, pal, dip=0., bite=3, ink=2.8):
    """One layer of rock across the body. Its broken ends step in and out, so the seams cut the outline."""
    m, c = (y0+y1)/2, (x0+x1)/2
    y = lambda x, v: v+dip*(x-c)
    pts = [(x0+bite, y0), (x1-bite, y0), (x1, m), (x1-bite*.6, y1), (x0+bite*1.4, y1), (x0, m)]
    block(p, [(a, y(a, b)) for a, b in pts], pal, ink)


def beds(p, a, b, widths, pals, ink=2.8, over=1.5):
    """Layers stacked along a limb from a to b. The later ones tuck under the earlier ones."""
    f = Frame(a, b)
    n = len(pals)
    step = f.L/n
    for i in reversed(range(n)):
        w0, w1 = widths[i], widths[i+1]
        s0, s1 = i*step, (i+1)*step+over
        w = max(w0, w1)/2+(1.6 if i % 2 == 0 else -.6)
        block(p, [f(s0, -w0/2+1), f((s0+s1)/2, -w), f(s1, -w1/2+1), f(s1, w1/2-1), f((s0+s1)/2, w), f(s0, w0/2-1)], pals[i], ink)


def crack(p, pts, w):
    """A lit fissure: ink lips, orange walls, yellow heart. It tapers to a point at its far end."""
    def ribbon(k):
        left, right = [], []
        n = len(pts)-1
        for i, (x, y) in enumerate(pts):
            f = Frame(pts[max(0, i-1)], pts[min(n, i+1)])
            r = k*(1-.55*i/n)/2
            left.append((x+f.v[0]*r, y+f.v[1]*r))
            right.append((x-f.v[0]*r, y-f.v[1]*r))
        return poly(left+right[::-1])
    p.fill(ribbon(w+4.6), INK, f'stroke="{INK}" stroke-width="1" stroke-linejoin="round"')
    p.fill(ribbon(w), glow[1])
    p.fill(ribbon(w*.42), glow[2])


def root_(p, pts, w, ink=2.6):
    p.cel(tube(pts, w), wood, 2, 1.8, ink)


def turf(p, top, drips, ink=3):
    p.cel(poly(top+drips[::-1]), moss, 3.2, 2.8, ink)


def fist(side, ox, slab, seam, wrist_parent):
    """A slab palm with three fingers over it. Each swings from its knuckle, and the arm's light shows between them."""
    p = part('fist_'+side, ox, 146, wrist_parent)
    block(p, [(ox-15, 139), (ox+16, 139), (ox+27, 151), (ox+23, 172), (ox+16, 183), (ox-16, 183), (ox-23, 172), (ox-26, 151)], slab, 3, 3.4, 3)
    crack(p, [(ox-3, 141), (ox+4, 149), (ox+1, 161)], 5.4)
    for x in (ox-9, ox+9):
        p.fill(poly([(x-6, 158), (x+6, 158), (x+5, 184), (x-5, 184)]), INK)
        p.fill(poly([(x-3, 166), (x+3, 166), (x+2.4, 181), (x-2.4, 181)]), glow[1])
    for i, (x, w) in enumerate(((ox-18, 8), (ox, 8.4), (ox+18, 8))):
        p = part(f'finger{i}_{side}', x, 160, 'fist_'+side)
        block(p, [(x-w+3, 153), (x+w-3, 153), (x+w, 160), (x+w-1, 169), (x+w-2.4, 174), (x+w-2, SOLE), (x-w+2, SOLE), (x-w+2.4, 174), (x-w+1, 169), (x-w, 160)], seam, 3, 3.6, 3.2)


# ---- Legs: short, with the near one carrying the trunk ----
LEGS = {'far': ((132, 134), (148, 152), (138, 172)), 'near': ((86, 134), (102, 152), (90, 172))}
ARMS = {'far': ((160, 92), (198, 112), (192, 150)), 'near': ((82, 92), (40, 112), (42, 150))}
for k, (hip, knee, ankle) in LEGS.items():
    near = k == 'near'
    a, b = (slate, sand) if near else (far_slate, far_sand)
    (x, y), (u, v), (c, d) = ankle, knee, hip
    p = part('foot_'+k, x, y)
    block(p, [(x-13, y-3), (x+11, y-3), (x+18, y+8), (x+19, SOLE), (x-15, SOLE)], a, 3, 3, 2.6)
    block(p, [(x+2, y+7), (x+15, y+6), (x+19, SOLE), (x+3, SOLE)], b, 2.6, 2.4, 2.4)
    p = part('shin_'+k, x, y, 'foot_'+k)
    beds(p, (u-1, v-3), (x-1, y+3), [25, 27], [a])
    p = part('thigh_'+k, u, v, 'shin_'+k)
    beds(p, (c, d-6), (u, v+2), [31, 27], [b])

# ---- Far arm: the hammer. Its light runs from the elbow to the knuckles ----
(a, b, c) = ARMS['far']
p = part('upper_far', *a, 'slab_mid')
beds(p, (a[0]-6, a[1]-4), (b[0], b[1]), [34, 36, 34, 28], [far_sand, far_slate, far_sand])
fist('far', 192, slate, sand, 'lower_far')
p = part('lower_far', *b, 'upper_far')
beds(p, (b[0], b[1]-8), (c[0], c[1]-6), [26, 34, 38, 34], [slate, sand, slate])
crack(p, [(200, 106), (204, 120), (194, 131), (190, 143)], 6.4)

# ---- Trunk: three sheets of bedded rock that shear over one another ----
p = part('trunk', 86, 134, 'thigh_near')
bed(p, 64, 150, 136, 151, slate, .02)
bed(p, 56, 160, 121, 138, sand, .04)
bed(p, 50, 164, 107, 123, slate, .06)
crack(p, [(102, 106), (110, 124), (101, 150)], 10)
p = part('slab_mid', 96, 108, 'trunk')
bed(p, 38, 160, 93, 110, sand, .08, 4)
bed(p, 30, 166, 78, 95, slate, .1, 4)
p = part('slab_top', 100, 82, 'slab_mid')
bed(p, 46, 158, 64, 81, sand, .12, 4)
bed(p, 38, 146, 49, 66, slate, .14, 4)

# ---- Crown: turf, and a broken stump whose roots pin the sheets together ----
p = part('sprig', 62, 12, 'crown')
for tip, w in (((38, 2), 9), ((44, 20), 8), ((74, -8), 9)):
    f = Frame((62, 13), tip)
    p.cel(cat([f(0, 0, 1), f(f.L*.45, -w*.6), f(f.L, 0, 1), f(f.L*.45, w*.6)]), moss, 1.8, 1.8, 2.7)
p = part('crown', 78, 52, 'slab_top')
root_(p, [(70, 44), (46, 52), (33, 74), (37, 98), (30, 112)], [12, 11, 10, 8, 4])
root_(p, [(84, 44), (104, 55), (111, 74), (109, 96)], [13, 13, 12, 7])
turf(p, [(40, 47), (56, 36), (100, 36), (142, 58)], [(38, 62), (48, 56), (56, 69), (84, 58), (100, 73), (128, 63), (144, 70)])
p.cel(poly([(58, 42), (62, 26), (54, 8), (63, 13), (69, 4), (74, 14), (84, 10), (82, 28), (92, 42), (100, 50), (84, 47), (76, 54), (68, 47), (52, 50)]), wood, 3.4, 3, 3)
for q in ([(64, 16), (69, 28), (66, 42)], [(75, 18), (76, 30), (80, 42)]):
    p.ln(q, INK, 2)

# ---- Head: a low skull slung in front, one eye deep under a brow ledge, and an underbite of three beds ----
p = part('head', 122, 100, 'slab_mid')
block(p, [(111, 84), (121, 72), (189, 72), (196, 86), (198, 108), (192, 119), (119, 119), (109, 104)], slate, 3.2, 3.6, 3.2)
p.fill(poly([(140, 82), (195, 82), (198, 106), (190, 117), (144, 117), (140, 106)]), INK)
p = part('eye', 167, 99, 'head')
p.cel(ell(167, 99, 16, 14.5), glow, 3.2, 2.8, 0)
p.fill(ell(171, 99, 5.4, 11), INK)
p.fill(ell(167, 94, 3, 3.2), '#fff')
p = part('jaw', 122, 116, 'head')
bed(p, 126, 182, 139, 151, sand, 0, 5)
bed(p, 114, 194, 126, 141, slate, 0, 4)
for x, t in ((133, -4), (184, 5)):
    block(p, [(x-7.5, 120), (x+t, 93), (x+7.5, 120)], bone, 2.8, 2.6, 2.4)
bed(p, 111, 199, 114, 128, sand, 0, 4)
p = part('brow', 126, 82, 'head')
bed(p, 114, 206, 77, 90, sand, .05, 4, 3)
bed(p, 120, 194, 64, 78, slate, .05, 5, 3)
turf(p, [(118, 68), (130, 57), (158, 55), (180, 62), (193, 71)], [(117, 76), (130, 71), (140, 80), (154, 71), (166, 80), (178, 73), (193, 78)])

# ---- Near arm: the prop. The root sling carries the shoulder ----
(a, b, c) = ARMS['near']
fist('near', 42, slate, sand, 'lower_near')
p = part('lower_near', *b, 'upper_near')
beds(p, (b[0], b[1]-8), (c[0], c[1]-6), [30, 38, 43, 36], [slate, sand, slate])
crack(p, [(37, 106), (47, 118), (36, 131), (40, 143)], 7)
p = part('upper_near', *a, 'slab_mid')
bed(p, 28, 72, 104, 120, sand, -.12, 4, 3)
bed(p, 38, 98, 91, 108, slate, -.12, 4, 3)
bed(p, 46, 106, 74, 94, sand, -.12, 4, 3)
crack(p, [(92, 84), (76, 91), (66, 101), (46, 109)], 7)
turf(p, [(50, 82), (64, 68), (84, 60), (102, 64)], [(52, 92), (62, 90), (84, 78), (92, 84), (104, 74)])

if __name__ == '__main__':
    limb = lambda s: ['fist_'+s, *(f'finger{i}_{s}' for i in range(3)), 'lower_'+s]
    order = ['foot_far', 'shin_far', 'thigh_far', 'upper_far', *limb('far'), 'foot_near', 'shin_near', 'thigh_near', 'trunk', 'slab_mid', 'slab_top',
             'sprig', 'crown', 'head', 'eye', 'jaw', 'brow', 'upper_near', *limb('near')]
    rig = publish(root, parts.values(), order)
    if not rig['close']:
        del rig['close']
    if (root/'source'/'pose.py').exists():
        import pose
        pose.write(rig, LEGS, ARMS)
    (root/'rig.json').write_text(json.dumps(rig, indent=1)+'\n')
