# Build from any working directory. Set CHROMIUM for a system browser.
import json, math, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root.parents[1] / 'tools'))
import vec
from vec import Part, poly, tube, cat, ell, INK
parts = []

stone = ('#2c2840', '#5d5677', '#a79dc2')
velvet = ('#3a1d63', '#7443ad', '#bd95f0')
cloth = ('#6d1a3c', '#c23a58', '#ff97a2')
gold = ('#96502c', '#e8ab3e', '#fff0a4')
steel = ('#3d4664', '#8b98ba', '#eef4ff')
dark = ('#1b1c30', '#3a3f5e', '#6f7aa2')
ermine = ('#9c90b4', '#e6def0', '#ffffff')
skin = ('#83748c', '#c9bac6', '#fff2ea')
ruby = ('#7c1236', '#ec3f63', '#ffc3c6')
glow = ('#1f86bd', '#5cdcf0', '#eaffff')


def joint(name, x, y, parent=None, slot=None):
    p = Part(name, (x, y), parent)
    if slot:
        p.slot = slot
    parts.append(p)
    return p


def pts(xy):
    return list(zip(xy[::2], xy[1::2]))


def block(p, xy, pal, s=5, h=3.4, ink=3.3):
    p.cel(poly(pts(xy)), pal, s, h, ink)


# ---- throne: a fan of surrendered swords behind a ribbed seat ----
p = joint('blades', 63, 78, 'throne')
for a, l in ((-52, 80), (-34, 91), (-16, 98), (2, 100), (20, 94)):
    t = math.radians(a)
    u, v = (math.sin(t), -math.cos(t)), (math.cos(t), math.sin(t))
    at = lambda s, w: (62+u[0]*s+v[0]*w, 102+u[1]*s+v[1]*w)
    p.cel(poly([at(20, -6), at(l-12, -6), at(l, 0), at(l-12, 6), at(20, 6)]), steel, (4, 1), (2.6, 1), 3.2)
    p.ln([at(34, 0), at(l-13, 0)], dark[0], 3)
p = joint('throne', 58, 168)
block(p, [12, 188, 15, 60, 34, 44, 62, 36, 92, 46, 108, 62, 112, 188], stone, 6, 4, 4)
for x in (27, 42):          # tall ribs carry the back
    p.cel(tube([(x, 60), (x-1, 110), (x-2, 160)], [9, 9, 9], False), stone, 3, 2.6, 3)
block(p, [8, 188, 8, 172, 14, 162, 118, 162, 124, 172, 124, 188], dark, 5, 3.4, 3.6)
for y, c in ((171, gold[1]), (179, gold[0])):
    p.ln([(14, y), (66, y), (118, y)], c, 3.2)

# ---- far arm ----
p = joint('arm_far', 138, 82, 'robe')
p.cel(tube([(138, 82), (154, 92), (166, 100)], [30, 26, 23]), velvet, 5, 3.6, 3.5)
p.ln([(142, 73), (153, 84), (165, 91)], velvet[2], 3)
p.ln([(137, 90), (149, 100), (160, 106)], velvet[0], 3)
p = joint('elbow_far', 166, 100, 'arm_far')
p.cel(tube([(166, 100), (184, 92), (201, 76)], [24, 22, 18]), steel, 5, 3.6, 3.4)
for x, y in [(176, 97), (186, 91)]:
    p.ln([(x-5, y-10), (x+1, y), (x+4, y+9)], INK, 2.8)

# ---- the great sword ----
p = joint('sword', 202, 72, 'elbow_far')
block(p, [189, 88, 215, 88, 215, 172, 207, 188, 197, 188, 189, 172], steel, (7, 0), (5, 0), 3.5)
p.ln([(198.5, 96), (198.5, 180)], INK, 3)
p.ln([(205.5, 96), (205.5, 180)], dark[2], 3)
block(p, [177, 90, 180, 76, 195, 80, 209, 80, 224, 76, 227, 90, 212, 96, 192, 96], gold, 4, 3, 3.4)
block(p, [197, 82, 198, 54, 206, 54, 207, 82], velvet, 3, 2.4, 3)
p.cel(poly(pts([202, 38, 212, 47, 202, 57, 192, 47])), gold, 3.4, 2.8, 3.2)
p = joint('grip', 202, 72, 'sword')
block(p, [190, 60, 211, 59, 215, 68, 211, 79, 193, 80, 188, 70], steel, 4, 3, 3.3)
p.ln([(192, 67), (212, 66)], INK, 2.8)
p.ln([(193, 73.5), (211, 73)], INK, 2.8)

