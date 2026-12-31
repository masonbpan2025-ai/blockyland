"""A quick look at recipes while they are written: one row a texture.

  python3.10 scripts/realism-pack/fable/look.py <out.jpg> <name> [<name> ...]

Columns: the one-block tile 3 x 3 | the pattern (twice across, so its wrap shows) | a 1:1 crop of the pattern, lit from
the upper left through its normals and AO | 32 x 32 blocks from far above (8 px a block), lit.
"""
import sys
import numpy as np
from PIL import Image, ImageDraw
from lib import *
import pack; pack.load_recipes()

def lit(col, rel, light=(-.45, -.55, .7)):
    """As the page lights it: the colour times the AO, times a sun from the upper left on the normal plus sky light."""
    n = rel[..., :2] * 2 - 1; z = np.sqrt(np.clip(1 - (n ** 2).sum(2), 0, 1)); L = np.array(light, f32); L /= np.linalg.norm(L)
    d = np.clip(n[..., 0] * L[0] + n[..., 1] * L[1] + z * L[2], 0, 1) / L[2]
    return srgb(lin(col) * (rel[..., 2] * (.45 + .55 * d))[..., None])

def row(name, W=448):
    r = RECIPES[name]; one = r['fn'](1, r['seed'], **r['kw']); N = r['ctm']
    pat = r['fn'](N, r['seed'], **r['kw']) if N else one; S = pat.col.shape[1]
    def rgba(t, c):
        if t.alpha is None: return c
        bg = np.array([.45, .2, .45], f32); return c * t.alpha[..., None] + bg * (1 - t.alpha[..., None])
    a = np.tile(rgba(one, one.col), (3, 3, 1)); a = resize(a, W, False)
    b = np.tile(rgba(pat, pat.col), (2, 2, 1)); b = resize(b, W, False)
    rel = relief(pat.h, pat.depth, wrap=pat.wrap, strength=pat.strength, ao=pat.ao)
    c0 = (S - W) // 2 if S > W else 0; c = rgba(pat, lit(pat.col, rel))[c0:c0 + W, c0:c0 + W]
    if c.shape[0] < W: c = resize(c, W, False)
    reps = max(1, 32 // max(N, 1)); px = 8 * max(N, 1)
    small_c, small_a, small_r = reduce_tex(pat.col, pat.alpha, rel, (px, px), pat.wrap)
    far = np.tile(lit(small_c, small_r), (reps, reps, 1)); far = resize(far, W, False) if far.shape[0] != W else far
    # 64 px a block, as the structure page draws it today: 6 blocks
    px2 = 64 * max(N, 1); m_c, m_a, m_r = reduce_tex(pat.col, pat.alpha, rel, (px2, px2), pat.wrap); mid = np.tile(lit(m_c, m_r), (-(-7 // max(N, 1)), -(-7 // max(N, 1)), 1))[:W, :W]
    return np.hstack([a, b, c, mid, far])

if __name__ == '__main__':
    out, names = sys.argv[1], sys.argv[2:]; rows = []
    for n in names:
        try: rows.append((n, row(n)))
        except Exception as e:
            import traceback; traceback.print_exc(); print('FAILED', n, e)
    W = rows[0][1].shape[1]; im = Image.new('RGB', (W, sum(r.shape[0] + 14 for _, r in rows)), (15, 15, 15)); d = ImageDraw.Draw(im); y = 0
    for n, r in rows:
        im.paste(Image.fromarray(to8(r)), (0, y)); d.text((3, y + r.shape[0] + 1), f'{n}: tile 3x3 | pattern {RECIPES[n]["ctm"] or 1}x, twice | 1:1 lit | 64 px a block, lit | 32x32 blocks from above, lit', fill=(255, 255, 255)); y += r.shape[0] + 14
    im.save(out, quality=90); print(out, im.size)
