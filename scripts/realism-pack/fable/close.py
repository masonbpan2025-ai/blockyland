"""A close sheet: each named texture as 2 x 2 blocks of its world pattern, lit as the page lights it.

  python3.10 scripts/realism-pack/fable/close.py <pack folder> <out.jpg> <name> ...
"""
import sys
from sheets import *

def close(pack, out, ns, px=192, per=5):
    cells = []
    for n in ns:
        col, w = pattern(pack, n); nrm, _ = pattern(pack, n, suffix='_n'); p = lit(col, nrm) if nrm.shape == col.shape else col[..., :3]
        if col.shape[2] == 4 and (col[..., 3] < .99).any(): p = over(np.dstack([p, col[..., 3]]), 16)
        s = area(p, w * px); s = np.tile(s, (-(-2 // w), -(-2 // w), 1))[:2 * px, :2 * px]; cells.append((n, s))
    rows = -(-len(cells) // per); im = Image.new('RGB', (per * (2 * px + 6), rows * (2 * px + 16)), (14, 14, 14)); d = ImageDraw.Draw(im)
    for i, (n, s) in enumerate(cells):
        x, y = i % per * (2 * px + 6), i // per * (2 * px + 16); im.paste(Image.fromarray(to8(s)), (x, y)); d.text((x + 2, y + 2 * px + 2), n, fill=(240, 240, 240))
    im.save(out, quality=92); print(out, im.size)

if __name__ == '__main__': close(sys.argv[1], sys.argv[2], sys.argv[3:])