# ---- greaves ----
for name, x, pal in (('boot_far', 176, dark), ('boot_near', 150, steel)):
    p = joint(name, x, 164)
    block(p, [x-15, 188, x-13, 150, x+11, 150, x+13, 172, x+22, 180, x+22, 188], pal, 5, 3.6, 3.6)
    p.ln([(x-5, 154), (x-5, 186)], pal[2], 3)
    p.ln([(x+3, 154), (x+4, 172), (x+13, 183)], INK, 3)

# ---- robe ----
p = joint('robe', 104, 128)
p.cel(cat([(66, 138, 1), (62, 104), (72, 74), (98, 60), (132, 62), (150, 82), (152, 112), (146, 138, 1)]), velvet, 6, 4, 4)
for i, x in enumerate((112, 121, 130, 139)):
    p.ln([(x-4, 78), (x, 104), (x+2, 134)], (gold[1], INK, gold[1], velvet[0])[i], 3.2)
p.ln([(74, 88), (71, 108), (74, 132)], velvet[2], 3.2)
p.ln([(84, 104), (83, 118), (86, 134)], velvet[0], 3.2)
p = joint('skirt', 98, 138, 'robe')
p.cel(cat([(66, 126, 1), (104, 116), (148, 116), (176, 128), (183, 146), (178, 166, 1), (166, 161), (152, 171), (138, 163),
           (122, 174), (108, 165), (92, 176), (78, 167), (62, 176, 1)]), velvet, 6, 4, 3.8)
for i, (a, b, c) in enumerate([((84, 128), (78, 146), (74, 164)), ((97, 124), (92, 144), (90, 168)), ((111, 122), (108, 142), (107, 160)),
                               ((125, 121), (124, 142), (122, 166)), ((139, 121), (141, 142), (139, 158)), ((152, 122), (158, 140), (154, 164)),
                               ((165, 127), (172, 142), (168, 157))]):
    p.ln([a, b, c], velvet[2] if i % 2 else velvet[0], 3.3)
p = joint('ermine', 110, 70, 'robe')
p.cel(cat([(68, 92, 1), (72, 70), (96, 54), (132, 54), (152, 68), (156, 88, 1), (146, 82), (138, 92, 1), (126, 84), (116, 96, 1),
           (104, 86), (92, 98, 1), (82, 87)]), ermine, 5, 3.6, 3.6)
for x, y in [(84, 72), (101, 67), (119, 67), (137, 70)]:
    p.ln([(x, y-5), (x-1, y+3), (x-3, y+10)], ermine[0], 3.2)

# ---- head ----
p = joint('head', 126, 68, 'robe')
p.cel(cat([(104, 64, 1), (101, 40), (110, 26), (134, 24), (147, 34), (148, 46), (154, 56, 1), (147, 60, 1), (142, 74), (114, 76)]), skin, 5, 3.6, 3.8)
p.ln([(121, 41), (132, 41), (138, 46)], INK, 4.4)
p.ln([(152, 41), (145, 43), (142, 46)], INK, 4)
p.cel(ell(131, 48, 5, 3.2), glow, 1.4, 1.2, 2.4)
p.cel(ell(146.5, 47, 3.4, 2.8), glow, 1.2, 1, 2.2)
p.ln([(121, 54), (126, 61), (135, 63)], skin[0], 3)
for i in range(3):        # hair in long parallel locks
    p.cel(tube([(110-i*5, 30+i*3), (103-i*4, 50), (105-i*6, 72+i*4)], [9, 10, 5]), ermine, 3, 2.4, 3)
p = joint('beard', 134, 62, 'head')
p.cel(cat([(116, 60, 1), (128, 62), (138, 58), (151, 61, 1), (153, 76), (148, 94), (139, 112, 1), (128, 98), (119, 80)]), ermine, 5, 3.6, 3.5)
for a, b, c in [((125, 68), (129, 84), (136, 100)), ((133, 66), (136, 82), (139, 102)), ((142, 66), (144, 80), (141, 96))]:
    p.ln([a, b, c], ermine[0], 3)
