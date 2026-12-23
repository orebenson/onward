"""Draws Iron Boar and writes its parts and poses. Set CHROMIUM for a system browser."""
import json, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root.parents[1]/'tools'), str(root/'source')]
from vec import INK, F, Frame, Part, S, cat, circle, ell, poly, publish, tube

hide = ('#4a2536', '#84413c', '#c8744a')
far = ('#351d33', '#5c2f38', '#8d4b41')
rust = ('#a03a22', '#e87a2a', '#ffc85a')
ember = ('#6b2530', '#b04a2a', '#ea8a3c')
iron = ('#4a5a86', '#8fa5cb', '#eaf4ff')
steel = ('#2c3558', '#55658f', '#93a8cf')
ivory = ('#b58a78', '#f7e6c0', '#fffdf0')
snout = ('#a63f58', '#ee8583', '#ffc9b5')
hoof = ('#231d35', '#4d4568', '#9a90b8')
brass = ('#9a5220', '#f0ad3a', '#fff0a0')
GROUND = 188  # every hoof's level underside
parts = {}


def part(name, x, y, parent=None):
    p = parts[name] = Part(name, (x, y), parent)
    return p


def blade(p, x, y, dx, dy, w, pal):
    """One flat bristle, rooted across its width and swept to a point, with a lit leading face."""
    m = (dx*dx+dy*dy)**.5
    a, b = -dy/m*w, dx/m*w
    p.cel(cat([(x-a, y-b, 1), (x+dx*.5-a*1.05, y+dy*.5-b*1.05), (x+dx, y+dy, 1), (x+dx*.55+a*.75, y+dy*.55+b*.75), (x+a, y+b, 1)]), pal, 0, 0, 3.1,
          F(cat([(x+a*.1, y+b*.1, 1), (x+dx*.5+a*.05, y+dy*.5+b*.05), (x+dx, y+dy, 1), (x+dx*.5+a*1.4, y+dy*.5+b*1.4), (x+a*1.4, y+b*1.4, 1)]), pal[2])
          + F(cat([(x-a*1.3, y-b*1.3, 1), (x+dx*.5-a*1.4, y+dy*.5-b*1.4), (x+dx, y+dy, 1), (x+dx*.5-a*.45, y+dy*.5-b*.45), (x-a*.4, y-b*.4, 1)]), pal[0]))


def rivet(p, x, y, r=3.1):
    p.cel(circle(x, y, r), brass, 1.2, 1, 2.2)


# ---- Legs: planted split hoof, shank and a muscled upper limb, so the weight can shift over still soles ----
LEGS = {  # hip, knee, ankle
    'hind': ((48, 122), (28, 152), (35, 174)), 'back': ((78, 124), (64, 151), (75, 174)),
    'fore': ((112, 112), (122, 148), (114, 174)), 'front': ((142, 116), (161, 148), (155, 174)),
}
for k, (hip, knee, ankle) in LEGS.items():
    near = k in ('hind', 'fore')
    x, y = ankle
    s = .95 if near else .84
    skin = hide if near else far
    p = part('foot_'+k, x, y)
    # Two toes meet at a dark cleft. Each has its own straight sole.
    p.cel(cat([(x-9*s, y-5, 1), (x+3*s, y-5, 1), (x+3*s, y+5), (x+1*s, GROUND, 1), (x-17*s, GROUND, 1), (x-14*s, y+4)]), hoof, 2.6, 2.4, 3.2)
    p.cel(cat([(x+2*s, y-5, 1), (x+10*s, y-5, 1), (x+17*s, y+5), (x+20*s, GROUND, 1), (x+4*s, GROUND, 1), (x+5*s, y+4)]), hoof, 2.6, 2.4, 3.2)
    p = part('shin_'+k, *ankle, 'foot_'+k)
    f = Frame(ankle, knee)
    p.cel(tube([ankle, f(f.L*.5, 0), knee], [15*s, 15*s, 21*s]), skin, 3.4, 2.4, 3.4)
    # A shaggy fetlock hangs over the hoof.
    p.cel(cat([(x-11*s, y-8, 1), (x, y-10), (x+11*s, y-8, 1), (x+13*s, y+4, 1), (x+6*s, y-1, 1), (x+1, y+6, 1), (x-5*s, y-1, 1), (x-13*s, y+4, 1)]), rust if near else ember, 2.4, 2, 2.8)
    p = part('thigh_'+k, *knee, 'shin_'+k)
    if k == 'hind':
        # The calf bulges out from under the ham.
        p.cel(cat([(22, 132, 1), (44, 128), (54, 140), (46, 156), (30, 163), (17, 154)]), hide, 3.6, 3, 3.4,
              F(cat([(21, 146, 1), (30, 141), (36, 148), (28, 157), (20, 154, 1)]), hide[2]))
        p.cel(cat([(24, 104), (42, 92), (64, 100), (72, 122), (62, 140), (46, 149, 1), (36, 140), (22, 137, 1), (20, 120)]), hide, 5, 3.4, 3.6,
              F(cat([(26, 112, 1), (42, 98), (52, 104), (44, 126), (26, 131, 1)]), hide[2])
              + S([(58, 98), (57, 120), (46, 149)], INK, 2.7))
    elif k == 'fore':
        # Shoulder blade, deltoid and forearm lie over each other and pull towards the elbow.
        p.cel(cat([(105, 140, 1), (107, 122), (133, 122), (136, 140), (130, 158), (116, 161), (107, 153)]), hide, 4, 3, 3.5,
              S([(121, 132), (122, 144), (118, 157)], INK, 2.5))
        p.cel(cat([(82, 104), (92, 80), (114, 72), (134, 84), (140, 108), (132, 132), (116, 143, 1), (100, 134), (86, 122)]), hide, 5, 3.6, 3.7,
              F(cat([(88, 104, 1), (97, 85), (113, 78), (112, 100), (100, 118, 1)]), hide[2])
              + F(cat([(119, 80, 1), (130, 90), (133, 108), (122, 122, 1), (122, 100)]), hide[2])
              + S([(114, 73), (117, 98), (107, 120), (100, 134)], INK, 2.8)+S([(136, 98), (129, 118), (117, 131)], INK, 2.5))
    else:
        f = Frame(knee, hip)
        p.cel(tube([knee, f(f.L*.5, 0), hip], [21, 28, 34]), skin, 4, 2.6, 3.5)
        p.ln([f(4, -2), f(f.L*.5, -3), f(f.L, -6)], INK, 2.5)

