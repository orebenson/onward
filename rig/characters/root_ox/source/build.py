"""Draws Root Ox and writes its parts and poses. Set CHROMIUM for a system browser."""
import json, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root.parents[1]/'tools'), str(root/'source')]
from vec import INK, F, Frame, Part, S, cat, ell, publish, sample, tube

bark = ('#4b2a2b', '#8a4f33', '#c98849')
far_bark = ('#2f1c26', '#573530', '#855a3f')
hollow = ('#24131f', '#3b2128', '#5a3530')
wood = ('#8f6440', '#dcb273', '#fff0c4')
far_wood = ('#5f4437', '#9a7550', '#c9a673')
moss = ('#2b6136', '#57a03e', '#b9e55f')
far_moss = ('#1d4431', '#3a7038', '#6f9f48')
hoof = ('#2f2033', '#5d3e50', '#a67a80')
far_hoof = ('#231929', '#443041', '#6e5160')
sap = ('#6fd23a', '#d2ff5c', '#fbffdc')
SOLE = 188  # the straight underside of all four hooves
parts = {}


def part(name, x, y, parent=None):
    p = parts[name] = Part(name, (x, y), parent)
    return p


def scute(p, a, b, w, pal, ink=2.8):
    """One overlapping bark plate from a to b, square at the root and pointed at the free end."""
    f = Frame(a, b)
    L = f.L
    p.cel(cat([f(0, -w*.42, 1), f(L*.55, -w*.5), f(L, 0, 1), f(L*.6, w*.46), f(0, w*.42, 1)]), pal, (w*.17, w*.17), (w*.14, w*.14), ink)


def leaf(p, a, b, w, pal, ink=2.8):
    f = Frame(a, b)
    L = f.L
    lower = F(cat([f(0, 0, 1), f(L*.5, w*.04), f(L, 0, 1), f(L*.5, w), f(0, w, 1)]), pal[0])
    p.cel(cat([f(0, -w*.16, 1), f(L*.4, -w*.5), f(L, 0, 1), f(L*.4, w*.5), f(0, w*.16, 1)]), pal, 0, (1.6, 1.6), ink, lower)


def plait(p, path, w0, w1, n, pal, ink=2.6):
    """A tapering braid ending in a point. Each strand starts at one edge and tucks under the next from the other side."""
    c = sample(path, 20)
    m = len(c)-1
    p.fill(tube(path, [w0*.8, (w0+w1)*.4, w1*.7]), INK)
    p.cel(cat([(*Frame(c[-9], c[-1])(0, -w1*.5), 1), (*Frame(c[-9], c[-1])(Frame(c[-9], c[-1]).L*1.5, 0), 1), (*Frame(c[-9], c[-1])(0, w1*.5), 1)]), pal, 1.4, 1.4, ink)
    for k in range(n):
        i, j = int(k/n*m), min(m, int((k+2.1)/n*m))
        w = w0+(w1-w0)*k/n
        f = Frame(c[i], c[j])
        t = w if k % 2 else -w
        L = f.L
        p.cel(cat([f(-L*.06, -t*.12), f(L*.06, t*.46), f(L*.5, t*.56), f(L*.86, t*.2), f(L, -t*.3, 1), f(L*.5, -t*.16)]), pal, (w*.12, w*.12), (w*.11, w*.11), ink)


# ---- Tail: a hanging root with a leaf tuft ----
p = part('tuft', 11, 134, 'tail')
for a, b, w in (((12, 132), (3, 160), 13), ((13, 132), (22, 160), 13), ((12, 130), (12, 168), 14)):
    leaf(p, a, b, w, moss)
p = part('tail', 30, 104, 'trunk')
plait(p, [(34, 104), (18, 104), (10, 118), (11, 136)], 15, 9, 4, bark)

