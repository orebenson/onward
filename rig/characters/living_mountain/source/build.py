# Build from any working directory. Set CHROMIUM for a system browser.
import json, math, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root.parents[1] / 'tools'))
import vec
from vec import Part, poly, tube, cat, ell, INK
parts = []

rock = ('#2f3860', '#6f80aa', '#c3d2ec')
far = ('#222947', '#46527c', '#7c8dba')
sand = ('#6f3148', '#bf6a62', '#f8b996')   # canyon red, so the beds never read as timber
snow = ('#8398c6', '#e2ecfb', '#ffffff')
pine = ('#17443a', '#3b9150', '#a9e06a')
root_ = ('#43291f', '#8d603b', '#d9ab6e')
lava = ('#b62f18', '#ff8428', '#ffec8c')


def joint(name, x, y, parent=None, slot=None):
    p = Part(name, (x, y), parent)
    if slot:
        p.slot = slot
    parts.append(p)
    return p


def pts(xy):
    return list(zip(xy[::2], xy[1::2]))


def inside(p, d, strokes):
    # Strata run right across a mass and are cut off by its edge.
    k = f'{p.name}{len(p.out)}'
    p.out.append(f'<clipPath id="{k}"><path d="{d}"/></clipPath><g clip-path="url(#{k})">')
    for points, c, w in strokes:
        p.out.append(f'<path d="{vec.line(points)}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')
    p.out.append('</g>')


