from outline import inset
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageStat
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def hand(template,side):
 return Image.open(root/'references'/'originals'/template/'parts'/('hand_'+side+'.png')).convert('RGBA')
def paint(template,side,art):
 ref=hand(template,side)
 mask=inset(ref.getchannel('A')).filter(ImageFilter.GaussianBlur(1.3))
 mask=mask.point(lambda v:0 if v<20 else v)
 art=art.convert('RGBA')
 src=art.getchannel('R').point(lambda r:255 if r>40 else 0)
 top,bot=src.getbbox()[1::2]; t,b=mask.getbbox()[1::2]
 fill=ref.copy()
 for y in range(t,b):
  sy=top+int((y-t+.5)*(bot-top)/(b-t))
  span=src.crop((0,sy,art.width,sy+1)).getbbox()
  dest=mask.crop((0,y,ref.width,y+1)).getbbox()
  if not span or not dest:continue
  l,r=span[0],span[2];x,z=dest[0],dest[2]
  row=art.crop((l,sy,r,sy+1)).resize((z-x,1),Image.Resampling.LANCZOS)
  fill.paste(row,(x,y))
 out=Image.composite(fill,Image.new('RGBA',ref.size,(18,17,20,255)),mask);out.putalpha(ref.getchannel('A'))
 return out
def rounded(ref,head,sample):
 # Sample a cheek patch at texture resolution to suppress compression noise.
 x,y=sample
 patch=head.crop((x-3,y-3,x+4,y+4))
 if patch.getchannel('A').getextrema()[0]<128:
  raise ValueError('Place skin_sample on opaque cheek art')
 base=tuple(ImageStat.Stat(patch).median[:3])
 shadow=tuple(round(v*.72) for v in base)
 light=tuple(round(v+(255-v)*.28) for v in base)
 alpha=ref.getchannel('A')
 mask=inset(alpha).filter(ImageFilter.GaussianBlur(1.3))
 l,t,r,b=mask.point(lambda a:255 if a>=128 else 0).getbbox()
 fill=Image.new('RGB',ref.size,shadow)
 fill.paste(base,mask=ImageChops.offset(mask,-5,-10))
 ImageDraw.Draw(fill).ellipse((l+15,t+12,l+32,t+21),fill=light)
 out=Image.composite(fill,Image.new('RGB',ref.size,(15,14,16)),mask)
 out.putalpha(alpha)
 return out

def apply(c,assets,template,source):
 c['hand_template']=template
 for side in ['left','right']:
  key='hand_'+side
  f=source/(key+'.png')
  if not f.exists():f=source/'hand_fill.png'
  if 'skin_sample' in c and not f.exists():
   assets[key]=rounded(hand(template,side),assets['head'],c['skin_sample'])
   continue
  assets[key]=paint(template,side,Image.open(f)) if f.exists() else Image.open(root/'characters'/c['id']/'parts'/(key+'.png')).convert('RGBA')
 if any((source/(k+'.png')).exists() for k in ('hand_left','hand_right','hand_fill')):
  c.pop('skin_sample',None)
 w,h=c['parts']['hand_right']['size']
 assets['hand_grip']=assets['hand_right'].copy()
 c['parts']['hand_grip']=dict(bone='grip',size=[w,h],anchor=[w//2,h//2],rotation=0)
