"""Draws Siege Tortoise and writes its parts and poses. Set CHROMIUM for a system browser."""
import json, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root.parents[1]/'tools'), str(root/'source')]
from vec import INK, F, Part, S, cat, circle, ell, poly, publish, tube

skin = ('#1c4c5a', '#2f958a', '#86d8ae')
scale = ('#23706c', '#56b98c', '#c4f0b4')
far = ('#1a3147', '#235361', '#35776f')
# Lit then shaded facets, each from the oldest outer ring up to the peak.
scute = (('#5fae48', '#b4dc55', '#f4f8a8'), ('#2c6a48', '#559c42', '#a4cf55'))
keel = (('#3f9a62', '#8fd06a', '#e6f5a0'), ('#1c5552', '#2f7f5a', '#66b45c'))
seam = ('#173b4c', '#1d5560', '#2c7a78')
belly = ('#a8703c', '#e6b25c', '#ffe6a0')
timber = ('#6e3528', '#b9682c', '#eea650')
iron = ('#3b4870', '#7486b2', '#c9d8f2')
brass = ('#9a5220', '#f0ad3a', '#fff0a0')
horn = ('#b0714a', '#f2cf86', '#fff4cc')
bone = '#f7e6c0'
GROUND = 188  # every sole's level underside
parts = {}


def part(name, x, y, parent=None):
    p = parts[name] = Part(name, (x, y), parent)
    return p


def raised(p, pts, apex, pal, rings=(.7, .4), ink=3.1, chip=None):
    """A scute that climbs in growth rings to an off-centre peak. The facets right of the peak lie in shade."""
    ring = lambda q, c=pts: poly([(apex[0]+(x-apex[0])*q, apex[1]+(y-apex[1])*q) for x, y in c])
    lit, dark = pal
    inside = F(ring(1), lit[0])+F(ring(rings[0]), lit[1])+F(ring(rings[1]), lit[2])
    for a, b in zip(pts, pts[1:]+pts[:1]):
        if (a[0]+b[0])/2-apex[0]+((a[1]+b[1])/2-apex[1])*.6 > 0:
            inside += ''.join(F(ring(q, [apex, a, b]), c) for q, c in zip((1, *rings), dark))
    inside += f'<path d="{ring(rings[0])}" fill="none" stroke="{INK}" stroke-width="2.3" stroke-linejoin="round"/>'
    if pal is scute:
        inside += f'<path d="{ring(rings[1])}" fill="none" stroke="{INK}" stroke-width="1.7" stroke-linejoin="round"/>'
    p.cel(poly(pts), (lit[0],)*3, 0, 0, ink, inside)
    if chip:  # a broken corner shows the pale bone under the horn
        p.cel(poly(chip), ('#a8703c', '#dba766', bone), 1.6, 1.6, 2.5)


def rivet(p, x, y, r=3):
    p.cel(circle(x, y, r), brass, 1.2, 1, 2.1)


def strap(p, a, b, w):
    """Iron band across the rim from a to b, bent over the top edge and pinned twice."""
    (x, y), (u, v) = a, b
    p.cel(cat([(x-w, y, 1), (x+w, y-1, 1), (u+w, v, 1), (u, v+4, 1), (u-w, v, 1)]), iron, 2.4, 2, 2.9)
    rivet(p, (x+u)/2, (y+v)/2, 4.2)


# ---- Legs: pillar shins under lapped scales, on wide clawed feet ----
LEGS = {  # hip, knee, ankle
    'hind': ((54, 134), (36, 151), (44, 173)), 'back': ((80, 134), (68, 152), (78, 173)),
    'fore': ((124, 134), (138, 152), (128, 173)), 'front': ((148, 130), (164, 149), (160, 173)),
}
for k, (hip, knee, ankle) in LEGS.items():
    near = k in ('hind', 'fore')
    x, y = ankle
    s = 1 if near else .86
    pal = skin if near else far
    p = part('foot_'+k, x, y)
    p.cel(cat([(x-12*s, y-6, 1), (x+10*s, y-6, 1), (x+17*s, y+4), (x+19*s, GROUND, 1), (x-17*s, GROUND, 1), (x-15*s, y+3)]), pal, 2.6, 2, 3.3)
    for i in range(3):  # broad claws, each with its own straight edge on the ground
        a = x-5*s+i*10*s
        p.cel(poly([(a-3*s, y+4), (a+3*s, y+3), (a+7.5*s, GROUND), (a-3.5*s, GROUND)]), horn if near else ('#6d5560', '#a98a7c', '#d6bd98'), 1.8, 1.6, 2.4)
    p = part('shin_'+k, *ankle, 'foot_'+k)
    p.cel(tube([ankle, knee], [25*s, 29*s]), pal, 3.4, 2.6, 3.4)
    p.cel(cat([(x-13*s, y-9, 1), (x, y-13), (x+12*s, y-9, 1), (x+13*s, y, 1), (x+1, y-3), (x-13*s, y, 1)]), (pal[0], pal[1], pal[2]), 2, 2, 2.6)
    p = part('thigh_'+k, *knee, 'shin_'+k)
    p.cel(tube([knee, ((knee[0]+hip[0])/2, (knee[1]+hip[1])/2), hip], [30*s, 36*s, 40*s]), pal, 4.4, 3.2, 3.5)
    if near:  # knee scales lap upwards like tiles
        u, v = knee
        p.cel(cat([(u-10, v-12, 1), (u+4, v-14), (u+13, v-9, 1), (u+10, v+4), (u-2, v+9, 1), (u-12, v+2)]), scale, 2.6, 2.2, 2.7)

