from PIL import Image
import json,sys,math,base64,re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
load=lambda p:json.loads(p.read_text())
master=load(root/'rig/master.json')
archive=root/'references'/'originals'
chars={p.parent.name:load(p) for p in sorted((root/'characters').glob('*/rig.json'),key=lambda p:(p.parent.name!='samurai',p.parent.name))}
gear={p.parent.name:load(p) for p in sorted((root/'equipment').glob('*/rig.json'))}
if gear.keys() & chars.keys():raise ValueError('Equipment and character IDs must be distinct')
sources={**chars,**gear}
def parts_dir(id):
 return root/('equipment' if id in gear else 'characters')/id/'parts'
S=master['texture_scale']
def render(id,face='open',swaps=None,state='armed',offset=False,only=None,angles=None):
 swaps=dict(swaps or {})
 if 'armour' in swaps:
  for part in master['slots']:
   if part.startswith(('pauldron_', 'greave_', 'mantle')):swaps.setdefault(part,swaps['armour'])
 swaps.update({k:'none' for k in master['states'][state]})
 layers=[]
 c=chars[id];out=Image.new('RGBA',tuple(x*S for x in master['canvas']))
 weapon=(swaps or {}).get('weapon',id)
 held=weapon!='none' and 'weapon' in sources[weapon]['parts'] and 'hand_grip' in c['parts']
 sealed=sources.get(swaps.get('helmet',id),{}).get('full_face')
 for slot in c.get('draw_order',master['draw_order']):
  if sealed and slot in ("head","face","accessory"):continue
  if held and slot=="hand_right":slot="hand_grip"
  src=(swaps or {}).get('head' if slot=='face' else slot,id)
  if src=='none':continue
  if slot=='accessory' and sources[src].get('crest_requires_helmet'):
   helmet=swaps.get('helmet',id)
   if helmet!=src or 'helmet' not in sources[helmet]['parts']:continue
  group=sources[src]['parts']
  for key,v in group.items():
   if not (key==slot or slot=='face' and key.startswith('face_'+face+'_')):continue
   if only is not None and key!=only:continue
   im=Image.open(parts_dir(src)/(key+'.png')).convert('RGBA')
   if key in ('hand_left','hand_right','hand_grip'):
    # Keep the centre fixed when the grip switches to the wrist anchor.
    size=tuple(2*round(n*master['hand_scale']/2) for n in im.size)
    small=im.resize(size,Image.Resampling.LANCZOS)
    im=Image.new('RGBA',im.size)
    im.paste(small,tuple((n-m)//2 for n,m in zip(im.size,size)))
   x,y=c['bones'][v['bone']];a,b=v['anchor']
   r=c['parts'].get(key,v)['rotation'] if slot=='weapon' else v['rotation']
   if slot=='hand_grip':r+=c['parts'].get('weapon',sources[weapon]['parts']['weapon'])['rotation']
   if angles:r+=angles.get(key,0)
   if r:
    t=math.radians(r);dx=im.width/2-a*S;dy=im.height/2-b*S
    im=im.rotate(-r,Image.Resampling.BICUBIC,expand=True)
    xy=(round(x*S+dx*math.cos(t)-dy*math.sin(t)-im.width/2),round(y*S+dx*math.sin(t)+dy*math.cos(t)-im.height/2))
   else:xy=((x-a)*S,(y-b)*S)
   layers.append((im,xy))
 rects=[]
 for im,(x,y) in layers:
  l,t,r,b=im.getbbox();rects.append((x+l,y+t,x+r,y+b))
 left=min([0]+[l-4 for l,t,r,b in rects]);top=min([0]+[t-4 for l,t,r,b in rects])
 right=max([out.width]+[r+4 for l,t,r,b in rects]);bottom=max([out.height]+[b+4 for l,t,r,b in rects])
 out=Image.new('RGBA',(right-left,bottom-top))
 for im,(x,y) in layers:out.alpha_composite(im,(x-left,y-top))
 return (out,-left,-top) if offset else out
def cells(frames):
 x=max(f[1] for f in frames);y=max(f[2] for f in frames)
 w=x+max(p.width-l for p,l,t in frames);h=y+max(p.height-t for p,l,t in frames)
 for p,l,t in frames:
  q=Image.new('RGBA',(w,h));q.alpha_composite(p,(x-l,y-t));yield q
def row(frames):
 frames=list(cells(frames));w,h=frames[0].size
 out=Image.new('RGB',(len(frames)*w,h),'#77a3a1')
 for i,p in enumerate(frames):out.paste(p,(i*w,0),p)
 return out
def weapon_tip(id):
 # Contact point for collisions: the opaque pixel farthest from the grip along the blade (weapons are drawn grip left,
 # tip right), in part-local logical units. The game lands a hit when this point reaches the target's body.
 v=sources[id]['parts']['weapon'];im=Image.open(parts_dir(id)/'weapon.png').convert('RGBA').resize((v['size'][0]*S,v['size'][1]*S))
 a=im.getchannel('A').point(lambda n:255 if n>=128 else 0);box=a.getbbox()
 if not box:return None
 right=v['anchor'][0]<=v['size'][0]/2;x=box[2]-1 if right else box[0]
 col=[y for y in range(im.height) if a.getpixel((x,y))]
 return [round(x/S,1),round(sum(col)/len(col)/S,1)]
def body_points(id):
 # Measured from the art in the rest pose, in logical canvas units (ground at master.ground): the hurtbox, where the
 # health bar, hit sparks and buff glows sit, and where the feet touch down. rig.json "points" overrides any of them.
 im,ox,oy=render(id,state='unarmed',offset=True)
 a=im.getchannel('A').point(lambda n:255 if n>=128 else 0);l,t,r,b=a.getbbox()
 L=lambda n,o:round((n-o)/S,1);box=[L(l,ox),L(t,oy),L(r,ox),L(b,oy)]
 band=a.crop((l,b-3*S,r,b)).getbbox()
 cx,my=round((box[0]+box[2])/2,1),round((box[1]+box[3])/2,1)
 pts={'body':box,'bar':[cx,box[1]],'hit':[box[2],my],'core':[cx,my],'feet':[L(l+band[0],ox),L(l+band[2],ox),box[3]]}
 if chars[id].get('enemy')=='big':
  # A melee swing reaches the legs of a giant, well below its head or wings.
  # Hovering creatures lift their wings above the hero's strike plane.
  y=b-(b-t)//(7 if chars[id]['combat'].get('airborne') else 5)
  x=l+a.crop((l,y,r,b)).getbbox()[2]-1
  column=a.crop((x,y,x+1,b)).getbbox()
  pts['low']=[L(x,ox),L(y+(column[1]+column[3])//2,oy)]
 return {**pts,**chars[id].get('points',{})}
def weapon_trail(id):
 # Swing trail colour: the mean colour of the outer (tip) half of the blade, so new weapons get a matching trail.
 v=sources[id]['parts']['weapon'];im=Image.open(parts_dir(id)/'weapon.png').convert('RGBA')
 half=im.crop((im.width//2,0,im.width,im.height)) if v['anchor'][0]<=v['size'][0]/2 else im.crop((0,0,im.width//2,im.height))
 px=[q for q in half.getdata() if q[3]>=200 and sum(q[:3])>90]
 if not px:return None
 return '#%02x%02x%02x'%tuple(min(255,int(sum(q[i] for q in px)/len(px)*1.25)) for i in range(3))
def manifest():
 # Characters with "enemy": "small"|"big" in rig.json are enemy art for the game: listed under enemies, kept out of the GEAR pickers.
 hero={i:c for i,c in chars.items() if not c.get('enemy')}
 slots={'body':sorted(hero)}
 for slot in ['head','weapon','shield','helmet','armour','accessory']:slots[slot]=sorted(i for i,c in {**hero,**gear}.items() if slot in c['parts'])
 enemies={k:sorted(i for i,c in chars.items() if c.get('enemy')==k) for k in ('small','big')}
 return {'flight':sorted(i for i,g in gear.items() if g.get('flight')),'combat':{i:c['combat'] for i,c in chars.items() if c.get('enemy')},'tips':{i:weapon_tip(i) for i,c in sources.items() if 'weapon' in c['parts']},'trails':{i:weapon_trail(i) for i,c in sources.items() if 'weapon' in c['parts']},'points':{i:body_points(i) for i in chars},'gear_stats':{i:g['stats'] for i,g in gear.items() if 'stats' in g},'version':3,'equipment':sorted(gear),'characters':sorted(hero),'slots':slots,'enemies':enemies}
def build():
 (root/'rig/manifest.json').write_text(json.dumps(manifest(),indent=1)+'\n')
 base={id:render(id,offset=True) for id in chars}
 for id,c in chars.items():
  d=root/'characters'/id
  base[id][0].save(d/'assembled.png')
  if 'template' not in c:continue
  states=[base[id],render(id,state='unarmed',offset=True),render(id,state='unequipped',offset=True)]
  positions={}
  for key,(p,x,y) in zip(master['states'],states):
   p.save(d/(key+'.png'))
   positions[key]={'canvas':p.size,'ground':[master['ground'][0]*S+x,master['ground'][1]*S+y]}
  (d/'exports.json').write_text(json.dumps(positions,indent=2))
  donor=c['template']
  reference=base[donor] if donor in base else (Image.open(archive/donor/'assembled.png').convert('RGBA'),0,0)
  row([reference,*states]).save(d/'comparison.png')
 # Compare each group on a common baseline, base clothing above equipment.
 cols=min(3,len(chars))
 groups=[list(chars)[i:i+cols] for i in range(0,len(chars),cols)]
 frames=[]
 for group in groups:
  for state in ('unequipped','armed'):
   frames.extend(render(id,state=state,offset=True) if state=='unequipped' else base[id] for id in group)
   frames.extend([None]*(cols-len(group)))
 gallery=iter(cells([f for f in frames if f is not None]))
 first=next(gallery)
 w,h=[math.ceil(n/2) for n in first.size]
 grid=Image.new('RGB',(w*cols,h*2*len(groups)),'#77a3a1')
 for i,frame in enumerate(frames):
  if frame is None:continue
  p=(first if i==0 else next(gallery)).resize((w,h),Image.Resampling.LANCZOS)
  grid.paste(p,(w*(i%cols),h*(i//cols)),p)
 grid.save(root/'lineup.png')
 build_view()

def build_view():
 if (root/'tools/view.html').exists():
  assets={id:{k:base64.b64encode((parts_dir(id)/(k+'.png')).read_bytes()).decode() for k in c['parts']} for id,c in sources.items()}
  # Embed the game theme and scenery to keep the studio usable offline.
  # Follow page order for classic game scripts, just like the live loader in view.html.
  page=(root.parent/'index.html').read_text()
  paths=re.findall(r'''<script\b[^>]*\bsrc=["'](src/game/[\w-]+\.js)["']''',page)
  game='\n'.join((root.parent/path).read_text() for path in paths if path!='src/game/weapon-moves.js').splitlines()
  css=(root.parent/'styles/game.css').read_text().splitlines()
  font=next(line for line in css if line.strip().startswith('@font-face'))
  wood='\n'.join(line for line in css if line.strip().startswith(('--grain:', '--edge:')))
  world='\n'.join((root.parent/'world'/f).read_text() for f in ['rig/manifest.js','world.js'])
  def span(start,stop):
   i=next(n for n,l in enumerate(game) if l.startswith(start));j=next(n for n in range(i,len(game)) if stop(game[n]))
   return '\n'.join(game[i:j+1])
  # The studio's player-stats panel reuses the game's table and calc() so numbers match the game.
  stats=span('const STATS=[',lambda l:l.startswith('if(Object.keys(STAT)'))+'\n'+span('function calc(){',lambda l:l=='}')
  scales=span('const HORRORS=',lambda l:l=='}')+'\n'+span('function enemyScale(',lambda l:l=='}')
  # Keep the move player on the campaign's casting and impact code (the studio re-cuts these spans live; see view.html).
  moves='\n'.join([span('const foeScale=',lambda l:l.startswith('const RANK=')),
   span('const DASH=',lambda l:l.startswith('// A finisher checks')),
   span('function slash(',lambda l:l=='}'),
   span('const MOVES=',lambda l:l.endswith('}};')),
   span('const METEOR_WINDUP=',lambda l:l=='}'),
   span('const IMPACT_FRAMES=',lambda l:l.startswith('function hitstop(')),
   span('function burst(',lambda l:l.endswith('})}')),
   span('function slowmo(',lambda l:l.startswith('function zoomPunch(')),span('function impact(',lambda l:l=='}'),span('function drawFx(',lambda l:l=='}')])
  weapons=(root.parent/'src/game/weapon-moves.js').read_text()
  fallback='if(typeof weaponExchange==="undefined"){Object.assign(globalThis,(()=>{'+weapons+';return {WEAPON_COMBAT,ARMOUR_COMBAT,BLADE_EXCHANGES,weaponExchange,weaponStrokePose,wingBeat}})())}'
  # The studio splices the live game code in at load; this embedded copy is only its offline fallback.
  copy=json.dumps({'stats':stats,'scales':scales,'moves':moves}).replace('</','<\\/')
  viewer=(root/'tools/view.html').read_text().replace('/*FONT*/',font).replace('/*WOOD*/',wood).replace('/*WORLD*/',world).replace('/*DETAIL*/',(root/'detail.js').read_text()).replace('/*WEAPON_FALLBACK*/',fallback).replace('<!--STUDIO_FALLBACK-->','<script type=application/json id=studio-fallback>'+copy+'</script>',1)
  (root/'index.html').write_text(viewer.replace('/*DATA*/',json.dumps([master,sources,assets,list(chars),load(root/'rig/manifest.json')['points']])))
if __name__=='__main__':
 if len(sys.argv)==1:build()
 else:render(sys.argv[1],sys.argv[2] if len(sys.argv)>2 else 'open',{k:v for k,v in (a.split('=',1) for a in sys.argv[3:]) if k!='state'},state=dict(a.split('=',1) for a in sys.argv[3:]).get('state','armed')).save('pose.png')
