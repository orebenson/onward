"""Draws Thunder Revenant and writes its parts and poses. Set CHROMIUM for a system browser."""
import json, math, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root.parents[1]/'tools'), str(root/'source')]
from vec import INK, F, Frame, Part, cat, circle, poly, publish, tube

ash = ('#8b7480', '#d3bfb4', '#fbeee0')
far_ash = ('#66566c', '#a18f98', '#cdbcbb')
iron = ('#2c2b5c', '#5a5fb4', '#a9b6f4')
copper = ('#93401f', '#ea8a3c', '#ffd79c')
glaze = ('#1c7484', '#4cc4cc', '#c9fff6')
CHAR, HOLLOW, SPARK = '#4b3648', '#231a38', ('#1d86c4', '#62e2ff', '#f2ffff')
SOLE = 188  # the straight underside of both feet, and of both fists when they land
parts = {}


def part(name, x, y, parent=None):
    p = parts[name] = Part(name, (x, y), parent)
    return p


def block(p, pts, pal, ink=2.8, s=2.8, h=2.2, inside=''):
    p.cel(poly(pts), pal, s, h, ink, inside)


def longbone(p, a, b, w, k, pal, ink=2.8):
    """A shaft with two condyles at each end, burnt black from the joints inward."""
    f = Frame(a, b)
    L, r = f.L, k*.42
    burnt = F(poly([f(-r*2, -k), f(L*.3, -k), f(L*.24, -w*.2), f(L*.36, 0), f(L*.24, w*.25), f(L*.32, k), f(-r*2, k)]), CHAR)
    burnt += F(poly([f(L+r*2, -k), f(L*.74, -k), f(L*.8, -w*.2), f(L*.68, 0), f(L*.8, w*.25), f(L*.72, k), f(L+r*2, k)]), CHAR)
    p.cel(cat([f(-r*.2, 0, 1), f(-r, -k*.3), f(-r*.1, -k*.56), f(r*1.5, -w*.55), f(L*.5, -w*.46), f(L-r*1.5, -w*.55), f(L+r*.1, -k*.56), f(L+r, -k*.3),
               f(L+r*.2, 0, 1), f(L+r, k*.3), f(L+r*.1, k*.56), f(L-r*1.5, w*.55), f(L*.5, w*.46), f(r*1.5, w*.55), f(-r*.1, k*.56), f(-r, k*.3)]), pal, 2.6, 2.2, ink, burnt)


def rivet(p, x, y, r=2.6):
    p.cel(circle(x, y, r), copper, 1.2, 1, 2)


def band(p, f, s, w, h, pal, ink=2.6):
    """A rounded hoop across a bone, bulging toward its far end."""
    p.cel(cat([f(s-h/2, -w/2, 1), f(s-h/2+1.6, 0), f(s-h/2, w/2, 1), f(s+h/2-.6, w/2+.8, 1), f(s+h/2+1.8, 0), f(s+h/2-.6, -w/2-.8, 1)]), pal, 2, 1.8, ink)


# ---- Legs: burnt thighs, iron shins, sabatons with a straight sole ----
LEGS = {'far': ((122, 138), (147, 150), (136, 174)), 'near': ((94, 138), (69, 151), (76, 174))}
ARMS = {'far': ((153, 84), (195, 101), (187, 147)), 'near': ((67, 84), (26, 104), (40, 150))}
for k, (hip, knee, ankle) in LEGS.items():
    pal = ash if k == 'near' else far_ash
    x, y = ankle
    p = part('foot_'+k, x, y)
    block(p, [(x+4, y), (x+19, y+2), (x+24, y+8), (x+24, SOLE), (x+2, SOLE)], pal, 2.8, 3, 2.2, F(poly([(x+17, y), (x+26, y), (x+26, SOLE), (x+19, SOLE), (x+15, y+8)]), CHAR))
    block(p, [(x-9, y-6), (x+8, y-6), (x+13, y+4), (x+12, SOLE), (x-14, SOLE), (x-14, y+4)], iron, 2.8, 3.4, 2.8)
    block(p, [(x-14, y+4), (x+13, y+4), (x+12.6, y+9), (x-14, y+9)], copper, 2.4, 2, 1.8)
    p = part('shin_'+k, x, y, 'foot_'+k)
    f = Frame(knee, ankle)
    block(p, [f(-4, -10), f(4, -11), f(f.L-2, -8), f(f.L+3, 0), f(f.L-2, 8), f(4, 11), f(-4, 10), f(-8, 0)], iron, 2.8, 3.4, 2.8)
    p = part('thigh_'+k, *knee, 'shin_'+k)
    longbone(p, hip, knee, 12, 20, pal)

# ---- Trunk: pelvis, a bare length of spine, and a ribcage held in iron hoops around the storm core ----
p = part('pelvis', 94, 138, 'thigh_near')
p.cel(cat([(82, 124, 1), (96, 128), (108, 126, 1), (121, 128), (135, 124, 1), (137, 138), (126, 148), (114, 146), (108, 156, 1), (101, 146), (90, 148), (80, 138)]), ash, 3.4, 2.8, 3,
      F(poly([(78, 142), (140, 142), (140, 160), (78, 160)]), CHAR))
