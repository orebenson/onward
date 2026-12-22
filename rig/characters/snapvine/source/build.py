"""Rebuild parts/ and the joints in rig.json: python build.py (Pillow, Node and Playwright). Then assemble and validate."""
import json,subprocess,tempfile
from pathlib import Path
from PIL import Image
import art,motion
here=Path(__file__).resolve().parent;OUT=here.parent;X0,Y0,W,H=-40,-40,300,240
svgs={p.name:f'<svg xmlns="http://www.w3.org/2000/svg" width="{W*4}" height="{H*4}" viewBox="{X0} {Y0} {W} {H}">'+''.join(p.out)+'</svg>' for p in art.parts}
rig=json.loads((OUT/'rig.json').read_text());by={p.name:p for p in art.parts};assert set(by)==set(art.ORDER)==set(motion.MOTION)
rig.update(bones={},parts={},parents={},draw_order=art.ORDER,prepare=motion.PREPARE,motion=motion.MOTION)
(OUT/'parts').mkdir(exist_ok=True)
for f in (OUT/'parts').glob('*.png'):f.unlink()
with tempfile.TemporaryDirectory() as tmp:
    (Path(tmp)/'svgs.json').write_text(json.dumps(svgs))
    subprocess.run(['node',str(here.parents[1]/'reed_hydra/source/raster.mjs')],cwd=tmp,check=True)
    for n in art.ORDER:
        p=by[n];im=Image.open(f'{tmp}/raw/{n}.png').convert('RGBA');l,t,r,b=im.getchannel('A').getbbox()
        l,t,r,b=l//4,t//4,-(-r//4),-(-b//4)
        if n.startswith(('foot_','root_')):b=190-Y0 # feet end exactly on the ground line
        im.crop((l*4,t*4,r*4,b*4)).save(OUT/'parts'/(n+'.png'),optimize=True)
        rig['bones'][n]=list(p.pivot);rig['parts'][n]=dict(bone=n,size=[r-l,b-t],anchor=[p.pivot[0]-X0-l,p.pivot[1]-Y0-t],rotation=0)
        if p.parent:rig['parents'][n]=p.parent
(OUT/'rig.json').write_text('{\n'+',\n'.join(f' {json.dumps(k)}: '+('{\n'+',\n'.join(f'  {json.dumps(a)}: {json.dumps(b)}' for a,b in v.items())+'\n }' if k=='parts' else json.dumps(v)) for k,v in rig.items())+'\n}\n')
