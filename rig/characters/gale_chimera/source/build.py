"""Draws Gale Chimera and writes its parts and poses. Set CHROMIUM for a system browser."""
import json, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root.parents[1]/'tools'), str(root/'source')]
from vec import INK, F, Frame, Part, S, cat, ell, publish, tube

flight = ('#14505f', '#23858f', '#6fd3c6')
covert = ('#2f9a96', '#74d6c2', '#d6fbe6')
down = ('#93b9b4', '#e2f5e6', '#ffffff')
hide = ('#2b2f55', '#4a5688', '#8a99cb')
far = ('#10323f', '#1c5360', '#3b8a8d')
far_hide = ('#1e2142', '#3a4371', '#6a79aa')
far_down = ('#4f7f86', '#8fbdb8', '#c4e4d8')
bone = ('#b98d6c', '#f3dfb4', '#fffbe6')
far_bone = ('#8a6a5c', '#c4a888', '#e2cfaa')
gust = '#f2e96b'
far_gust = '#a9a85a'
SOLE = 188  # the straight underside of all four paws
parts = {}


def part(name, x, y, parent=None):
    p = parts[name] = Part(name, (x, y), parent)
    return p


def torn(p, root, tip, w, pal, band=None, bites=(.6,), ink=2.6, bow=.1):
    """One wind-torn plume: a smooth leading edge bowed by the gust, and a trailing edge ripped into swept barbs."""
    f = Frame(root, tip)
    L = f.L
    pts = [f(0, -w*.28, 1), f(L*.35, -w*.5-L*bow*.5), f(L*.72, -w*.42-L*bow*.4), f(L, 0, 1)]
    for s in sorted(bites, reverse=True):
        pts += [f(L*(s+.04), w*.1, 1), f(L*(s+.02), w*.62, 1)]
    pts += [f(L*.2, w*.46), f(0, w*.28, 1)]
    inside = ''
    if band:
        inside = F(cat([f(L*.78, -w*2, 1), f(L*.86, 0), f(L*.78, w*2, 1), f(L*1.2, w*2, 1), f(L*1.2, -w*2, 1)]), band)
    p.cel(cat(pts), pal, (w*.17, w*.16), (w*.14, w*.13), ink, inside)


def row(p, rows, w, pal, **k):
    for a, b in rows:
        torn(p, a, b, w, pal, **k)


# ---- Tail: a bare whip ending in a shredded plume ----
p = part('plume', 24, 128, 'tail')
row(p, [((26, 126), (3, 96)), ((26, 134), (2, 152))], 17, flight, band=gust)
row(p, [((32, 130), (1, 123))], 19, covert, band=gust)
p = part('tail', 60, 122, 'trunk')
p.cel(tube([(62, 122), (44, 134), (25, 128)], [15, 10, 8]), hide, 2.4, 2, 3)

# ---- Far wing: swept up behind the neck ----
p = part('wing_far', 132, 92, 'trunk')
row(p, [((128, 48), (118, 1)), ((120, 54), (92, 10))], 22, far, band=far_gust)
row(p, [((126, 66), (92, 42))], 20, far)
p.cel(tube([(134, 94), (126, 72), (130, 44)], [20, 17, 9]), far_hide, 3, 2.4, 3.1)

