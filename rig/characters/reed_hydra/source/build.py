import json,subprocess,sys,importlib
from pathlib import Path
from PIL import Image
import art
OUT=Path(sys.argv[1]) # character folder
X0,Y0,W,H=-40,-40,300,240
svgs={p.name:f'<svg xmlns="http://www.w3.org/2000/svg" width="{W*4}" height="{H*4}" viewBox="{X0} {Y0} {W} {H}">'+''.join(p.out)+'</svg>' for p in art.parts}
Path('svgs.json').write_text(json.dumps(svgs))
subprocess.run(['node','raster.mjs'],check=True)
rig=json.loads((OUT/'rig.json').read_text())
rig['parts']={};rig['bones']={};rig['draw_order']=art.ORDER;rig['parents']={}
for f in (OUT/'parts').glob('*.png'):f.unlink()
by={p.name:p for p in art.parts}
assert set(by)==set(art.ORDER)
for n in art.ORDER:
    p=by[n];im=Image.open(f'raw/{n}.png').convert('RGBA');l,t,r,b=im.getchannel('A').getbbox()
    l,t=l//4,t//4;r,b=-(-r//4),-(-b//4)
    if (b+Y0)>190:b=190-Y0
    # keep the pivot inside the cutout
    px,py=p.pivot[0]-X0,p.pivot[1]-Y0;l=min(l,int(px));t=min(t,int(py));r=max(r,int(px)+1);b=max(b,int(py)+1)
    im.crop((l*4,t*4,r*4,b*4)).save(OUT/'parts'/(n+'.png'),optimize=True)
    rig['parts'][n]=dict(bone=n,size=[r-l,b-t],anchor=[px-l,py-t],rotation=0);rig['bones'][n]=list(p.pivot)
    if p.parent:rig['parents'][n]=p.parent
import acts
acts.apply(rig)
def fmt(v,ind=0):
    return json.dumps(v)
(OUT/'rig.json').write_text('{\n'+',\n'.join(f' {json.dumps(k)}: '+('{\n'+',\n'.join(f'  {json.dumps(a)}: {json.dumps(b)}' for a,b in v.items())+'\n }' if isinstance(v,dict) and k in('parts','acts') else json.dumps(v)) for k,v in rig.items())+'\n}\n')
