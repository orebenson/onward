"""Run with python from any directory. Uses the Reed Hydra Chromium rasteriser."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT.parents[1] / 'tools'))
from vec import Part, Frame, poly, tube, cat, INK

# A spider crab with a folded mantis forelimb. Overlapping fans carry load
# from the planted legs to the coral socket behind the luminous eye.
shell = ('#36215c', '#674791', '#c792e7')
sea = ('#15355e', '#20839d', '#8af6ef')
reef = ('#982f52', '#f56861', '#ffc997')
ivory = ('#987287', '#f5c790', '#fffacf')
parts = []


def joint(name, pivot, parent=None):
    p = Part(name, pivot, parent)
    parts.append(p)
    return p


def strut(name, a, b, parent, color, w):
    p = joint(name, a, parent)
    f = Frame(a, b)
    l = f.L
    p.cel(tube([a, f(l*.5, -3), b], [w, w*.8, w*.75]), color)
    p.cel(poly([f(0, -w*.4), f(l*.68, -w*.65), f(l*.45, -1),
                f(l*.7, w*.2), f(0, w*.4)]), sea, ink=2.5)
    p.fill(poly([f(1,-w*.32),f(l*.52,-w*.49),f(3,-w*.1)]),sea[2])
    return p


for i, (hip, knee, toe) in enumerate([
    ((63, 128), (21, 106), (2, 188)),
    ((107, 133), (135, 124), (155, 185)),
    ((68, 133), (47, 120), (33, 188)),
    ((97, 135), (102, 145), (119, 188)),
]):
    arm = strut('hip'+str(i), hip, knee, None, shell, 18)
    p = joint('leg'+str(i), knee, arm.name)
    f = Frame(knee, toe)
    l = f.L
    # The spike narrows to an ankle, then splays into a hoof. Its ink ends on the ground, y 190.
    x, sole = toe[0], 188.25
    p.cel(tube([knee, f(l*.53, -4), (x, 182)], [18, 14, 8], False), ivory)
    p.cel(poly([(x-4, 178), (x, 171), (x+4, 178), (x+11, 184),
                (x+11, sole), (x-11, sole), (x-11, 184)]), ivory)
    p.cel(poly([f(-9, -7), f(4, -13), f(l*.75, -8), f(l*.5, -2),
                f(l*.58, 3), f(4, 10), f(-5, 8)]), shell)
    p.fill(poly([f(-4, -6), f(2, -9), f(l*.42, -6), f(6, -3)]), '#efbcff')

    p.fill(poly([f(6,6),f(l*.34,0),f(l*.42,0),f(4,9)]),shell[0])
    p.cel(poly([f(-7,-5),f(-4,-9),f(9,-4),f(17,4),f(-3,7)]),sea,ink=2.5)
    p.ln([f(-2,-5), f(7,-2)], sea[2],2.5)

p = joint('mantle', (85, 127))
p.cel(cat([(23, 91), (32, 57), (70, 47), (116, 71), (128, 128),
           (90, 155), (50, 146)]), shell)
for x,y in [(63,121),(75,128),(88,129)]:
    p.cel(cat([(x-11,y-14),(x+6,y-10),(x+11,y+18,1),(x-3,y+12)]),shell,ink=2.6,h=3,s=5)
for x,y in [(42,65),(65,55),(85,66)]:
    p.cel(tube([(x,y+14),(x-6,y-12),(x-12,y-22)], [16,9,14]),reef)
    p.cel(cat([(x-21,y-25),(x-13,y-29),(x-3,y-22),(x-11,y-18)]),reef,ink=2.5)
    p.ln([(x-16,y-25),(x-9,y-23)],INK,3)
for x,y in [(96,72),(75,60),(53,63)]:
    p.cel(cat([(x+10,y+63,1),(x-26,y+45),(x-40,y-3,1),(x-10,y+5),
               (x+5,y-6,1),(x+15,y+30)]), sea,h=4,s=7)
    p.ln([(x-29,y+26),(x-14,y+41),(x+4,y+51)],sea[0],3)
    p.ln([(x-28,y+32),(x-15,y+45)],sea[2],2)
    p.cel(poly([(x-29,y+8),(x-8,y+18),(x+3,y+10),(x+4,y+42),
                (x-14,y+30)]),shell,ink=2.5)
    p.fill(poly([(x-22,y+14),(x-6,y+29),(x-2,y+23)]),'#ffb4e2')

p = joint('face', (109,106),'mantle')
for x in (101,123):
    p.cel(tube([(x,115),(x+2,140),(x+15,155)], [21,13,0]), ivory)
p.cel(cat([(73,92),(109,66),(138,85),(145,111),(115,134),(80,120)]),shell)
p.cel(poly([(70,71),(108,90),(136,72),(150,106),(110,127),(82,109)]),sea)
p.fill(poly([(75,78),(106,93),(98,93)]),sea[2])
p.fill(poly([(112,91),(136,76),(132,82)]),sea[2])
p.cel(poly([(94,76),(113,66),(124,77),(113,94)]),reef,ink=2.5)
p.fill(poly([(104,77),(115,70),(118,77),(113,85)]),'#fff5bf')
p.fill(poly([(80,87),(115,101),(136,85),(140,106),(110,121),(89,105)]),INK)
p.fill(cat([(91,97,1),(115,105),(111,114),(99,111)]),'#ff8964')
p.fill(poly([(122,105),(135,94),(132,105),(121,112)]),'#ff8964')
p.ln([(106,105),(109,107)],'#fff7bc',4)

strut('shoulder',(98,83),(114,35),'mantle',reef,23)
strut('wrist',(114,35),(174,56),'shoulder',shell,22)
p = joint('hook',(174,56),'wrist')
p.cel('M159 56 Q169 29 190 47 C224 80 208 156 176 181 Q190 146 186 134 L179 140 184 114 173 121 179 97 166 102 171 80 Z',ivory)
p.fill('M197 77 Q215 121 184 166 Q201 119 188 87Z',ivory[0])
p.ln([(189,96),(192,120),(189,138)],ivory[2],2.8)
p.cel('M151 57 L165 30 182 40 203 33 199 51 Q218 73 205 123 L197 98 191 103 185 78 171 84 Z',sea,h=4,s=6)
p.fill(poly([(186,47),(200,60),(204,85),(195,70)]),sea[0])
p.ln([(196,49),(203,69)],sea[2],2.5)
p.cel(poly([(158,57),(170,41),(189,51),(194,70),(177,76)]),reef)
p.fill(poly([(166,56),(173,49),(185,55),(181,67)]),INK)


p.ln([(172,56),(177,58)],'#ffd881',3)


def animate(rig):
    rig['points']['look'] = [106,105]
    rig["points"]["bar"] = [106,-17]  # Leave the loaded forearm clear of the two HUD bars.
    rig['motion'].update(mantle=[1,2,0],face=[-2,-3,0],shoulder=[2,3,0],
                         wrist=[-2,-4,0],hook=[1,2,0])
    lag = dict(face=.3, shoulder=.2, wrist=.45, hook=.68)
    for i in range(4):
        hip, leg = 'hip'+str(i), 'leg'+str(i)
        lag[hip] = lag[leg] = 3.14 if i in (0,3) else 0
        rig['motion'][hip] = [0,8,0]
        rig['motion'][leg] = [0,-14,0]
    # The first coil loads the shoulder, the second locks the wrist.
    # At contact the claw point (176,181) falls on the original (190,181).
    rig['acts'] = dict(
        idle=dict(lag=lag,breath=dict(mantle=.013),track=dict(face=.6)),
        reap=dict(rests='mantle',track={},at=[0,.15,.35,.5,.74,.89,1,1.19,1.55,2],
                  turn=dict(mantle=[0,-3,-3,-5,-6,-3,0,2,0,0],
                            face=[0,2,5,6,9,8,4,3,-4,0],
                            shoulder=[0,-14,-10,-14,-9,8,18,10,-6,0],
                            wrist=[0,8,5,-6,-14,-23,-24.85,-13,3,0],
                            hook=[0,3,1,6,-9,-11,7.83,9,-5,0]),
                  swell={}),
        stagger=dict(at=[0,.27,.64,1],turn=dict(mantle=[0,-9,3,0],face=[0,-12,3,0],
                     shoulder=[0,-10,6,0],hook=[0,12,-3,0]),swell={}),
        defeat=dict(at=[0,.2,.68,1],turn=dict(mantle=[0,-7,19,16],face=[0,0,24,21],
                    shoulder=[0,-19,35,40],wrist=[0,25,-21,-16],hook=[0,9,43,51],
                    leg0=[0,0,-36,-30],leg1=[0,0,45,40],leg2=[0,0,-40,-35],leg3=[0,0,42,37]),swell={}))


def build():
    data = {p.name: '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="960" viewBox="-40 -40 300 240">'+''.join(p.out)+'</svg>' for p in parts}
    rig = json.loads((ROOT/'rig.json').read_text())
    rig.update(parts={}, bones={}, draw_order=list(data), parents={}, motion={}, prepare={})
    with tempfile.TemporaryDirectory() as folder:
        tmp = Path(folder)
        (tmp/'svgs.json').write_text(json.dumps(data))
        subprocess.run(['node', ROOT.parent/'reed_hydra/source/raster.mjs'],cwd=tmp,check=True)
        for f in (ROOT/'parts').glob('*.png'):
            if f.stem not in data:
                f.unlink()
        for p in parts:
            n = p.name
            im = Image.open(tmp/'raw'/f'{n}.png')
            l,t,r,b = im.getbbox()
            l,t,r,b = l//4,t//4,-(-r//4),-(-b//4)
            im.crop((l*4,t*4,r*4,b*4)).save(ROOT/'parts'/f'{n}.png',optimize=True)
            x,y = p.pivot
            rig['parts'][n] = dict(bone=n,size=[r-l,b-t],anchor=[x+40-l,y+40-t],rotation=0)
            rig['bones'][n] = p.pivot
            rig['motion'][n] = [0,0,0]
            if p.parent:
                rig['parents'][n] = p.parent
    animate(rig)
    (ROOT/'rig.json').write_text(json.dumps(rig,indent=2)+'\n')


if __name__ == '__main__':
    build()
