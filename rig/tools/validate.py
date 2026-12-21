from assemble import *
# Diagnostics remain separate from normal assembly so incomplete art can be
# inspected and corrected even when it cannot be published.
def test_inspection():
 id='wraith_knight'
 im=render(id)
 mask=silhouette(at_height(im,192))
 assert nearest_silhouette(id,mask,{id:mask})==(0,None)
 tint=Image.new('RGBA',im.size,'red');tint.putalpha(im.getchannel('A'))
 assert nearest_silhouette('tint',silhouette(at_height(tint,192)),{id:mask})==(1,id)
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
 print('Large creature inspection fixtures passed')

if sys.argv[1:]==['--test-inspection']:
 test_inspection()
 raise SystemExit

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

def test_joints():
 import cmath
 id='the_colossus';c=chars[id];saved=c.get('parents')
 nested=dict(arm_near='cuirass',fist_near='arm_near',arm_far='cuirass',fist_far='arm_far')
 angles=dict(cuirass=12,arm_near=-31,fist_near=17)
 try:
  c.pop('parents',None)
  rest=render(id).tobytes();loose=render(id,only='fist_near',angles=angles)
  assert joint_issues(id)==[]
  c['parents']=nested
  assert joint_issues(id)==[] and chain(c,'fist_near')==['cuirass','arm_near','fist_near']
  assert render(id).tobytes()==rest==render(id,angles={'jaw':0}).tobytes()
  # Same turns composed independently as complex numbers.
  a,b,d=[complex(*c['bones'][k]) for k in chain(c,'fist_near')]
  turn=lambda deg:cmath.rect(1,math.radians(deg))
  want=a+turn(12)*((b-a)+turn(-31)*(d-b))
  x,y,total=joint(c,'fist_near',angles)
  assert abs(complex(x,y)-want)<1e-9 and total==-2
  assert render(id,only='fist_near',angles=angles).tobytes()!=loose.tobytes()
  c['parents']=dict(nested,cuirass='fist_near')
  assert any('cycle' in e for e in joint_issues(id))
  c['parents']=dict(jaw='jaw');assert any('cycle' in e for e in joint_issues(id))
  c['parents']=dict(jaw='absent');assert joint_issues(id)==['unknown joint absent']
  c['parents']=dict(fist_near='boot_far');assert joint_issues(id)==['fist_near pivot disconnected from boot_far']
 finally:
  c.pop('parents',None)
  if saved is not None:c['parents']=saved
 print('Nested joint fixtures passed')

if sys.argv[1:]==['--test-joints']:
 test_joints()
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
assert {p.parent.name for p in archive.glob('*/rig.json')}==set(list(scales)[:18])
assert not set(chars).intersection(list(scales)[:18])
assert order.index('weapon')<order.index('hand_right')<order.index('sleeve_right')<order.index('pauldron_right')<min(order.index(k) for k in ['torso','head','sleeve_left','hand_left','shield'])

