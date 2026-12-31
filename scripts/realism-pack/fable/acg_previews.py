"""A sheet of ambientCG previews: acg_previews.py <out.jpg> <id> ...  (thumbnails cached under sources/pick/acg)"""
import io, json, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
cache = os.path.join(ROOT, 'outputs', 'texture-packs', 'fable', 'sources', 'pick', 'acg'); os.makedirs(cache, exist_ok=True)
UA = {'User-Agent': 'texture-pack-builder/1.0'}
out, ids = sys.argv[1], sys.argv[2:]
def get(k):
    f = os.path.join(cache, k + '.jpg')
    if os.path.exists(f): return f
    try:
        d = json.loads(urllib.request.urlopen(urllib.request.Request(f'https://ambientcg.com/api/v2/full_json?id={k}&include=previewData,dimensionsData', headers=UA), timeout=60).read())
        a = d['foundAssets'][0]; p = a['previewImage']; url = p.get('512-JPG-242424') or p.get('256-JPG-242424') or next(iter(p.values()))
        open(f, 'wb').write(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read())
        json.dump({k2: a.get(k2) for k2 in ('dimensionX', 'dimensionY', 'creationMethodName', 'displayName')}, open(f[:-4] + '.json', 'w'))
        return f
    except Exception as e: print('no preview', k, e); return None
with ThreadPoolExecutor(4) as ex: files = list(ex.map(get, ids))
S, COLS = 256, 6
im = Image.new('RGB', (COLS * S, -(-len(ids) // COLS) * (S + 14)), (20, 20, 20)); dr = ImageDraw.Draw(im)
for i, (k, f) in enumerate(zip(ids, files)):
    x, y = i % COLS * S, i // COLS * (S + 14)
    if f:
        im.paste(Image.open(f).convert('RGB').resize((S, S), Image.Resampling.LANCZOS), (x, y))
        j = json.load(open(f[:-4] + '.json')) if os.path.exists(f[:-4] + '.json') else {}
        dr.text((x + 2, y + S + 1), f"{k} {j.get('dimensionX')}x{j.get('dimensionY')}cm", fill=(255, 255, 255))
im.save(out, quality=85); print(out, im.size)