p.cel(cat([(127, 60), (140, 55), (153, 60), (147, 65), (140, 62), (133, 66)]), ermine, 2.4, 2, 2.8)


def crown(p, at, tone=gold, split=None):
    # Three tall leaves on a plain band. at() maps crown space onto the brow or the fist.
    for x in (-15, 0, 15):
        p.cel(poly([at(x-8, 2), at(x-8, -12), at(x, -29 if x else -35), at(x+8, -12), at(x+8, 2)]), tone, 3.6, 3, 3.2)
    p.cel(poly([at(-24, 9), at(-23, -4), at(23, -4), at(24, 9)]), tone, 3.4, 3, 3.3)
    p.ln([at(-18, 2.6), at(18, 2.6)], gold[0], 3)


p = joint('crown', 125, 30, 'head')
crown(p, lambda x, y: (125+x*.98-y*.1, 27+y*.88+x*.03))
p = joint('brow', 125, 30, slot='crown')
p.cel(cat([(101, 38, 1), (103, 24), (118, 17), (136, 17), (149, 28), (150, 36, 1), (126, 32)]), ermine, 4, 3, 3.3)
for x in (113, 125, 137):
    p.ln([(x, 20), (x-2, 30)], ermine[0], 3)

# ---- near arm, signet hand and the crown he tears off to fight with ----
p = joint('arm_near', 96, 86, 'robe')
p.cel(tube([(96, 86), (110, 108), (126, 124)], [36, 32, 28]), velvet, 6, 4, 3.6)
p.ln([(99, 100), (108, 116), (120, 127)], velvet[0], 3.3)
p.ln([(109, 92), (119, 106), (131, 115)], velvet[2], 3.3)
for i, (x, y, w) in enumerate([(98, 98, 20), (95, 86, 24), (92, 74, 27)]):    # stacked shoulder lames
    p.cel(cat([(x-w, y+8, 1), (x-w*.8, y-7), (x, y-14), (x+w*.8, y-6), (x+w, y+9, 1), (x+w*.4, y+3), (x-w*.4, y+3)]), gold if i == 1 else steel, 4, 3, 3.3)
p = joint('elbow_near', 126, 122, 'arm_near')
p.cel(tube([(126, 122), (146, 126), (166, 122)], [28, 26, 22]), steel, 5, 3.8, 3.6)
for x in (138, 148, 158):
    p.ln([(x-1, 113), (x+2, 124), (x, 136)], INK, 2.8)
p.cel(poly(pts([112, 122, 122, 108, 135, 112, 137, 128, 126, 138, 115, 134])), gold, 4, 3, 3.3)
p.ln([(119, 126), (126, 116)], gold[2], 3)
p = joint('hand', 164, 122, 'elbow_near')
block(p, [153, 110, 166, 104, 186, 106, 193, 114, 193, 130, 186, 139, 164, 140, 153, 133], steel, 5, 3.6, 3.6)
for y in (113, 122, 131):
    p.ln([(180, y), (191, y)], INK, 2.8)
p.ln([(159, 112), (158, 131)], steel[2], 3)
p = joint('signet', 176, 122, 'hand')
p.cel(poly([(176+12*math.cos(math.radians(a)), 122+12.5*math.sin(math.radians(a))) for a in range(22, 360, 45)]), gold, 3.6, 3, 3.3)
p.cel(poly(pts([176, 114, 183, 122, 176, 130, 169, 122])), ruby, 3, 2.4, 2.8)
p = joint('knuckle', 170, 134, 'hand')
block(p, [158, 130, 172, 129, 187, 131, 184, 141, 162, 142], steel, 3, 2.6, 3)

FIST = lambda x, y: (174-y*.72, 122+x*.8)

def split_ink():
    # Inked on both layers, so no gold shows through where the halves meet.
    crack = ' L'.join('{:.2f} {:.2f}'.format(*FIST(*q)) for q in [(1, -40), (-.5, -30), (2.5, -14), (0, 0), (2, 12)])
    return f'<path d="M{crack}" fill="none" stroke="{INK}" stroke-width="1.5" stroke-linejoin="round"/>'