# ---- Legs: the hind pair rise from planted hooves, the fore pair hang from their own shoulders so they can scrape ----
LEGS = {  # hip, knee, ankle
    'back': ((70, 126), (82, 150), (74, 171)), 'front': ((146, 113), (164, 143), (155, 171)),
    'hind': ((44, 126), (55, 150), (40, 171)), 'fore': ((114, 113), (101, 144), (116, 171)),
}
for k, (hip, knee, ankle) in LEGS.items():
    near = k in ('hind', 'fore')
    rear = k in ('hind', 'back')
    (a, b), (c, d), (x, y) = hip, knee, ankle
    skin, plate, nail = (bark, wood, hoof) if near else (far_bark, far_wood, far_hoof)
    p = part('foot_'+k, x, y, None if rear else 'shin_'+k)
    # Cloven: two toes, each with its own straight sole.
    p.cel(cat([(x-12, SOLE, 1), (x-9, y+1), (x, y-7), (x+9, y+1), (x+16, SOLE, 1)]), nail, 2.6, 2.4, 3)
    p.cel(cat([(x+2, SOLE, 1), (x+1, y+7), (x+7, y+2), (x+12, y+7), (x+16, SOLE, 1)]), nail, 2.2, 2.6, 2.6)
    p = part('shin_'+k, *((x, y) if rear else (c, d)), 'foot_'+k if rear else 'thigh_'+k)
    p.cel(tube([ankle, ((x+c)/2-(2 if rear else 0), (y+d)/2), knee], [16, 15, 19]), skin, 2.8, 2.4, 3.2)
    # A root wound round the fetlock.
    p.cel(tube([(x-9, y-1), (x, y+2), (x+10, y-3)], [8, 9, 7]), plate, 1.8, 1.8, 2.6)
    p = part('thigh_'+k, *((c, d) if rear else (a, b)), 'shin_'+k if rear else ('shoulder' if near else 'shoulder_far'))
    if rear:
        p.cel(cat([(a-20, b-12), (a-6, b-28), (a+15, b-20), (a+20, b), (c+10, d+1), (c, d+9), (c-10, d+4), (a-15, b+13)]), skin, 4.4, 3.8, 3.5)
    else:
        p.cel(tube([hip, ((a+c)/2, (b+d)/2), knee], [34, 28, 20]), skin, 3.4, 3, 3.4)
    if near and rear:
        scute(p, (a+8, b-20), (a-10, b+6), 22, bark)
        scute(p, (c+7, d-14), (c-9, d+3), 17, bark)
    elif near:
        scute(p, (c+7, d-12), (c-6, d+7), 17, bark)
    else:
        scute(p, (c+6, d-10), (c-6, d+7), 14, far_bark)

# ---- Far shoulder: a second blade that rises above the hump when its hoof takes the weight ----
p = part('shoulder_far', 125, 104, 'trunk')
p.cel(cat([(118, 104), (120, 66), (134, 40), (150, 42), (166, 66), (168, 100), (158, 128), (134, 130)]), far_bark, 4, 3.6, 3.5)
scute(p, (138, 44), (164, 74), 20, far_wood)

# ---- Trunk: bark hide, split over a dark hollow that root ribs hold shut ----
p = part('trunk', 46, 122, 'thigh_hind')
p.cel(cat([(22, 118), (26, 96), (44, 82), (66, 74), (84, 52), (108, 36), (132, 40), (150, 60), (158, 92), (154, 128), (132, 146), (100, 150), (64, 146), (34, 138)]), bark, 5, 4, 3.7)
p.fill(cat([(58, 92, 1), (78, 80), (104, 82, 1), (108, 146, 1), (84, 146), (62, 138, 1)]), INK)
p.cel(cat([(61, 94, 1), (79, 84), (102, 86, 1), (105, 143, 1), (84, 143), (65, 136, 1)]), hollow, 0, 3, 0)
for x0, y0, x1, y1 in ((63, 80, 63, 142), (79, 72, 78, 147), (95, 68, 94, 149)):
    p.cel(tube([(x0, y0), (x0-7, (y0+y1)/2), (x1+3, y1)], [13, 11, 9]), wood, 2.6, 2.2, 2.7)

# ---- Crest: leaves rooted along the hump ----
p = part('crest', 100, 46, 'trunk')
for a, b, w in (((72, 70), (42, 44), 19), ((86, 56), (58, 20), 21), ((101, 46), (84, 6), 22), ((116, 42), (118, 4), 21)):
    leaf(p, a, b, w, moss, 3)
p.cel(tube([(64, 80), (82, 62), (102, 46), (126, 42)], [11, 13, 13, 10]), wood, 2.4, 2.4, 2.8)

