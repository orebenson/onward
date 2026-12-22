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
p = joint('elbow_far', 146, 112, 'arm_far')
block(p, [134, 104, 156, 102, 159, 118, 155, 146, 130, 146, 131, 122], stone)
for x, c in ((138, stone[2]), (144.5, INK), (151, stone[2])):
    p.ln([(x, 108), (x-.5, 124), (x-1, 142)], c, 3)

# ---- seat and planted leg ----
p = joint('base', 50, 168)
block(p, [8, 188, 8, 170, 14, 164, 92, 164, 98, 171, 98, 188], deep, 5, 3.4, 3.6)
block(p, [13, 167, 16, 143, 88, 143, 92, 167], stone, 5, 3.4, 3.4)
for x in (37, 60):
    p.ln([(x, 145), (x-1, 164)], INK, 2.8)
    p.ln([(x+5, 148), (x+4, 162)], stone[2], 2.8)
for y, c in ((174.5, gold[1]), (182, gold[0])):     # carved tide lines
    p.ln([(12, y), (24, y-2), (36, y), (48, y-2), (60, y), (72, y-2), (82, y)], c, 3)
barnacle(p, 23, 155, 6.4)
p = joint('leg', 96, 150)
block(p, [82, 188, 83, 144, 119, 144, 122, 176, 126, 188], stone, 5, 3.6, 3.6)
for i, x in enumerate((90, 97, 104, 111)):     # fluted shin, worn bright on each ridge
    p.ln([(x, 148), (x+i*.6, 168), (x+i*1.6, 187)], INK if i % 2 else stone[2], 3)
p = joint('thigh', 48, 134, 'body')
p.cel(cat([(26, 146, 1), (27, 124), (56, 115), (104, 121), (120, 130), (119, 149, 1), (70, 153)]), stone, 6, 4, 3.6)
for x in (48, 68, 88):
    p.ln([(x, 119), (x+4, 134), (x+1, 150)], INK, 2.8)
    p.ln([(x+5, 123), (x+8, 134), (x+6, 146)], stone[2], 2.8)
block(p, [98, 126, 112, 123, 123, 131, 120, 148, 104, 150], pale, 4, 3, 3)

# ---- torso: coursed masonry round a flooded shrine ----
p = joint('body', 62, 134)
p.cel(cat([(20, 134, 1), (13, 104), (18, 74), (42, 54), (84, 50), (116, 66), (124, 92), (112, 134, 1)]), deep, 6, 4, 4)
for y, x in ((62, 24), (88, 13), (114, 12)):     # long curved courses of the back
    p.cel(cat([(x, y+20, 1), (x+2, y+8), (x+13, y-2), (57, y-8, 1), (58, y+14, 1), (x+16, y+17)]), stone, 5, 3.6, 3)
block(p, [62, 62, 86, 53, 106, 62, 98, 78, 58, 80], stone, 5, 3.4, 3)
p.cel(cat([(60, 134, 1), (59, 104), (74, 87), (91, 88), (103, 105), (102, 134, 1)]), gold, 4, 3, 3.3)
p.cel(cat([(67, 132, 1), (67, 107), (77, 95), (88, 96), (95, 108), (94, 132, 1)]), ('#0d1826', '#17304a', '#2b5f80'), 3, 2, 2.8)
p.cel(poly([(81, 99), (90, 113), (81, 129), (72, 113)]), water, 3.4, 2.6, 2.6)
p.ln([(81, 103), (79, 113), (81, 124)], water[2], 2.4)
block(p, [106, 80, 119, 77, 121, 94, 109, 98], stone, 3, 2.6, 2.8)
block(p, [108, 102, 119, 99, 116, 119, 108, 122], stone, 3, 2.6, 2.8)
weed(p, [(31, 64), (24, 82), (31, 102), (24, 122)], 11)

# ---- head: a cracked mask hung over the skull ----
p = joint('kelp', 92, 28, 'head')
for pts in ([(92, 22), (72, 34), (76, 54), (64, 74)], [(94, 18), (62, 22), (60, 42), (46, 54)],
            [(96, 30), (84, 48), (88, 66), (80, 84)]):
    weed(p, pts, 13)
p = joint('head', 100, 62, 'body')
p.cel(cat([(80, 72, 1), (80, 30), (96, 12, 1), (128, 10, 1), (138, 34), (130, 66), (104, 78)]), deep, 5, 4, 3.8)
for i in range(3):
    p.ln([(86+i*6, 34), (85+i*6, 52), (86+i*6, 70)], (gold[1], INK, gold[1])[i], 3)
p = joint('jaw', 108, 64, 'head')
block(p, [99, 58, 112, 66, 141, 62, 143, 71, 133, 82, 113, 83, 100, 73], stone, 4, 3, 3.4)
p.ln([(104, 71), (120, 75), (138, 69)], INK, 3)
p.ln([(105, 68), (110, 77)], stone[2], 2.8)
p = joint('crown', 112, 18, 'head')
for xy in ([84, 25, 82, 2, 94, 12, 98, 25], [97, 24, 101, -7, 112, 8, 115, 24], [114, 24, 124, -3, 131, 11, 130, 25]):
    block(p, xy, gold, 4, 3.4, 3.2)