for name, slot, lo, hi in (('crown_a', 'signet', -26, 1.4), ('crown_b', 'knuckle', -1, 26)):
    p = joint(name, *next(q.pivot for q in parts if q.name == slot), slot=slot)
    p.out.append(f'<clipPath id="{name}"><path d="{poly([FIST(lo, -48), FIST(hi, -48), FIST(hi-1.5, -30), FIST(hi+1.5, -14), FIST(hi-1, 0), FIST(hi+1, 14), FIST(lo, 14)]) if slot == 'signet' else poly([FIST(hi, -48), FIST(lo+2, -48), FIST(lo+.5, -30), FIST(lo+3.5, -14), FIST(lo+1, 0), FIST(lo+3, 14), FIST(hi, 14)])}"/></clipPath><g clip-path="url(#{name})">')
    crown(p, FIST)
    p.out.append(split_ink()+'</g>')

DRAW = ['blades', 'throne', 'arm_far', 'elbow_far', 'sword', 'grip', 'boot_far', 'robe', 'boot_near', 'skirt', 'ermine',
        'head', 'beard', 'crown', 'arm_near', 'elbow_near', 'hand', 'signet', 'knuckle']


def fine(p):
    # Close marks for a camera that sees about 20 screen pixels per logical unit.
    def stroke(points, c, width):
        p.out.append(f'<path d="{vec.line(points)}" fill="none" stroke="{c}" stroke-width="{width}" stroke-linecap="round"/>')
    if p.name == 'sword':
        for i in range(40):                 # damascened steel runs down both flats
            y = 98+i*1.9
            for x, s in ((192, 1), (212, -1)):
                stroke([(x, y), (x+s*1.7, y+1.6), (x+s*4.8, y+.8)], INK if i % 2 else (steel[2] if s > 0 else '#ffffff'), .62)
        block(p, [199.2, 97, 204.8, 97, 204.8, 181, 199.2, 181], dark, (1.2, 0), (.9, 0), .8)
        for x in (197.9, 206.1):
            stroke([(x, 98), (x, 180)], steel[2], .7)
        glyphs = [[(200.8, 0), (203.2, 2.4), (200.8, 4.8)], [(200.8, 4.8), (202, 0), (203.2, 4.8)],
                  [(203.2, 0), (200.8, 1.6), (203.2, 3.2), (200.8, 4.8)], [(202, 0), (200.8, 2.4), (202, 4.8), (203.2, 2.4), (202, 0)]]
        for i, y in enumerate(range(99, 178, 7)):        # names of the fallen, cut into the fuller
            p.out.append(f'<path d="M{" L".join(f"{a} {y+b}" for a, b in glyphs[i % 4])}" fill="none" stroke="{gold[1]}" stroke-width=".75" stroke-linejoin="round" stroke-linecap="round"/>')
            stroke([(200.6, y+5.9), (203.4, y+5.9)], gold[0], .5)
        for y, s in ((104, 1), (131, -1), (151, 1), (161, -1), (168, 1)):     # old notches in the edge
            x = 190 if s > 0 else 214
            p.cel(poly([(x, y-1.8), (x+s*4, y+.3), (x, y+2.2)]), dark, .5, .4, .5)
        stroke([(192.4, 173), (199.4, 185.6)], steel[2], .8)
        stroke([(211.6, 173), (204.6, 185.6)], dark[1], .8)
    elif p.name == 'hand':
        for y in (109.5, 118, 127, 135.5):    # each finger is three lapped plates
            for i, x in enumerate((179.6, 184.2, 188.8)):
                p.cel(cat([(x-2.4, y-3.2, 1), (x+1.6, y-3), (x+2.5, y), (x+1.6, y+3), (x-2.4, y+3.2, 1)]), steel, .9, .7, .55)
                p.fill(ell(x-.4, y, .5, .5), gold[1])
        for i in range(8):
            stroke([(156+i*.5, 110+i*3.4), (161, 108.6+i*3.5), (166, 109.4+i*3.5)], [steel[2], steel[0], INK][i % 3], .6)
    elif p.name == 'signet':
        ring = lambda r, k=1.04: poly([(176+r*math.cos(math.radians(a)), 122+r*k*math.sin(math.radians(a))) for a in range(22, 360, 45)])
        for r, pal in ((11, gold), (8.9, dark), (8.3, gold)):
            p.cel(ring(r), pal, .8, .6, .5)
        for i in range(24):                 # milled rim
            a = i*math.tau/24
            stroke([(176+r*math.cos(a), 122+r*1.03*math.sin(a)) for r in (9.1, 9.9)], gold[0], .6)
        p.cel(poly(pts([176, 113.6, 183.6, 122, 176, 130.4, 168.4, 122])), ruby, 2.2, 1.6, .8)
        p.cel(poly(pts([176, 116.4, 181, 122, 176, 127.6, 171, 122])), ('#9d1a42', '#ff6380', '#ffe2de'), 1.4, 1, .55)
        for a in ([(176, 113.6), (176, 116.4)], [(183.6, 122), (181, 122)], [(176, 130.4), (176, 127.6)], [(168.4, 122), (171, 122)]):
            stroke(a, ruby[0], .55)
        stroke([(173.4, 124), (173.4, 119.6), (174.8, 121.4), (176, 118.8), (177.2, 121.4), (178.6, 119.6), (178.6, 124), (173.4, 124)], gold[2], .7)
    elif p.name == 'elbow_near':
        for x in (142, 146, 152, 156, 162):
            for d, c in ((0, steel[0]), (.9, steel[2])):
                stroke([(x+d, 113.6), (x+2+d, 124), (x+d, 135)], c, .6)
        for y in (116, 124, 132):
            for x in (150, 160):
                p.cel(ell(x, y, 1, 1), gold, .3, .3, .4)
    elif p.name.startswith('crown_'):
        lo, hi = (-26, .4) if p.name == 'crown_a' else (1.4, 26)
        p.out.append(f'<g clip-path="url(#{p.name})">')
        # Leaves and band again with fine ink, so the metal fills the crop instead of the outline.
        for c in (-15, 0, 15):
            t = -31.6 if c else -37.6+3
            p.cel(poly([FIST(c-7.4, 1), FIST(c-7.4, -11.8), FIST(c, t+2), FIST(c+7.4, -11.8), FIST(c+7.4, 1)]), gold, 1.8, 1.4, .8)
            for s in (-1, 1):
                for k in range(6):          # veins run from the midrib to the edge
                    y = -10.6-k*2.1
                    w = 6.2 if y > -11.6 else 6.2*(1-(-11.6-y)/16)
                    stroke([FIST(c+s*.8, y+1.4), FIST(c+s*max(.9, w*.84), y-.4)], INK if k % 2 else gold[2], .55)
            p.cel(poly([FIST(c-3.6, -4.4), FIST(c, -9.6), FIST(c+3.6, -4.4), FIST(c, .4)]), ruby, 1, .8, .7)
        p.cel(poly([FIST(-22.4, 7.4), FIST(-21.6, -2.6), FIST(21.6, -2.6), FIST(22.4, 7.4)]), gold, 1.6, 1.2, .8)
        for y in (-.6, 5.4):
            stroke([FIST(-22, y), FIST(22, y)], gold[0], .5)
        for x in range(-21, 23, 3):         # beaded band
            p.cel(ell(*FIST(x, 2.4), 1.1, 1.1), gold, .5, .4, .5)
        p.out.append(split_ink()+'</g>')


if __name__ == '__main__':
    rig = vec.publish(root, parts, DRAW, ('sword', 'hand', 'signet', 'knuckle', 'elbow_near', 'crown_a', 'crown_b', 'boot_far', 'skirt'), fine, 18)
    rig['points'] = dict(blade=[202, 172], signet=[176, 124], crown=[184, 124])
    for phase in rig['colossal']:
        phase.pop('swap', None)
        phase['omit'] = [] if phase['point'] == 'blade' else ['arm_far', 'elbow_far', 'grip', 'sword']
    rig['colossal'][2]['swap'] = dict(crown='brow', signet='crown_a', knuckle='crown_b')
    (root / 'rig.json').write_text(json.dumps(rig, indent=2)+'\n')
    import pose  # noqa: F401  adds the stage keys
