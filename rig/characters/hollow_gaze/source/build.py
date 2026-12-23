"""Draws Hollow Gaze and writes its parts and poses. Set CHROMIUM for a system browser."""
import json, math, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root.parents[1]/'tools'), str(root/'source')]
from vec import INK, F, Part, S, cat, circle, ell, poly, publish, sample, tube

shell = ('#211a4a', '#46388c', '#9385dd')
plum = ('#3a1a55', '#6d3488', '#b56cc4')
arm = ('#4b1d66', '#9440a3', '#df8ad4')
dim = ('#2c1546', '#5a2a78', '#8f55a8')
flesh = ('#96264f', '#df5f88', '#ffb6bd')
pearl = ('#a5809f', '#ecd3da', '#fffaf4')
ball = ('#e3a08f', '#ffe3c2', '#fffdf0')
vein = '#ff62ad'
E = (124, 80)
parts = {}


def part(name, x, y, parent=None):
    p = parts[name] = Part(name, (x, y), parent)
    return p


def rim(a, rx, ry):
    a = math.radians(a)
    return E[0]+rx*math.cos(a), E[1]+ry*math.sin(a)


# Suckered tendrils. Each tip curls up from a straight run of suckers on one shared line.
SOLE = 187
TENDRILS = {  # root, knee, ankle, which way the tip curls, palette
    'far': ((112, 116), (128, 137), (106, 160), 1, dim),
    'siphon': ((58, 114), (29, 134), (42, 160), -1, arm),
    'coil': ((88, 118), (64, 139), (78.5, 160), -1, arm),
    'tendril': ((138, 116), (160, 138), (142.5, 160), 1, arm),
}


def cup(p, x, y, r, tilt=0):
    p.cel(ell(x, y, r, r*.8, tilt), flesh, 1.4, 1, 2)
    p.fill(ell(x+.3, y+.3, r*.5, r*.38, tilt), INK)


def seam(p, x, y, r, pal):  # opens the outline where one length runs into the next
    p.fill(circle(x, y, r), pal[1])


for name, (a, b, c, d, pal) in TENDRILS.items():
    side = -d  # suckers sit inside the bend
    p = part(name+'_2', *c, name+'_1')
    x, y = c
    foot = [(x-6*d, y, 1), (x-7*d, 172), (x-10*d, 180), (x-9*d, SOLE, 1), (x+13*d, SOLE, 1), (x+23*d, 181), (x+24*d, 171),
            (x+17*d, 166), (x+13*d, 171), (x+16*d, 176, 1), (x+10*d, 176), (x+6*d, 170), (x+6*d, y, 1)]
    p.cel(circle(x, y, 6.4), pal, 0, 0, 3.2)
    p.cel(cat(foot), pal, 2.4, 1.8, 3.2)
    seam(p, x, y, 5.2, pal)
    for k, r in ((-4, 4.4), (4.5, 4), (12, 3.2)):
        cup(p, x+k*d, SOLE-r*.8-1.4, r)
    p = part(name+'_1', *b, name)
    mid = ((b[0]+c[0])/2+d*4, (b[1]+c[1])/2+2)
    p.cel(tube([b, mid, c], [19, 17, 13]), pal, 3, 2, 3.2, S([(q[0]+d*4.6, q[1]) for q in (b, mid, c)], pal[2], 2))
    seam(p, *b, 8, pal)
    line = sample([b, mid, c], 10)
    for i, r in ((3, 5.6), (11, 4.8)):
        cup(p, line[i][0]+side*3, line[i][1], r, side*40)
    p = part(name, *a, 'keel')
    mid = ((a[0]+b[0])/2+d*3, (a[1]+b[1])/2-4)
    p.cel(tube([a, mid, b], [27, 24, 19]), pal, 3.5, 2.4, 3.2, S([(q[0]+d*6, q[1]-2) for q in (a, mid, b)], pal[2], 2.4))
    line = sample([a, mid, b], 10)
    cup(p, line[14][0]+side*4, line[14][1]+3, 6.4, side*-40)

# A pleated mantle hangs under the shell and hides the tendril roots.
p = part('keel', 98, 112)
p.cel(cat([(36, 98), (160, 98), (163, 116), (154, 129, 1), (143, 122), (132, 132, 1), (119, 125), (106, 135, 1),
           (93, 127), (79, 135, 1), (67, 125), (52, 130, 1), (39, 116)]), plum, 5, 3, 3.6)
for x0, x1 in ((52, 44), (66, 58), (80, 75), (93, 93), (106, 110), (119, 128), (132, 145), (145, 158)):
    p.ln([(x0, 104), ((x0+x1)/2, 114), ((x0*2+x1)/3, 124)], plum[0] if x0 % 2 else INK, 2.4)

