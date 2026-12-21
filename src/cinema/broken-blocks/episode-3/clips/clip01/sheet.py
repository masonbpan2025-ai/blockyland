# a numbered contact sheet of the frames in a folder: python3.10 sheet.py <dir> <out.jpg> [cols] [width]
import sys, glob, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4; w = int(sys.argv[4]) if len(sys.argv) > 4 else 480
fs = sorted(glob.glob(os.path.join(d, 't*.png')), key=lambda f: float(os.path.basename(f)[1:-4]))
ims = [Image.open(f).convert('RGB') for f in fs]; h = int(w * ims[0].size[1] / ims[0].size[0]); rows = (len(ims) + cols - 1) // cols
S = Image.new('RGB', (cols * w, rows * h))
for i, (f, im) in enumerate(zip(fs, ims)):
    im = im.resize((w, h)); ImageDraw.Draw(im).text((8, 4), os.path.basename(f)[1:-4] + ' s', fill=(255, 235, 120)); S.paste(im, ((i % cols) * w, (i // cols) * h))
S.save(out, quality=82); print(len(ims), 'frames ->', out)
