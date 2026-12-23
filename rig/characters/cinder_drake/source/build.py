"""Draws Cinder Drake and writes its parts and poses. Set CHROMIUM for a system browser."""
import json, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root.parents[1]/'tools'), str(root/'source')]
from vec import INK, F, Frame, Part, S, cat, ell, publish, tube

hide = ('#43263b', '#7d4a55', '#c48c7c')
far_hide = ('#2b1a2e', '#523347', '#83585d')
ash = ('#7d6b70', '#c0afa5', '#f6ead6')
far_ash = ('#5a4a55', '#8b7a7b', '#b5a59c')
web = ('#8c1f30', '#dc4427', '#ff8f3a')
belly = ('#b04a20', '#f29c37', '#ffe591')
horn = ('#a87c62', '#edd6ac', '#fffbe8')
ember = ('#ff8a1f', '#ffe04f', '#fffde6')
SOLE = 188  # the straight underside of all four feet
parts = {}


def part(name, x, y, parent=None):
    p = parts[name] = Part(name, (x, y), parent)
    return p


def scute(p, a, b, w, pal, ink=2.8):
    """One overlapping plate from a to b, square at the root and pointed at the free end."""
    f = Frame(a, b)
    L = f.L
    p.cel(cat([f(0, -w*.42, 1), f(L*.55, -w*.5), f(L, 0, 1), f(L*.6, w*.46), f(0, w*.42, 1)]), pal, (w*.17, w*.17), (w*.14, w*.14), ink)


# ---- Tail: two segments with a row of ash plates and a smouldering blade ----
p = part('brand', 20, 140, 'tail')
p.cel(cat([(26, 146), (12, 146), (4, 128), (8, 100, 1), (16, 112, 1), (24, 104, 1), (24, 124), (30, 134)]), web, 3, 3, 3.2,
      F(cat([(20, 150, 1), (11, 130), (12, 112, 1), (19, 128), (28, 140, 1)]), belly[1]))
p = part('tail', 60, 126, 'trunk')
p.cel(tube([(64, 124), (42, 141), (20, 140)], [29, 20, 12]), hide, 4, 3, 3.4)
for a, b, w in (((56, 119), (40, 119), 15), ((43, 130), (26, 125), 13)):
    scute(p, a, b, w, ash)

# ---- Sail: five ribs hinged on the spine. Each carries the panel behind it, so the fan folds shut and never tears ----
RIBS = [((66, 110), (20, 72)), ((78, 104), (36, 30)), ((91, 100), (72, 7)), ((105, 98), (110, 5)), ((118, 98), (143, 24))]


def along(i, s, off=0):
    f = Frame(*RIBS[i])
    return f(f.L*s, off)


for i, (a, b) in enumerate(RIBS):
    p = part(f'rib_{i+1}', *a, 'trunk')
    f = Frame(a, b)
    if i:
        c, d = RIBS[i-1]
        mid = tuple((along(i, .76)[k]+along(i-1, .76)[k])/2 for k in (0, 1))
        lo = [tuple((along(i, s)[k]+along(i-1, s)[k])/2 for k in (0, 1)) for s in (.1, .5)]
        edge = [(*a, 1), (*along(i, .93), 1), mid, (*along(i-1, .9, -3), 1), (*along(i-1, .1, -3), 1)]
        fold = [(*lo[0], 1), (*mid, 1), (*along(i-1, .9, -3), 1), (*along(i-1, 0, -3), 1)]
        heat = [(*along(i, 0), 1), (*along(i, .5), 1), lo[1], (*along(i-1, .42), 1), (*along(i-1, 0), 1)]
        # The rear half of a panel lies in shade, and the root glows.
        p.cel(cat(edge), web, 0, 3, 3, F(cat(fold), web[0])+F(cat(heat), belly[1]))
    else:
        p.cel(cat([(*a, 1), (*along(0, .9), 1), (31, 96), (28, 106, 1), (46, 110), (60, 118, 1)]), web, 3, 0, 3)
    p.cel(cat([f(-4, -5), f(f.L*.5, -3.6), f(f.L*.88, -3.2), f(f.L+3, 1, 1), f(f.L*.86, 4), f(f.L*.5, 3.8), f(-4, 5)]), ash, 2, 1.8, 2.8)

