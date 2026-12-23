"""Draws Sky Manta and writes its parts and poses. Set CHROMIUM for a system browser."""
import json, math, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root.parents[1]/'tools'), str(root/'source')]
from vec import INK, F, Part, S, cat, circle, ell, publish, sample, tube

hide = ('#1d3f78', '#2f74b8', '#79b9e4')
slate = ('#262a60', '#48509a', '#8d9be0')
pale = ('#6a83b5', '#b4cce6', '#eaf5ff')
bone = ('#7f9cc0', '#d3e6f2', '#ffffff')
skin = ('#176a78', '#27a796', '#8df0c4')
dusk = ('#173f5c', '#22707f', '#4fae9f')
flesh = ('#a32a52', '#ee6480', '#ffc0bd')
gold = ('#d9782a', '#ffc24a', '#fff2a8')
BELLY = 152  # the level underside
DROP = 11
parts = {}


def part(name, x, y, parent=None):
    p = parts[name] = Part(name, (x, y), parent)
    return p


def at(line, q):
    i = max(0, min(len(line)-1.001, q*(len(line)-1)))
    k = int(i)
    return tuple(a+(b-a)*(i-k) for a, b in zip(line[k], line[k+1]))


FAN = .9


def v0(v):  # the leading bone itself keeps its true spacing
    return 1 if v > 0 else 0


def wing(names, lead, trail, membrane, spar, arm, bulge):
    """Three hinged panels. Each reaches under the one before it, so a bend never opens a gap."""
    top, end = sample(lead, 14), sample(trail, 14)

    def P(u, v):
        # Ribs fan from each joint, so a rib between two joints starts near the first.
        k = min(2, int(u*3+1e-6))
        q = u*3-k
        (ax, ay), (bx, by) = at(top, (k+q*(1-FAN*(1-q)*v0(v)))/3), at(end, u)
        b = bulge*math.sin(math.pi*min(1, v))
        d = math.dist((ax, ay), (bx, by)) or 1
        return ax+(bx-ax)*v+(by-ay)/d*b, ay+(by-ay)*v-(bx-ax)/d*b

    for i, name in enumerate(names):
        a, b = i/3, (i+1)/3
        lap = a-(.15 if i else 0)
        p = part(name, *P(a+.012, 0), names[i-1] if i else 'disc')
        ribs = [lap]+[a+(b-a)*k/2 for k in range(0 if i else 1, 3)]
        edge = [P(b, v) for v in (.3, .65)] if i < 2 else []
        hem = []
        for u, w in reversed(list(zip(ribs, ribs[1:]))):
            hem += [(*P(w, 1.05), 1), P((u+w)/2, .86)]
        d = cat([(*P(lap, 0), 1), *[P(lap+(b-lap)*k/4, 0) for k in (1, 2, 3)], (*P(b, 0), 1), *edge, *hem, (*P(lap, 1.03), 1),
                 P(lap, .65), P(lap, .3)])
        glow = ''
        for u, w in zip(ribs, ribs[1:]):
            m = (u+w)/2
            # Light comes through the thin middle of each cell and leaves the hem dark.
            glow += F(cat([(*P(u, .74), 1), P(m, .66), (*P(w, .74), 1), (*P(w, 1.2), 1), (*P(u, 1.2), 1)]), membrane[0])
            q = (w-u)*.2
            glow += F(cat([(*P(m, .16), 1), P(m+q, .42), (*P(m, .62), 1), P(m-q, .42)]), membrane[2])
        p.cel(d, membrane, 3, 2, 3.4, glow)
        for u in ribs[1:]:
            q = [P(u, v) for v in (.01, .35, .7, 1.03)]
            p.cel(tube(q, [6.6, 5.2, 3.8, 1.4], False), spar, 1.2, 1, 2)
        w0, w1 = 13-3.4*i, 13-3.4*(i+1)
        run = [P(a+(b-a)*k/4+(.012 if not k else 0), 0) for k in range(5)]
        p.cel(tube(run, [w0, w1, max(1, w1-(2 if i == 2 else 0))]), arm, 2.6, 1.8, 3.2)
        for k in (1.35, 2.6):
            x, y = P(a+(b-a)*k/4, 0)
            u, v = P(a+(b-a)*k/4+.02, 0)
            n = math.dist((x, y), (u, v))
            r = w0/2-1.6
            p.ln([(x-(v-y)/n*r, y+(u-x)/n*r), (x+(u-x)/n*2, y+(v-y)/n*2), (x+(v-y)/n*r, y-(u-x)/n*r)], INK, 2)
        if i < 2:  # knuckle spur over the next joint
            x, y = P(b, 0)
            u, v = P(b+.03, 0)
            n = math.dist((x, y), (u, v))
            f = lambda s, t, *c: (x+(u-x)/n*s-(v-y)/n*t, y+(v-y)/n*s+(u-x)/n*t, *c)
            r = w1/2+2.6
            p.cel(cat([f(-8, -r+2), f(-r, r-1), f(1, r+1), f(r+1, r+9-2*i, 1), f(r, 0), f(2, -r)]), spar, 2, 1.6, 3)