# Ringed horns, each seated in its own socket on the shell's edge.
p = part('diadem', 96, 58, 'shell')
for (x, y), (u, v), w in (((36, 100), (4, 100), 15), ((38, 78), (8, 58), 19), ((56, 52), (34, 19), 22),
                          ((90, 34), (84, 9), 23), ((126, 32), (144, 11), 21), ((156, 46), (184, 26), 17)):
    dx, dy = u-x, v-y
    n = math.hypot(dx, dy)
    nx, ny = -dy/n, dx/n
    bend = 5 if nx*dx > 0 else -5
    tip = (u, v, 1)
    m = (x+dx*.55+nx*4, y+dy*.55+ny*4)
    inside = ''
    for q in (.34, .54, .72):
        k = w*(1-q)*.75+2
        cx, cy = x+dx*q+nx*3, y+dy*q+ny*3
        inside += S([(cx-nx*k, cy-ny*k), (cx+dx/n*3, cy+dy/n*3), (cx+nx*k, cy+ny*k)], INK, 2)
    p.cel(cat([(x-nx*w/2, y-ny*w/2, 1), (m[0]-nx*w*.33, m[1]-ny*w*.33), tip, (m[0]+nx*w*.33, m[1]+ny*w*.33),
               (x+nx*w/2, y+ny*w/2, 1)]), pearl if w > 20 else plum, 2.6, 2, 3.2, inside)
p.cel(ell(96, 60, 52, 34), shell, 3, 2, 3)

# Shell plates lap from the brow back to the tail. The wet socket is sunk into the front.
p = part('shell', 98, 100, 'keel')
p.cel(cat([(26, 106), (26, 82), (42, 52), (74, 31), (112, 23), (148, 32), (172, 56), (177, 86), (166, 110),
           (130, 122), (80, 123), (44, 119)]), shell, 6, 4, 4)
fan = [((60, 122), (26, 112), (20, 88)), ((70, 120), (26, 96), (34, 58)), ((80, 116), (36, 72), (58, 36)),
       ((88, 104), (56, 48), (90, 24)), ((98, 84), (86, 36), (126, 21))]
for i, (r, m, t) in enumerate(fan):
    r2, m2, t2 = fan[i+1] if i < 4 else ((112, 70), (124, 40), (160, 36))
    lip = cat([(*r, 1), m, (*t, 1), (t2[0]+5, t2[1]+3, 1), (m2[0]+13, m2[1]+10), (*r2, 1)])
    p.cel(lip, shell if i % 2 == 0 else plum, 4, 3, 3.2)
    # The lips pass through their middle point, so the curve's control lies twice as far out.
    k0, k1 = ([2*b-(a+c)/2 for a, b, c in zip(*z)] for z in ((r, m, t), (r2, m2, t2)))
    q = lambda u, v: tuple((1-v)*((1-u)**2*r[k]+2*u*(1-u)*k0[k]+u*u*t[k])+v*((1-u)**2*r2[k]+2*u*(1-u)*k1[k]+u*u*t2[k]) for k in (0, 1))
    if i < 4:
        p.ln([q(.22, .62), q(.4, .5), q(.56, .66), q(.68, .5), q(.75, .56)], vein, 2.6)
        p.ln([q(.4, .5), q(.5, .32)], vein, 2.2)
        p.ln([q(.68, .5), q(.75, .36)], vein, 2.2)
p.cel(cat([(150, 34, 1), (166, 40), (178, 62), (181, 88), (170, 112, 1), (158, 100), (160, 66)]), plum, 4, 3, 3.2)
p.ln([(166, 52), (171, 70), (171, 90), (166, 102)], vein, 2.6)
# Cheek plates under the eye.
for x in (86, 108, 130):
    p.cel(cat([(x-13, 104, 1), (x+14, 104, 1), (x+17, 116), (x+3, 126, 1), (x-13, 117)]), shell, 3, 2.4, 3)
    p.ln([(x-5, 112), (x+3, 119), (x+8, 113)], vein, 2)
p.cel(ell(*E, 55, 40), flesh, 4, 3, 3.4)
p.cel(ell(E[0], E[1]+1, 45, 32), ball, (5, 5), 2, 3)
for a, l in ((200, 20), (168, 23), (140, 19), (222, 17), (112, 11), (30, 9), (-20, 9)):
    x, y = rim(a, 43, 30)
    t = math.radians(a)
    x1, y1 = x-l*.55*math.cos(t+.35), y-l*.55*math.sin(t+.35)
    p.ln([(x, y), (x1, y1), (x-l*math.cos(t), y-l*math.sin(t))], '#e8486c', 2)

p = part('iris', 114, 81, 'shell')
c = (133, 80)
p.cel(ell(*c, 25, 27), ('#8d1238', '#e42a52', '#ff7f86'), 2, 2, 3.4)
p.cel(ell(*c, 19, 21), ('#d94b1e', '#ff9a34', '#ffd45e'), 2, 1.5, 0)
p.fill(ell(*c, 12, 16), '#ffe67a')
for i in range(12):
    a = i*math.tau/12+.26
    p.ln([(c[0]+k*math.cos(a), c[1]+k*1.1*math.sin(a)) for k in (14, 20)], '#a51f35', 2)
