"""Rebuild the drawn parts: python build.py (Pillow, Node and Playwright). Then assemble and validate.
Body, sleeves, boots and eyes come from the Bandit Raider donor. This only replaces the pieces art.py draws."""
import json,subprocess,sys,tempfile
from pathlib import Path
from PIL import Image
import art
here=Path(__file__).resolve().parent;OUT=here.parent;X0,Y0,W,H=-40,-40,300,240
sys.path.insert(0,str(here.parents[2]/'tools'));sys.argv=sys.argv[:1]
from hands import apply
BONE=dict(mantle='body',helmet='neck',armour='body',weapon='grip',pauldron_left='arm_left',pauldron_right='arm_right',greave_left='leg_left',greave_right='leg_right')
svgs={n:f'<svg xmlns="http://www.w3.org/2000/svg" width="{W*4}" height="{H*4}" viewBox="{X0} {Y0} {W} {H}">'+''.join(p.out)+'</svg>' for n,p in art.parts.items()}
rig=json.loads((OUT/'rig.json').read_text())
with tempfile.TemporaryDirectory() as tmp:
    (Path(tmp)/'svgs.json').write_text(json.dumps(svgs))
    subprocess.run(['node',str(here.parents[1]/'reed_hydra/source/raster.mjs')],cwd=tmp,check=True)
    for n in svgs:
        im=Image.open(f'{tmp}/raw/{n}.png').convert('RGBA')
        if n=='head': # fixed canvas shared by every head
            x,y,w,h=rig['head_box'];im=im.crop(((x-X0)*4,(y-Y0)*4,(x+w-X0)*4,(y+h-Y0)*4))
        else:
            l,t,r,b=im.getchannel('A').getbbox();l,t,r,b=l//4-1,t//4-1,-(-r//4)+1,-(-b//4)+1;im=im.crop((l*4,t*4,r*4,b*4))
            x,y=(30,34) if n=='weapon' else rig['bones'][BONE[n]]
            rig['parts'][n]=dict(bone=BONE[n],size=[r-l,b-t],anchor=[x-X0-l,y-Y0-t],rotation=-7 if n=='weapon' else 0)
        im.save(OUT/'parts'/(n+'.png'),optimize=True)
assets={'head':Image.open(OUT/'parts/head.png').convert('RGBA')}
apply(rig,assets,rig['hand_template'],here) # bare fists sampled from the cheek
for n,im in assets.items():
    if n!='head':im.save(OUT/'parts'/(n+'.png'))
(OUT/'rig.json').write_text(json.dumps(rig,indent=2)+'\n')
