"""Structure-page stills side by side: the game's own textures, a reference pack, this pack.

  python3.10 scripts/realism-pack/fable/compare.py <stills of the reference> <stills of this pack> <out folder> [id ...]

The stills are those film/scripts/shoot-structure-pack.mjs writes (<id>-ours.png, <id>-pack.png).
"""
import glob, os, sys
from PIL import Image, ImageDraw

ref, mine, out = sys.argv[1:4]; ids = sys.argv[4:] or sorted(os.path.basename(f)[:-9] for f in glob.glob(os.path.join(mine, '*-pack.png')))
os.makedirs(out, exist_ok=True)
for i in ids:
    parts = [(os.path.join(mine, i + '-ours.png'), "the game's own"), (os.path.join(ref, i + '-pack.png'), 'reference pack'), (os.path.join(mine, i + '-pack.png'), 'this pack')]
    ims = [(Image.open(p).convert('RGB'), t) for p, t in parts if os.path.exists(p)]
    if not ims: continue
    w, h = ims[0][0].size; sheet = Image.new('RGB', (len(ims) * (w + 6), h + 22), (14, 14, 14)); d = ImageDraw.Draw(sheet)
    for k, (im, t) in enumerate(ims): sheet.paste(im.resize((w, h)), (k * (w + 6), 22)); d.text((k * (w + 6) + 6, 5), f'{i}: {t}', fill=(240, 240, 240))
    sheet.save(os.path.join(out, f'compare-{i}.jpg'), quality=90)
print(len(ids), 'sheets in', out)