for q in ([(92, 131), (103, 133), (102, 141), (94, 139)], [(125, 131), (114, 133), (115, 141), (123, 139)]):  # hollows either side of the sacrum
    p.fill(cat(q), INK)
p = part('lumbar', 108, 130, 'pelvis')
p.fill(tube([(108, 110), (108, 130)], [13, 13]), INK)
for y in (127, 118):
    block(p, [(96, y-3), (101, y-5), (115, y-5), (120, y-3), (118, y+3), (98, y+3)], ash, 2.6, 2.4, 1.8)
p = part('ribcage', 108, 117, 'lumbar')
shell = [(74, 74), (147, 74), (154, 92), (143, 114), (120, 122), (97, 122), (76, 114), (65, 94)]
p.fill(cat(shell), HOLLOW, f'stroke="{INK}" stroke-width="3.4"')
p.fill(circle(110, 101, 18), SPARK[0], 'opacity=".55"')
RIBS = [[(71, 91), (83, 88), (96, 94)], [(74, 106), (86, 103), (98, 109)]]
for q in RIBS:
    for m in (0, 1):
        w = [(219-x, y) if m else (x, y) for x, y in q]
        p.cel(tube(w, [12, 11, 8]), ash, 2.8, 2.2, 2.6)
p = part('core', 110, 101, 'ribcage')
p.cel(circle(110, 101, 11.5), SPARK, 3, 2.6, 2.8)
p.fill(poly([(114, 92), (104, 102), (109.5, 103), (106, 111), (117, 100), (111.5, 99)]), '#fff', '')
p = part('cage', 108, 117, 'ribcage')
for q in ([(86, 76), (81, 95), (90, 118)], [(133, 76), (138, 95), (129, 118)]):
    p.cel(tube(q, [7, 7, 7], False), iron, 2.2, 1.8, 2.6)
block(p, [(78, 111), (92, 116), (127, 116), (142, 111), (140, 121), (127, 127), (92, 127), (80, 121)], iron, 3, 3, 2.4)
for x in (91, 110, 129):
    rivet(p, x, 121.5)
p = part('yoke', 108, 80, 'ribcage')
block(p, [(58, 74), (74, 66), (145, 66), (162, 74), (164, 84), (148, 86), (128, 80), (110, 84), (92, 80), (72, 86), (56, 84)], iron, 3, 3.6, 3)

# ---- Two lightning rods: glazed insulator discs on an iron stem under a copper ball ----
for k, a, b in (('near', (62, 74), (38, 27)), ('far', (158, 74), (184, 31))):
    p = part('mast_'+k, *a, 'yoke')
    f = Frame(a, b)
    p.cel(tube([f(-3, 0), f(f.L, 0)], [7, 7]), iron, 1.8, 1.4, 2.6)
    for s, w in ((14, 25), (24, 21), (34, 17)):
        band(p, f, s, w, 7, glaze)
    p.cel(circle(*b, 8.5), copper, 3, 2.6, 2.8)

# ---- Skull: long and narrow, held shut by an iron brow band, a crest strap and an electrode at the jaw hinge ----
p = part('neck', 108, 78, 'ribcage')
p.fill(tube([(108, 80), (107, 60)], [13, 13]), INK)
for y in (76, 67):
    block(p, [(99, y-4), (120, y-4), (118, y+4), (101, y+4)], far_ash, 2.4, 2.2, 1.6)
p = part('mandible', 103, 60, 'skull')
p.fill(poly([(106, 58), (148, 62), (143, 78), (114, 78)]), HOLLOW)
for x in (124, 132, 140):
    block(p, [(x-3.8, 79), (x-3, 70), (x+3, 70), (x+3.8, 79)], ash, 2.2, 2, 1.6)
p.cel(poly([(96, 56), (108, 58), (115, 73), (147, 76), (146, 84), (136, 91), (121, 91), (105, 79)]), ash, 3.4, 2.8, 3)
p = part('skull', 105, 60, 'neck')
for x in (122, 131, 140):
    block(p, [(x-4.2, 62), (x+4.2, 62), (x+3.2, 74), (x-3.2, 74)], ash, 2.4, 2.2, 1.6)
dome = cat([(92, 58, 1), (85, 42), (93, 27), (112, 21), (134, 23), (147, 33), (148, 44, 1), (146, 53, 1), (150, 63, 1), (146, 69, 1), (116, 69, 1), (108, 62, 1), (97, 64, 1)])
p.cel(dome, ash, 4, 3.2, 3.4, F(poly([(80, 10), (104, 10), (100, 40), (100, 68), (80, 68)]), CHAR))
p.fill(poly([(108, 41), (120, 44), (130, 49), (130, 58), (123, 62), (113, 60), (107, 52)]), INK, f'stroke="{INK}" stroke-width="2.4" stroke-linejoin="round"')
p.fill(poly([(136, 49), (147, 43), (147, 55), (141, 59), (136, 56)]), INK, f'stroke="{INK}" stroke-width="2.4" stroke-linejoin="round"')
for x, y, r in ((121, 53, 5), (142, 52, 3.8)):
    p.fill(circle(x, y, r), SPARK[0]); p.fill(circle(x, y, r-1.1), SPARK[1]); p.fill(circle(x-1, y-1.2, r*.36), '#fff')