anatomy={
 'world_serpent':{'tail','neck','crown','coil','fang','skull'},
 'living_mountain':{'ridge','cliff','eyes','fault','chin','thumb'},
 'eternal_king':{'throne','robe','head','sword','boot','hand'},
 'abyssal_one':{'mantle','skirt','limb_far','eye','limb_near'},
 'hollow_moon':{'plinth','arm_far','crescent','lens','arm_near','shard'},
 'solar_sphinx':{'sun','tail','haunch','body','foreleg','head'},
 'drowned_idol':{'base','arm_far','body','head','arm_near','chain'},
 'thunder_golem':{'leg_far','arm_far','leg_near','torso','head','arm_near'},
 'mountain_troll':{'leg_far','arm_far','leg_near','belly','head','arm_near'},
 'abyssal_spider':{'legs_far','abdomen','legs_near','cephalo','needle','fang'},
 'infernal_titan':{'heel_far','heel_near','fist_far','chest','skull','fist_near'},
 'frost_wyrm':{'spines','breast','jaw','tail'},
 'the_colossus':{'arm_far','boot_far','boot_near','cuirass','fist_far','crown','jaw','heart','arm_near','fist_near'},
 'stone_giant':{'shoulder','boulder','boot_far','boot_near','torso_stone','face_stone','fingers','wrist'},
 'iron_behemoth':{'boot_far','boot_near','skull','furnace','ram_far','ram_near','piston'},
 'thorn_elder':{'boot_far','boot_near','helm','bud','breast','gauntlet','lance'},
 'crown_sentinel':{'boot_far','boot_near','helm','breast','gauntlet','pick'},
 'bronze_herald':{'boot_far','boot_near','helm','breast','gauntlet','lance'},
 'reed_hydra':{'reed_far','roots','reed_near','reeds'},
 'lantern_eel':{'reed_far','roots','reed_near','reeds'},
 'reef_widow':{'coils','torso','hood','bow','draw'},
 'astral_ram':{'hind','fore','hump','head'},
 'coil_archer':{'coils','torso','hood','bow','draw'},
 'root_ox':{'hind','fore','hump','head'},
 'quarry_guard':{'boot_far','boot_near','helm','breast','gauntlet','pick'},
 'bell_knight':{'boot_far','boot_near','helm','breast','gauntlet','lance'},
 'briar_warden':{'antler_far','antler','foot_far','foot_near','hammer_arm','trunk','mask','canopy','robin','knuckle_arm','moss'},
 'burrhog':{'hind_far','fore_far','belly','quills','hind','fore','snout','ear','sprig'},
 'hollow_strider':{'shroud','leg_far','arm_far','spine','leg_near','ribcage','arm_near','mask','mandible'},
 'dusk_wyrm':{'tail','wing_far','wing','neck','hind_far','hind','talon_far','talon','jaw','skull','halo'},
 'wraith_knight':{'cloak','plume','cuirass','helm','runeblade','gauntlet','greave','far_greave','chain','vambrace','tassets','spaulder','crown','far_arm'},
 'hollow_gaze':set(['diadem', 'siphon', 'tendril', 'coil', 'shell', 'iris', 'fang', 'hook']),
 'veiled_seraph':set(['pinion_far', 'quills_far', 'quills', 'pinion', 'robe', 'halo', 'veil', 'pauldron', 'glaive']),
 'quadruped':{'skull','body','tail','hind','fore','hind_far','fore_far'},
 'flying':{'core','flame','spark'},
 'siege_tortoise':set(['stride', 'brace', 'beak', 'shell']),
 'sky_manta':set(['far_fin', 'lure', 'disc', 'wing']),
 'dune_serpent':set(['coil', 'hood', 'jaw', 'fangs']),
 'reef_tyrant':set(['rear_legs', 'front_legs', 'carapace', 'pincer', 'claw']),
 'bone_colossus':{'mantle','greave_far','greave_near','far_arm','ribcage','mandible','skull','gauntlet','pauldron'},
 'ember_drake':set(['stride', 'brace', 'tail', 'breast', 'sail', 'snout', 'jaw']),
 'iron_boar':set(['stride', 'brace', 'mane', 'helm', 'tusk']),
 'amber_stag':{'rear_leg','middle_leg','front_leg','far_jaw','elytra','pronotum','head_plate','near_jaw'},
 'mire_king':set(['haunch', 'belly', 'croak', 'web', 'jaw', 'crown']),
 'prism_scorpion':{'far_rear','far_front','metasoma','far_pedipalp','carapace','near_rear','near_front','prosoma','near_pedipalp'},
 'storm_roc':set(['talons', 'plumes', 'chest', 'crest', 'pinion']),
 'stoneback':{'chest','crags','hammer_fist','anchor_fist','cyclops','foot_far','foot_near'},
 'standard_bearer':{'cuirass','standard','spiked_guard','axe_arm','tusks','boot_near','boot_far'},
 # Titans
 'gale_chimera':set(['tail', 'stride', 'brace', 'breast', 'helm', 'tusk', 'pinion']),
 'cinder_basilisk':set(['stride', 'brace', 'hood', 'shell', 'jaw', 'fangs']),
 'thunder_revenant':set(['mantle', 'greave_far', 'greave_near', 'chest', 'hammer_fist', 'mandible', 'skull', 'anchor_fist']),
 'rift_manticore':set(['metasoma', 'far_rear', 'far_front', 'carapace', 'near_rear', 'near_front', 'jaw', 'snout']),
 'sunbreaker':set(['standard', 'foot_far', 'foot_near', 'axe_arm', 'cuirass', 'cyclops', 'spiked_guard']),
 'abyss_leviathan':set(['coil', 'hood', 'jaw', 'fangs', 'sail', 'claw']),
 'frost_harrow':set(['rear_leg', 'middle_leg', 'front_leg', 'elytra', 'pronotum', 'crest', 'pincer']),
 'blood_harbinger':set(['talons', 'plumes', 'chest', 'mandible', 'skull', 'pinion']),
 'tempest_hydra':set(['stride', 'brace', 'breast', 'hood', 'upper_jaw', 'fangs', 'jaw', 'snout']),
 'eclipse_devourer':set(['crags', 'foot_far', 'foot_near', 'chest', 'jaw', 'croak', 'crown', 'pincer', 'claw']),
}
for id,c in chars.items():
 def check(ok,msg):
  if not ok:issues.append(id+' '+msg)
 check(re.fullmatch('[a-z][a-z0-9_]*',id),'start the character name with a letter')
 for error in joint_issues(id):check(False,error)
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
  check(required<=set(c['parts'])==set(c['draw_order'])==set(c['bones'])==set(c['motion']),'creature anatomy')
  for key,v in c['parts'].items():
   im=Image.open(parts_dir(id)/(key+'.png'))
   check(im.mode=='RGBA' and im.getbbox() and im.size==tuple(n*S for n in v['size']),key+' cutout')
   check(len(c['motion'][key])==3 and v['bone']==key,key+' clip binding')
   if key.startswith(('fore','hind','foot_','boot_')):
    check(c['bones'][key][1]+v['size'][1]-v['anchor'][1]==master['ground'][1],key+' foot ground')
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
 silhouette=head.getchannel('A').point(lambda a:255 if a>=128 else 0)
 check(abs(silhouette.getbbox()[3]-431)<=4,'chin height outside tolerance')
 for y,edge in [(300,438),(350,431),(380,418),(400,401)]:
  span=silhouette.crop((0,y,silhouette.width,y+1)).getbbox()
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
if issues:raise SystemExit('\n'.join(issues))
print(len(chars),'rigs checked including',len(measured['combat']),'enemies and',len(gear),'equipment packs')