# ---- Trunk: high shoulders falling to a low rump, with shaggy belly tufts ----
p = part('tail', 22, 106, 'trunk')
p.cel(tube([(27, 106), (13, 102), (7, 113), (12, 125)], [9, 8, 7, 6]), hide, 1.8, 1.4, 3)
p.cel(cat([(7, 121, 1), (17, 120, 1), (19, 132), (13, 146, 1), (10, 138, 1), (4, 141, 1), (5, 130)]), rust, 2.2, 1.8, 2.9)
p = part('mane_far', 81, 73, 'trunk')
for x, y, dx, dy, w in ((116, 66, -4, -40, 9), (98, 66, -14, -38, 9), (80, 72, -21, -33, 9), (62, 80, -25, -27, 8), (45, 90, -26, -20, 8)):
    blade(p, x, y, dx, dy, w, ember)
p = part('trunk', 112, 112, 'thigh_fore')
p.cel(cat([(20, 112), (32, 92), (62, 76), (98, 58), (132, 62), (150, 88), (152, 122), (134, 142), (100, 148), (64, 148), (32, 140)]), hide, 6, 4, 3.8,
      F(cat([(20, 138, 1), (60, 134), (110, 138), (150, 128, 1), (150, 160, 1), (20, 160, 1)]), hide[0]))
for x, y, w in ((66, 126, 11), (82, 128, 12), (98, 130, 11)):
    p.cel(cat([(x-w, y-14, 1), (x, y-18), (x+w, y-14, 1), (x+w*.8, y+8), (x-2, y+27, 1), (x-w*.5, y+10)]), ember, 3, 2.4, 2.9)

# ---- Bristle rows: each row laps the roots of the one behind ----
p = part('mane_back', 56, 92, 'trunk')
for x, y, dx, dy, w in ((34, 104, -26, -11, 8), (46, 96, -27, -19, 9), (62, 88, -26, -26, 9)):
    blade(p, x, y, dx, dy, w, rust)
p = part('mane', 93, 76, 'trunk')
for x, y, dx, dy, w in ((76, 82, -23, -31, 10), (92, 76, -18, -36, 10), (110, 72, -10, -39, 10), (128, 74, 0, -38, 9)):
    blade(p, x, y, dx, dy, w, rust)
p = part('flank', 78, 100, 'trunk')
for x, y, dx, dy, w in ((62, 107, -26, -8, 7), (76, 103, -27, -14, 8), (90, 97, -25, -20, 8), (104, 90, -20, -24, 8)):
    blade(p, x, y, dx, dy, w, ember)

# ---- Head: hide wedge under lapped iron, a hinged jaw carrying the ridged tusks ----
def tusk(p, pts, w, pal=ivory, rings=()):
    p.cel(tube(pts, w), pal, (2.6, 1), 1.8, 3.2)
    from vec import sample
    c = sample(pts, 12)
    for q in rings:
        i = int(q*(len(c)-1))
        (x, y), (u, v) = c[i], c[min(i+2, len(c)-1)]
        m = ((u-x)**2+(v-y)**2)**.5
        r = (w[0]+(w[-1]-w[0])*q)/2
        nx, ny = -(v-y)/m, (u-x)/m
        p.ln([(x-nx*r, y-ny*r), (x+(u-x)/m*2, y+(v-y)/m*2), (x+nx*r, y+ny*r)], INK, 2.2)


p = part('tusk_far', 182, 140, 'jaw')
tusk(p, [(180, 146), (207, 149), (220, 134), (219, 108)], [12, 11, 9, 2], ('#8d6a70', '#cdb39c', '#f7e6c0'), (.3, .52))
p = part('jaw', 146, 128, 'head')
p.cel(cat([(134, 120), (160, 126), (194, 134, 1), (196, 145), (184, 156), (160, 158), (141, 148)]), hide, 4, 2.6, 3.6,
      F(cat([(146, 122, 1), (196, 132, 1), (194, 141, 1), (160, 138, 1)]), '#2a1428'))