# ---- Near shoulder: a burl with its growth rings cut open ----
p = part('shoulder', 93, 100, 'trunk')
p.cel(cat([(88, 100), (92, 74), (110, 60), (130, 64), (142, 84), (140, 112), (126, 132), (104, 132), (91, 118)]), bark, 5, 4, 3.6)
p.fill(ell(115, 94, 20, 24, 12), INK)
p.cel(ell(115, 94, 17.5, 21.5, 12), wood, 3, 2.6, 0, F(ell(116, 95, 12.4, 15.4, 12), INK)+F(ell(116.5, 95.6, 10, 13, 12), bark[1])+F(ell(117, 96.5, 6, 8, 12), INK)+F(ell(117.4, 97, 3.4, 5.2, 12), wood[1]))

# ---- Neck: moss mane over a thick root neck ----
p = part('neck', 138, 92, 'trunk')
p.cel(cat([(124, 78), (140, 58), (160, 64), (176, 84), (176, 116), (160, 134), (138, 130), (126, 108)]), bark, 4, 3.4, 3.4)
for a, b, w in (((160, 112), (156, 150), 19), ((146, 108), (136, 146), 20), ((144, 94), (122, 124), 20), ((146, 78), (114, 98), 21), ((152, 68), (118, 72), 20), ((164, 68), (136, 50), 18)):
    leaf(p, a, b, w, moss)

# ---- Head: low skull, bark nose guard and a boss of interlocked root bands that become the horns ----
p = part('horn_far', 186, 88, 'head')
plait(p, [(182, 86), (202, 74), (215, 82), (217, 98)], 19, 9, 6, far_wood)
p.cel(cat([(213, 95, 1), (216, 107), (224, 118, 1), (225, 105), (221, 94, 1)]), far_wood, 1.6, 1.6, 2.8)
p = part('jaw', 176, 126, 'head')
p.cel(cat([(166, 120, 1), (184, 128), (204, 132, 1), (202, 141), (190, 147), (174, 142)]), bark, 3, 2.4, 3.2)
leaf(p, (182, 139), (178, 160), 14, moss)
p = part('head', 160, 100, 'neck')
p.cel(cat([(152, 102), (156, 84), (172, 76), (190, 84), (200, 100), (210, 116), (210, 131), (198, 137), (180, 133), (164, 126)]), bark, 4, 3.4, 3.6)
p.cel(cat([(193, 114, 1), (205, 110), (213, 119), (211, 133, 1), (198, 138), (190, 130)]), hoof, 2.6, 2.4, 3)
p.fill(ell(203, 122, 3.2, 2.4, 20), INK)
p.fill(cat([(172, 96, 1), (188, 100), (201, 111, 1), (191, 117), (175, 112)]), INK)
p.cel(cat([(177, 102, 1), (196, 111, 1), (189, 114.4), (179, 110)]), sap, 0, 1.2, 0)
p.fill(ell(187, 109, 1.7, 3.4), INK)
scute(p, (174, 95), (203, 108), 10, wood)
scute(p, (190, 126), (164, 112), 15, bark)
p = part('horn', 164, 92, 'head')
plait(p, [(170, 86), (149, 90), (139, 112), (147, 136), (170, 151), (197, 149)], 27, 10, 10, wood, 2.7)
p.cel(cat([(194, 142, 1), (207, 139), (222, 122, 1), (219, 141), (200, 154, 1)]), wood, 2, 2, 2.8)
p.cel(tube([(156, 98), (166, 84), (184, 84)], [13, 15, 11]), wood, 2.6, 2.4, 2.8)
p.cel(tube([(160, 82), (172, 88), (182, 96)], [11, 12, 8]), wood, 2.4, 2.2, 2.7)

if __name__ == '__main__':
    order = ['tuft', 'tail', 'foot_back', 'shin_back', 'thigh_back', 'foot_front', 'shin_front', 'thigh_front', 'shoulder_far', 'trunk', 'crest',
             'foot_hind', 'shin_hind', 'thigh_hind', 'foot_fore', 'shin_fore', 'thigh_fore', 'shoulder', 'horn_far', 'neck', 'jaw', 'head', 'horn']
    rig = publish(root, parts.values(), order)
    if not rig['close']:
        del rig['close']
    if (root/'source'/'pose.py').exists():
        import pose
        pose.write(rig, LEGS)
    (root/'rig.json').write_text(json.dumps(rig, indent=1)+'\n')