block(p, [80, 34, 82, 19, 134, 18, 140, 31, 136, 35, 84, 38], gold, 3.4, 3, 3.3)
p.ln([(87, 28.5), (110, 27.5), (133, 27)], gold[0], 3.4)
p = joint('mask', 118, 44, 'head')
p.cel(cat([(95, 34, 1), (137, 31, 1), (147, 44), (150, 56, 1), (143, 60, 1), (143, 67, 1), (128, 65), (113, 69, 1), (97, 57)]), pale, 5, 3.6, 3.5)
p.ln([(99, 43), (110, 43), (122, 47)], INK, 5)
p.ln([(145, 42), (137, 43), (129, 47)], INK, 5)
p.cel(ell(111, 50, 5.4, 3.4), water, 1.6, 1.4, 2.4)
p.cel(ell(138, 49, 4.6, 3.2), water, 1.6, 1.4, 2.4)
p.ln([(125, 46), (125, 61)], INK, 3.4)
p.ln([(100, 48), (102, 57), (106, 63)], pale[2], 3)
p = joint('water', 111, 56, 'mask')
for x, y, l in [(111, 53, 34), (138, 51, 27)]:
    p.cel(cat([(x-3.4, y, 1), (x+3.4, y, 1), (x+4.4, y+l*.6), (x+1.4, y+l), (x-4, y+l*.8)]), water, 2.4, 2, 2.6)

# ---- anchor, its links and the arm that throws it ----
p = joint('anchor', 180, 111, 'elbow_near')
shank = [174, 174, 177, 118, 193, 118, 196, 174]
p.cel(cat([(159, 144, 1), (166, 158), (179, 165), (191, 165), (204, 158), (211, 144, 1), (220, 164), (211, 182), (203, 188, 1), (168, 188, 1), (159, 182), (150, 164)]), rust, 5, 3.6, 3.6)
p.ln([(155, 163), (163, 176), (177, 181.5), (193, 181.5), (207, 176), (216, 163)], INK, 3.2)
p.ln([(158, 157), (166, 169), (178, 174.5), (192, 174.5), (204, 169), (213, 157)], rust[2], 3.4)
block(p, shank, iron, 4.6, 3.4, 3.4)
for x, d in [(160, -1), (211, 1)]:     # flukes
    block(p, [x+d*3, 135, x+d*11, 160, x-d*10, 157], iron, 4, 3.4, 3.2)
p.ln([(182, 124), (181, 156)], iron[2], 3)
p.ln([(188, 124), (189, 156)], INK, 3)
block(p, [161, 113, 164, 105, 206, 105, 209, 113, 206, 121, 164, 121], gold, 4, 3, 3.3)
p.cel(poly([(185, 157), (197, 170), (185, 183), (173, 170)]), gold, 3, 2.6, 3)
p.cel(poly([(185, 163), (192, 170), (185, 177), (178, 170)]), water, 3, 2.4, 2.4)

LINKS = {}
for i, (x, y, X, Y) in enumerate([(170, 114, 162, 126), (162, 126, 163, 140)]):
    p = joint(f'link_{i}', x, y, f'link_{i-1}' if i else 'anchor')
    a = math.degrees(math.atan2(Y-y, X-x))
    LINKS[p.name] = ((x+X)/2, (y+Y)/2, 10, 5.4, a)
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
barnacle(p, 61, 59, 6)
p = joint('elbow_near', 118, 119, 'arm_near')
p.cel(tube([(118, 119), (146, 122), (172, 113)], [30, 30, 24]), stone, 5, 3.8, 3.6)
block(p, [128, 103, 152, 101, 155, 119, 150, 137, 129, 137, 126, 119], gold, 4, 3, 3.3)
for x, c in ((135, gold[0]), (141.5, gold[2]), (148, gold[0])):
    p.ln([(x-1, 107), (x+1, 119), (x-2, 133)], c, 3)
p.ln([(112, 109), (109, 119), (113, 129)], stone[2], 3)

p = joint('grip', 180, 111, 'anchor')
block(p, [163, 101, 178, 96, 201, 98, 204, 111, 199, 125, 171, 126, 162, 119], pale, 4, 3.2, 3.5)
for x in (176, 189):
    p.ln([(x, 101), (x+1, 112), (x-1, 123)], INK, 2.8)
    p.ln([(x+5, 103), (x+5.6, 113)], pale[2], 3)