p.cel(cat([(136, 141, 1), (152, 148), (174, 150, 1), (171, 161, 1), (164, 159, 1), (158, 172, 1), (151, 161, 1), (143, 168, 1), (138, 156, 1)]), ember, 2.6, 2, 2.9)
p = part('ear_far', 146, 74, 'head')
p.cel(cat([(140, 78, 1), (143, 60), (157, 46, 1), (160, 62), (156, 78, 1)]), far, 2.4, 2, 3.1)
p = part('head', 132, 104, 'trunk')
p.cel(cat([(116, 104), (120, 80), (140, 68), (164, 74), (184, 98), (202, 108, 1), (204, 134, 1), (184, 139), (164, 134), (150, 142), (130, 136)]), hide, 4, 3, 3.8)
# Snout disc on folded skin.
p.cel(cat([(184, 104, 1), (196, 104), (198, 136), (184, 140, 1), (180, 122)]), hide, 2, 2, 2.8)
p.cel(ell(206, 118, 12.5, 18, -8), snout, 3, 2.4, 3.5)
p.fill(ell(203, 116, 3, 5, -8), INK)
p.fill(ell(212, 115, 2.5, 4.8, -8), INK)
# Eye in a dark socket between the brow and cheek irons.
p.fill(cat([(148, 88, 1), (166, 90), (180, 102, 1), (172, 114), (154, 112)]), '#2a1428')
p.cel(cat([(155, 95, 1), (173, 102, 1), (170, 110), (160, 110)]), ('#d8331f', '#ff5a2e', '#ffd34a'), 1.4, 1.8, 2.4)
p.fill(ell(166, 104, 2.4, 4.4, 10), INK)
# Cheek iron, then nose irons lapped upwards, then the brow over all.
p.cel(cat([(142, 104, 1), (156, 109), (174, 118, 1), (170, 131), (152, 139, 1), (142, 134, 1)]), iron, 3.2, 2.8, 3.1)
p.cel(cat([(119, 100, 1), (136, 96), (150, 104, 1), (156, 120), (150, 137, 1), (134, 134), (123, 122)]), steel, 3.6, 3, 3.3,
      F(cat([(124, 103, 1), (137, 100), (146, 107, 1), (142, 114), (127, 113, 1)]), steel[2]))
rivet(p, 131, 108)
rivet(p, 146, 126)
rivet(p, 163, 122, 2.7)
p.cel(cat([(182, 96, 1), (196, 100), (202, 107, 1), (196, 114, 1), (184, 114, 1), (178, 105, 1)]), steel, 2.4, 2, 3)
p.cel(cat([(166, 82, 1), (180, 88), (190, 98, 1), (184, 109, 1), (172, 104, 1)]), iron, 2.8, 2.4, 3.1)
p.cel(cat([(130, 72, 1), (150, 65), (168, 74), (182, 91, 1), (175, 103, 1), (160, 93), (146, 91, 1), (134, 88)]), iron, 3.4, 3, 3.4,
      S([(152, 67), (157, 80), (156, 92)], INK, 2.4))
rivet(p, 143, 79)
rivet(p, 166, 86)
p.cel(cat([(114, 88, 1), (122, 72), (138, 66, 1), (145, 78), (142, 96, 1), (128, 102, 1)]), steel, 3.2, 2.6, 3.2)
rivet(p, 129, 85)
p = part('ear', 127, 85, 'head')
p.cel(cat([(136, 84, 1), (122, 78), (106, 58, 1), (108, 82), (122, 95, 1)]), hide, 2.6, 2.2, 3.2,
      F(cat([(130, 85, 1), (118, 78), (110, 68, 1), (114, 82), (122, 90, 1)]), snout[0]))
p = part('tusk', 172, 138, 'jaw')
p.cel(cat([(160, 134, 1), (170, 129), (180, 133, 1), (180, 148, 1), (168, 151), (160, 146, 1)]), steel, 2.4, 2, 2.9)
tusk(p, [(174, 141), (189, 146), (197, 128), (187, 98)], [16, 15, 12, 2], ivory, (.2, .36, .52, .67))

if __name__ == '__main__':
    order = [f'{n}_{k}' for k in ('back', 'front') for n in ('foot', 'shin', 'thigh')]
    order += ['mane_far', 'tail', 'trunk', 'foot_hind', 'shin_hind', 'thigh_hind', 'mane_back', 'mane', 'flank', 'foot_fore', 'shin_fore', 'thigh_fore',
              'tusk_far', 'ear_far', 'jaw', 'head', 'tusk', 'ear']
    rig = publish(root, parts.values(), order)
    if not rig['close']:
        del rig['close']
    if (root/'source'/'pose.py').exists():
        import pose
        pose.write(rig, LEGS)
    (root/'rig.json').write_text(json.dumps(rig, indent=1)+'\n')
