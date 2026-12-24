from PIL import Image
import json,sys,math,base64,re,hashlib
from pathlib import Path
root=Path(__file__).resolve().parents[1]
load=lambda p:json.loads(p.read_text())
master=load(root/'rig/master.json')
chars={p.parent.name:load(p) for p in sorted((root/'characters').glob('*/rig.json'),key=lambda p:(p.parent.name!='samurai',p.parent.name))}
gear={p.parent.name:load(p) for p in sorted((root/'equipment').glob('*/rig.json'))}
if gear.keys() & chars.keys():raise ValueError('Equipment and character IDs must be distinct')
sources={**chars,**gear}
def parts_dir(id):
 return root/('equipment' if id in gear else 'characters')/id/'parts'
S=master['texture_scale']
def chain(c,k):
 # Root-first path to a creature joint through the optional parents map.
 out=[]
 while k is not None:
  if k in out:raise ValueError('joint cycle at '+k)
  if k not in c['bones']:raise ValueError('unknown joint '+str(k))
  out.insert(0,k);k=c.get('parents',{}).get(k)
 return out
def joint(c,k,angles):
 # Posed pivot and total turn in degrees. Mirrors RigDetail.chain in detail.js.
 x=y=turn=px=py=0
 for b in chain(c,k):
  bx,by=c['bones'][b];t=math.radians(turn);dx,dy=bx-px,by-py
  x+=dx*math.cos(t)-dy*math.sin(t);y+=dx*math.sin(t)+dy*math.cos(t)
  turn+=angles.get(b,0);px,py=bx,by
 return x,y,turn
def cutouts(id,keys,density):
 # Ordinary parts at the texture scale. Any other density is a close-up: an
 # authored close layer replaces its part, or sits over it, when the file exists.
 c=sources[id]
 for key in keys:
  v=c['parts'][key];im=Image.open(parts_dir(id)/(key+'.png')).convert('RGBA')
  if density==S:yield key,key,v,im;continue
  found=[(key,v,im)]
  for name,layer in c.get('close',{}).items():
   path=parts_dir(id).parent/'close'/(name+'.png')
   if layer.get('over',name)!=key or not path.exists():continue
   top=Image.open(path).convert('RGBA')
   if name==key:found[0]=(key,{**v,**layer},top)
   else:found.append((name,{**v,**layer},top))
  for name,p,art in found:yield key,name,p,art.resize(tuple(round(n*density) for n in p['size']),Image.Resampling.LANCZOS)