# ---- Legs: every chain starts at a planted paw ----
LEGS = {  # hip, knee, ankle
    'hind': ((60, 128), (73, 152), (48, 172)), 'back': ((92, 126), (104, 151), (87, 172)),
    'fore': ((122, 122), (114, 149), (125, 173)), 'front': ((148, 123), (164, 147), (161, 173)),
}
for k, (hip, knee, ankle) in LEGS.items():
    near = k in ('hind', 'fore')
    rear = k in ('hind', 'back')
    x, y = ankle
    skin, vane, cuff, nail = (hide, covert, down, bone) if near else (far_hide, far, far_down, far_bone)
    # Broad pad with three toes. Claws and pad share one straight underside.
    p = part('foot_'+k, x, y)
    for cx in (x+4, x+15):
        p.cel(cat([(cx-3, 178, 1), (cx+3, 178), (cx+8, SOLE, 1), (cx-5, SOLE, 1)]), nail, 1.4, 1.6, 2.6)
    p.cel(cat([(x-12, SOLE, 1), (x-12, 178), (x-7, y-6), (x+6, y-6), (x+16, 175), (x+18, 181, 1), (x+8, 180, 1), (x+6, 182, 1), (x-2, 181, 1), (x-3, SOLE, 1)]), skin, 2.2, 2.2, 3.1)
    # A downy cuff breaks over the paw and hides the ankle.
    p.cel(cat([(x-9, y-13), (x+2, y-16), (x+11, y-12), (x+15, y+4, 1), (x+5, y-1, 1), (x-2, y+7, 1), (x-7, y, 1), (x-17, y+3, 1)]), cuff, 3, 2.4, 3)
    p = part('shin_'+k, x, y, 'foot_'+k)
    mid = ((x+knee[0])/2-(2 if rear else 0), (y+knee[1])/2)
    p.cel(tube([ankle, mid, knee], [13, 13, 18] if near else [12, 12, 16]), skin, 2.4, 2.2, 3.2)
    p = part('thigh_'+k, *knee, 'shin_'+k)
    (a, b), (c, d) = hip, knee
    if rear:
        p.cel(cat([(a-16, b-12), (a+2, b-20), (a+18, b-8), (c+10, d-6), (c+4, d+7), (c-9, d+6), (a-10, b+14)]), skin, 4, 3.4, 3.5)
        row(p, [((c-2, d-14), (c-28, d+6))], 17, vane)
    else:
        p.cel(tube([hip, ((a+c)/2, (b+d)/2), knee], [30, 24, 18]), skin, 3, 3, 3.4)
        row(p, [((c+3, d-14), (c-17, d+10))], 16, vane)

# ---- Trunk: lean hide, tucked waist, a ribbed flank and a deep keel ----
p = part('trunk', 122, 122, 'thigh_fore')
p.cel(cat([(46, 122), (62, 107), (92, 104), (118, 86), (144, 84), (160, 100), (158, 124), (138, 143), (112, 140), (88, 131), (62, 142), (48, 136)]), hide, 4.6, 3.6, 3.7,
      S([(88, 112), (84, 122), (87, 134)], INK, 2.3)+S([(100, 112), (96, 124), (99, 138)], INK, 2.3))
row(p, [((150, 112), (126, 154)), ((158, 102), (148, 146))], 24, down, bow=.05)

# ---- Neck: dark sinew carrying bare vertebrae, with the plumage torn back off it ----
p = part('neck', 142, 100, 'trunk')
p.cel(cat([(124, 100), (130, 76), (142, 56), (158, 46), (170, 58), (166, 78), (164, 98), (150, 114), (132, 112)]), hide, 4, 3, 3.6)
# Throat sinew runs from the skull into the shoulder.
p.cel(tube([(166, 64), (160, 84), (156, 106)], [8, 9, 11]), ('#8c2f55', '#d85f76', '#ffb0a0'), 1.8, 1.6, 2.6)
row(p, [((138, 88), (104, 104)), ((142, 72), (112, 72))], 24, covert)
for (x, y), t in (((148, 92), 18), ((151, 77), 17), ((157, 63), 16)):
    p.cel(cat([(x-t*.62, y-5, 1), (x+1, y-7), (x+t*.5, y-3), (x+t*.4, y+6), (x-1, y+6), (x-t*.7, y+7, 1)]), bone, 2.4, 2, 2.9)
p = part('ruff', 146, 104, 'trunk')
row(p, [((156, 98), (138, 134)), ((142, 96), (112, 126))], 25, down, band=covert[1])