# ---- Legs: every chain starts at a planted foot ----
LEGS = {  # hip, knee, ankle
    'back': ((94, 124), (106, 150), (92, 170)), 'front': ((148, 122), (164, 146), (160, 171)),
    'hind': ((62, 124), (76, 150), (54, 170)), 'fore': ((124, 124), (113, 149), (124, 171)),
}
for k, (hip, knee, ankle) in LEGS.items():
    near = k in ('hind', 'fore')
    rear = k in ('hind', 'back')
    x, y = ankle
    skin, plate, nail = (hide, ash, horn) if near else (far_hide, far_ash, far_ash)
    p = part('foot_'+k, x, y)
    p.cel(cat([(x-13, SOLE, 1), (x-12, 177), (x-7, y-6), (x+7, y-6), (x+17, 176), (x+20, SOLE, 1)]), skin, 2.4, 2.4, 3.1)
    # Three hooked claws share the pad's straight underside.
    for cx in (x-3, x+8, x+19):
        p.cel(cat([(cx-5, SOLE, 1), (cx-4, 179), (cx+1, 177), (cx+6, SOLE, 1)]), nail, 1.6, 1.7, 2.5)
    p = part('shin_'+k, x, y, 'foot_'+k)
    p.cel(tube([ankle, ((x+knee[0])/2-(2 if rear else 0), (y+knee[1])/2), knee], [16, 16, 20] if near else [15, 14, 18]), skin, 2.8, 2.4, 3.2)
    scute(p, (x+7, y-12), (x-7, y+6), 15, plate)
    p = part('thigh_'+k, *knee, 'shin_'+k)
    (a, b), (c, d) = hip, knee
    if rear:
        p.cel(cat([(a-17, b-10), (a, b-20), (a+18, b-9), (c+11, d-7), (c+4, d+8), (c-9, d+7), (a-12, b+15)]), skin, 4.2, 3.6, 3.5)
    else:
        p.cel(tube([hip, ((a+c)/2, (b+d)/2), knee], [33, 27, 19]), skin, 3.4, 3, 3.4)
    if k == 'front':
        scute(p, (c+6, d-12), (c-9, d+4), 18, far_ash)
    if near:
        scute(p, (a+9, b-8), (a-11, b+8), 20, ash)
        scute(p, (c+7, d-11), (c-10, d+3), 16, ash)

# ---- Trunk: a slung barrel, with spine plates seated over the rib hinges ----
p = part('trunk', 122, 122, 'thigh_fore')
p.cel(cat([(44, 122), (58, 107), (88, 99), (122, 93), (148, 92), (162, 106), (160, 130), (144, 147), (118, 148), (92, 140), (66, 143), (48, 137)]), hide, 5, 3.8, 3.7)

p = part('spine', 92, 104, 'trunk')
for (x, y) in ((114, 98), (92, 103), (71, 111)):
    scute(p, (x+16, y-4), (x-16, y+7), 16, ash)

# ---- Chest: lapped furnace plates that part as it fills ----
p = part('chest', 144, 120, 'trunk')
for a, b, w in (((126, 141), (163, 144), 23), ((130, 126), (168, 128), 21), ((134, 110), (169, 110), 21)):
    scute(p, a, b, w, belly)

# ---- Neck: two lengths, amber plates in front and ash plates behind ----
p = part('neck', 142, 104, 'trunk')
p.cel(tube([(138, 108), (146, 92), (152, 80)], [42, 33, 27]), hide, 4, 3, 3.5)
scute(p, (146, 98), (170, 95), 18, belly)
scute(p, (142, 96), (114, 82), 21, ash)
p = part('nape', 152, 82, 'neck')
p.cel(tube([(151, 84), (155, 74), (162, 65)], [27, 25, 24]), hide, 3.4, 2.8, 3.4)
scute(p, (154, 86), (172, 83), 14, belly)

