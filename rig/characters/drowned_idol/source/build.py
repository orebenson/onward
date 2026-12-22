# Build from any working directory. Set CHROMIUM for a system browser.
import io, json, math, os, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root.parents[1] / 'tools'))
import vec
from vec import Part, poly, circle, tube, cat, ell, INK
parts = []

stone = ('#2b5560', '#5c9a92', '#bdecd0')
pale = ('#43777a', '#86c4ae', '#e4ffe2')
deep = ('#152634', '#2c4a58', '#527e86')
gold = ('#96502c', '#e8ab3e', '#fff0a4')
rust = ('#4d2a38', '#99534a', '#f09a68')
iron = ('#252838', '#555c78', '#a9b4d0')
kelp = ('#1d5636', '#4ba94c', '#c0ee72')
coral = ('#9a3358', '#ee6d7c', '#ffc9b6')
water = ('#1f86bd', '#5cdcf0', '#eaffff')
shell = ('#a5876f', '#f2dfb8', '#fffdf0')


def joint(name, x, y, parent=None):
    p = Part(name, (x, y), parent)
    parts.append(p)
    return p


def block(p, xy, pal, s=5, h=3.4, ink=3.3):
    p.cel(poly(list(zip(xy[::2], xy[1::2]))), pal, s, h, ink)


def barnacle(p, x, y, r):
    # A cone of plates round a dark mouth.
    p.cel(ell(x, y, r, r*.86), shell, 1.8, 1.4, 2.4)
    p.fill(ell(x+.3, y-.2, r*.42, r*.34), INK)


def weed(p, pts, w):
    vec.leaf(p, pts, w, kelp, ink=2.6, mid=True)


# ---- far arm: a fist bound in its own chain ----
p = joint('arm_far', 112, 86, 'body')
p.cel(tube([(112, 86), (132, 95), (146, 112)], [32, 28, 24]), deep, 5, 3.6, 3.5)
for x, y in [(121, 84), (133, 92)]:
    p.ln([(x, y), (x+1, y+9), (x-5, y+18)], INK, 2.8)
    p.ln([(x+4, y+2), (x+5, y+9), (x, y+17)], deep[2], 2.4)
p = joint('fore_far', 146, 112, 'arm_far')
block(p, [134, 104, 156, 102, 159, 118, 154, 146, 131, 146, 131, 122], stone)
p.ln([(133, 122), (145, 125), (157, 120)], INK, 3)
p.ln([(137, 129), (136, 141)], stone[2], 2.8)
p.ln([(144, 131), (143, 142)], stone[0], 2.8)
p.ln([(150, 129), (149, 141)], stone[0], 2.8)

# ---- seat and planted leg ----
p = joint('base', 50, 168)
block(p, [8, 188, 8, 170, 14, 164, 92, 164, 98, 171, 98, 188], deep, 5, 3.4, 3.6)
block(p, [13, 167, 16, 143, 88, 143, 92, 167], stone, 5, 3.4, 3.4)
for x in (31, 50, 69):
    p.ln([(x, 145), (x-1, 164)], INK, 2.8)
    p.ln([(x+4, 148), (x+3, 162)], stone[2], 2.4)
for i, x in enumerate((17, 35, 53, 71)):     # carved wave frieze
    p.ln([(x, 183), (x+2, 175), (x+9, 173), (x+12, 178), (x+7, 181)], gold[1], 3)
for x, y, r in [(22, 157, 5), (30, 162, 3.8), (84, 176, 4.6), (91, 181, 3.6)]:
    barnacle(p, x, y, r)
p = joint('leg', 96, 150)
block(p, [82, 188, 82, 176, 88, 144, 114, 142, 116, 172, 125, 179, 125, 188], stone, 5, 3.6, 3.6)
block(p, [84, 172, 86, 160, 117, 158, 118, 170], gold, 3, 2.6, 3)
p.ln([(92, 146), (91, 157)], stone[2], 3)
p.ln([(101, 146), (101, 157)], stone[0], 3)
p.ln([(98, 177), (97, 187)], INK, 2.8)
p.ln([(110, 177), (111, 187)], INK, 2.8)
p.ln([(89, 178), (88, 185)], stone[2], 2.8)
p.ln([(103, 178), (103, 185)], stone[2], 2.8)
p = joint('thigh', 48, 134, 'body')
p.cel(cat([(26, 146, 1), (27, 124), (56, 115), (104, 121), (120, 130), (119, 149, 1), (70, 153)]), stone, 6, 4, 3.6)
for x in (48, 68, 88):
    p.ln([(x, 119), (x+4, 134), (x+1, 150)], INK, 2.8)
    p.ln([(x+5, 123), (x+8, 134), (x+6, 146)], stone[2], 2.8)