p.fill(poly([(134, 57), (138, 66), (134, 64.5), (130, 66)]), INK)
p.cel(tube([(89, 34), (104, 22), (125, 20.5)], [8, 9, 8]), iron, 2.4, 2, 2.8)  # crest strap
p.cel(poly([(86, 34), (108, 32), (127, 38), (134, 43), (148, 32), (151, 40), (137, 52), (131, 50), (110, 43), (86, 45)]), iron, 2.8, 2.4, 2.8)
p.cel(circle(100, 58, 7), copper, 2.4, 2, 2.6)


# ---- Arms: burnt humerus, copper coil wound round the forearm, iron hand plate and separate finger bones ----
def arm(k, pal, turn):
    a, b, c = ARMS[k]
    x, y = c
    for i in range(3):
        fx = x-13+13*i
        p = part(f'tip{i}_{k}', fx, y+23, f'finger{i}_{k}')
        block(p, [(fx-5, y+20), (fx+5, y+20), (fx+5.6, y+26), (fx+4.6, y+34), (fx-4.6, y+34), (fx-5.6, y+26)], pal, 2.6, 2.8, 2, F(poly([(fx-8, y+28), (fx+8, y+28), (fx+8, y+36), (fx-8, y+36)]), CHAR))
        p = part(f'finger{i}_{k}', fx, y+12, 'hand_'+k)
        block(p, [(fx-5.4, y+8), (fx+5.4, y+8), (fx+6.2, y+13), (fx+4.8, y+18), (fx+6, y+25), (fx-6, y+25), (fx-4.8, y+18), (fx-6.2, y+13)], pal, 2.6, 2.8, 2)
    p = part('thumb_'+k, x+17*turn, y+5, 'hand_'+k)
    q = [(x+15*turn, y), (x+21*turn, y+3), (x+25*turn, y+14), (x+20*turn, y+22), (x+15*turn, y+17), (x+17*turn, y+11)]
    block(p, q, pal, 2.6, 2.6, 2)
    p = part('hand_'+k, x, y, 'lower_'+k)
    block(p, [(x-10, y-6), (x+10, y-6), (x+20, y+4), (x+20, y+12), (x+13, y+15), (x+6, y+12), (x, y+15), (x-6, y+12), (x-13, y+15), (x-20, y+12), (x-20, y+4)], iron, 2.8, 3.4, 2.8)
    block(p, [(x-20, y+3), (x+20, y+3), (x+20, y+10), (x-20, y+10)], copper, 2.6, 2.4, 2)
    p = part('lower_'+k, *b, 'upper_'+k)
    f = Frame(b, c)
    p.cel(tube([f(0, 0), f(f.L, 0)], [14, 14]), iron, 2.4, 2, 2.8)
    n = 5
    for i in range(n):
        band(p, f, 12+i*(f.L-19)/(n-1), 24+3*math.sin(math.pi*i/(n-1)), 7.6, copper)
    p.cel(circle(*b, 9.5), iron, 3, 2.6, 2.8)
    p = part('upper_'+k, *a, 'ribcage')
    longbone(p, a, b, 13, 22, pal)
    p = part('pauldron_'+k, *a, 'ribcage')
    s = -turn
    p.cel(cat([(a[0]-13*s, a[1]-14, 1), (a[0]+4*s, a[1]-17), (a[0]+18*s, a[1]-7), (a[0]+22*s, a[1]+8, 1), (a[0]+9*s, a[1]+6, 1), (a[0], a[1]+13, 1), (a[0]-11*s, a[1]+6, 1)]), iron, 3.6, 3.2, 3)


arm('near', ash, 1)
arm('far', ash, -1)

if __name__ == '__main__':
    fist = lambda s: [f'thumb_{s}', *(f'{n}{i}_{s}' for i in range(3) for n in ('tip', 'finger'))]
    limb = lambda s: ['upper_'+s, *fist(s), 'lower_'+s, 'hand_'+s]
    order = ['mast_far', 'mast_near', 'foot_far', 'shin_far', 'thigh_far', 'foot_near', 'shin_near', 'lumbar', 'pelvis', 'thigh_near', 'neck', 'ribcage', 'core', 'cage',
             *limb('far'), *limb('near'), 'yoke', 'pauldron_far', 'pauldron_near', 'mandible', 'skull']
    rig = publish(root, parts.values(), order)
    if not rig['close']:
        del rig['close']
    if (root/'source'/'pose.py').exists():
        import pose
        pose.write(rig, LEGS, ARMS)
    (root/'rig.json').write_text(json.dumps(rig, indent=1)+'\n')
