"""Apply a 14 px inward outline to an unoutlined, fully painted 4x cutout."""
from PIL import Image,ImageChops
from pathlib import Path
import sys
RADIUS=14
def inset(a):
 mask=a.point(lambda x:255 if x>=128 else 0)
 # Discrete disk erosion using horizontal spans of a radius-14 circle.
 radius=RADIUS
 def shift(im,x,y):
  out=Image.new('L',im.size);out.paste(im,(x,y));return out
 spans=[mask]
 for i in range(radius):
  spans.append(ImageChops.darker(spans[-1],ImageChops.darker(shift(mask,i+1,0),shift(mask,-i-1,0))))
 core=mask
 for y in range(-radius,radius+1):
  core=ImageChops.darker(core,shift(spans[int((radius**2-y**2)**.5)],0,y))
 if not core.getbbox():raise ValueError('No fill remains. Review narrow geometry manually.')
 return core
def stroke(p):
 p=p.convert("RGBA")
 a=p.getchannel("A")
 core=inset(a)
 out=Image.composite(p,Image.new('RGBA',p.size,(18,17,20,255)),core)
 out.putalpha(a)
 return out
if __name__=='__main__':
 src,dst=map(Path,sys.argv[1:])
 if dst.exists():raise SystemExit('Choose a new output file.')
 stroke(Image.open(src)).save(dst)