block(p, [98, 126, 112, 123, 123, 131, 120, 148, 104, 150], pale, 4, 3, 3)
p.ln([(108, 131), (114, 136), (111, 144)], pale[0], 2.8)

# ---- torso: coursed masonry round a flooded shrine ----
p = joint('body', 62, 134)
p.cel(cat([(20, 138, 1), (13, 104), (18, 74), (42, 54), (84, 50), (116, 66), (124, 92), (112, 138, 1)]), deep, 6, 4, 4)
for row in [[21, 78, 44, 57, 58, 62, 52, 82, 24, 92], [62, 61, 86, 53, 104, 61, 98, 76, 58, 80],
            [18, 97, 44, 88, 46, 111, 20, 117], [21, 121, 47, 115, 50, 133, 25, 136]]:
    block(p, row, stone, 4.5, 3.2, 3)
for x, y, u, v in [(29, 80, 47, 70), (68, 69, 90, 62), (25, 104, 38, 99), (28, 126, 41, 122)]:
    p.ln([(x, y), ((x+u)/2, (y+v)/2-1), (u, v)], stone[0], 2.8)
p.cel(cat([(60, 134, 1), (59, 104), (74, 87), (91, 88), (103, 105), (102, 134, 1)]), gold, 4, 3, 3.3)
p.cel(cat([(67, 132, 1), (67, 107), (77, 95), (88, 96), (95, 108), (94, 132, 1)]), ('#0d1826', '#17304a', '#2b5f80'), 3, 2, 2.8)
p.cel(poly([(81, 99), (90, 113), (81, 129), (72, 113)]), water, 3.4, 2.6, 2.6)
p.ln([(81, 103), (79, 113), (81, 124)], water[2], 2.4)
block(p, [106, 80, 119, 77, 121, 94, 109, 98], stone, 3, 2.6, 2.8)
block(p, [108, 102, 119, 99, 116, 119, 108, 122], stone, 3, 2.6, 2.8)
weed(p, [(30, 66), (22, 84), (30, 101), (22, 118)], 8)
weed(p, [(51, 60), (56, 78), (49, 94), (54, 109)], 8)
barnacle(p, 38, 126, 4.4)

# ---- head: a cracked mask hung over the skull ----
p = joint('kelp', 92, 28, 'head')
for pts in ([(92, 22), (72, 34), (76, 54), (64, 74)], [(94, 18), (62, 22), (60, 42), (46, 54)],
            [(96, 30), (84, 48), (88, 66), (80, 84)]):
    weed(p, pts, 13)
p = joint('head', 100, 62, 'body')
p.cel(cat([(82, 62), (80, 30), (96, 12, 1), (128, 10, 1), (138, 34), (130, 66), (104, 76)]), deep, 5, 4, 3.8)
p.ln([(87, 60), (86, 42), (92, 26)], deep[2], 3)
p = joint('jaw', 108, 64, 'head')
block(p, [99, 58, 112, 66, 141, 62, 143, 71, 133, 82, 113, 83, 100, 73], stone, 4, 3, 3.4)
for x in (117, 125, 133):
    p.ln([(x, 68), (x, 79)], INK, 2.6)
p.ln([(105, 68), (110, 77)], stone[2], 2.8)
p = joint('crown', 112, 18, 'head')
for xy in ([84, 25, 82, 2, 94, 12, 98, 25], [97, 24, 101, -7, 112, 8, 115, 24], [114, 24, 124, -3, 131, 11, 130, 25]):
    block(p, xy, gold, 3.5, 3, 3.2)
for pts in ([(88, 10), (90, 21)], [(103, 3), (105, 19)], [(123, 6), (122, 20)]):
    p.ln(pts, gold[2], 2.6)
block(p, [80, 32, 82, 20, 134, 19, 140, 31, 136, 35, 84, 38], gold, 3.4, 3, 3.3)
for x, y in [(93, 28), (110, 27), (126, 26)]:
    p.cel(poly([(x-5, y), (x, y-5), (x+5, y), (x, y+5)]), coral, 2, 1.6, 2.3)
