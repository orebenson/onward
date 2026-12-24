from assemble import *
# Diagnostics remain separate from normal assembly so incomplete art can be
# inspected and corrected even when it cannot be published.
def test_inspection():
 id='wraith_knight'
 im=render(id)
 still=at_height(im,192);frozen=design_baseline()
 assert nearest_silhouette(id,silhouette(still),{id:still})==(0,None)
 tint=Image.new('RGBA',im.size,'red');tint.putalpha(im.getchannel('A'))
 assert nearest_silhouette('tint',silhouette(at_height(tint,192)),{id:still})==(1,id)
 assert any('near-duplicate' in e for e in inspect_design('frost_wyrm',tint,{id:still},1)['issues'])
 assert not inspect_design(id,im,{},0)['issues']
 c=chars[id]
 try:
  before=design_metrics(at_height(im,192))
  c['bones']['unused']=[10,10]
  assert design_metrics(at_height(render(id),192))==before
 finally:c['bones'].pop('unused')
 assert design_metrics(Image.new('RGBA',(192,192),'red'))['contrast']==0
 assert inspect_design(id,Image.new('RGBA',(32,32)),{},0)['issues']
 id='frost_wyrm';phase=chars[id]['colossal'][0]
 h=master['ground'][1]-body_points('samurai')['bar'][1]
 try:
  point=phase['point'];phase['point']='absent'
  assert any('missing landmark' in error for error in inspect_design(id,render(id),{},h)['issues'])
 finally:phase['point']=point
 test_gate(frozen)
 print('Large creature inspection fixtures passed')

