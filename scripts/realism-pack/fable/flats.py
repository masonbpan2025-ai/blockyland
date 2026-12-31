"""A sheet of flat previews (the 1k colour maps) of Poly Haven candidates: flats.py <out.jpg> <id> ..."""
import glob, json, os, sys
from PIL import Image, ImageDraw
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
SRC = os.path.join(ROOT, 'outputs', 'texture-packs', 'fable', 'sources')
cat = json.load(open(os.path.join(SRC, 'polyhaven-textures.json'), encoding='utf8'))
out, ids = sys.argv[1], sys.argv[2:]
S, COLS = 256, 6
im = Image.new('RGB', (COLS * S, -(-len(ids) // COLS) * (S + 14)), (20, 20, 20)); dr = ImageDraw.Draw(im)
for i, k in enumerate(ids):
    f = glob.glob(os.path.join(SRC, 'polyhaven', k, 'Diffuse_1k.*')); x, y = i % COLS * S, i // COLS * (S + 14)
    if f: im.paste(Image.open(f[0]).convert('RGB').resize((S, S), Image.Resampling.LANCZOS), (x, y))
    dr.text((x + 2, y + S + 1), f"{k[:30]} {cat[k]['dimensions'][0] / 1000:g}m", fill=(255, 255, 255))
im.save(out, quality=85); print(out, im.size)