# ---- Hidden linkage that places the shell: it lies behind the scutes and shrinks away while the shell rolls ----
HUB, PIN, ELBOW = (94, 108), (58, 134), (61, 100)
for name, a, b, parent in (('axle', PIN, ELBOW, None), ('crank', ELBOW, HUB, 'axle')):
    part(name, *a, parent).fill(tube([a, b], [7, 7]), INK)

# ---- Shell floor and tail ----
p = part('tail', 40, 138, 'shell')
p.cel(tube([(44, 136), (24, 143), (10, 156), (2, 174)], [24, 18, 12, 3]), skin, 2.6, 2, 3.2)
for x, y, dx, dy in ((26, 134, -9, -9), (13, 145, -10, -6), (5, 158, -9, -1)):
    p.cel(poly([(x-5, y+5), (x+dx, y+dy), (x+6, y-2)]), horn, 1.6, 1.4, 2.4)
p = part('shell', *HUB, 'crank')
p.cel(cat([(40, 96, 1), (150, 92, 1), (160, 136), (146, 154), (128, 161, 1), (60, 161, 1), (42, 152), (32, 136)]), belly, 3.4, 2.4, 3.6,
      F(cat([(28, 118, 1), (164, 108, 1), (160, 136), (128, 148), (60, 148), (32, 138)]), belly[0])
      + S([(76, 140), (74, 162)], INK, 2.6)+S([(100, 142), (101, 162)], INK, 2.6)+S([(122, 140), (126, 162)], INK, 2.6))

# ---- Neck: two links in lapped folds, so it can draw straight back under the rim ----
NECK = ((126, 122), (154, 133), (182, 106))
p = part('neck_1', *NECK[0], 'shell')
p.cel(tube([(126, 122), (140, 130), (156, 134)], [34, 38, 38]), skin, 4, 3, 3.4)
p = part('neck_2', *NECK[1], 'neck_1')
p.cel(tube([(153, 132), (174, 129), (184, 106)], [38, 42, 36]), skin, 4, 3, 3.4)
for a, b, c in (((154, 112), (166, 134), (158, 156)), ((166, 110), (180, 134), (173, 155)), ((178, 108), (194, 130), (189, 149))):
    p.cel(cat([(a[0]-7, a[1]+2, 1), (a[0]+4, a[1]-1), b, (c[0]+4, c[1]), (c[0]-4, c[1]+3, 1), (b[0]-11, b[1])]), scale, 2.8, 2.4, 3)

p = part('jaw', 192, 117, 'head')
p.cel(cat([(184, 111, 1), (204, 116), (221, 115, 1), (227, 122, 1), (218, 133), (200, 137), (185, 128)]), skin, 3, 2, 3.3,
      F(cat([(190, 107, 1), (228, 107, 1), (220, 120), (202, 123)]), '#5c1f3a'))
p.cel(cat([(207, 123, 1), (218, 120), (224, 110, 1), (231, 123), (221, 136, 1), (207, 136, 1)]), horn, 2.6, 2.2, 3)
p = part('head', 182, 106, 'neck_2')
p.cel(cat([(172, 99), (177, 79), (196, 69), (217, 79), (226, 97, 1), (218, 115, 1), (200, 118), (189, 127), (175, 119)]), skin, 4, 3, 3.6)
p.cel(cat([(213, 83, 1), (226, 90), (236, 103), (236, 128, 1), (227, 117, 1), (212, 117, 1), (200, 112, 1), (212, 101)]), horn, 3.4, 3, 3.4)
p.fill(ell(225, 99, 2.8, 2, 30), INK)
# Cheek plate, then the eye sunk between it and the brow.
p.cel(cat([(173, 102, 1), (185, 104), (199, 114, 1), (192, 124), (178, 121, 1)]), scale, 3, 2.6, 2.9)
p.fill(cat([(182, 88, 1), (200, 83), (218, 94, 1), (210, 107), (192, 106)]), '#14202f')
p.cel(cat([(188, 91, 1), (213, 95, 1), (207, 104), (194, 103)]), ('#e8702a', '#ffc53a', '#fff6a8'), 1.6, 2, 2)
p.fill(ell(203, 98, 2.5, 5, 8), INK)
# Brow of three lapped horns, swept back over the neck.
for d in ([(192, 85, 1), (185, 73), (162, 65, 1), (170, 81), (180, 94, 1)], [(208, 83, 1), (198, 67), (174, 53, 1), (182, 71), (190, 88, 1)],
          [(223, 91, 1), (216, 73), (194, 57, 1), (197, 73), (200, 88, 1), (212, 94, 1)]):
    p.cel(cat(d), ('#2c6a48', '#74bd4c', '#dcf08a'), 3.4, 2.8, 3.3)