p = joint('mask', 118, 44, 'head')
p.cel(cat([(95, 34, 1), (137, 31, 1), (147, 44), (150, 56, 1), (143, 60, 1), (143, 67, 1), (128, 65), (113, 69, 1), (97, 57)]), pale, 5, 3.6, 3.5)
block(p, [96, 37, 118, 37, 124, 43, 118, 45, 99, 44], stone, 2.4, 2.4, 2.8)
block(p, [128, 42, 139, 35, 146, 42, 133, 45], stone, 2.4, 2.4, 2.8)
for xy in ([101, 46, 119, 47, 116, 55, 104, 55], [130, 46, 143, 45, 142, 53, 132, 54]):
    p.fill(poly(list(zip(xy[::2], xy[1::2]))), INK)
p.cel(ell(111, 51, 4.4, 3), water, 1.4, 1.2, 1.5)
p.cel(ell(137.5, 49.5, 3.8, 2.8), water, 1.4, 1.2, 1.5)
p.ln([(124, 43), (125, 56), (131, 59)], pale[0], 3)
p.ln([(99, 48), (102, 58), (111, 65)], pale[2], 3)
p.ln([(107, 36), (104, 42)], INK, 2.4)
p = joint('water', 118, 54, 'mask')
for x, y, l in [(109, 55, 23), (137, 53, 20)]:
    p.cel(cat([(x-3.6, y, 1), (x+3.6, y, 1), (x+4, y+l*.6), (x+1, y+l), (x-3.4, y+l*.8)]), water, 2, 1.8, 2.4)

# ---- anchor, its links and the arm that throws it ----
p = joint('anchor', 184, 110)
shank = [176, 188, 178, 118, 191, 118, 193, 188]
p.cel(cat([(160, 146, 1), (167, 162), (180, 170), (190, 170), (203, 162), (211, 146, 1), (218, 166), (206, 183), (199, 188, 1), (171, 188, 1), (163, 183), (153, 166)]), rust, 5, 3.6, 3.6)
block(p, shank, iron, 4, 3, 3.4)
for x, d in [(160, -1), (211, 1)]:     # flukes
    block(p, [x, 139, x+d*9, 158, x+d*4, 168, x-d*8, 156], iron, 3, 2.6, 3.2)
    p.ln([(x, 146), (x+d*3, 158)], iron[2], 2.6)
for y in (128, 141, 154):
    p.ln([(179, y), (185, y+4), (191, y)], INK, 2.8)
    p.ln([(181, y+6), (185, y+9)], iron[2], 2.8)
block(p, [161, 113, 164, 105, 206, 105, 209, 113, 206, 121, 164, 121], gold, 4, 3, 3.3)
for x in (170, 199):
    p.ln([(x, 107), (x, 119)], INK, 2.8)
p.cel(poly([(184, 159), (196, 170), (184, 182), (172, 170)]), gold, 3, 2.6, 3)
p.cel(poly([(184, 164), (190, 170), (184, 176), (178, 170)]), water, 2, 1.6, 2.2)
for x, y, r in [(165, 176, 4.8), (203, 178, 4.4), (209, 170, 3.6)]:
    barnacle(p, x, y, r)
for x, y, d in [(172, 184, 1), (194, 184, 1)]:
    p.ln([(x-3, y), (x+4, y)], rust[2], 2.4)

for i, (x, y, X, Y) in enumerate([(170, 114, 162, 126), (162, 126, 163, 140)]):
    p = joint(f'link_{i}', x, y, f'link_{i-1}' if i else 'anchor')
    a = math.degrees(math.atan2(Y-y, X-x))
    p.cel(ell((x+X)/2, (y+Y)/2, 10, 5.4, a), gold, 2, 1.8, 2.8)
    p.fill(ell((x+X)/2, (y+Y)/2, 5.4, 1.9, a), INK)

p = joint('arm_near', 66, 84, 'body')
p.cel(tube([(66, 84), (92, 104), (118, 119)], [40, 34, 29]), stone, 6, 4, 3.6)
for x, y in [(84, 92), (97, 101)]:
    p.ln([(x+3, y-6), (x+1, y+9), (x-7, y+19)], INK, 2.8)
    p.ln([(x+8, y-2), (x+6, y+10), (x, y+18)], stone[2], 2.8)