# ---- Skull: bare bone, hollow cheek, an eye in a deep socket and two pairs of tusks ----
p = part('jaw', 164, 68, 'head')
p.cel(cat([(156, 60, 1), (170, 74), (186, 81, 1), (190, 75, 1), (194, 81, 1), (204, 78, 1), (207, 88), (196, 97), (176, 95), (159, 82), (152, 66)]), bone, 3.4, 2.6, 3.4)
p = part('tusk', 194, 88, 'jaw')
p.cel(cat([(184, 84, 1), (198, 80), (207, 66), (206, 40, 1), (218, 62), (215, 85), (201, 99), (184, 98, 1)]), down, 3.2, 2.4, 3.2,
      S([(192, 78), (196, 90), (193, 102)], INK, 2.3))
p = part('head', 158, 58, 'neck')
p.cel(cat([(142, 50), (148, 31), (164, 21), (180, 26), (192, 40), (207, 51), (213, 65, 1), (206, 75, 1), (201, 70, 1), (196, 79, 1), (190, 71, 1), (180, 70, 1), (174, 82, 1), (160, 77), (147, 66)]), bone, 4.4, 3.4, 3.7,
      F(cat([(142, 58, 1), (160, 60), (184, 70, 1), (180, 90, 1), (140, 90, 1)]), '#cfa47c'))
# Cheek arch over a hollow, then the socket under a heavy brow.
p.fill(cat([(153, 59, 1), (166, 63), (170, 71, 1), (161, 70)]), '#4a1d3c')
p.fill(cat([(161, 41, 1), (176, 46), (189, 55, 1), (184, 63), (172, 64), (163, 56)]), INK)
p.cel(cat([(168, 49, 1), (184, 56, 1), (180, 60), (172, 59)]), ('#e8912c', gust, '#ffffd0'), 1.2, 1.2, 0)
p.fill(ell(177, 55.5, 2, 4), INK)
p.cel(cat([(156, 37, 1), (168, 34), (184, 42), (194, 54, 1), (187, 55, 1), (174, 47), (158, 45, 1)]), bone, 2.4, 2, 2.9)
p.fill(cat([(200, 53, 1), (207, 57), (207, 64, 1), (200, 62)]), INK)
p = part('crest', 156, 38, 'head')
row(p, [((158, 50), (122, 38)), ((166, 36), (130, 12))], 20, flight, band=gust)

# ---- Near wing: shoulder and hand, each with its own torn rows ----
p = part('hand', 92, 62, 'wing')
row(p, [((84, 26), (52, 2)), ((84, 36), (24, 14)), ((86, 48), (8, 36)), ((90, 60), (10, 64))], 21, flight, band=gust)
row(p, [((90, 34), (56, 24)), ((94, 48), (52, 46))], 19, covert)
p.cel(tube([(94, 62), (94, 42), (84, 22)], [17, 14, 9]), hide, 2.8, 2.4, 3.2,
      S([(84, 48), (94, 44), (104, 46)], INK, 2.4))
p = part('wing', 122, 98, 'trunk')
row(p, [((94, 74), (22, 92)), ((104, 86), (44, 113))], 23, flight, band=gust)
row(p, [((98, 68), (54, 78)), ((110, 82), (70, 101))], 22, covert)
p.cel(tube([(124, 100), (110, 82), (93, 62)], [26, 22, 18]), hide, 4, 3, 3.5)
# Downy scapulars lap the shoulder, so the wing grows out of the plumage.
row(p, [((116, 80), (92, 74)), ((126, 92), (100, 92))], 20, down)
p.cel(ell(94, 63, 9, 8.5), bone, 2.6, 2.2, 3.1)


if __name__ == '__main__':
    order = ['plume', 'tail', 'wing_far']
    order += [f'{n}_{k}' for k in ('back', 'front') for n in ('shin', 'foot', 'thigh')]
    order += ['trunk', 'shin_hind', 'foot_hind', 'thigh_hind', 'shin_fore', 'foot_fore', 'thigh_fore', 'neck', 'crest', 'jaw', 'head', 'tusk', 'ruff',
              'hand', 'wing']
    rig = publish(root, parts.values(), order)
    if not rig['close']:
        del rig['close']
    if (root/'source'/'pose.py').exists():
        import pose
        pose.write(rig, LEGS)
    (root/'rig.json').write_text(json.dumps(rig, indent=1)+'\n')