wing(('far_fin', 'far_fin_1', 'far_fin_2'), [(140, 100), (145, 64), (139, 32), (116, 2)], [(88, 106), (80, 80), (80, 46), (108, 6)],
     dusk, slate, slate, 4)

# Barbed tail in four lengths, ringed like a whip.
TAIL = [(66, 126), (46, 134), (27, 135), (10, 126)]
for i, (a, b) in enumerate(zip(TAIL, TAIL[1:]+[(0, 106)])):
    p = part('tail'+(f'_{i}' if i else ''), *a, ('disc', 'tail', 'tail_1', 'tail_2')[i])
    if i == 3:
        p.cel(cat([(10, 132, 1), (16, 124), (8, 112), (14, 104, 1), (4, 102), (0, 84, 1), (-8, 102), (-14, 108, 1), (-5, 114), (2, 126)]),
              bone, 3, 2, 3.2)
        p.ln([(0, 96), (1, 108), (7, 122)], bone[0], 2.4)
        p.cel(circle(*a, 6), flesh, 1.6, 1.2, 2.6)
        continue
    w = (19, 14.5, 11, 8)
    m = ((a[0]+b[0])/2, (a[1]+b[1])/2+1.4)
    p.cel(tube([a, m, b], [w[i], (w[i]+w[i+1])/2, w[i+1]]), hide, 3, 2, 3.2)
    dx, dy = b[0]-a[0], b[1]-a[1]
    n = math.hypot(dx, dy)
    for q in (.36, .72):
        r = (w[i]+(w[i+1]-w[i])*q)/2-1
        x, y = a[0]+dx*q, a[1]+dy*q+1
        p.ln([(x-dy/n*r, y+dx/n*r), (x-dx/n*2.4, y-dy/n*2.4), (x+dy/n*r, y-dx/n*r)], INK, 2.2)

# The pale belly is plated and runs dead level underneath.
p = part('keel', 106, 134)
p.cel(cat([(56, 124), (64, 141), (78, 150), (84, BELLY, 1), (144, BELLY, 1), (151, 149), (161, 138), (160, 122), (108, 116)]), pale, (3, 5), 2, 3.6)
for x in (80, 93, 106, 119, 132, 145):
    p.ln([(x+4, 130), (x+1, 141), (x-3, BELLY-1)], INK, 2.2)
for x in (87, 100, 113, 126, 139):
    p.ln([(x+1, 143), (x-1, 147)], flesh[1], 2.6)

# Humped back with lapped dorsal scutes, then gill covers over raw slits.
p = part('disc', 106, 122, 'keel')
for (x, y), h, lean in (((94, 90), 13, -9), ((110, 82), 16, -10), ((127, 79), 14, -10)):
    p.cel(cat([(x-9, y+7, 1), (x-3+lean*.4, y-h*.5), (x+lean, y-h, 1), (x+5, y-h*.35), (x+10, y+6, 1)]), bone, 2.4, 1.8, 3)
p.cel(cat([(50, 126), (66, 108), (90, 90), (122, 79), (150, 84), (164, 108), (156, 132), (124, 142), (84, 142), (62, 137)]), hide, 5, 3.4, 3.6)
for x, y in ((92, 91), (110, 83), (128, 79)):
    p.cel(cat([(x-12, y+7, 1), (x, y-1), (x+13, y-1, 1), (x+15, y+10), (x+3, y+18, 1), (x-7, y+16)]), slate, 3, 2.4, 3)
    p.ln([(x-2, y+7), (x+6, y+5)], slate[2], 2.4)
p.cel(cat([(97, 106, 1), (142, 100, 1), (146, 124), (134, 138, 1), (100, 137, 1), (94, 122)]), flesh, 3, 2, 3)
for k in range(4):
    x = 137-k*12
    p.fill(cat([(x-3, 104, 1), (x-6, 119), (x-3, 135, 1), (x-7.5, 134), (x-10.5, 119), (x-7.5, 105)]), flesh[0])
    p.cel(cat([(x-2, 101+k, 1), (x+4, 104+k), (x+2, 119), (x+5, 137, 1), (x-2, 134), (x-5, 118)]), hide, 2, 2, 2.6)

wing(('wing', 'wing_1', 'wing_2'), [(106, 110), (76, 66), (47, 33), (12, 4)], [(60, 132), (24, 110), (0, 74), (4, 16)],
     skin, bone, slate, 5)

# Head: throat first, then the lips and teeth around it.
p = part('head', 146, 108, 'disc')
p.cel(cat([(142, 106), (192, 104), (190, 126), (166, 134), (146, 130)]), flesh, 3, 2, 3)
p.fill(cat([(154, 112), (188, 108), (184, 124), (166, 128), (154, 124)]), '#3a1030')
for x in (161, 169, 177):
    p.ln([(x, 112), (x+2, 126)], flesh[0], 2.6)