p = joint('fist', 143, 142, 'elbow_far')
block(p, [125, 188, 124, 160, 131, 140, 152, 139, 159, 156, 159, 188], stone, 5, 3.6, 3.6)
for i, x in enumerate((130.5, 136.5, 142.5, 148.5, 154)):
    p.ln([(x+(142-x)*.25, 150), (x, 160), (x, 186)], INK if i % 2 else stone[2], 3)
for i, (x, y, a) in enumerate([(131, 165, 20), (142, 167.5, 0), (153, 165, -20)]):
    p.cel(ell(x, y, 8.6, 5, a), gold, 2, 1.7, 2.6)
    p.fill(ell(x, y, 4.6, 1.7, a), INK)

DRAW = ['arm_far', 'elbow_far', 'fist', 'base', 'kelp', 'body', 'leg', 'thigh', 'head', 'jaw',
        'mask', 'water', 'crown', 'anchor', 'link_0', 'link_1', 'arm_near', 'elbow_near', 'grip']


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
        for i, y in enumerate(range(123, 158, 3)):      # hammered shank bands inside a filed edge
            stroke([(180.5, y), (185, y+2.4), (190, y)], [iron[0], iron[2], INK][i % 3], .8)
        for x in (178.8, 191.6):
            stroke([(x, 121), (x+(x-185)*.13, 157)], iron[2], .9)
        for s in (-1, 1):                                # rust flakes follow the curve of the arms
            for i in range(10):
                u = i/9
                x, y = 185+s*(13+u*15), 176-u*u*15
                stroke([(x-s*2.6, y-6.6), (x-s*.4, y-3), (x+s*.6, y+.4)], [rust[2], rust[0], INK][i % 3], .85)
            for i in range(7):
                x, y = 185+s*(3+i*3.7), 184.8-max(0, i-4)*1.6
                stroke([(x, y-1.8), (x+s*2.2, y+1.2)], rust[2 if i % 2 else 0], .85)
        for i in range(5):                               # stepped bezel round the drowned gem
            k = 14.4-i*1.5
            p.cel(poly([(185, 170-k), (185+k, 170), (185, 170+k), (185-k, 170)]), gold if i % 2 == 0 else rust, .8, .7, .7)
        p.cel(poly([(185, 162), (193, 170), (185, 178), (177, 170)]), water, 2, 1.4, .8)
        p.cel(poly([(185, 165.5), (189.5, 170), (185, 174.5), (180.5, 170)]), ('#17608f', '#3fb7dd', '#c9fbff'), 1.4, 1, .6)
        for a, b in (((185, 162), (185, 165.5)), ((193, 170), (189.5, 170)), ((185, 178), (185, 174.5)), ((177, 170), (180.5, 170))):
            stroke([a, b], water[0], .6)
        stroke([(180.4, 168.6), (183.6, 165.4)], water[2], .9)
        for q in [(164, 172, 4.4), (169.6, 178.4, 2.8), (205.6, 173.6, 4.2)]:
            cup(*q)
    elif p.name.startswith('link'):
        ring(*LINKS[p.name])
    elif p.name == 'elbow_far':
        for i, y in enumerate((109, 116, 123, 130, 137, 142)):   # courses of small wet masonry
            stroke([(134, y+1), (144, y+2.6), (156-max(0, i-3)*1.2, y)], INK, .8)
            stroke([(134.6, y+2.2), (144, y+3.8), (155-max(0, i-3)*1.2, y+1.4)], stone[2], .6)
            for x in (138+i % 2*4, 147+i % 2*3):
                stroke([(x, y+2.4), (x-.3, y+8)], stone[0], .8)
    elif p.name == 'fist':
        for i, y in enumerate((141.4, 144, 146.6, 149.2, 151.8, 154.4, 157)):     # wrist courses
            stroke([(131.6-i*.75, y+1), (142, y+2.6), (152+i*.85, y+.6)], stone[0] if i % 2 else INK, .8)
        for x in (125.8, 137.8, 149.8):                  # chipped knuckles
            for i in range(5):
                stroke([(x+1+i*1.7, 175.4), (x+.8+i*1.7, 185)], [stone[2], stone[0]][i % 2], .75)
            stroke([(x+1.4, 173.6), (x+4, 172.6), (x+7, 173.8)], pale[2], .9)
        for x, y, a in [(131, 165, 20), (153, 165, -20), (142, 167.5, 0)]:
            ring(x, y, 8, 4.8, a)
        for q in [(141, 153, 5.6), (149.4, 152.4, 3.4), (133.6, 154.6, 2.7)]:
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
        if name in ('anchor', 'fist', 'elbow_far', 'link_0', 'link_1', 'grip', 'elbow_near'):
            fine(p)
            (root / 'close' / (name+'.png')).write_bytes(shot(p, (r-l)*16, (b-t)*16, f'{l-10} {t-10} {r-l} {b-t}'))
            rig['close'][name] = dict(scale=16)
    browser.close()
(root / 'rig.json').write_text(json.dumps(rig, indent=2)+'\n')
import pose  # noqa: E402  adds the stage keys
