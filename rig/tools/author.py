"""Run with a donor ID, a new ID and a folder of transparent PNGs named like the donor."""
from assemble import *
import re
from hands import apply
donor,name,folder=sys.argv[1:4]
if not re.fullmatch('[a-z][a-z0-9_]*',name) or name in sources or name in list(load(root/'rig/scale.json')['profiles'])[:18]:raise SystemExit('Choose a new lowercase ID starting with a letter')
if donor not in chars:raise SystemExit('Choose a donor from characters/, not a reserved original ID')
if chars[donor].get('motion'):raise SystemExit('Use a humanoid donor for the cutout mapper')
c=chars[donor];source=Path(folder);dest=root/'characters'/name
if dest.exists():raise SystemExit('Destination exists')
assets={}
for key,v in c['parts'].items():
 if key.startswith('hand_'):continue
 src=source/(key+'.png')
 if not src.exists():src=root/'characters'/donor/'parts'/(key+'.png')
 im=Image.open(src).convert('RGBA')
 if not im.getbbox() or im.getchannel('A').getextrema()[0]!=0:raise SystemExit('Need transparent cutout '+key)
 w,h=[i*S for i in v['size']]
 if key in ('helmet','weapon'):
  if im.width%S or im.height%S:raise SystemExit('Use a multiple of four for '+key)
  v['size']=[im.width//S,im.height//S]
  assets[key]=im
  continue
 if im.size!=(w,h):raise SystemExit('Exact donor canvas required for '+key)
 if key!='head':
  ref=Image.open(root/'characters'/donor/'parts'/(key+'.png')).convert('RGBA')
  if im.getchannel('A').tobytes()!=ref.getchannel('A').tobytes():raise SystemExit('Keep the exact donor alpha for '+key)
 assets[key]=im
apply(c,assets,c.get('hand_template',donor),source)
c['scale_template']=c.get('scale_template',donor)
for k,bone in master['slots'].items():
 path=source/(k+'.png')
 if k not in assets and path.exists():
  p=Image.open(path).convert('RGBA')
  if p.width%S or p.height%S:raise SystemExit('Use 4x multiples for '+k)
  w,h=p.width//S,p.height//S
  c['parts'][k]=dict(bone=bone,size=[w,h],anchor=[18,h//2] if k=='weapon' else [w//2,h//2],rotation=-55 if k=='weapon' else 0)
  assets[k]=p
  print('Set the exact anchor in rig.json for',k)
if 'weapon' in c['parts'] and c['parts']['weapon']['anchor'][0]<c['parts']['hand_grip']['anchor'][0]+4:
 c['parts']['weapon']['anchor'][0]=c['parts']['hand_grip']['anchor'][0]+4
 print('Check the adjusted grip against the handle and guard.')
(dest/'parts').mkdir(parents=True)
for k,p in assets.items():p.save(dest/'parts'/(k+'.png'))
c.update(id=name,template=donor)
(dest/'rig.json').write_text(json.dumps(c,indent=2))
print('Review anchors, then run tools/assemble.py and tools/validate.py')