def test_gate(frozen):
 import assemble,copy,random,shutil,tempfile
 from PIL import ImageChops,ImageEnhance
 def rejected(im,name='full'):
  still=at_height(im,192 if name=='full' else 96)
  return limit_issues(name,{**design_metrics(still),**drawing_metrics(still)},DESIGN_LIMITS[name])
 def recolour(im,contrast=1):
  r,g,b,a=im.split();out=ImageEnhance.Contrast(Image.merge('RGB',(b,r,g))).enhance(contrast).convert('RGBA')
  out.putalpha(a);return out
 # Calibration images are pinned, so later redraws cannot move the limits.
 for id in ('dusk_wyrm','wraith_knight'):
  assert not rejected(frozen[id]['still']) and not rejected(frozen[id]['still'],'phone'),id
 rng=random.Random(1)
 for id in ('frost_wyrm','eternal_king'):
  still=frozen[id]['still'];big=still.resize((still.width*4,768),Image.Resampling.BICUBIC)
  assert rejected(still) and rejected(still,'phone'),id
  # Contrast rises on a recolour, but no new boundary appears.
  for contrast in (1,1.8,3):assert design_gain(recolour(still,contrast),still)['fresh']<DESIGN_GAIN['fresh']
  # Speckle, blocks and soft blotches from one texel to a sixteenth of the height.
  for grain in (1,4,8,16,24,32,48):
   for smooth in (False,True):
    for strength in (.45,.7):
     size=(big.width//grain+1,big.height//grain+1)
     noise=Image.new('L',size);noise.putdata([rng.choice((0,255)) for _ in range(size[0]*size[1])])
     noise=noise.resize(big.size,Image.Resampling.BICUBIC if smooth else Image.Resampling.NEAREST)
     im=Image.blend(big.convert('RGB'),noise.convert('RGB'),strength).convert('RGBA');im.putalpha(big.getchannel('A'))
     assert all('most in ' in e for e in rejected(im) if 'coherence' in e or 'gradient' in e)
     assert rejected(im) or rejected(im,'phone'),f'{id} rescued by noise {grain} {smooth} {strength}'
 # Work on scratch rigs. The live art and build outputs stay untouched.
 keep=copy.deepcopy(dict(chars));home=assemble.root
 try:
  with tempfile.TemporaryDirectory() as tmp:
   assemble.root=Path(tmp);(assemble.root/'rig').mkdir()
   for id in ('samurai','dusk_wyrm','eternal_king','frost_wyrm'):
    shutil.copytree(home/'characters'/id,assemble.root/'characters'/id,ignore=shutil.ignore_patterns('*ed.png','comparison.png'))
   def only(*ids):
    chars.clear();chars.update({i:copy.deepcopy(keep[i]) for i in ('samurai',*ids)});sources.update(chars)
   # Renamed large rigs, and listed rigs moved to another pool, stay covered.
   only('dusk_wyrm','eternal_king')
   king=chars['eternal_king'];king['enemy']='small';king.pop('colossal')
   for key in ('height','chapter'):king['combat'].pop(key)
   assert gated('eternal_king',frozen)
   dusk=chars['dusk_wyrm'];dusk['enemy']='small';dusk['combat']['scale']=2.4
   assert not large_creature(dusk) and gated('dusk_wyrm',{})
   # Unchanged art passes as legacy. The same drawing cut into quarters does not.
   only('eternal_king');before=render('eternal_king')
   assert check_designs()==([],['eternal_king'])
   king=chars['eternal_king'];folder=assemble.root/'characters/eternal_king/parts'
   for key in list(king['draw_order']):
    v=king['parts'].pop(key);im=Image.open(folder/(key+'.png')).convert('RGBA');(folder/(key+'.png')).unlink()
    w,h=v['size'];at=king['draw_order'].index(key);king['draw_order'].remove(key)
    for n,(x0,y0,x1,y1) in enumerate([(0,0,w//2,h//2),(w//2,0,w,h//2),(0,h//2,w//2,h),(w//2,h//2,w,h)]):
     piece=im.crop((x0*S,y0*S,x1*S,y1*S))
     if not piece.getbbox():continue
     name=key+'_'+str(n);piece.save(folder/(name+'.png'));king['draw_order'].insert(at,name)
     king['bones'][name]=king['bones'][key]
     king['parts'][name]=dict(v,bone=name,size=[x1-x0,y1-y0],anchor=[v['anchor'][0]-x0,v['anchor'][1]-y0])
   assert ImageChops.difference(before,render('eternal_king')).getbbox() is None
   failures,legacy=check_designs()
   assert not legacy and any('full: line' in f for f in failures) and any('detail gain' in f for f in failures)
   # A rejected build writes nothing.
   try:build();assert False
   except SystemExit as e:assert 'eternal_king full: line' in str(e)
   assert not (assemble.root/'rig/manifest.json').exists() and not (assemble.root/'lineup.png').exists()
   # A redraw with real structure: reference anatomy staged at both frost_wyrm phases.
   only('frost_wyrm');wyrm=chars['frost_wyrm'];folder=assemble.root/'characters/frost_wyrm'
   shutil.rmtree(folder/'parts');shutil.copytree(home/'characters/dusk_wyrm/parts',folder/'parts')
   wyrm.update({k:copy.deepcopy(keep['dusk_wyrm'][k]) for k in ('parts','bones','draw_order','motion','prepare')})
   for key in ('close','parents'):wyrm.pop(key,None)
   wyrm['colossal'][1].pop('swap',None);shutil.rmtree(folder/'close',ignore_errors=True);(folder/'design.json').unlink(missing_ok=True)
   wyrm['combat']['height']=9;wyrm['points']={'tail':[112,150],'jaw':[150,110]}
   others={k:v for k,v in frozen.items() if k!='dusk_wyrm'};assemble.design_baseline=lambda:others
   failures,_=check_designs();assert len(failures)==2 and 'no recorded image inspection' in failures[0],failures
   # The generated template is blank, so copying it unread never passes.
   out=assemble.root/'draft';inspect_large('frost_wyrm',out)
   assert (out/'frost_wyrm/sheet.png').is_file() and 'sheet' not in load(out/'frost_wyrm/design.json')['views']
   # Joint faults show in the draft report.
   wyrm['parents']={'jaw':'tail'};inspect_large('frost_wyrm',out)
   assert 'rig: jaw pivot disconnected from tail' in load(out/'frost_wyrm/report.json')['issues']
   wyrm.pop('parents');inspect_large('frost_wyrm',out)
   path=folder/'design.json';shutil.copy(out/'frost_wyrm/design.json',path)
   assert check_designs()[0]
   def accepted():
    record=load(out/'frost_wyrm/design.json')
    for v in record['views'].values():v.update(result='pass',notes='fixture note with enough words')
    for test,t in record['tests'].items():
     view={'gain':'phone','identity':'silhouette'}.get(test,'full')
     cells=[('phase-1','B2'),('phase-2','B2')] if test=='crop' else [(view,c) for c in ('A1','B2','C3')]
     t.update(result='pass',examples=[dict(view=v,cell=c,what='fixture example with enough words') for v,c in cells])
    return record
   record=accepted()
   def verdict(r):path.write_text(json.dumps(r));return check_designs()[0]
   assert verdict(record)==[]==check_designs()[0]
   for edit,expected in (
     (lambda r:r['views'].pop('phase-2'),'phase-2: inspection missing'),
     (lambda r:r['views']['phone'].update(result='fail'),'phone: not passed'),
     (lambda r:r['tests']['depth'].update(result='fail'),'depth: needs'),
     (lambda r:r['tests']['crop']['examples'].pop(),'crop: every phase'),
     (lambda r:r['tests'].pop('gain'),'gain: needs')):
    bad=copy.deepcopy(record);edit(bad);assert any(expected in f for f in verdict(bad)),expected
   verdict(record)
   # Gameplay tuning keeps the pass. A moved crop drops only the affected view.
   wyrm['combat']['health']=9;wyrm['prepare']['tail']=3;wyrm['parents']={'jaw':'skull'};assert check_designs()[0]==[]
   wyrm['points']['jaw']=[146,112];failures=check_designs()[0]
   assert any('framing' in f for f in failures) and any('phase-2: inspection missing or stale' in f for f in failures) and not any('phase-1' in f for f in failures)
   wyrm['points']['jaw']=[150,110];assert check_designs()[0]==[]
   # Each crop stands alone: an enlarged phase fails although the full figure still passes.
   wyrm['combat']['height']=30;failures=check_designs()[0];wyrm['combat']['height']=9
   assert any('phase-1' in f and 'enlarged' in f for f in failures) and not any(' full:' in f for f in failures)
   # One edited texture, then a restored and accepted redraw.
   skull=folder/'parts/skull.png';good=skull.read_bytes()
   im=Image.open(skull).convert('RGBA');im.paste((90,20,30,255),(im.width//2,im.height//2,im.width//2+24,im.height//2+24));im.save(skull)
   assert any('source art changed' in f for f in check_designs()[0])
   skull.write_bytes(good);assert check_designs()[0]==[]
   # At a size that enlarges the ordinary art, close layers clear the crops and join the record.
   wyrm['combat']['height']=24;close=folder/'close';close.mkdir()
   shutil.copy(folder/'parts/jaw.png',folder/'parts/jaw_worn.png');wyrm['parts']['jaw_worn']=dict(wyrm['parts']['jaw'])
   wyrm['colossal'][1]['swap']={'jaw':'jaw_worn'}
   assert all(any(n in f and 'enlarged' in f for f in check_designs()[0]) for n in ('phase-1','phase-2'))
   for key in wyrm['parts']:
    im=Image.open(folder/'parts'/(key+'.png')).convert('RGBA');im.resize((im.width*2,im.height*2),Image.Resampling.LANCZOS).save(close/(key+'.png'))
   wyrm['close']={key:{'scale':2*S} for key in wyrm['parts']}
   inspect_large('frost_wyrm',out);assert verdict(accepted())==[]
   for key,stale,fresh,part in (('hind','phase-1','phase-2',4),('jaw_worn','phase-2','phase-1',12)):
    layer=close/(key+'.png');good=layer.read_bytes();im=Image.open(layer);w,h=im.size
    x,y=w//part,h//part;im.paste((90,20,30,255),((w-x)//2,(h-y)//2,(w+x)//2,(h+y)//2));im.save(layer);failures=check_designs()[0]
    assert any('source art changed' in f for f in failures) and any(stale+': inspection missing or stale' in f for f in failures),(key,failures)
    assert not any(' '+fresh+':' in f for f in failures),(key,failures)
    layer.unlink();assert any(stale in f and 'enlarged' in f for f in check_designs()[0]),key
    layer.write_bytes(good);assert check_designs()[0]==[]
   wyrm['colossal'][1].pop('swap');assert any('framing' in f for f in check_designs()[0])
 finally:
  assemble.root=home;assemble.design_baseline=design_baseline;chars.clear();chars.update(keep);sources.update(keep)

if sys.argv[1:]==['--test-inspection']:
 test_inspection()
 raise SystemExit

def act_issues(id):
 # Keyed poses (AGENTS.md): every track matches its times, strikes start and end at rest and name known parts.
 c=chars[id];acts=c.get('acts');out=[]
 if not acts:return out
 known=set(c['bones'])
 if not {'idle','stagger','defeat'}<=set(acts) or not any('rests' in a for a in acts.values()):return ['acts need idle, stagger, defeat and a strike']
 for name,a in acts.items():
  if name=='idle':
   if not all(set(a.get(k,{'?':0}))<=known for k in ('lag','breath','track')):out.append('idle act')
   continue
  at=a['at'];strike='rests' in a
  if at!=sorted(set(at)) or at[0]!=0 or at[-1]!=(2 if strike else 1) or strike and 1 not in at:out.append(name+' act times')
  for kind,rest in (('turn',0),('swell',1)):
   for k,v in a[kind].items():
    if k not in known or len(v)!=len(at):out.append(f'{name} act {kind} {k}')
    elif v[0]!=rest or name!='defeat' and v[-1]!=rest:out.append(f'{name} act {kind} {k} leaves rest')
  if strike and (a['rests'] not in known or not set(a.get('track',{'?':0}))<=known):out.append(name+' act joints')
  over=a.get('over')
  if over and (not set(over['slots'])<=known or over['before'] in over['slots'] or over['before'] not in known):out.append(name+' act overlap')
 return out

def test_joints():
 import cmath
 id='the_colossus';c=chars[id];saved=c.get('parents')
 nested=dict(arm_near='cuirass',ulna_near='arm_near',arm_far='cuirass',ulna_far='arm_far')
 angles=dict(cuirass=12,arm_near=-31,ulna_near=17)
 try:
  c.pop('parents',None)
  rest=render(id).tobytes();loose=render(id,only='ulna_near',angles=angles)
  assert joint_issues(id)==[]
  c['parents']=nested
  assert joint_issues(id)==[] and chain(c,'ulna_near')==['cuirass','arm_near','ulna_near']
  assert render(id).tobytes()==rest==render(id,angles={'jaw':0}).tobytes()
  # Same turns composed independently as complex numbers.
  a,b,d=[complex(*c['bones'][k]) for k in chain(c,'ulna_near')]
  turn=lambda deg:cmath.rect(1,math.radians(deg))
  want=a+turn(12)*((b-a)+turn(-31)*(d-b))
  x,y,total=joint(c,'ulna_near',angles)
  assert abs(complex(x,y)-want)<1e-9 and total==-2
  assert render(id,only='ulna_near',angles=angles).tobytes()!=loose.tobytes()
  c['parents']=dict(nested,cuirass='ulna_near')
  assert any('cycle' in e for e in joint_issues(id))
  c['parents']=dict(jaw='jaw');assert any('cycle' in e for e in joint_issues(id))
  c['parents']=dict(jaw='absent');assert joint_issues(id)==['unknown joint absent']
  c['parents']=dict(ulna_near='boot_far');assert joint_issues(id)==['ulna_near pivot disconnected from boot_far']
 finally:
  c.pop('parents',None)
  if saved is not None:c['parents']=saved
 print('Nested joint fixtures passed')

if sys.argv[1:]==['--test-joints']:
 test_joints()
 raise SystemExit

def test_close():
 import copy,shutil,tempfile
 import assemble
 id='the_colossus';saved=chars[id];real=assemble.parts_dir
 h=master['ground'][1]-body_points('samurai')['bar'][1];points=body_points(id)
 rest=render(id).tobytes()
 with tempfile.TemporaryDirectory() as tmp:
  tmp=Path(tmp);shutil.copytree(real(id),tmp/id/'parts')
  folder=tmp/id/'close';folder.mkdir(exist_ok=True);parts=tmp/id/'parts'
  c=chars[id]=sources[id]=copy.deepcopy(saved)
  assemble.parts_dir=globals()['parts_dir']=lambda k:parts if k==id else real(k)
  try:
   # Isolate the heel so neighbouring layers cannot set the crop resolution.
   c.pop('close',None)
   c['colossal'][0]['omit']=[k for k in c['draw_order'] if k!='boot_near']
   plain=phase_crop(id,c['colossal'][0],0,points,h)
   boot=Image.open(parts/'boot_near.png')
   def sharp(name,scale=12):
    base=Image.open(parts/'boot_far.png') if name=='boot_far' else boot
    base.resize(tuple(n//S*scale for n in base.size),Image.Resampling.LANCZOS).save(folder/(name+'.png'))
   for name in ('boot_near','boot_far'):sharp(name)
   Image.new('RGBA',(120,120),'red').save(folder/'pin.png')
   c['close']={'boot_near':{'scale':12},'boot_far':{'scale':12},'pin':{'over':'boot_near','size':[10,10],'anchor':[-8,-2],'scale':12}}
   boot.transpose(Image.Transpose.FLIP_TOP_BOTTOM).save(parts/'boot_worn.png')
   c['parts']['boot_worn']=dict(c['parts']['boot_near']);c['colossal'][1]['swap']={'boot_near':'boot_worn'}
   assert close_issues(id)==[],close_issues(id)
   # Ordinary output ignores close art and alternates. Only the crop changes.
   assert render(id).tobytes()==rest
   crop,zoom=phase_crop(id,c['colossal'][0],0,points,h)
   assert crop.size==plain[0].size and crop.tobytes()!=plain[0].tobytes() and zoom<1
   assert any(p==(255,0,0,255) for n,p in crop.getcolors(1<<20))
   assert render(id,swap=c['colossal'][1]['swap']).tobytes()!=rest
   # A coarse overlay counts, and so does a file smaller than its declared scale.
   c['close']['pin']['scale']=5;Image.new('RGBA',(50,50),'red').save(folder/'pin.png')
   assert abs(phase_crop(id,c['colossal'][0],0,points,h)[1]-plain[1]*S/5)<.002
   c['close']['pin']['scale']=12;shutil.copy(parts/'boot_near.png',folder/'boot_near.png')
   assert phase_crop(id,c['colossal'][0],0,points,h)[1]==plain[1]
   # A missing file leaves the ordinary part and is reported.
   (folder/'boot_near.png').unlink();(folder/'pin.png').unlink()
   crop,zoom=phase_crop(id,c['colossal'][0],0,points,h)
   assert zoom==plain[1] and close_issues(id)==['boot_near close layer missing','pin close layer missing']
   sharp('boot_near');sharp('chain');c['close'].pop('pin')
   def fails(text,change):
    good=copy.deepcopy(c);change()
    assert any(text in e for e in close_issues(id)),(text,close_issues(id))
    c.clear();c.update(good)
   fails('undeclared',lambda:None)
   fails('dimensions',lambda:c['close']['boot_near'].update(scale=13))
   fails('no part',lambda:c['close'].update(ghost={'over':'absent','scale':8}))
   fails('unknown slot',lambda:c['colossal'][0].update(swap={'absent':'boot_worn'}))
   fails('separate part',lambda:c['colossal'][0].update(swap={'boot_near':'boot_far'}))
   fails('silhouette',lambda:c['close'].update(chain={'over':'boot_near','size':[45,24],'anchor':[60,16],'scale':12}))
   (folder/'chain.png').unlink();master['close_budget_mb']=1
   try:assert any('MB' in e for e in close_issues(id))
   finally:master['close_budget_mb']=48
   boot.transpose(Image.Transpose.FLIP_LEFT_RIGHT).resize((540,288)).save(folder/'boot_near.png')
   assert close_issues(id)==['boot_near close layer changes the silhouette']
  finally:chars[id]=sources[id]=saved;assemble.parts_dir=globals()['parts_dir']=real
 print('Close layer fixtures passed')

if sys.argv[1:]==['--test-close']:
 test_close()
 raise SystemExit

profiles=load(root/'rig/variants.json')
from hands import hand, rounded
from PIL import ImageChops, ImageDraw
scales=load(root/'rig/scale.json')['profiles']
import hashlib
locks=load(root/'rig/locks.json')
issues=[]
order=master['draw_order']
from outline import RADIUS
import re
assert master['shoulders']==dict(arm_left=[88,139],arm_right=[122,137])
assert master['near_sleeve']==dict(bone='arm_left',size=[25,26],anchor=[15,4],rotation=13)
if master['hand_scale']!=0.94:raise SystemExit('Keep approved hand scale 0.94')
assert master['outline']['target']==RADIUS==14 and master['outline']['interior']==[5,7]
assert master['far_grip']==[133,161]
assert master['far_sleeve']==dict(bone='arm_right',size=[24,26],anchor=[8,2],rotation=-12)
assert {p.name for p in (root/'references'/'hand_masks').iterdir()}==set(list(scales)[:18])
assert not set(chars).intersection(list(scales)[:18])
assert order.index('weapon')<order.index('hand_right')<order.index('sleeve_right')<order.index('pauldron_right')<min(order.index(k) for k in ['torso','head','sleeve_left','hand_left','shield'])

anatomy={
 'world_serpent':{'tail','neck','crown','coil','fang','skull'},
 'living_mountain':{'ridge','cliff','eyes','fault','chin','thumb'},
 'hollow_moon':{'plinth','arm_far','crescent','lens','arm_near','shard'},
 'solar_sphinx':{'sun','tail','haunch','body','foreleg','head'},
 'thunder_golem':{'leg_far','arm_far','leg_near','torso','head','arm_near'},
 'mountain_troll':{'leg_far','arm_far','leg_near','belly','head','arm_near'},
 'abyssal_spider':{'legs_far','abdomen','legs_near','cephalo','needle','fang'},
 'infernal_titan':{'heel_far','heel_near','fist_far','chest','skull','fist_near'},
 'frost_wyrm':{'back','coil','flank','loop','breast','neck','throat','spines','skull','shelf','crest','maw','gular','jaw_far','jaw','tail','tail_mid','tail_tip','fan_low','fan_top','fan_mid','cuff'},
 'stone_giant':{'shoulder','boulder','boot_far','boot_near','torso_stone','face_stone','fingers','wrist'},
 'iron_behemoth':{'boot_far','boot_near','skull','furnace','ram_far','ram_near','piston'},
 'thorn_elder':{'east','west','bole','bough','palm','bud','inner','outer','inner_finger','outer_finger','crown'},
 'crown_sentinel':{'cape','boot_far','boot_near','arm_far','hips','breast','plate_far','vambrace_far','axe','grip_far','helm','visor','crest','arm','elbow','grip_near','lames','pauldron'},
 'bronze_herald':{'boot_far','boot_near','helm','breast','gauntlet','lance','crest','standard','elbow','strap_91','strap_111'},
 'reed_hydra':{'roots','reed_far','far1','far2','far3','far4','skull_far','jaw_far','sac_far','reed_near','near1','near2','skull_near','jaw_near','sac_near'},
 'lantern_eel':{'belly','loop','neck','neck_1','neck_2','head','jaw','stalk','stalk_1','stalk_2','lantern','lamp','cap','bead','bead_1','gill','gill_1','gill_2','tail','tail_1','tail_2','fan','fan_1','fan_2','sail','sail_1','sail_2','sail_3','sail_4','sail_5','paddle','paddle_1','paddle_2'},
 'reef_widow':{'mantle','face','shoulder','wrist','hook','hip0','hip1','hip2','hip3','leg0','leg1','leg2','leg3'},
 'astral_ram':{'hind','fore','back','front','hind_hock','fore_hock','back_hock','front_hock','ear','tail','hump','head','neck','jaw','horn','far_horn','ruff'},
 'coil_archer':{'coils','torso','hood','bow','draw','elbow','fingers','upper','lower','arrow','cord_upper','cord_lower'},
 'root_ox':{'tuft','tail','crest','trunk','shoulder','shoulder_far','neck','jaw','head','horn','horn_far'}|{f'{n}_{k}' for n in ('foot','shin','thigh') for k in ('hind','back','fore','front')},
 'quarry_guard':{'boot_far','boot_near','helm','breast','gauntlet','elbow','arm_far','pick','grip_near','grip_far'},
 'bell_knight':{'boot_far','boot_near','helm','breast','gauntlet','lance','grip','clapper','arm_far','fist','visor'},
 'bandit_bruiser':{'sack','arm_far','club','hand_far','boot_far','boot_near','torso','scarf','beard','head','pot','arm_near','lid','wheel','vambrace_near'},
 'goblin_sapper':{'keg','arm_far','wrist_far','foot_far','foot_near','torso','spark','bomb','arm_near','wrist_near','head'},
 'goblin_outrider':{'tail','hind_far','fore_far','body','hind','fore','saddle','jaw','brock','cape','arm_far','rider','leg','plume','goblin','lance','arm_near'},
 'crypt_bat':{'wing_far','foot','lantern','body','jaw','head','wing'},
 'gravedigger':{'arm_far','shovel','hand_far','foot_far','foot_near','coat','head','arm_near','lamp','hand_near'},
 'candle_wight':{'arm_far','censer','hand_far','hem','robe','flames','head','arm_near','hand_near'},
 'pallbearer':{'arm_far','hammer','hand_far','foot_far','foot_near','torso','head','arm_near','lid','hand_near'},
 'sporecap_hermit':{'staff','lantern','arm_far','foot_far','foot_near','pouch','torso','head','beard','sprout','cap','arm_near'},
 'snapvine':{'root_far_back','root_far_front','leaf_far','leaf_back','root_near_back','root_near_front','bulb','neck','nape','crest','jaw','tongue','head','leaf_near'},
 'glacier_lynx':{'tail','hind_far','fore_far','body','hind','ridge','fore','ruff','jaw','head'},
 'tusk_harpooner':{'arm_far','float','foot_far','foot_near','body','fish','hood','harpoon','tusks','head','arm_near'},
 'hoar_yeti':{'arm_far','fist_far','leg_far','leg_near','body','jaw','head','arm_near','fist_near','shield'},
 'reef_nipper':{'tail','leg_far','fin_far','body','leg_near','dorsal','jaw','head','kelp','fin_near'},
 'soot_salamander':{'tail','hind_far','fore_far','body','hind','coals','fore','gills','jaw','head'},
 'slag_slinger':{'crucible','arm_far','foot_far','foot_near','body','head','ladle','arm_near'},
 'kiln_golem':{'arm_far','tongs','leg_far','leg_near','chimney','body','grate','arm_near','anvil'},
 'twinmaw_hound':{'tail','hind_far','fore_far','neck_far','jaw_far','head_far','body','hind','fore','neck','jaw','head'},
 'dirge_moth':{'wing_far','abdomen','underwing','leg','censer','body','head','wing'},
 'pitfork_fiend':{'wing_far','tail','arm_far','leg_far','leg_near','wing','body','head','trident','arm_near'},
 'gibbet_crawler':{'leg_back_far','leg_front_far','cage','soul','arm_far','bars','leg_back','leg_front','arm_near'},
 'gorge_devil':{'arm_far','leg_far','leg_near','body','belly_jaw','head','cleaver','arm_near'},
 'briar_warden':{'antler_far','antler','foot_far','foot_near','hammer_arm','trunk','mask','canopy','robin','knuckle_arm','moss'},
 'burrhog':{'hind_far','fore_far','belly','quills','hind','fore','snout','ear','sprig'},
 'hollow_strider':{'shroud','leg_far','arm_far','spine','leg_near','ribcage','arm_near','mask','mandible'},
 'dusk_wyrm':{'tail','wing_far','wing','neck','hind_far','hind','talon_far','talon','jaw','skull','halo'},
 'wraith_knight':{'cloak','plume','cuirass','helm','runeblade','gauntlet','greave','far_greave','chain','vambrace','tassets','spaulder','crown','far_arm'},
 'hollow_gaze':{'keel','siphon','siphon_1','siphon_2','coil','coil_1','coil_2','far','far_1','far_2','tendril','tendril_1','tendril_2','diadem','shell','iris','pupil','lid_in','lid','lid_low_in','lid_low','brow','fang','arm','hook'},
 'veiled_seraph':set(['pinion_far', 'quills_far', 'quills', 'pinion', 'robe', 'halo', 'veil', 'pauldron', 'glaive']),
 'quadruped':{'skull','body','tail','hind','fore','hind_far','fore_far'},
 'flying':{'base','core','flame','spark'},
 'siege_tortoise':{'axle','crank','shell','carapace','tail','neck_1','neck_2','head','jaw'}|{f'{n}_{k}' for n in ('foot','shin','thigh') for k in ('hind','back','fore','front')},
 'sky_manta':{'far_fin','far_fin_1','far_fin_2','tail','tail_1','tail_2','tail_3','keel','disc','head','jaw','horn','horn_far','lure','lure_1','lure_2','lure_3','wing','wing_1','wing_2'},
 'dune_serpent':{'tail','tail_1','tail_2','tail_3','coil','rim','loop','neck','neck_1','neck_2','hood','hood_1','hood_2','hood_3','hood_4','veil','veil_1','head','jaw','tongue','gland','horn','horn_far'},
 'reef_tyrant':{'coral','carapace','jaw','jaw_1','eye','eye_far'}|{f'{n}_{k}' for n in ('foot','shin','thigh') for k in 'abcd'}|{n+k for n in ('arm','wrist','claw','finger') for k in ('','_1')},
 'bone_colossus':{'pelvis','lumbar','ribcage','neck','skull','mandible','gauntlet','pauldron','hand_far'}|{f'rib_{i}' for i in range(1,5)}|{f'{n}_{k}' for n in ('foot','shin','thigh','upper','lower','finger0','finger1','finger2','tip0','tip1','tip2') for k in ('near','far')},
 'ember_drake':set(['stride', 'brace', 'tail', 'breast', 'sail', 'snout', 'jaw']),
 'iron_boar':{'trunk','tail','mane','mane_far','mane_back','flank','head','ear','ear_far','jaw','tusk','tusk_far'}|{f'{n}_{k}' for n in ('foot','shin','thigh') for k in ('hind','back','fore','front')},
 'amber_stag':{'trunk','wing','case_near','case_far','pronotum','head','jaw_near','jaw_far','antenna','antenna_far'}|{f'{n}_{k}' for n in ('foot','shin','thigh') for k in ('back','centre','front','hind','mid','fore')},
 'mire_king':{'trunk','sac','jaw','head','crown'}|{f'{n}_{k}' for n in ('foot','shin','thigh') for k in ('hind','back','fore','front')},
 'prism_scorpion':{'far_rear','far_front','metasoma','far_pedipalp','carapace','near_rear','near_front','prosoma','near_pedipalp'},
 'storm_roc':{'trunk','neck','head','jaw','crest','tail','arm','elbow','hand','wing_far','hand_far'}|{f'{n}_{k}' for n in ('thigh','shin','foot','toes') for k in ('near','far')},
 'ogre_brute':{'trunk','slab_mid','slab_top','crown','sprig','head','eye','jaw','brow'}|{f'{n}_{k}' for n in ('foot','shin','thigh','upper','lower','fist','finger0','finger1','finger2') for k in ('near','far')},
 'standard_bearer':{'trunk','chest','rag','trophy','standard','banner','tail_back','tail_front','axe','grip','head','ear','brow','crest','jaw','fist','lames','skull'}|{f'{n}_{k}' for n in ('foot','shin','thigh','upper','lower') for k in ('near','far')},
 # Titans
 'cinder_drake':{'trunk','spine','chest','neck','nape','head','horn','horn_far','jaw','jaw_far','maw','tail','brand','coal_chest','coal_neck','coal_nape'}|{f'rib_{i}' for i in range(1,6)}|{f'coal_{i}' for i in range(2,6)}|{f'{n}_{k}' for n in ('foot','shin','thigh') for k in ('hind','back','fore','front')},
 'gale_chimera':{'trunk','neck','ruff','head','jaw','tusk','crest','wing','hand','wing_far','tail','plume'}|{f'{n}_{k}' for n in ('foot','shin','thigh') for k in ('hind','back','fore','front')},
 'cinder_basilisk':set(['stride', 'brace', 'hood', 'shell', 'jaw', 'fangs']),
 'thunder_revenant':{'pelvis','lumbar','ribcage','core','cage','yoke','neck','skull','mandible'}|{f'{n}_{k}' for n in ('foot','shin','thigh','upper','lower','hand','thumb','pauldron','mast','finger0','finger1','finger2','tip0','tip1','tip2') for k in ('near','far')},
 'rift_manticore':set(['metasoma', 'far_rear', 'far_front', 'carapace', 'near_rear', 'near_front', 'jaw', 'snout']),
 'sunbreaker':{'halo','trunk','apron','belt','chest','fire','head','brow','jaw','maul','grip','fist','cop','lames','crust','pauldron_far'}|{f'{n}_{k}' for n in ('foot','shin','thigh','upper','lower','door','tasset') for k in ('near','far')},
 'abyss_leviathan':{'pad','hump','hump_1','hump_2','crest','crest_1','fluke','chest','neck','head','jaw','barbel','fin','fin_far','gill','gill_1','gill_2','gill_far'},
 'frost_harrow':{'trunk','skirt','plate_1','plate_2','plate_3','head','jaw','beard','mane','arm','elbow','rake','arm_far','elbow_far','rake_far'}|{f'{n}_{k}' for n in ('foot','shin','thigh') for k in ('hind','back','fore','front')},
 'blood_harbinger':{'tail','hand_far','wing_far','gut','trunk','neck_1','neck_2','neck_3','drape','ruff','jaw','head','hand','elbow','arm'}|{f'{n}_{k}' for n in ('thigh','shin','foot','toes') for k in ('near','far')},
 'tempest_hydra':{'trunk','tail','tail_1','prong','barb','barb_1','horn','horn_far','crown','mane','mane_far','tusk'}|{f'{h}{n}' for h in ('fork','anvil') for n in ('','_1','_2','_head','_jaw')}|{f'{n}_{k}' for n in ('foot','shin','thigh') for k in ('hind','back','fore','front')},
 'eclipse_devourer':set(['crags', 'foot_far', 'foot_near', 'chest', 'jaw', 'croak', 'crown', 'pincer', 'claw']),
}
# A staged boss declares its joints in its own rig, so it needs no row here.
anatomy.update({c['combat']['family']:set(c['bones']) for c in chars.values() if c.get('stage')})
# Named rigs get only their own checks and design gate. Run without names before merging.
only=sys.argv[1:]
if set(only)-set(chars):raise SystemExit('unknown rig: '+' '.join(sorted(set(only)-set(chars))))
for id,c in {i:chars[i] for i in only or chars}.items():
 def check(ok,msg):
  if not ok:issues.append(id+' '+msg)
 check(re.fullmatch('[a-z][a-z0-9_]*',id),'start the character name with a letter')
 for error in joint_issues(id)+act_issues(id):check(False,error)
 if c.get('enemy'):
  profile=c['combat']
  if not c.get('motion'):check(profile['scale']==1,'player skeleton requires player scale 1')
  check(profile['style'] in {'cut','dash','flurry','frenzy','block','chop','arrow','spell','slam','pounce','detonate','command'},'unknown attack')
  check(c['enemy'] in ('small','big'),'unknown enemy pool')
  if c['enemy']=='big':
   check(profile['family'] in anatomy and profile.get('frontExtent',0)>0,'large enemies require bespoke anatomy and measured spacing')
  check(profile['family'] in ('humanoid','small','heavy',*anatomy),'unknown family')
  check(profile['unlock']>=0 and all(profile[k]>0 for k in ('scale','health','speed','windup','recovery','cooldown','power')),'invalid combat profile')
  check(bool(c.get('motion'))==(profile['family'] in anatomy),'family and motion mismatch')
 if c.get('motion'):
  required=anatomy[profile['family']]
  check(set(c.get('prepare',{}))<=required,'unknown wind-up pivot')
  check(len(c['draw_order'])==len(set(c['draw_order'])),'duplicate creature layer')
  # Alternates appear only through a phase swap and move with the part they replace.
  alternates={part:slot for phase in c.get('colossal',[]) for slot,part in phase.get('swap',{}).items()}
  check(required<=set(c['parts'])-set(alternates)==set(c['draw_order'])==set(c['bones'])==set(c['motion']),'creature anatomy')
  for error in close_issues(id):check(False,error)
  for key,v in c['parts'].items():
   im=Image.open(parts_dir(id)/(key+'.png'))
   check(im.mode=='RGBA' and im.getbbox() and im.size==tuple(n*S for n in v['size']),key+' cutout')
   check(len(c['motion'].get(v['bone'],[]))==3 and v['bone']==alternates.get(key,key),key+' clip binding')
   if key.startswith(('fore','hind','foot_','boot_')) and not key.endswith(('_hock','_thigh')) and v['bone'] in c['bones']:
    check(c['bones'][v['bone']][1]+v['size'][1]-v['anchor'][1]==master['ground'][1],key+' foot ground')
  if c['enemy']=='big':
   check(len(required)>=4,'boss requires at least four anatomical parts')
   check(sum(bool(a) for a in c.get('prepare',{}).values())>=2,'wind-up needs two moving joints')
   check(sum(bool(m[2]) for m in c['motion'].values())>=2,'strike needs two moving joints')
   for key,v in c['parts'].items():
    check(all(0<=x<=n for x,n in zip(v['anchor'],v['size'])),key+' pivot outside cutout bounds')
   if "secondMove" in profile:check(profile["secondMove"] in {"slam","flurry","chop","frenzy","pounce"} and profile["secondMove"]!=profile["style"],"invalid second phase")
   check(bool(c.get('prepare')) and profile['scale']<=1.3,'bosses need a distinct wind-up and HUD clearance')
  check((root/'characters'/id/'assembled.png').exists(),'missing creature assembly')
  # Wings above the master canvas expand the image and shift its ground line.
  image,_,origin_y=render(id,offset=True)
  check(image.getbbox()[3]-origin_y<=master['ground'][1]*S,'creature below ground')
  continue
 for side in ('left','right'):
  joint='arm_'+side
  x,y=c['bones'][joint]
  for key in ('torso','sleeve_'+side,'pauldron_'+side):
   if key not in c['parts']:continue
   part=c['parts'][key]
   if key!='torso':check(part['bone']==joint,key+' must rotate about the shoulder')
   layer=render(id,only=key)
   check(layer.getpixel((x*S,y*S))[3]>=128,key+' misses '+joint)
 check(c.get('scale_template')=='samurai','use the approved active proportions')
 baseline=locks['samurai']
 check(c['bones']==dict(baseline['bones'],grip=master['far_grip'],**master['shoulders']),'rest joints or grip changed')
 for field in ['head_box','face_landmarks','variant']:
  check(c[field]==baseline[field],field+' changed')
 check(c.get('hand_template',id)==baseline['hand_template'],'wrong hand source')
 for key,v in baseline['parts'].items():
  transform={'sleeve_left':master['near_sleeve'],'sleeve_right':master['far_sleeve']}.get(key,v['transform'])
  check(c['parts'].get(key)==transform,key+' changed transform')
  if 'alpha' in v:
   mask=Image.open(root/'characters'/id/'parts'/(key+'.png')).convert('RGBA').getchannel('A')
   check(hashlib.sha256(mask.tobytes()).hexdigest()==v['alpha'],key+' silhouette changed')
 check(not (set(c['parts'])-set(baseline['parts'])-set(master['slots'])-{'hand_grip'}),'unapproved extra parts')
 p=profiles[c['variant']]
 check(c['id']==id,'folder mismatch')
 check(set(c['bones'])==set(master['bones']),'bone list')
 for key,v in c['parts'].items():
  im=Image.open(root/'characters'/id/'parts'/(key+'.png'))
  check(im.mode=='RGBA' and im.getbbox() and im.getchannel('A').getextrema()[0]==0,key+' alpha')
  check(im.size==tuple(x*S for x in v['size']),key+' dimensions')
  check(v['bone'] in c['bones'],key+' parent')
  if 'template' in c and key in master['slots']:
   check(v['bone']==master['slots'][key],key+' incorrect equipment parent')
   check(key in order and key in master['states']['unequipped'],key+' missing gear visibility rule')
  if key in p['parts'] and key!='weapon':
   lo,hi=p['parts'][key]['aspect']
   check(lo*.95<=im.width/im.height<=hi*1.05,key+' aspect')
 for k in ['head','torso','hand_left','hand_right','boot_left','boot_right','sleeve_left','sleeve_right']:
  check(k in c['parts'],'missing '+k)
 def box(k):
  v=c['parts'][k];x,y=c['bones'][v['bone']];a,b=v['anchor'];w,h=v['size']
  return x-a,y-b,w,h
 x,y,w,h=box('head')
 check([x,y,w,h]==c['head_box'],'update head_box')
 lo,hi=p['head_fraction']
 check(lo-.01<=h/(master['ground'][1]-y)<=hi+.01,'head proportion')
 for side in ['left','right']:
  _,t,_,height=box('boot_'+side)
  check(t+height==master['ground'][1],'ground '+side)
 for expr in master['expressions']:
  prefix='face_'+expr+('_lid_' if expr=='closed' else '_eye_')
  a,b=[box(prefix+s) for s in ['left','right']]
  check(a[0]<b[0] and a[2]*a[3]>=b[2]*b[3],'eye perspective '+expr)
  for j,rect in enumerate([a,b]):
   u,v,r,t=rect;cx=u+r/2;cy=v+t/2
   check(x<cx<x+w and y+h*.41<cy<y+h,'face bounds '+expr)
   if expr=='open':
    tx,ty=c['face_landmarks'][['near','far'][j]]
    check(abs(cx-tx)<=2 and abs(cy-ty)<=6,'eye centre '+str(j))
  frame=render(id,expr);l,t,r,b=frame.getbbox()
  check(l>0 and t>0 and r<frame.width and b<frame.height,'clipped '+expr)
 # Measure visible geometry, independently of the declared head canvas.
 parts=root/'characters'/id/'parts'
 head=Image.open(parts/'head.png').convert('RGBA')
 for key in set(c['parts']) | set(c['bones']) | {f.stem for f in parts.glob('*.png')}:
  check(not re.search(r'(^|_)ears?(_|$)',key),'paint ears into head.png instead of '+key)
 # Follow visible skin around inner folds and earrings, stopping at ink or transparency.
 if c.get('ear_sample') and c.get('skin_sample'):
  skin=ImageChops.darker(head.getchannel('R').point(lambda r:255 if r>40 else 0),
                         head.getchannel('A').point(lambda a:255 if a>=128 else 0))
  cheek=tuple(c['skin_sample'])
  if skin.getpixel(cheek):ImageDraw.floodfill(skin,cheek,128)
  check(skin.getpixel(tuple(c['ear_sample']))==128,'ear must join cheek without a closed outline')
 else:check(False,'set ear_sample and skin_sample in head texture coordinates')
 head_shape=head.getchannel('A').point(lambda a:255 if a>=128 else 0)
 check(abs(head_shape.getbbox()[3]-431)<=4,'chin height outside tolerance')
 for y,edge in [(300,438),(350,431),(380,418),(400,401)]:
  span=head_shape.crop((0,y,head_shape.width,y+1)).getbbox()
  check(span and abs(span[2]-edge)<=4,'cheek contour at row '+str(y))
 # Sample through the trim and the ink below it, independent of fabric colour.
 cuff=Image.open(parts/'sleeve_right.png')
 for x,y in [(30,84),(45,74),(60,66),(70,63)]:
  check(min(cuff.getpixel((x,y))[:2])>130 and max(cuff.getpixel((x,y+11))[:3])<45,'far cuff trim at '+str(x))
 # Compare visible trim after the torso and hands cover the inner cuff edges.
 base_pose=render(id,state='unequipped')
 centres=[]
 for side in ('left','right'):
  sleeve=render(id,state='unequipped',only='sleeve_'+side)
  x0,y0,x1,y1=sleeve.getbbox()
  rows=[y for y in range(y0,y1) for x in range(x0,x1)
        if sleeve.getpixel((x,y))[3]>200 and sleeve.getpixel((x,y))[0]>170
        and base_pose.getpixel((x,y))[1]>120]
  if rows:centres.append(sum(rows)/len(rows))
 check(len(centres)==2 and abs(centres[0]-centres[1])<=S,'align visible cuff centres')
 def coverage(key,state):
  return render(id,state=state,only=key).getchannel('A').point(lambda a:255 if a>=128 else 0)
 for state in master['states']:
  held='weapon' in c['parts'] and 'weapon' not in master['states'][state]
  fist=coverage('hand_grip' if held else 'hand_right',state)
  overlap=ImageChops.darker(fist,coverage('sleeve_right',state))
  ratio=overlap.histogram()[255]/max(1,fist.histogram()[255])
  low,high=(.22,.26) if held else (.25,.29)
  check(low<=ratio<=high,f'{state} far sleeve covers {ratio:.1%} of fist')
 check('template' in c,'missing donor')
 if 'template' in c:
  for state in [*master['states'],'comparison']:
   check((root/'characters'/id/(state+'.png')).exists(),'missing '+state)
  template=c.get('hand_template',c['template'])
  check(template in list(scales)[:18],'select an original hand template')
  for side in ['left','right','grip']:
   key='hand_'+side
   expected=hand(template,'left' if side=='left' else 'right')
   actual=Image.open(root/'characters'/id/'parts'/(key+'.png')).convert('RGBA')
   check(actual.size==expected.size and actual.getchannel('A').tobytes()==expected.getchannel('A').tobytes(),key+' must match source alpha')
   if 'skin_sample' in c and side!='grip':
    head=Image.open(root/'characters'/id/'parts/head.png').convert('RGBA')
    check(actual.tobytes()==rounded(expected,head,c['skin_sample']).tobytes(),key+' incorrect skin palette or outline')
   if side=='grip':check(actual.tobytes()==Image.open(root/'characters'/id/'parts/hand_right.png').convert('RGBA').tobytes(),'grip must use the right hand')
  grip=c['parts']['hand_grip']
  w,h=c['parts']['hand_right']['size']
  check(grip==dict(bone='grip',size=[w,h],anchor=[w//2,h//2],rotation=0),'grip transform changed')
  if 'weapon' in c['parts']:
   fist=c['parts'].get('hand_grip')
   check(bool(fist),'supply hand_grip.png')
   if fist:
    weapon=c['parts']['weapon']
    check(weapon['bone']==fist['bone']=='grip','grip parent')
    check(weapon['anchor'][0]-fist['anchor'][0]>=master['held_pose']['minimum_exposed_handle_px'],'hidden pommel')
    for key in ['weapon','hand_grip']:
     a,b=c['parts'][key]['anchor']
     im=Image.open(root/'characters'/id/'parts'/(key+'.png'))
     check(im.getpixel((a*S,b*S))[3]>=128,key+' pivot outside art')
 check((root/'characters' /id/'assembled.png').exists(),'missing assembly')
if only:
 failures,_=check_designs(only)
 if issues+failures:raise SystemExit('\n'.join(issues+failures))
 print('Passed:',' '.join(only),'(equipment, manifest and other rigs not checked)')
 sys.exit()
# The roster is immutable during validation. Measure its art once for every helmet.
measured=manifest()
for id,g in gear.items():
 def check(ok,msg):
  if not ok:issues.append(id+' '+msg)
 check(g.get('id')==id and re.fullmatch('[a-z][a-z0-9_]*',id),'invalid equipment ID')
 check(bool(g['parts']),'empty equipment')
 for k,v in g['parts'].items():
  check(k in master['slots'] and v['bone']==master['slots'][k],k+' wrong joint')
  im=Image.open(parts_dir(id)/(k+'.png'))
  check(im.mode=='RGBA' and im.size==tuple(n*S for n in v['size']),k+' texture dimensions')
  if k=='weapon' or k.startswith('pauldron_'):
   x,y=v['anchor']
   check(im.getpixel((x*S,y*S))[3]>=128,k+' detached pivot')
   if k=='weapon':check(x>=14+master['held_pose']['minimum_exposed_handle_px'],'short handle')
 if 'helmet' in g['parts']:
  for hero in measured['characters']:
   image,x,y=render(hero,swaps={'helmet':id},only='helmet',offset=True)
   helmet=image.crop((x,y,x+master['canvas'][0]*S,y+master['canvas'][1]*S)).getchannel('A')
   for expr in master['expressions']:
    for k in chars[hero]['parts']:
     if k.startswith('face_'+expr+'_'):
      eye=render(hero,expr,only=k).getchannel('A')
      if g.get('full_face'):
       # A sealed helm replaces the head and must cover the whole eye region.
       check(ImageChops.subtract(eye,helmet).getextrema()[1]<128,hero+' incomplete visor '+k)
      else:check(ImageChops.darker(eye,helmet).getextrema()[1]<128,hero+' helmet intersects '+k)
mp=root/'rig/manifest.json'
if not mp.exists() or load(mp)!=measured:issues.append('manifest stale (run tools/assemble.py)')
else:
 for id in load(mp)['characters']:
  if not (root/'characters'/id/'rig.json').exists():issues.append(id+' manifest lists missing rig.json')
  else:
   for key in load(root/'characters'/id/'rig.json')['parts']:
    if not (root/'characters'/id/'parts'/(key+'.png')).exists():issues.append(id+' manifest lists missing part '+key)
failures,legacy=check_designs()
issues+=failures
if issues:raise SystemExit('\n'.join(issues))
if legacy:print('Warning:',len(legacy),'large rigs still use unchanged legacy art, exempt from the design gate until redrawn')
print(len(chars),'rigs checked including',len(measured['combat']),'enemies and',len(gear),'equipment packs')