p = part('pupil', 134, 80, 'iris')
p.fill(cat([(134, 58, 1), (142, 80), (134, 102, 1), (126, 80)]), INK)
p.fill(circle(123, 70, 5), '#ffffff')
p.fill(circle(119, 80, 2), '#ffffff')


# Two upper lids and two lower lids slide over each other. All of them hinge at the rear corner.
def lid(name, up, reach, sag, pal, folds):
    p = part(name, 76, 81, 'shell')
    s = -1 if up else 1
    outer = [rim(180+s*-k, 55, 42) for k in (0, 30, 60, 90, 120, 150, 172)]
    edge = [(168, 80+s*reach*.72), (150, 80+s*(reach+sag*.5)), (124, 80+s*(reach+sag)), (98, 80+s*(reach*.62+sag*.4))]
    d = cat([(*outer[0], 1), *outer[1:-1], (*outer[-1], 1), *edge, (76, 86 if up else 77, 1)])
    p.cel(d, pal, (2, 3), (2, 2.4), 3)
    for k in folds:
        p.ln([(x, y+s*k) for x, y in (edge[3], edge[2], edge[1])], pal[0], 2.4)


lid('lid_in', True, 15, 4, flesh, (5,))
lid('lid', True, 22, 5, plum, (6,))
lid('lid_low_in', False, 19, 3, flesh, (5,))
lid('lid_low', False, 26, 3, plum, ())

# A ring of lapped scutes holds the lids. Its shadowed inner edge keeps the eye recessed.
p = part('brow', 78, 98, 'shell')
for i in range(12):
    a = 100+i*30
    d = cat([(*rim(a-3, 47, 33), 1), rim(a+14, 46, 32), (*rim(a+31, 47, 33), 1), (*rim(a+35, 59, 45), 1),
             rim(a+15, 63 if i % 3 else 65, 48 if i % 3 else 51), (*rim(a-2, 58, 43), 1)])
    p.cel(d, shell, 2.4, 2.2, 3)
    if i % 2:
        p.fill(circle(*rim(a+15, 54, 40), 2.6), vein)
    else:
        p.ln([rim(a+k, 53.5, 40) for k in (8, 15, 22)], shell[2], 2.4)

# Pearl mandible below the eye, and the jointed scorpion arm.
def socket(p, x, y, r):
    p.cel(circle(x, y, r), flesh, 2, 1.6, 3)
    p.fill(circle(x+.5, y+.5, r*.42), INK)


p = part('fang', 58, 104, 'shell')
p.cel(cat([(46, 96, 1), (64, 92, 1), (74, 108), (96, 121), (134, 121, 1), (104, 137), (70, 132), (50, 116)]), pearl, 4, 2.6, 3.4,
      S([(58, 112), (76, 126), (104, 130)], pearl[0], 3)+''.join(S(q, INK, 2) for q in (
          [(66, 100), (62, 109), (52, 114)], [(78, 112), (74, 120), (66, 126)], [(94, 120), (90, 127), (86, 135)])))
socket(p, 57, 101, 8)

p = part('arm', 158, 108, 'shell')
p.cel(cat([(146, 104), (158, 95), (182, 104), (190, 118), (180, 128), (160, 122)]), plum, 4, 3, 3.4)
p.cel(cat([(158, 97, 1), (176, 101), (184, 112), (170, 114), (163, 119, 1), (164, 107)]), shell, 3, 2.4, 3)
p.ln([(168, 104), (175, 108)], vein, 2.4)
p = part('hook', 181, 116, 'arm')
p.cel(cat([(170, 118), (176, 106), (188, 94), (193, 78), (190, 56, 1), (204, 72), (209, 94), (201, 116), (184, 127)]), pearl, 4, 2.8, 3.4,
      S([(184, 112), (197, 98), (200, 78)], pearl[0], 3)+''.join(S(q, INK, 2) for q in (
          [(180, 101), (192, 105), (201, 116)], [(189, 90), (199, 93), (210, 98)])))
p.cel(cat([(188, 122, 1), (206, 124), (214, 113, 1), (209, 131), (188, 134)]), pearl, 2.4, 2, 3)
socket(p, 180, 117, 8)

if __name__ == '__main__':
    import pose
    legs = lambda n: [n, n+'_1', n+'_2']
    order = [*legs('far'), 'diadem', *legs('siphon'), *legs('coil'), *legs('tendril'), 'keel', 'shell', 'iris', 'pupil',
             'lid_in', 'lid', 'lid_low_in', 'lid_low', 'brow', 'fang', 'arm', 'hook']
    rig = publish(root, parts.values(), order)
    if not rig['close']:
        del rig['close']
    pose.write(rig, TENDRILS)
    (root/'rig.json').write_text(json.dumps(rig, indent=1)+'\n')