def mass(p, xy, pal, strokes, s=6, h=4, ink=3.8):
    d = poly(pts(xy))
    p.cel(d, pal, s, h, ink)
    inside(p, d, strokes)
    p.out.append(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{ink}" stroke-linejoin="round"/>')
    return d


def beds(x0, x1, y0, y1, tilt, pal, step=6.4, w=3.1):
    # Tilted strata with one bend, alternating a shadow line and a lit line.
    out = []
    for i in range(int((y1-y0)/step)+1):
        y, m = y0+i*step, (x0+x1)/2
        out.append(([(x0, y), (m, y+tilt*.5+2), (x1, y+tilt)], INK if i % 2 else pal[2], w))
    return out


def trees(p, spots):
    for x, y, w, h in spots:
        p.cel(poly([(x-w, y), (x-w*.45, y-h*.5), (x, y-h), (x+w*.45, y-h*.5), (x+w, y)]), pine, 3.4, 2.6, 3)


# ---- the range he wears as a spine ----
p = joint('range', 60, 176)
mass(p, [4, 188, 10, 128, 26, 74, 42, 104, 48, 188], far, [([(26, 84), (22, 130), (18, 186)], far[2], 3.2), ([(33, 96), (32, 140), (30, 186)], INK, 3.2),
                                                             ([(16, 122), (12, 160), (10, 186)], far[0], 3.2)])
mass(p, [30, 188, 40, 92, 68, 8, 92, 62, 112, 120, 112, 188], far,
     [([(68, 26), (54, 90), (44, 186)], far[2], 3.4), ([(76, 40), (66, 100), (56, 186)], INK, 3.4), ([(84, 62), (77, 110), (68, 186)], far[2], 3.2),
      ([(92, 78), (88, 120), (80, 186)], INK, 3.2)])
for tip in ([(26, 74), (34, 90), (30, 100), (26, 92), (21, 101), (18, 97)], [(68, 8), (81, 40), (75, 52), (68, 40), (61, 55), (54, 47)]):
    p.cel(poly(tip), snow, 4, 3, 3.3)

# ---- far arm: it carries the slab hand ----
p = joint('arm_far', 150, 104, 'cliff')
p.cel(tube([(150, 104), (170, 116), (190, 124)], [40, 36, 32]), far, 6, 4, 3.6)
for d, c in ((-8, far[2]), (0, INK), (8, far[0])):
    p.ln([(156-d*.4, 104+d), (172-d*.4, 115+d), (186-d*.3, 122+d)], c, 3.2)
p = joint('elbow_far', 188, 124, 'arm_far')
p.cel(tube([(188, 124), (203, 134), (212, 150)], [34, 32, 30]), rock, 6, 4, 3.6)
for d, c in ((-8, rock[2]), (-1, INK), (7, rock[0])):
    p.ln([(190-d*.6, 122+d), (202-d*.8, 134+d*.5), (209-d, 148+d*.2)], c, 3.2)

HAND = [186, 188, 184, 164, 192, 148, 208, 141, 228, 146, 238, 160, 238, 188]
p = joint('hand', 212, 150, 'elbow_far')
mass(p, HAND, rock, [([(x, 146), (x+2, 166), (x, 190)], c, 3.2) for x, c in ((224, INK), (231, rock[2]), (217, rock[2]), (194, INK))])
THUMB = [192, 176, 196, 160, 208, 152, 222, 156, 229, 168, 229, 188, 200, 188]
p = joint('thumb', 202, 164, 'hand')
mass(p, THUMB, sand, [([(200, 164), (212, 160), (226, 166)], sand[2], 3.1), ([(196, 172), (212, 167), (230, 173)], INK, 3.1),
                      ([(196, 179), (212, 174), (230, 180)], sand[0], 3.1)], 5, 3.6, 3.5)

# ---- torso ----
CLIFF = [60, 188, 58, 130, 72, 90, 96, 66, 126, 60, 154, 74, 170, 104, 178, 150, 176, 188]
p = joint('cliff', 116, 172)
mass(p, CLIFF, rock, beds(54, 184, 70, 200, 14, rock, 6.6, 3.3))
SEAM = [(136, 118), (150, 132), (142, 146), (156, 160), (148, 174), (153, 188)]
SEAM_D = poly([(x-9, y) for x, y in SEAM]+[(x+9, y) for x, y in SEAM[::-1]])
p = joint('fault', 148, 160, 'cliff')
p.cel(SEAM_D, lava, 4, 3, 3.6)
p.ln(SEAM[1:-1], lava[2], 3.4)
for name, side in (('lip_left', -1), ('lip_right', 1)):
    p = joint(name, 148+side*18, 160, 'cliff')
    pal = sand if side < 0 else rock
    lip = [(x+side*5, y) for x, y in SEAM]+[(x+side*29, min(y+4, 188)) for x, y in SEAM[::-1]]
    p.lip = poly(lip)
    mass(p, [v for q in lip for v in q], pal, [([(x+side*k, y) for x, y in SEAM], c, 3.1) for k, c in ((12, pal[2]), (18, INK), (24, pal[0]))], 5, 3.6, 3.5)
VINES = [[(118, 128), (134, 138), (150, 141), (172, 136)], [(120, 160), (138, 152), (156, 151), (174, 157)]]
p = joint('roots', 146, 140, 'cliff')
for a in VINES:
    p.cel(tube(a, [7, 5, 4.4, 3.4]), root_, 1.8, 1.4, 2.2)

# ---- near arm, planted like a buttress ----
p = joint('arm_near', 88, 100, 'cliff')
mass(p, [62, 118, 64, 88, 82, 72, 104, 80, 112, 104, 104, 144, 72, 146], rock,
     [([(74, 84), (72, 112), (77, 146)], rock[2], 3.4), ([(84, 80), (83, 112), (86, 146)], INK, 3.3), ([(94, 82), (95, 112), (95, 146)], rock[2], 3.2),
      ([(103, 90), (104, 116), (102, 146)], INK, 3.2)])
p = joint('fist_near', 88, 146)
mass(p, [62, 188, 60, 156, 72, 140, 102, 138, 116, 154, 118, 188], sand,
     [([(x, 142), (x-1, 164), (x, 190)], c, 3.3) for x, c in ((72, sand[2]), (80, INK), (88, sand[2]), (96, INK), (104, sand[2]), (111, INK))])
p = joint('grove', 88, 86, 'arm_near')
trees(p, [(70, 94, 9, 30), (106, 92, 9, 28), (94, 86, 10, 38), (82, 90, 10, 42)])
p.cel(cat([(58, 98, 1), (66, 86), (84, 81), (104, 84), (114, 96, 1), (100, 94), (84, 97), (70, 95)]), pine, 3, 2.6, 3.2)

# ---- head ----
p = joint('head', 142, 96, 'cliff')
HEAD = [112, 74, 122, 42, 144, 28, 172, 28, 192, 44, 196, 68, 212, 88, 204, 98, 200, 105, 118, 106]
mass(p, HEAD, rock, [([(124, 46), (120, 78), (124, 114)], rock[2], 3.3), ([(133, 40), (129, 78), (133, 114)], INK, 3.3), ([(142, 36), (139, 78), (142, 114)], rock[2], 3.2),
                     ([(150, 82), (149, 98), (151, 114)], INK, 3.2), ([(160, 82), (159, 98), (161, 114)], rock[0], 3.2), ([(170, 82), (170, 98), (172, 114)], rock[2], 3.2)])
p.cel(poly(pts([148, 62, 199, 62, 199, 82, 152, 82])), ('#14172c', '#1f2440', '#2c3358'), 2, 2, 2.6)
for x, w in ((163, 7.4), (193.5, 5)):
    p.cel(ell(x, 74, w, 5), lava, 2, 1.8, 2.4)
p.cel(poly(pts([175, 66, 185, 66, 196, 91, 189, 102, 171, 98])), rock, 5, 3.6, 3.3)
p.ln([(180, 72), (184, 84), (180, 95)], rock[2], 3)
p = joint('brow', 160, 58, 'head')
mass(p, [138, 66, 136, 50, 152, 42, 190, 44, 204, 54, 202, 66], sand, [([(140, 52), (170, 50), (204, 56)], sand[2], 3.1), ([(140, 59), (170, 57), (204, 62)], INK, 3)], 4, 3, 3.5)
p = joint('crest', 157, 34, 'head')
trees(p, [(128, 46, 8, 24), (184, 40, 8, 24), (142, 38, 9, 30), (172, 36, 9, 29)])
p.cel(poly(pts([138, 38, 157, 5, 177, 37, 168, 42, 158, 34, 148, 44])), snow, 5, 3.6, 3.4)
p.ln([(157, 14), (153, 26), (148, 36)], snow[0], 3)
p.ln([(161, 18), (163, 27), (169, 35)], snow[0], 3)

CHIN = [126, 104, 140, 98, 200, 98, 212, 106, 214, 124, 204, 142, 174, 150, 142, 142, 128, 126]
CRACK = [(202, 98), (193, 108), (200, 118), (190, 128), (195, 146)]
for name, slot in (('chin', None), ('chin_cracked', 'chin')):
    p = joint(name, 144, 104, None if slot else 'head', slot)
    mass(p, CHIN, sand, [([(122, y), (168, y+5), (216, y-2)], c, 3.2) for y, c in ((104, sand[2]), (111, INK), (118, sand[2]), (125, INK), (132, sand[0]), (139, INK), (145, sand[0]))])
    if slot:
        p.ln(CRACK, INK, 8)
        p.ln(CRACK, lava[1], 4.4)

DRAW = ['range', 'arm_far', 'elbow_far', 'hand', 'thumb', 'cliff', 'fault', 'lip_left', 'lip_right', 'roots', 'arm_near', 'grove', 'fist_near', 'head', 'chin', 'crest', 'brow']


def fine(p):
    # Close marks for a camera that sees about 20 screen pixels per logical unit.
    def fan(xs, y0, y1, step, bend, pal, w=.6):
        return [([(x, y0+i*step+b) for x, b in zip(xs, bend)], (INK, pal[2], pal[0])[i % 3], w) for i in range(int((y1-y0)/step)+1)]
    if p.name == 'thumb':
        inside(p, poly(pts(THUMB)), fan((192, 204, 217, 230), 150, 196, 1.25, (4, 0, 1.4, 5), sand))
        nail = poly(pts([206, 170, 209, 162, 217, 160, 224, 165, 225, 174, 222, 184, 210, 184]))
        p.cel(nail, rock, 2, 1.6, .9)
        inside(p, nail, [([(206.5+i*1.25, 160), (207.5+i*1.25, 171), (206.1+i*1.25, 185)], (rock[2], INK, rock[0])[i % 3], .6) for i in range(15)])
        for i in range(9):          # moss packed along the cuticle
            p.cel(ell(206+i*2.1, 164.5-3.2*math.sin(i/8*math.pi), 1.5, 1.3), pine, .6, .5, .5)
    elif p.name in ('chin', 'chin_cracked'):
        inside(p, poly(pts(CHIN)), fan((122, 150, 184, 216), 96, 152, 1.3, (0, 4, 3, -2), sand))
        x0, y0 = 189, 121           # an old sea shell pressed into the jaw
        p.cel(ell(x0, y0, 5.6, 5.4), rock, 1.6, 1.2, .9)
        ribs = [i*math.tau/18 for i in range(18)]
        inside(p, ell(x0, y0, 5.4, 5.2), [([(x0+1.6*math.cos(a), y0+1.6*math.sin(a)), (x0+5.4*math.cos(a+.2), y0+5.2*math.sin(a+.2))], rock[0], .5) for a in ribs]
               + [([(x0+(5-.52*i)*math.cos(i*.72), y0+(4.8-.5*i)*math.sin(i*.72)) for i in range(10)], INK, .8)])
        if p.name == 'chin_cracked':
            inside(p, poly(pts(CHIN)), [([(x+k, y) for x, y in CRACK], c, w) for k, c, w in
                                        ((0, INK, 6.4), (0, lava[0], 4.8), (.3, lava[1], 3.2), (-.5, lava[2], .8), (1.1, lava[0], .5), (.5, INK, .45))])
    elif p.name == 'fault':
        inside(p, SEAM_D, [([(x+k*1.25, y) for x, y in SEAM], (lava[2], lava[0], '#ffb640')[k % 3], .6) for k in range(-6, 7)])
    elif p.name.startswith('lip_'):
        s, pal = (-1, sand) if p.name == 'lip_left' else (1, rock)
        inside(p, p.lip, [([(x+s*(6.6+k*1.3), y) for x, y in SEAM], (pal[2], INK, pal[0])[k % 3], .6) for k in range(18)]+[([(x+s*5.4, y) for x, y in SEAM], lava[1], 1)])
    elif p.name == 'roots':
        for a in VINES:
            inside(p, tube(a, [6, 4, 3.4, 2.4]), [([(x, y+k) for x, y in a], root_[0] if k else root_[2], .5) for k in (-1.1, 0, 1.1)])


if __name__ == '__main__':
    rig = vec.publish(root, parts, DRAW, ('thumb', 'chin', 'chin_cracked', 'fault', 'lip_left', 'lip_right', 'roots', 'hand', 'elbow_far', 'arm_far'), fine, 17)
    rig['points'] = dict(thumb=[214, 176], fault=[148, 166], chin=[194, 130])
    for phase in rig['colossal']:
        phase.pop('swap', None)
    rig['colossal'][1]['omit'] = ['cliff']      # the open fault fills the view, so the wall behind it never shows
    rig['colossal'][2]['swap'] = dict(chin='chin_cracked')
    (root / 'rig.json').write_text(json.dumps(rig, indent=2)+'\n')
    import pose  # noqa: F401  adds the stage keys
