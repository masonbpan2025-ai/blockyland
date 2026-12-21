# A look at the baked hooks: first, middle and last frame of each (or every hook's frames at --every=N), labelled:  python3.10 hooksheet.py <hooksDir> <out.jpg> [name,name] [--every=N]
import sys, os, json
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1], sys.argv[2]; names = [a for a in sys.argv[3:] if not a.startswith('--')]; every = next((int(a[8:]) for a in sys.argv[3:] if a.startswith('--every=')), 0)
idx = json.load(open(os.path.join(d, 'index.json'), encoding='utf8'))['hooks']; hooks = [h for h in idx if not names or h['name'] in names[0].split(',')]
tiles = []
for h in hooks:
    fs = sorted(f for f in os.listdir(os.path.join(d, h['name'])) if f.endswith('.jpg')); n = len(fs)
    pick = list(range(0, n, every)) if every else sorted({0, n // 2, n - 1})
    for i in pick: tiles.append((os.path.join(d, h['name'], fs[i]), f"{h['name']} c{h['clip']} {h['from'] + i / 30:.2f}"))
W, H, C = 256, 144, 6; R = (len(tiles) + C - 1) // C
sheet = Image.new('RGB', (W * C, (H + 18) * R), (16, 16, 16)); dr = ImageDraw.Draw(sheet)
try: font = ImageFont.truetype('arial.ttf', 13)
except Exception: font = ImageFont.load_default()
for k, (f, lab) in enumerate(tiles):
    x, y = (k % C) * W, (k // C) * (H + 18); sheet.paste(Image.open(f).resize((W, H)), (x, y + 18)); dr.text((x + 4, y + 2), lab, fill=(255, 214, 90), font=font)
sheet.save(out, quality=85); print(out, len(tiles))
