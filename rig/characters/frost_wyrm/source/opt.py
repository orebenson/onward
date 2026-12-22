# Lossless recompression, keeps RGBA as the validator needs.
import pathlib
from PIL import Image
n=0
for p in pathlib.Path(__file__).resolve().parent.parent.glob('*/*.png'):
 if p.parent.name in('parts','close'):Image.open(p).convert('RGBA').save(p,optimize=True);n+=p.stat().st_size
print('bytes',n)