p.cel(cat([(134, 110), (136, 92), (152, 79), (174, 82), (194, 94), (200, 107, 1), (182, 113), (162, 118, 1), (150, 128), (138, 124)]), hide, 4, 3.2, 3.6)
for x, y, h in ((166, 116, 9), (174, 114, 10), (182, 112, 10), (190, 109, 11)):
    p.cel(cat([(x-4, y+.6, 1), (x+4, y-1.4, 1), (x+1, y+h, 1)]), bone, 1.4, 1, 2)
p.cel(cat([(158, 119, 1), (160, 111), (178, 107), (196, 99, 1), (202, 107), (184, 114), (168, 118)]), flesh, 2, 1.6, 2.8)
p.cel(cat([(140, 92, 1), (152, 79), (174, 82), (192, 93, 1), (176, 91), (158, 88)]), slate, 3, 2.2, 3)
for x, y in ((152, 84), (164, 84), (176, 87)):
    p.ln([(x, y), (x+4, y+.8)], slate[2], 2.6)
p.cel(cat([(147, 99, 1), (158, 89), (171, 92), (178, 100, 1), (170, 108), (156, 108)]), gold, 2.4, 2, 3.2)
p.fill(cat([(165, 90, 1), (169, 99), (164, 108, 1), (160, 99)]), INK)
p.fill(circle(157, 97, 2.5), '#ffffff')
p.cel(cat([(143, 97, 1), (156, 86), (172, 88), (183, 98, 1), (170, 95), (156, 95)]), slate, 2, 1.4, 2.8)

p = part('jaw', 150, 122, 'head')
for x, y, h in ((170, 127, 8), (179, 125, 8), (187, 122, 8)):
    p.cel(cat([(x-4, y+2, 1), (x+4, y, 1), (x+1, y-h, 1)]), bone, 1.4, 1, 2)
p.cel(cat([(143, 118), (152, 116), (160, 127), (176, 128), (194, 119, 1), (192, 131), (176, 140), (156, 138), (145, 130)]), slate, 3.4, 2.6, 3.4)
p.ln([(163, 129), (177, 130), (190, 124)], flesh[1], 3)
for x in (160, 170, 180):
    p.ln([(x, 133), (x-3, 138)], INK, 2)
p.cel(circle(150, 122, 5), bone, 1.6, 1.2, 2.6)

# Rolled horn fins steer food into the mouth.
def horn(name, dx, dy, pal):
    p = part(name, 190+dx, 100+dy, 'head')
    q = [(192, 101), (203, 97), (212, 103), (213, 113), (207, 118)]
    p.cel(tube([(x+dx, y+dy) for x, y in q], [11, 10, 8.4, 6.6, 4]), pal, 2.6, 2, 3.2)
    for a, b in (((200, 94), (202, 103)), ((210, 98), (206, 105)), ((217, 108), (209, 109))):
        p.ln([(a[0]+dx, a[1]+dy), (b[0]+dx, b[1]+dy)], INK, 2)


horn('horn_far', -3, -8, slate)
horn('horn', 1, 3, hide)

# Jointed stalk and its lamp.
ROD = [(158, 84), (161, 60), (174, 41), (194, 36)]
for i, (a, b) in enumerate(zip(ROD, ROD[1:])):
    p = part('lure'+(f'_{i}' if i else ''), *a, ('head', 'lure', 'lure_1')[i])
    w = 9.5-1.4*i
    p.cel(tube([a, b], [w, w-2]), slate, 2, 1.6, 3)
    p.cel(circle(*a, w/2+1.6), bone, 1.8, 1.4, 2.6)
    m = ((a[0]+b[0])/2, (a[1]+b[1])/2)
    p.ln([(m[0]-(b[1]-a[1])*.14, m[1]+(b[0]-a[0])*.14), (m[0]+(b[1]-a[1])*.14, m[1]-(b[0]-a[0])*.14)], INK, 2)
p = part('lure_3', 194, 36, 'lure_2')
p.cel(ell(199, 55, 11.5, 13), gold, 3.4, 3, 3.4)
p.fill(ell(198, 55, 5.4, 7), '#fffbe0')
p.cel(cat([(186, 49, 1), (188, 38), (196, 34), (206, 38), (212, 49, 1), (205, 46), (199, 52, 1), (193, 46)]), slate, 2.4, 2, 3)
p.cel(cat([(193, 66, 1), (199, 63), (206, 66, 1), (200, 75, 1)]), slate, 2, 1.4, 2.8)
p.cel(circle(194, 36, 4), bone, 1.4, 1.2, 2.4)

if __name__ == '__main__':
    line = lambda n, k: [n+(f'_{i}' if i else '') for i in range(k)]
    order = [*line('far_fin', 3)[::-1], *line('tail', 4)[::-1], 'keel', 'disc', 'horn_far', 'head', 'jaw', 'horn',
             'lure_3', *line('lure', 3)[::-1], *line('wing', 3)[::-1]]
    rig = publish(root, parts.values(), order)
    if not rig['close']:
        del rig['close']
    # The old lamp hung lower than this belly. Dropping the whole body keeps the old hover height over the hero.
    for spot in rig['bones'].values():
        spot[1] += DROP
    import pose
    pose.write(rig)
    (root/'rig.json').write_text(json.dumps(rig, indent=1)+'\n')
