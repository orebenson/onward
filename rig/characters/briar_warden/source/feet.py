"""Draws both root feet: python characters/briar_warden/source/feet.py (from rig/). The other parts have no script.
Points are part pixels, 4 per unit. The sole is one level line that ends on the ground, y 190."""
from pathlib import Path
from PIL import Image, ImageDraw
W,H,K=268,248,4 # K: supersampling
INK,WOOD,DARK,GLOW,LEAF,MOSS='#130f20','#a75c3b','#61353a','#f2ae62','#286052','#67a03b'
SOLE=241 # centre of the 13 px outline, so the ink ends at 247.5
parts=Path(__file__).resolve().parents[1]/'parts'

def foot(name,left,right):
 """left and right are the outer toe tips. The inner toes are shorter, which keeps a gap between the feet."""
 im=Image.new('RGBA',(W*K,H*K));d=ImageDraw.Draw(im)
 fill=lambda pts,c:d.polygon([(x*K,y*K) for x,y in pts],c)
 def ink(pts,w=13):
  d.line([(x*K,y*K) for x,y in pts],INK,round(w*K))
  for x,y in pts:d.ellipse([(x-w/2)*K,(y-w/2)*K,(x+w/2)*K,(y+w/2)*K],INK)
 outline=[(99,24),(232,7),(197,136),(right-4,203),(right-10,SOLE),(left+4,SOLE),(left+31,171),(96,147)]
 fill(outline,WOOD)
 fill([(140,106),(200,98),(190,140),(right-20,198),(right-24,228),(82,228),(84,212),(112,170)],DARK)
 fill([(112,118),(125,114),(128,136),(104,172),(left+30,213),(left+48,180),(104,156)],GLOW)
 fill([(140,176),(148,204),(120,220)],GLOW)
 ink([(118,142),(109,172),(74,219),(74,SOLE)],9.5) # creases run down to the sole and split the toes
 ink([(168,144),(160,180),(177,221),(177,SOLE)],9.5)
 ink(outline+outline[:2])
 cuff=[(87,65),(220,53),(185,115),(140,104),(80,126)]
 fill(cuff,LEAF);fill([(96,80),(188,64),(156,92),(92,112)],MOSS);ink(cuff+cuff[:2])
 im.resize((W,H),Image.LANCZOS).save(parts/f'{name}.png',optimize=True)

foot('foot_near',2,238)
foot('foot_far',34,266)
