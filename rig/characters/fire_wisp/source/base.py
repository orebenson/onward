"""Draws the level underside: python characters/fire_wisp/source/base.py (from rig/). The other parts have no script.
The core is a circle that turns, so a cut into it would tilt. This part sits behind it, never turns and fills in the
corners under it down to the core's own lowest point, y 172, which keeps the hover height."""
from pathlib import Path
from PIL import Image, ImageDraw
W,H,K=92,34,16 # logical units; saved at 4 px per unit
RIM='#ff9926' # the core's rim, so the two read as one body
CORE,CORNER,FLAT=48,10,28 # core radius, corner radius, half the level span
im=Image.new('RGBA',(W*K,H*K));d=ImageDraw.Draw(im)
# Circles swept from the core to each corner: their sides leave the core on its tangent, without a notch.
for i in range(401):
 q=i/400;r=CORE+(CORNER-CORE)*q;y=H-CORE+(CORE-CORNER)*q
 for x in (W/2-FLAT*q,W/2+FLAT*q):d.ellipse([(x-r)*K,(y-r)*K,(x+r)*K-1,(y+r)*K-1],RIM)
d.rectangle([(W/2-FLAT)*K,(H-CORNER)*K,(W/2+FLAT)*K,H*K-1],RIM)
im.resize((W*4,H*4),Image.LANCZOS).save(Path(__file__).resolve().parents[1]/'parts'/'base.png',optimize=True)