p.cel(cat([(43, 88), (43, 65), (62, 55), (84, 64), (90, 84), (76, 103), (54, 102)]), pale, 6, 4, 3.6)
p.cel(cat([(47, 95, 1), (52, 89), (66, 93), (78, 86), (87, 88, 1), (77, 103), (57, 104)]), gold, 3.4, 2.8, 3)
p.ln([(52, 82), (53, 71), (63, 64)], pale[2], 3)
p.ln([(62, 84), (64, 74), (74, 71), (77, 80), (70, 82)], pale[0], 3.2)
barnacle(p, 58, 60, 5)
barnacle(p, 67, 57, 4)
p = joint('fore_near', 118, 119, 'arm_near')
p.cel(tube([(118, 119), (146, 122), (168, 114)], [30, 30, 24]), stone, 5, 3.8, 3.6)
block(p, [126, 104, 148, 105, 151, 121, 147, 138, 126, 135, 122, 119], gold, 4, 3, 3.3)
p.cel(poly([(137, 112), (145, 121), (136, 130), (129, 120)]), coral, 3, 2.4, 2.6)
p.ln([(155, 109), (158, 120), (155, 130)], INK, 2.8)
p.ln([(112, 109), (109, 119), (113, 129)], stone[2], 3)
weed(p, [(120, 128), (114, 139), (121, 150)], 7)

p = joint('grip', 182, 110, 'anchor')
block(p, [163, 101, 178, 96, 201, 98, 204, 111, 199, 125, 171, 126, 162, 119], pale, 4, 3.2, 3.5)
for x in (175, 184, 193):
    p.ln([(x, 101), (x+1, 112), (x-1, 123)], INK, 2.8)
    p.ln([(x+4, 103), (x+4.5, 111)], pale[2], 2.6)

p = joint('fist', 143, 146)
block(p, [125, 188, 124, 162, 131, 146, 152, 145, 159, 158, 159, 188], stone, 5, 3.6, 3.6)
for x in (133, 142, 151):
    p.ln([(x, 172), (x, 186)], INK, 2.8)
    p.ln([(x+3.4, 175), (x+3.4, 184)], stone[2], 2.6)
for i, (x, y, a) in enumerate([(129, 164, 40), (137, 169, 12), (147, 168, -14), (156, 162, -40)]):
    p.cel(ell(x, y, 7.6, 4.6, a), gold, 2, 1.7, 2.6)
    p.fill(ell(x, y, 3.8, 1.5, a), INK)
barnacle(p, 137, 154, 4.6)
barnacle(p, 146, 152, 3.6)

DRAW = ['arm_far', 'fore_far', 'fist', 'base', 'kelp', 'body', 'leg', 'thigh', 'head', 'jaw', 'water',
        'mask', 'crown', 'anchor', 'link_0', 'link_1', 'arm_near', 'fore_near', 'grip']