# ---- Head: long skull, horns raked back, and a lower jaw split down the middle ----
p = part('horn_far', 166, 54, 'head')
p.cel(cat([(160, 58, 1), (158, 44), (146, 30, 1), (168, 36), (178, 52, 1)]), far_ash, 2.4, 2, 3)
p = part('jaw_far', 168, 74, 'head')
p.cel(cat([(162, 68, 1), (184, 74), (208, 75, 1), (212, 82), (202, 90), (180, 88), (164, 80)]), far_hide, 2.6, 2.4, 3)
p = part('maw', 168, 73, 'head')
p.cel(cat([(162, 66, 1), (186, 70), (203, 74, 1), (198, 82), (180, 84), (164, 80)]), belly, 2.4, 0, 2.6)
p = part('jaw', 167, 75, 'head')
for x in (185, 197):
    p.cel(cat([(x-4, 84, 1), (x+1, 73, 1), (x+4, 85, 1)]), horn, 1.4, 1.2, 2.3)
p.cel(cat([(158, 70, 1), (170, 78), (188, 83), (206, 80, 1), (207, 88), (196, 97), (176, 95), (161, 84)]), hide, 3.2, 2.8, 3.3)
scute(p, (178, 90), (200, 89), 9, ash, 2.3)
p = part('head', 160, 66, 'nape')
for x, h in ((206, 14), (192, 11)):
    p.cel(cat([(x-5, 70, 1), (x+5, 70, 1), (x+1, 72+h, 1)]), horn, 1.4, 1.4, 2.3)
p.cel(cat([(147, 66), (152, 50), (166, 43), (182, 48), (194, 57), (204, 54), (214, 62), (213, 74, 1), (198, 73), (182, 75, 1), (172, 84, 1), (156, 82)]), hide, 4, 3.4, 3.6)
p.fill(cat([(168, 55, 1), (180, 58), (190, 66, 1), (182, 70), (170, 67)]), INK)
p.cel(cat([(173, 60, 1), (187, 66, 1), (181, 68), (174, 66)]), ember, 0, 1, 0)
p.fill(ell(180, 64, 1.7, 3.6), INK)
scute(p, (162, 47), (193, 61), 11, ash)
p.fill(cat([(204, 60, 1), (210, 62), (209, 67, 1), (203, 65)]), INK)
scute(p, (170, 68), (152, 80), 15, ash)
p = part('horn', 160, 54, 'head')
p.cel(cat([(156, 64, 1), (146, 56), (132, 40), (127, 22, 1), (146, 36), (164, 44), (171, 53, 1)]), horn, 3.2, 2.8, 3.2,
      S([(145, 54), (152, 49), (156, 40)], INK, 2.6))

for i, s in ((1, .5), (2, .52), (3, .52), (4, .5)):
    x, y = along(i, s)
    a, b = RIBS[i]
    p = part(f'coal_{i+1}', round(x, 1), round(y, 1), f'rib_{i+1}')
    f = Frame((x, y), b)
    p.cel(cat([f(-13, 0, 1), f(0, -3), f(13, 0, 1), f(0, 3)]), ember, 0, 1.2, 1.6)
for name, x, y, up, a in (('coal_chest', 153, 127, 'chest', 1), ('coal_neck', 147, 100, 'neck', -1.2), ('coal_nape', 157, 76, 'nape', -1.2)):
    p = part(name, x, y, up)
    f = Frame((x, y), (x+1, y+a))
    p.cel(cat([f(-9, 0, 1), f(0, -4), f(9, 0, 1), f(0, 4)]), ember, 0, 1.4, 2)


if __name__ == '__main__':
    order = ['brand', 'tail', 'rib_5', 'rib_4', 'rib_3', 'rib_2', 'rib_1', 'coal_5', 'coal_4', 'coal_3', 'coal_2']
    order += [f'{n}_{k}' for k in ('back', 'front') for n in ('foot', 'shin', 'thigh')]
    order += ['trunk', 'spine', 'chest', 'coal_chest', 'foot_hind', 'shin_hind', 'thigh_hind', 'foot_fore', 'shin_fore', 'thigh_fore',
              'horn_far', 'neck', 'coal_neck', 'nape', 'coal_nape', 'jaw_far', 'maw', 'jaw', 'head', 'horn']
    rig = publish(root, parts.values(), order)
    if not rig['close']:
        del rig['close']
    if (root/'source'/'pose.py').exists():
        import pose
        pose.write(rig, LEGS)
    (root/'rig.json').write_text(json.dumps(rig, indent=1)+'\n')
