"""Contact sheets of Poly Haven thumbnails, to choose source materials by eye.

  python3.10 scripts/realism-pack/fable/thumbs.py <catalogue.json> <out folder> <sheet name> <category> [more categories] [--not=cat,cat]
"""
import io, json, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw

cat_file, out, sheet = sys.argv[1:4]
cats = [a for a in sys.argv[4:] if not a.startswith('--')]
excl = next((a[6:].split(',') for a in sys.argv if a.startswith('--not=')), [])
ids = next((a[6:].split(',') for a in sys.argv if a.startswith('--ids=')), None)
d = json.load(open(cat_file, encoding='utf8'))
names = ids or sorted(k for k, v in d.items() if any(c in v['categories'] for c in cats) and not any(e in v['categories'] for e in excl))
cache = os.path.join(out, 'thumbs'); os.makedirs(cache, exist_ok=True)

def get(k):
    f = os.path.join(cache, k + '.png')
    if not os.path.exists(f):
        req = urllib.request.Request(f'https://cdn.polyhaven.com/asset_img/thumbs/{k}.png?width=256&height=256', headers={'User-Agent': 'texture-pack-builder/1.0'})
        try: open(f, 'wb').write(urllib.request.urlopen(req, timeout=60).read())
        except Exception as e: print('no thumb', k, e); return None
    return f

with ThreadPoolExecutor(6) as ex: files = list(ex.map(get, names))
S, COLS = 200, 8
rows = -(-len(names) // COLS)
im = Image.new('RGB', (COLS * S, rows * (S + 16)), (20, 20, 20)); dr = ImageDraw.Draw(im)
for i, (k, f) in enumerate(zip(names, files)):
    x, y = i % COLS * S, i // COLS * (S + 16)
    if f:
        t = Image.open(f).convert('RGBA'); bg = Image.new('RGBA', t.size, (20, 20, 20, 255)); bg.alpha_composite(t); im.paste(bg.convert('RGB').resize((S, S), Image.Resampling.LANCZOS), (x, y))
    dr.text((x + 2, y + S + 2), f"{k[:26]} {d[k]['dimensions'][0] / 1000:g}m", fill=(255, 255, 255))
im.save(os.path.join(out, sheet + '.jpg'), quality=88)
print(sheet, len(names), im.size)