# ---- Carapace: raised scutes over dark seams, bound in siege timber ----
p = part('carapace', *HUB, 'shell')
p.cel(cat([(166, 114, 1), (160, 90), (144, 68), (118, 52), (88, 47), (58, 57), (36, 79), (24, 104), (22, 124, 1), (92, 144)]), seam, 4, 3, 3.7)
raised(p, [(28, 114), (37, 88), (57, 66), (62, 73), (69, 100), (63, 133), (28, 124)], (42, 94), scute)
raised(p, [(129, 66), (146, 72), (158, 92), (164, 114), (129, 133), (136, 101)], (146, 90), scute)
raised(p, [(57, 60), (96, 54), (101, 98), (95, 140), (63, 133), (69, 100)], (80, 88), scute, chip=[(69, 100), (78, 104), (76, 113), (81, 121), (72, 127), (64, 126)])
raised(p, [(96, 54), (129, 62), (136, 101), (129, 133), (95, 140), (101, 98)], (114, 88), scute, chip=[(136, 101), (127, 97), (125, 88), (118, 82), (122, 74), (132, 78)])
for pts, apex in (([(27, 96), (14, 66), (47, 66), (45, 82)], (20, 70)), ([(42, 80), (34, 40), (70, 53), (66, 70)], (39, 46)),
                  ([(126, 72), (152, 45), (156, 88), (144, 86)], (149, 53)), ([(64, 69), (70, 22), (100, 48), (96, 65)], (74, 31)),
                  ([(94, 65), (116, 20), (131, 60), (124, 73)], (115, 29))):
    raised(p, pts, apex, keel, (.7, .38), 3.4)
# Three beams lap end over end. The outer two are shod in iron.
def beam(pts, grain):
    p.cel(cat(pts), timber, 4, 3.4, 3.5, ''.join(S(g, timber[0], 2.2) for g in grain))
beam([(18, 112, 1), (42, 121), (72, 128, 1), (70, 149, 1), (42, 143), (20, 134, 1)], [[(26, 125), (46, 131), (70, 138)]])
beam([(172, 103, 1), (148, 116), (116, 126, 1), (118, 147, 1), (148, 138), (172, 126, 1)], [[(166, 116), (144, 127), (120, 135)]])
beam([(62, 125, 1), (94, 131), (126, 124, 1), (128, 146, 1), (94, 153), (62, 148, 1)], [[(72, 139), (84, 141), (92, 141)], [(100, 142), (112, 140), (120, 138)]])
strap(p, (66, 121), (66, 150), 7.5)
strap(p, (122, 120), (123, 148), 7.5)
p.cel(cat([(12, 107, 1), (30, 113, 1), (32, 140, 1), (16, 134, 1), (10, 121)]), iron, 3, 2.6, 3.2)
p.cel(cat([(157, 108, 1), (170, 100, 1), (179, 113, 1), (172, 129, 1), (158, 135, 1)]), iron, 3, 2.6, 3.2)
rivet(p, 22, 124, 4)
rivet(p, 167, 118, 4)

if __name__ == '__main__':
    limb = lambda *ks: [f'{n}_{k}' for k in ks for n in ('foot', 'shin', 'thigh')]
    order = ['axle', 'crank']+limb('back', 'front')+['tail', 'shell', 'neck_1', 'neck_2', 'jaw', 'head']+limb('hind', 'fore')+['carapace']
    # Legs are drawn from the sole up, but they hang from the shell so that they can be drawn into it.
    for k, (hip, knee, ankle) in LEGS.items():
        for name, pivot, parent in (('thigh_', hip, 'shell'), ('shin_', knee, 'thigh_'+k), ('foot_', ankle, 'shin_'+k)):
            parts[name+k].pivot, parts[name+k].parent = pivot, parent
    rig = publish(root, parts.values(), order)
    if not rig['close']:
        del rig['close']
    if (root/'source'/'pose.py').exists():
        import pose
        pose.write(rig, LEGS)
    (root/'rig.json').write_text(json.dumps(rig, indent=1)+'\n')