def render(id,face='open',swaps=None,state='armed',offset=False,only=None,angles=None,omit=(),swap=None,density=S):
 swaps=dict(swaps or {})
 if 'armour' in swaps:
  for part in master['slots']:
   if part.startswith(('pauldron_', 'greave_', 'mantle')):swaps.setdefault(part,swaps['armour'])
 swaps.update({k:'none' for k in master['states'][state]})
 layers=[]
 c=chars[id];out=Image.new('RGBA',tuple(round(x*density) for x in master['canvas']))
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
  shown=(swap or {}).get(slot,slot)
  keys=[key for key in group if (key==shown or slot=='face' and key.startswith('face_'+face+'_')) and slot not in omit and (only in (None,key) or c.get('close',{}).get(only,{}).get('over')==key)]
  for key,name,v,im in cutouts(src,keys,density):
   if only not in (None,key,name):continue
   if key in ('hand_left','hand_right','hand_grip'):
    # Keep the centre fixed when the grip switches to the wrist anchor.
    size=tuple(2*round(n*master['hand_scale']/2) for n in im.size)
    small=im.resize(size,Image.Resampling.LANCZOS)
    im=Image.new('RGBA',im.size)
    im.paste(small,tuple((n-m)//2 for n,m in zip(im.size,size)))
   x,y=c['bones'][v['bone']];a,b=v['anchor']
   r=c['parts'].get(key,v)['rotation'] if slot=='weapon' else v['rotation']
   if slot=='hand_grip':r+=c['parts'].get('weapon',sources[weapon]['parts']['weapon'])['rotation']
   if angles and v['bone'] in c.get('parents',{}):
    x,y,turn=joint(c,v['bone'],angles);r+=turn
   elif angles:r+=angles.get(key,0)
   if r:
    t=math.radians(r);dx=im.width/2-a*density;dy=im.height/2-b*density
    im=im.rotate(-r,Image.Resampling.BICUBIC,expand=True)
    xy=(round(x*density+dx*math.cos(t)-dy*math.sin(t)-im.width/2),round(y*density+dx*math.sin(t)+dy*math.cos(t)-im.height/2))
   else:xy=(round((x-a)*density),round((y-b)*density))
   layers.append((im,xy))
 rects=[]
 for im,(x,y) in layers:
  l,t,r,b=im.getbbox();rects.append((x+l,y+t,x+r,y+b))
 left=min([0]+[l-4 for l,t,r,b in rects]);top=min([0]+[t-4 for l,t,r,b in rects])
 right=max([out.width]+[r+4 for l,t,r,b in rects]);bottom=max([out.height]+[b+4 for l,t,r,b in rects])
 out=Image.new('RGBA',(right-left,bottom-top))
 for im,(x,y) in layers:out.alpha_composite(im,(x-left,y-top))
 return (out,-left,-top) if offset else out
# Neutral art only. Measure the same assembled image regardless of how many
# bones, files, effects or animation keys the author used to produce it.
def large_creature(c):
 p=c.get('combat',{})
 return bool(c.get('enemy')=='big' or c.get('colossal') or p.get('chapter') or p.get('greater') or p.get('height') or p.get('scale',1)>=3)

def at_height(im,h):
 im=im.crop(im.getbbox())
 return im.resize((max(1,round(h*im.width/im.height)),h),Image.Resampling.LANCZOS)

def silhouette(im):
 return im.getchannel('A').point(lambda p:255 if p>=128 else 0)

def design_metrics(im):
 from PIL import ImageChops,ImageFilter
 # Ignore edges where transparency meets the background, including holes.
 mask=im.getchannel('A').filter(ImageFilter.MinFilter(7)).point(lambda p:255 if p>246 else 0)
 grey=im.convert('L')
 edge=ImageChops.subtract(grey.filter(ImageFilter.MaxFilter(3)),grey.filter(ImageFilter.MinFilter(3)))
 def measure(m,e):
  n=m.histogram()[255]
  return n,round(100*sum(e.histogram(m)[56:])/max(1,n),1)
 n,contrast=measure(mask,edge)
 cells={}
 if n:
  l,t,r,b=mask.getbbox()
  for j in range(3):
   for i in range(3):
    rect=(l+(r-l)*i//3,t+(b-t)*j//3,l+(r-l)*(i+1)//3,t+(b-t)*(j+1)//3)
    area,value=measure(mask.crop(rect),edge.crop(rect))
    if area>=max(20,n*.035):cells['ABC'[j]+str(i+1)]=value
 return dict(interior=n,contrast=contrast,cells=cells)

# Midpoints between the weaker R5 reference (Dusk Wyrm, Wraith Knight) and the
# stronger sparse control (Frost Wyrm, Eternal King). See the calibration table in
# docs/game-design.md. Never lower one to clear an individual asset.
DESIGN_LIMITS={'full':dict(line=33,coverage=83,weakest=68,coherence=65,gradient=65),
 'phone':dict(contrast=62,weakest=73,coherence=46),
 'crop':dict(line=22,coverage=68,coherence=70)}
DESIGN_GAIN=dict(contrast=5,fresh=3)
DESIGN_TESTS=dict(identity=2,construction=3,depth=1,material=2,crop=1,readability=1)
BASELINE=root # The checks below can point root at a scratch rig.
BASELINE_SHA='dac4286a14624e3fbc8fb09c2d92e3b7ef73074036721c380e1638852c1f36a6'

def boundaries(im):
 # Interior edges after a median filter. A line keeps one direction across a 7x7
 # window, speckle and blotches do not, so only directional edges count as drawing.
 from PIL import ImageChops,ImageFilter
 mask=im.getchannel('A').filter(ImageFilter.MinFilter(7)).point(lambda p:255 if p>246 else 0)
 grey=Image.new('L',im.size);grey.paste(im.convert('L'),(0,0),im.getchannel('A').point(lambda p:255 if p else 0))
 grey=grey.filter(ImageFilter.MedianFilter(3))
 span=ImageChops.subtract(grey.filter(ImageFilter.MaxFilter(3)),grey.filter(ImageFilter.MinFilter(3)))
 edge=ImageChops.darker(span.point(lambda p:255 if p>=40 else 0),mask)
 w,h=im.size;n=w*h;px=grey.tobytes();xx,yy,xy=[0]*n,[0]*n,[0]*n
 for y in range(1,h-1):
  for i in range(y*w+1,y*w+w-1):
   a=px[i+1]-px[i-1];b=px[i+w]-px[i-w]
   if a or b:xx[i]=a*a;yy[i]=b*b;xy[i]=a*b
 def box(v):
  for step,starts,size in ((1,range(0,n,w),w),(w,range(w),h)):
   out=[0]*n
   for s in starts:
    run=0
    for k in range(size+3):
     if k<size:run+=v[s+k*step]
     if k>=7:run-=v[s+(k-7)*step]
     if k>=3:out[s+(k-3)*step]=run
   v=out
  return v
 xx,yy,xy=box(xx),box(yy),box(xy);e=edge.tobytes()
 line=bytes(255 if e[i] and 4*((xx[i]-yy[i])**2+4*xy[i]**2)>(xx[i]+yy[i])**2 else 0 for i in range(n))
 return mask,span,edge,Image.frombytes('L',im.size,line)

def drawing_metrics(im):
 from PIL import ImageChops,ImageFilter
 mask,span,edge,line=boundaries(im)
 share=lambda a,b:round(100*a.histogram()[255]/max(1,b.histogram()[255]),1)
 near=ImageChops.darker(line.filter(ImageFilter.MaxFilter(7)),mask)
 # Cel shaded fills are flat between edges. Soft tonal drift there is texture.
 fill=span.histogram(mask)[:40]
 gradient=round(100*sum(fill[6:])/max(1,sum(fill)),1)
 cells={};scatter={};soft={}
 loose=ImageChops.subtract(edge,line);drift=ImageChops.darker(span.point(lambda p:255 if 6<=p<40 else 0),mask)
 if mask.getbbox():
  l,t,r,b=mask.getbbox();n=mask.histogram()[255]
  for j in range(3):
   for i in range(3):
    rect=(l+(r-l)*i//3,t+(b-t)*j//3,l+(r-l)*(i+1)//3,t+(b-t)*(j+1)//3);m=mask.crop(rect)
    if m.histogram()[255]>=max(20,n*.035):cells['ABC'[j]+str(i+1)]=share(near.crop(rect),m)
    for found,marks in ((scatter,loose),(soft,drift)):found['ABC'[j]+str(i+1)]=marks.crop(rect).histogram()[255]
 return dict(line=share(line,mask),coverage=share(near,mask),coverage_cells=cells,weakest=min(cells.values(),default=0),coherence=share(line,edge),gradient=gradient,scatter_cells=scatter,soft_cells=soft)

def limit_issues(name,metrics,limits):
 out=[]
 most=lambda cells:', most in '+' and '.join(sorted(cells,key=cells.get,reverse=True)[:2]) if cells else ''
 for key,low in limits.items():
  if key=='gradient':
   if metrics[key]>low:out.append(f'{name}: gradient {metrics[key]} above {low}, fills are blotched instead of flat'+most(metrics['soft_cells']))
  elif metrics[key]<low:
   cells=metrics['coverage_cells']
   where=' in '+min(cells,key=cells.get) if cells else ''
   out.append(f'{name}: {key} {metrics[key]} below {low}, blankest{where}' if key!='coherence' else f'{name}: coherence {metrics[key]} below {low}, reads as texture or noise'+most(metrics['scatter_cells']))
 return out

def design_gain(now,old):
 # Compare at phone size. Fresh boundaries lie where the old art had no tonal
 # change at all, so a recolour or stronger contrast on the same drawing earns none.
 from PIL import ImageChops,ImageFilter
 after,before=at_height(now,96),at_height(old,96)
 gain=round(design_metrics(after)['contrast']-design_metrics(before)['contrast'],1)
 mask,_,_,line=boundaries(after);_,span,_,_=boundaries(before)
 grey=before.convert('L')
 span=ImageChops.lighter(span,ImageChops.subtract(grey.filter(ImageFilter.MaxFilter(3)),grey.filter(ImageFilter.MinFilter(3))))
 traced=Image.new('L',after.size);traced.paste(span.point(lambda p:255 if p>=12 else 0),((after.width-before.width)//2,0))
 fresh=ImageChops.subtract(line,traced)
 return dict(contrast=gain,fresh=round(100*fresh.histogram()[255]/max(1,mask.histogram()[255]),1))

def art_source(id):
 # Everything that decides the neutral drawing. Labels, tuning and animation keys
 # stay out, so gameplay edits keep a pass and an unknown field drops it.
 skip={'id','enemy','combat','colossal','points','motion','prepare','parents','acts','light','limbs','stage'}
 h=hashlib.sha256(json.dumps({k:v for k,v in chars[id].items() if k not in skip},sort_keys=True).encode())
 for folder in ('parts','close'):
  for p in sorted((parts_dir(id).parent/folder).glob('*.png')):
   # Ordinary parts keep their bare name so frozen legacy hashes still match.
   im=Image.open(p).convert('RGBA');h.update((('close/' if folder=='close' else '')+p.stem+str(im.size)).encode());h.update(im.tobytes())
 return h.hexdigest()

def framing(id):
 c=chars[id];p=c.get('combat',{})
 return dict({k:p.get(k) for k in ('scale','height','chapter')},points=c.get('points'),phases=[[q.get('point'),q.get('omit',[]),q.get('swap',{})] for q in c.get('colossal',[])])

def render_hash(im):
 return hashlib.sha256((im.mode+str(im.size)).encode()+im.tobytes()).hexdigest()

def design_baseline():
 # Frozen R5 art, separate from the live folders that later tickets replace.
 raw=(BASELINE/'rig/design_baseline.json').read_bytes()
 if hashlib.sha256(raw).hexdigest()!=BASELINE_SHA:raise SystemExit('design_baseline.json is frozen. Do not add or refresh entries to pass a rig')
 data=json.loads(raw);sheet=Image.open(BASELINE/'references/design-baseline.png')
 if render_hash(sheet)!=data['sheet']:raise SystemExit('design-baseline.png is frozen')
 return {id:dict(source=v['source'],still=sheet.crop(v['box'])) for id,v in data['rigs'].items()}

def displayed_heroes(id):
 c=chars[id];im,_,y=render(id,offset=True);box=im.getbbox()
 if not box:return 0
 hero=master['ground'][1]-body_points('samurai')['bar'][1]
 return (master['ground'][1]-(box[1]-y)/S)*c.get('combat',{}).get('scale',1)/hero

def gated(id,frozen):
 # A rig from the frozen list stays covered under any pool label.
 return id in frozen or large_creature(chars[id]) or bool(chars[id].get('motion')) and displayed_heroes(id)>=2

def design_pool(frozen,changed):
 # Earlier versions stay in the pool so a renamed or tinted legacy rig is caught.
 pool={id+('-r5' if id in changed else ''):v['still'] for id,v in frozen.items()}
 for id in changed:
  im=render(id)
  if im.getbbox():pool[id]=at_height(im,192)
 return pool

def review_issues(report,record):
 if not record:return ['no recorded image inspection (design.json)']
 out=[];views=record.get('views',{});tests=record.get('tests',{})
 if record.get('source')!=report['source']:out.append('inspection is stale: source art changed')
 if record.get('framing')!=report['framing']:out.append('inspection is stale: framing or scale changed')
 written=lambda t:isinstance(t,str) and len(t.split())>=5
 for name,digest in report['renders'].items():
  v=views.get(name,{})
  if v.get('render')!=digest:out.append(name+': inspection missing or stale')
  elif v.get('result')!='pass' or not written(v.get('notes')):out.append(name+': not passed with notes')
 phases=[n for n in report['renders'] if n.startswith('phase-')]
 for test,least in {**DESIGN_TESTS,**({'gain':2} if 'gain' in report else {})}.items():
  t=tests.get(test,{});good={(e.get('view'),e.get('cell')):e for e in t.get('examples',[]) if e.get('view') in report['renders'] and re.fullmatch('[ABC][123]',str(e.get('cell'))) and written(e.get('what'))}
  if test=='construction':good={k:e for k,e in good.items() if k[0]=='full'}
  if test=='gain':good={k:e for k,e in good.items() if k[0]=='phone'}
  if t.get('result')!='pass' or len(good)<least:out.append(f'{test}: needs a pass with {least} located examples')
  if test=='crop' and set(phases)-{k[0] for k in good}:out.append('crop: every phase needs a located example')
 return out

def check_designs(only=()):
 # Returns blocking failures and the unchanged legacy rigs that are still exempt.
 frozen=design_baseline();sources={id:art_source(id) for id in chars if gated(id,frozen)}
 legacy=[id for id in sources if id in frozen and sources[id]==frozen[id]['source']]
 changed=[id for id in sources if id not in legacy];failures=[]
 if changed:
  pool=design_pool(frozen,changed);h=master['ground'][1]-body_points('samurai')['bar'][1]
  # The pool still holds every changed rig, so a copy of another one is caught.
  for id in [i for i in changed if not only or i in only]:
   report=inspect_design(id,render(id),pool,h,old=frozen.get(id,{}).get('still'))
   path=root/'characters'/id/'design.json'
   found=report['issues'] or review_issues(report,load(path) if path.exists() else None)
   failures+=[f'{id} {issue}' for issue in found]
   if found:failures.append(f'{id} images: python tools/assemble.py --inspect-large {id} <folder>')
 return failures,legacy

def nearest_silhouette(id,mask,pool):
 from PIL import ImageChops
 def overlap(other):
  # Equal height, proportional widths, both centres aligned.
  w=max(mask.width,other.width)
  def centre(m):
   out=Image.new('L',(w,mask.height));out.paste(m,((w-m.width)//2,0));return out
  a,b=centre(mask),centre(other)
  return ImageChops.darker(a,b).histogram()[255]/max(1,ImageChops.lighter(a,b).histogram()[255])
 return max(((round(overlap(silhouette(m)),4),key) for key,m in pool.items() if key not in (id,id+'-r5')),default=(0,None))

def phase_crop(id,phase,index,points,hero_height):
 # Equilibrium 390x844 portrait, starter blade at full reach. Match the
 # world-to-canvas matrix in frameLane and focusColossal, without HUD or FX.
 c=chars[id];p=c['combat'];chapter=p['chapter'];ground=master['ground'][1]
 size=max(p['scale'],p['height']*hero_height/(ground-points['bar'][1]))
 pull=(1.7 if index==0 else 2.25) if chapter=='W1' else 1.5 if chapter in ('W2','W3','W4','W5','W9') else .65
 camera=390/520/(1+pull)
 zoom=camera*.75*size/S
 x,y=points[phase['point']]
 swap=phase.get('swap',{})
 # The game draws close layers once a device pixel is finer than an ordinary texel, which holds for
 # every phase on a phone. Compose them at the crop's own density.
 close=c.get('close',{});density=S*zoom if close else S
 pixel=zoom*S/density
 # Gameplay clips below ground. The world is mirrored around the actor.
 px=195+(189.59154-200)*camera;py=422*.88-60*camera
 def cut(only=None):
  im,ox,oy=render(id,omit=phase.get('omit',[]),swap=swap,density=density,only=only,offset=True)
  matrix=(-1/pixel,0,x*density+ox+px/pixel,0,1/pixel,y*density+oy-py/pixel)
  return im.transform((390,round(422*.88)),Image.Transform.AFFINE,matrix,Image.Resampling.BICUBIC)
 if close:
  # Report the coarsest art left in the crop, so one sharp layer cannot hide an enlarged neighbour
  # or overlay. Count the file's own pixels, not the scale it declares.
  scales=[]
  for slot in c['draw_order']:
   if slot in phase.get('omit',[]):continue
   key=swap.get(slot,slot)
   for name in [key]+[n for n,v in close.items() if v.get('over')==key]:
    path=parts_dir(id).parent/'close'/(name+'.png');found=name in close and path.exists()
    if (found or name==key) and cut(name).getbbox():
     size=close[name].get('size') or c['parts'][name]['size'] if found else 0
     scales.append(min(n/m for n,m in zip(Image.open(path).size,size)) if found else S)
  zoom=density/min(scales,default=S)
 return cut(),round(zoom,3)

def inspect_design(id,im,pool,hero_height,out=None,old=None):
 c=chars[id];issues=[];views={};renders={}
 report={'id':id,'source':art_source(id),'framing':framing(id),'issues':issues,'views':views,'renders':renders}
 def save(name,frame,evidence=True):
  if evidence:renders[name]=render_hash(frame)
  if out:frame.save(out/(name+'.png'))
 if out:out.mkdir(parents=True,exist_ok=True)
 if not im.getbbox():issues.append('full: empty composition');return report
 still=at_height(im,192)
 similarity,donor=nearest_silhouette(id,silhouette(still),pool)
 report.update(nearest=donor,overlap=similarity)
 if similarity>=.94:issues.append('full: near-duplicate silhouette of '+donor)
 save('silhouette',silhouette(still))
 grey=still.convert('LA');save('greyscale',grey)
 if donor:save('donor-'+donor,pool[donor],False)
 for name,frame in [('full',still),('phone',at_height(im,96))]:
  views[name]={**design_metrics(frame),**drawing_metrics(frame)};save(name,frame)
  if not views[name]['interior']:issues.append(name+': no measurable interior')
  issues+=limit_issues(name,views[name],DESIGN_LIMITS[name])
 if old:
  gain=report['gain']=design_gain(im,old)
  for key,low in DESIGN_GAIN.items():
   if gain[key]<low:issues.append(f'phone: detail gain over current art, {key} {gain[key]} below {low}')
  pair=[old,still,*(f.resize((f.width*2,f.height*2),Image.Resampling.NEAREST) for f in (at_height(old,96),at_height(im,96)))]
  save('before-after',row([(f.convert('RGBA'),0,0) for f in pair]))
 if not c.get('colossal'):return report
 points=body_points(id)
 for i,phase in enumerate(c['colossal']):
  key=phase.get('point');name='phase-'+str(i+1)
  contact=points.get(key)
  if not (isinstance(contact,list) and len(contact)==2 and all(isinstance(x,(int,float)) and math.isfinite(x) for x in contact)):
   issues.append(name+': missing landmark '+str(key));continue
  crop,zoom=phase_crop(id,phase,i,points,hero_height)
  save(name,crop)
  if not crop.getbbox():issues.append(name+': empty crop at '+key)
  elif not crop.crop((173,315,207,368)).getbbox():issues.append(name+': no art near '+key)
  if zoom>1:issues.append(name+': '+key+' enlarged '+str(zoom)+'x')
  # Halve the crop so stroke width matches the 192 px stills.
  small=crop.resize((crop.width//2,crop.height//2),Image.Resampling.LANCZOS)
  views[name]={**design_metrics(crop),**drawing_metrics(small),'point':key,'zoom':zoom}
  issues+=limit_issues(name,views[name],DESIGN_LIMITS['crop'])
 return report

def joint_issues(id):
 # A parented pivot must sit on opaque art of both parts at rest, so the
 # joint stays covered however the parent turns.
 c=chars[id];parents=c.get('parents',{});out=[]
 if not parents:return out
 if not c.get('motion'):return ['parents need a creature rig']
 for k in parents:
  try:chain(c,k)
  except ValueError as e:out.append(str(e))
 if out:return sorted(set(out))
 for k,p in parents.items():
  if p is None:out.append(k+' has an empty parent');continue
  x,y=c['bones'][k]
  for part in (k,p):
   im,ox,oy=render(id,only=part,offset=True)
   xy=(round(x*S+ox),round(y*S+oy))
   if not (0<=xy[0]<im.width and 0<=xy[1]<im.height) or im.getpixel(xy)[3]<128:out.append(k+' pivot disconnected from '+part)
 return out

def close_issues(id):
 # Phase swaps and close layers. Close art may only sharpen the ordinary part:
 # the outline, pivot and measured contact points must not move when it loads.
 c=chars[id];close=c.get('close',{});phases=c.get('colossal',[]);out=[]
 for i,phase in enumerate(phases,1):
  for slot,part in phase.get('swap',{}).items():
   if slot not in c['draw_order']:out.append('phase '+str(i)+' swaps unknown slot '+slot)
   elif part not in c['parts'] or part in c['draw_order']:out.append('phase '+str(i)+' needs a separate part '+part)
 folder=parts_dir(id).parent/'close'
 for p in sorted(folder.glob('*')):
  if p.stem not in close:out.append('undeclared close layer '+p.name)
 if close and not phases:out.append('close layers need colossal phases')
 for name,layer in close.items():
  part=c['parts'].get(layer.get('over',name));path=folder/(name+'.png')
  if not part or name in c['parts'] and 'over' in layer:out.append(name+' close layer has no part');continue
  if not path.exists():out.append(name+' close layer missing');continue
  if name not in c['parts'] and not {'size','anchor'}<=set(layer):out.append(name+' close layer needs size and anchor');continue
  if name in c['parts'] and set(layer)!={'scale'}:out.append(name+' replacement takes only a scale');continue
  im=Image.open(path);size=layer.get('size',part['size']);scale=layer.get('scale',0)
  if scale<=S or im.mode!='RGBA' or im.size!=tuple(n*scale for n in size):out.append(name+' close layer dimensions');continue
  # Compare on the ordinary part's own pixels.
  from PIL import ImageChops
  base=silhouette(Image.open(parts_dir(id)/(layer.get('over',name)+'.png')).convert('RGBA'))
  art=silhouette(im.resize(tuple(round(n*S) for n in size),Image.Resampling.LANCZOS))
  top=Image.new('L',base.size);ax,ay=layer.get('anchor',part['anchor'])
  top.paste(art,tuple(round((a-b)*S) for a,b in zip(part['anchor'],(ax,ay))))
  both=ImageChops.darker(base,top).histogram()[255]
  whole=(art if 'over' in layer else ImageChops.lighter(base,top)).histogram()[255]
  if both<.97*max(1,whole):out.append(name+' close layer changes the silhouette')
 # The game holds the current and next phase together. Mirrors closeWanted in rig.js.
 for i in range(len(phases) if not out else 0):
  names={k for p in phases[i:i+2] for slot in c['draw_order'] if slot not in p.get('omit',[]) for k,v in close.items() if v.get('over',k)==p.get('swap',{}).get(slot,slot)}
  need=sum(math.prod(close[k].get('size') or c['parts'][k]['size'])*close[k]['scale']**2*4 for k in names)
  if need>master['close_budget_mb']*2**20:out.append('phase '+str(i+1)+' close layers need '+str(round(need/2**20))+' MB')
 return out

def marked(im):
 # Where a draft loses the gate. Green edges count as drawing, red ones scatter, amber fill is not flat.
 from PIL import ImageChops
 mask,span,edge,line=boundaries(im);out=im.convert('L').point(lambda p:60+p//3).convert('RGB')
 soft=ImageChops.darker(span.point(lambda p:255 if 6<=p<40 else 0),mask)
 for colour,m in (('#d9a520',soft),('#e8202a',edge),('#20c040',line)):out.paste(colour,(0,0),m)
 out.putalpha(im.getchannel('A'));return out

def draft_sheet(dest,phases):
 # One image to judge a draft by. The gate still needs every separate view opened.
 full,phone=[Image.open(dest/(n+'.png')).convert('RGBA') for n in ('full','phone')]
 big=[f.resize((f.width*k,f.height*k),Image.Resampling.NEAREST) for f,k in ((full,2),(phone,4),(marked(full),2),(marked(phone),4))]
 rows=[big[:2],big[2:]]
 crops=[Image.open(dest/(n+'.png')).convert('RGBA') for n in phases if (dest/(n+'.png')).is_file()]
 rows+=[crops[i:i+2] for i in range(0,len(crops),2)]
 rows=[row([(f,0,0) for f in r]) for r in rows]
 sheet=Image.new('RGB',(max(r.width for r in rows),sum(r.height for r in rows)),'#77a3a1');y=0
 for r in rows:sheet.paste(r,(0,y));y+=r.height
 sheet.save(dest/'sheet.png')

def inspect_large(selected,out):
 frozen=design_baseline();large=[id for id in chars if gated(id,frozen)]
 if selected!='all' and selected not in large:raise SystemExit('Expected large creature ID or all')
 changed=[id for id in large if id not in frozen or art_source(id)!=frozen[id]['source']]
 pool=design_pool(frozen,changed)
 h=master['ground'][1]-body_points('samurai')['bar'][1]
 for id in large if selected=='all' else [selected]:
  dest=out/id
  report=inspect_design(id,render(id),pool,h,dest,frozen[id]['still'] if id in frozen and id in changed else None)
  required=['full','phone','greyscale','silhouette']+['phase-'+str(i+1) for i in range(len(chars[id].get('colossal',[])))]
  if report.get('nearest'):required.append('donor-'+report['nearest'])
  for view in required:
   if not (dest/(view+'.png')).is_file():report['issues'].append(view+': missing evidence')
  # The validator rejects these too. Reported here so a draft is fixed before animating.
  report['issues']+=['rig: '+e for e in joint_issues(id)+close_issues(id)]
  if {'full','phone'}<=set(report['renders']):draft_sheet(dest,[n for n in report['renders'] if n.startswith('phase-')])
  (dest/'report.json').write_text(json.dumps(report,indent=2)+'\n')
  # The agent fills this in after looking at each image, then copies it to the rig folder.
  tests={**DESIGN_TESTS,**({'gain':2} if 'gain' in report else {})}
  blank={'source':report['source'],'framing':report['framing'],'views':{n:{'render':d,'result':'','notes':''} for n,d in report['renders'].items()},
   'tests':{t:{'result':'','examples':[{'view':'','cell':'','what':''}]*n} for t,n in tests.items()}}
  (dest/'design.json').write_text(json.dumps(blank,indent=1)+'\n')
  print(id,', '.join(report['issues']) or 'diagnostics clear')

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
 # Check before the first write so a rejected design leaves the last passing build in place.
 failures,_=check_designs()
 if failures:raise SystemExit('\n'.join(failures)+'\nManifest not written. The game and Studio still use the last passing build.')
 staged=manifest()
 base={id:render(id,offset=True) for id in chars}
 (root/'rig/manifest.json').write_text(json.dumps(staged,indent=1)+'\n')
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
  row([*([base[donor]] if donor in base else []),*states]).save(d/'comparison.png')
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
  stats=span('const STATS=[',lambda l:l.startswith('if(Object.keys(STAT)'))+'\n'+span('const taper=',lambda l:l.startswith('const taper='))+'\n'+span('function calc(){',lambda l:l=='}')
  scales=span('const HORRORS=',lambda l:l=='}')+'\n'+span('function enemyScale(',lambda l:l=='}')+'\n'+span('const REGIONS=',lambda l:l.startswith('function practiceAt('))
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
 elif sys.argv[1]=='--inspect-large':
  if len(sys.argv)!=4:raise SystemExit('Usage: assemble.py --inspect-large <id|all> <output folder>')
  inspect_large(sys.argv[2],Path(sys.argv[3]))
 else:render(sys.argv[1],sys.argv[2] if len(sys.argv)>2 else 'open',{k:v for k,v in (a.split('=',1) for a in sys.argv[3:]) if k!='state'},state=dict(a.split('=',1) for a in sys.argv[3:]).get('state','armed')).save('pose.png')