def fine(p):
    # The focused camera sees about 12 screen pixels per logical unit.
    # Close marks are measured in twentieths of a unit.
    def stroke(points, c, width):
        p.out.append(f'<path d="{vec.line(points)}" fill="none" stroke="{c}" stroke-width="{width}" stroke-linecap="round"/>')

    def cup(x, y, r, n=9):
        for k, pal in [(1, shell), (.66, ('#6d5562', '#b08f86', '#e8cdb0')), (.4, deep)]:
            p.cel(ell(x, y, r*k, r*k*.88), pal, .5, .4, .5)
        for i in range(n):
            a = i*math.tau/n
            stroke([(x+r*t*math.cos(a), y+r*.88*t*math.sin(a)) for t in (.55, .74, .92)], INK, .45)

    def ring(x, y, a, b, rot):
        # A forged link with a weld seam and a worn upper lip.
        p.cel(ell(x, y, a, b, rot), gold, 1, .8, .9)
        p.cel(ell(x, y, a*.52, b*.36, rot), deep, .5, .4, .7)
        t = math.radians(rot)
        for u in (-.78, .78):
            cx, cy = x+a*u*math.cos(t), y+a*u*math.sin(t)
            for v in (-1.1, 0, 1.1):
                stroke([(cx-1.5*math.sin(t)+v*math.cos(t), cy+1.5*math.cos(t)+v*math.sin(t)),
                        (cx+1.5*math.sin(t)+v*math.cos(t), cy-1.5*math.cos(t)+v*math.sin(t))], gold[0], .55)

    if p.name == 'anchor':
        for i, y in enumerate(range(124, 160, 4)):      # hammered shank bands
            stroke([(179.5, y), (184, y+2), (190, y-.5)], iron[0] if i % 2 else iron[2], .75)
        for s in (-1, 1):                                # rust flakes follow the curve of the arms
            for i in range(9):
                u = i/8
                x, y = 184+s*(15+u*12), 177-u*u*17
                stroke([(x-s*2.4, y-4.4), (x, y-.5), (x+s*.6, y+4.6)], [rust[2], rust[0], INK][i % 3], .8)
            for i in range(5):
                stroke([(184+s*(3+i*4), 184.6), (184+s*(5+i*4), 186.4)], rust[2 if i % 2 else 0], .8)
        for i in range(4):                               # stepped bezel round the drowned gem
            k = 11.4-i*1.7
            p.cel(poly([(184, 170-k), (184+k, 170), (184, 170+k), (184-k, 170)]), gold if i % 2 == 0 else rust, .8, .7, .7)
        p.cel(poly([(184, 164), (190, 170), (184, 176), (178, 170)]), water, 1.4, 1, .8)
        for d in ([(184, 164), (184, 176)], [(178, 170), (190, 170)], [(181, 167), (187, 173)]):
            stroke(d, water[0], .5)
        stroke([(181, 169), (183.4, 166.4)], water[2], .9)
        for q in [(165, 176, 5), (170.5, 180.5, 3), (203, 178, 4.8), (209, 170, 4), (198.5, 182.5, 2.6)]:
            cup(*q)
    else:
        for i, y in enumerate((149, 153, 157, 161)):     # wrist courses
            stroke([(129-i*.6, y+2), (142, y+3.4), (156+i*.4, y+1.4)], stone[0] if i % 2 else INK, .8)
        for x in (133, 142, 151):                        # chipped knuckles
            for i in range(4):
                stroke([(x-5.6+i*1.3, 174+i), (x-5.8+i*1.3, 185)], [stone[2], stone[0]][i % 2], .7)
            stroke([(x+1.4, 173.4), (x+4, 172.4), (x+6.6, 173.6)], pale[2], .9)
        for x, y, a in [(129, 164, 40), (147, 168, -14), (137, 169, 12), (156, 162, -40)]:
            ring(x, y, 7.8, 4.8, a)
        for q in [(137, 154, 4.9), (146, 152, 4), (141.6, 159.4, 2.6)]:
            cup(*q)


rig = json.loads((root / 'rig.json').read_text())
rig.update(parts={}, bones={}, parents={}, draw_order=DRAW, motion={}, prepare={}, close={})
rig['points'] = dict(anchor=[190, 170], chain=[140, 168])
(root / 'close').mkdir(exist_ok=True)
for old in (root / 'parts').glob('*.png'):
    old.unlink()
WIDTH, HEIGHT = 960, 840
with sync_playwright() as driver:
    browser = driver.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page = browser.new_page(viewport={'width': WIDTH, 'height': HEIGHT})

    def shot(p, w, h, box):
        page.set_viewport_size(dict(width=w, height=h))
        page.set_content(f'<style>body{{margin:0}}</style><svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{box}">' + ''.join(p.out) + '</svg>')
        return page.screenshot(omit_background=True)
    for p in parts:
        im = Image.open(io.BytesIO(shot(p, WIDTH, HEIGHT, '-10 -10 240 210')))
        l, t, r, b = im.getbbox()
        l, t, r, b = l//4, t//4, (r+3)//4, (b+3)//4
        name = p.name
        im.crop((4*l, 4*t, 4*r, 4*b)).save(root / 'parts' / (name+'.png'), optimize=True)
        rig['parts'][name] = dict(bone=name, size=[r-l, b-t], anchor=[p.pivot[0]+10-l, p.pivot[1]+10-t], rotation=0)
        rig['bones'][name] = list(p.pivot)
        if p.parent:
            rig['parents'][name] = p.parent
        rig['motion'][name] = [0, 0, 0]
        if name in ('anchor', 'fist'):
            fine(p)
            (root / 'close' / (name+'.png')).write_bytes(shot(p, (r-l)*16, (b-t)*16, f'{l-10} {t-10} {r-l} {b-t}'))
            rig['close'][name] = dict(scale=16)
    browser.close()
(root / 'rig.json').write_text(json.dumps(rig, indent=2)+'\n')
