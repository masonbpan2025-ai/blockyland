"""CC0 source materials for the pack, cached under outputs/texture-packs/fable/sources/.

  python3.10 scripts/realism-pack/fable/fetch.py ph <res> <map,map> <id> [<id> ...]     Poly Haven (polyhaven.com, CC0)
  python3.10 scripts/realism-pack/fable/fetch.py acg <res> <id> [<id> ...]               ambientCG (ambientcg.com, CC0)

res: 1k, 2k, 4k. Poly Haven maps: Diffuse, Displacement, AO, Rough, nor_gl ... (jpg, Displacement as png when small).
Every file fetched is written down in sources/manifest.json: asset, page, file URL, licence.
"""
import io, json, os, sys, urllib.request, zipfile
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
SRC = os.path.join(ROOT, 'outputs', 'texture-packs', 'fable', 'sources')
UA = {'User-Agent': 'texture-pack-builder/1.0'}
MANIFEST = os.path.join(SRC, 'manifest.json')

def get(url, timeout=300):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout).read()

def note(entries):
    m = json.load(open(MANIFEST, encoding='utf8')) if os.path.exists(MANIFEST) else {}
    m.update(entries); json.dump(m, open(MANIFEST, 'w', encoding='utf8'), indent=1, sort_keys=True)

def polyhaven(asset, res, maps):
    d = os.path.join(SRC, 'polyhaven', asset); os.makedirs(d, exist_ok=True); out = {}
    want = [(m, os.path.join(d, f'{m}_{res}')) for m in maps]
    if all(os.path.exists(p + '.jpg') or os.path.exists(p + '.png') for _, p in want): return {}
    files = json.loads(get(f'https://api.polyhaven.com/files/{asset}'))
    for m, p in want:
        if os.path.exists(p + '.jpg') or os.path.exists(p + '.png'): continue
        if m not in files or res not in files[m]: print('  no', asset, m, res); continue
        f = files[m][res]; ext = 'png' if m == 'Displacement' and f.get('png', {}).get('size', 1e9) < 30e6 else 'jpg'
        url = f[ext]['url']; open(f'{p}.{ext}', 'wb').write(get(url))
        out[f'polyhaven/{asset}/{m}_{res}.{ext}'] = {'asset': asset, 'source': 'Poly Haven', 'page': f'https://polyhaven.com/a/{asset}', 'url': url, 'license': 'CC0 1.0 (https://polyhaven.com/license)'}
    print('ph', asset, res, list(maps)); return out

def ambientcg(asset, res):
    d = os.path.join(SRC, 'ambientcg', asset); tag = f'{asset}_{res.upper()}-JPG'
    if os.path.exists(os.path.join(d, tag + '.done')): return {}
    os.makedirs(d, exist_ok=True); url = f'https://ambientcg.com/get?file={tag}.zip'
    z = zipfile.ZipFile(io.BytesIO(get(url, 600))); out = {}
    for n in z.namelist():
        base = os.path.basename(n)
        if not base.lower().endswith(('.jpg', '.png')) or '/' in n.strip('/') and os.path.dirname(n): continue
        open(os.path.join(d, base), 'wb').write(z.read(n))
        out[f'ambientcg/{asset}/{base}'] = {'asset': asset, 'source': 'ambientCG', 'page': f'https://ambientcg.com/view?id={asset}', 'url': url, 'license': 'CC0 1.0 (https://docs.ambientcg.com/license/)'}
    open(os.path.join(d, tag + '.done'), 'w').write('ok'); print('acg', asset, res, len(out)); return out

if __name__ == '__main__':
    kind, res = sys.argv[1:3]
    def one(a):
        try: return polyhaven(a, res, maps) if kind == 'ph' else ambientcg(a, res)
        except Exception as e: print('FAILED', a, e); return {}
    if kind == 'ph': maps, ids = sys.argv[3].split(','), sys.argv[4:]
    else: ids = sys.argv[3:]
    got = {}
    with ThreadPoolExecutor(4) as ex:
        for r in ex.map(one, ids): got.update(r)
    note(got); print('fetched', len(got), 'files')
