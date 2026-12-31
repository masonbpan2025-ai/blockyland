"""Sheets to judge the packs by eye, and the colour table.

  python3.10 scripts/realism-pack/fable/sheets.py contact <pack folder> <out.jpg> [cell px]
  python3.10 scripts/realism-pack/fable/sheets.py tiled   <pack folder> <out.jpg> [cell px]     every texture 3 x 3
  python3.10 scripts/realism-pack/fable/sheets.py far     <pack folder> <out.jpg> <name> ...     48 x 48 blocks from above and at a slant
  python3.10 scripts/realism-pack/fable/sheets.py walls   <pack folder> <out.jpg> <name> ...     10 x 10 blocks at 16, 32 and 64 px a block
  python3.10 scripts/realism-pack/fable/sheets.py colours <pack folder> <out.json>               mean colour of each texture against the game's
"""
import glob, json, os, re, sys
import cv2
import numpy as np
from PIL import Image, ImageDraw
from lib import *

GRASS, LEAFC = (0x91, 0xbd, 0x59), (0x77, 0xab, 0x2f)
TINT = {'grass_block_top': GRASS, 'short_grass': GRASS, 'tall_grass_top': GRASS, 'tall_grass_bottom': GRASS, 'fern': GRASS, 'large_fern_top': GRASS, 'vine': LEAFC, 'spruce_leaves': (0x61, 0x99, 0x61), 'birch_leaves': (0x80, 0xa7, 0x55),
        **{k + '_leaves': LEAFC for k in ('oak', 'mangrove', 'jungle', 'acacia', 'dark_oak')}}

def block_dir(pack): return os.path.join(pack, 'assets', 'minecraft', 'textures', 'block')
def names(pack): return sorted(os.path.basename(f)[:-4] for f in glob.glob(os.path.join(block_dir(pack), '*.png')) if not re.search(r'_(n|s)\.png$', f))
def rgba(path):
    a = np.asarray(Image.open(path).convert('RGBA'), f32) / 255; return a
def tile(pack, name, tint=True):
    a = rgba(os.path.join(block_dir(pack), name + '.png'))
    if tint and name in TINT: a[..., :3] *= np.array(TINT[name], f32) / 255
    return a
def pattern(pack, name, tint=True, suffix=''):
    """The world pattern of a texture (its CTM tiles joined), or its one tile. Returns picture, blocks across."""
    d = os.path.join(pack, 'assets', 'minecraft', 'optifine', 'ctm', name); p = os.path.join(d, name + '.properties')
    if not os.path.exists(p) or 'method=repeat' not in open(p).read(): return (rgba(os.path.join(block_dir(pack), name + suffix + '.png')) if suffix else tile(pack, name, tint)), 1
    pr = dict(l.strip().split('=', 1) for l in open(p) if '=' in l); w = int(pr['width']); a, b = (int(v) for v in pr['tiles'].split('-'))
    ims = [rgba(os.path.join(d, f'{i}{suffix}.png')) for i in range(a, b + 1)]; s = ims[0].shape[0]; out = np.zeros((w * s, w * s, 4), f32)
    for i, im in enumerate(ims): out[i // w * s:(i // w + 1) * s, i % w * s:(i % w + 1) * s] = im
    if tint and name in TINT and not suffix: out[..., :3] *= np.array(TINT[name], f32) / 255
    return out, w
def over(a, cell=8):
    """Over a checker, so holes show."""
    h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w]; bg = np.where(((x // cell + y // cell) % 2)[..., None] == 0, .32, .42).astype(f32) * np.array([1, .9, 1], f32)
    return a[..., :3] * a[..., 3:] + bg * (1 - a[..., 3:])
def lit(col, n):
    """As the page lights it: colour times AO times a sun from the upper left."""
    v = n[..., :2] * 2 - 1; z = np.sqrt(np.clip(1 - (v ** 2).sum(2), 0, 1)); L = np.array([-.45, -.55, .7], f32); L /= np.linalg.norm(L)
    d = np.clip(v[..., 0] * L[0] + v[..., 1] * L[1] + z * L[2], 0, 1) / L[2]; return srgb(lin(col[..., :3]) * (n[..., 2] * (.45 + .55 * d))[..., None])
def area(a, size): return cv2.resize(a, (size, size), interpolation=cv2.INTER_AREA) if a.shape[0] > size else cv2.resize(a, (size, size), interpolation=cv2.INTER_NEAREST)
def save(rows, out, labels=None, pad=14):
    W = max(r.shape[1] for r in rows); im = Image.new('RGB', (W, sum(r.shape[0] + pad for r in rows)), (14, 14, 14)); d = ImageDraw.Draw(im); y = 0
    for i, r in enumerate(rows):
        im.paste(Image.fromarray(to8(r[..., :3])), (0, y)); y += r.shape[0]
        if labels: d.text((3, y + 1), labels[i], fill=(255, 255, 255))
        y += pad
    im.save(out, quality=92); print(out, im.size)

def contact(pack, out, cell=96, reps=1, per=16):
    ns = names(pack); per = per if reps == 1 else 10; c = cell * reps; rows = -(-len(ns) // per)
    im = Image.new('RGB', (per * (c + 4), rows * (c + 15)), (14, 14, 14)); d = ImageDraw.Draw(im)
    for i, n in enumerate(ns):
        a = area(tile(pack, n), cell); a = np.tile(a, (reps, reps, 1)); x, y = i % per * (c + 4), i // per * (c + 15)
        im.paste(Image.fromarray(to8(over(a))), (x, y)); d.text((x + 1, y + c + 1), n[:int(c / 5.6)], fill=(235, 235, 235))
    im.save(out, quality=90); print(out, im.size, len(ns), 'textures')

def far(pack, out, ns, blocks=48, px=8):
    rows, labels = [], []
    for n in ns:
        col, w = pattern(pack, n); nrm, _ = pattern(pack, n, suffix='_n'); p = lit(col, nrm) if nrm.shape == col.shape else col[..., :3]
        s = area(p, w * px); top = np.tile(s, (-(-blocks // w), -(-blocks // w), 1))[:blocks * px, :blocks * px]
        s2 = area(p, w * 32); big = np.tile(s2, (-(-blocks // w), -(-blocks // w), 1))[:blocks * 32, :blocks * 32]; H, W = 384, 900  # a slanted view: near blocks large, far blocks small
        M = cv2.getPerspectiveTransform(np.float32([[0, 0], [big.shape[1], 0], [big.shape[1], big.shape[0]], [0, big.shape[0]]]), np.float32([[W * .36, 0], [W * .64, 0], [W * 1.25, H], [-W * .25, H]]))
        ob = cv2.warpPerspective(big, M, (W, H), flags=cv2.INTER_AREA); top = np.pad(top, ((0, 0), (0, 12), (0, 0)))
        one = area(p, w * 64)[:384, :384]; one = np.pad(one, ((0, max(0, 384 - one.shape[0])), (0, max(0, 384 - one.shape[1]) + 12), (0, 0)), mode='wrap' if one.shape[0] >= 384 else 'constant')
        rows.append(np.hstack([top[:384], ob, np.pad(one[:384, :396], ((0, 0), (12, 0), (0, 0)))])); labels.append(f'{n}: {blocks} x {blocks} blocks from above ({px} px a block), lit | the same field at a slant | 64 px a block  (pattern {w} x {w})')
    save(rows, out, labels)

def walls(pack, out, ns):
    rows, labels = [], []
    for n in ns:
        col, w = pattern(pack, n); nrm, _ = pattern(pack, n, suffix='_n'); p = lit(col, nrm) if nrm.shape == col.shape else col[..., :3]; parts = []
        for px in (16, 32, 64):
            s = area(p, w * px); wall = np.tile(s, (-(-10 // w), -(-10 // w), 1))[:10 * px, :10 * px]; wall = cv2.resize(wall, (640 if px == 64 else 320 if px == 32 else 160, ) * 2, interpolation=cv2.INTER_NEAREST)
            parts.append(np.pad(wall, ((0, 640 - wall.shape[0]), (0, 10), (0, 0))))
        gm = np.tile(game_rgba(n)[..., :3], (3, 3, 1)); gm = cv2.resize(gm, (240, 240), interpolation=cv2.INTER_NEAREST)  # ours beside the game's own, for the layout
        parts.append(np.pad(gm, ((0, 400), (0, 0), (0, 0)))); rows.append(np.hstack(parts)); labels.append(f'{n}: a wall 10 x 10 blocks at 16, 32 and 64 px a block, lit | the game\'s own texture 3 x 3 (for the joints)')
    save(rows, out, labels)

# what a row of the colour table is measured against, when it is not the game's picture of the same name, and why
DRAWN_AS = {**{f'wheat_stage{i}': f'wheat_stage_{i}' for i in range(8)}, 'farmland': 'farmland_dry'}
WHY = {'smooth_red_sandstone': "the game's picture has a wrapped colour channel (175,79,126, a magenta); ours is the red sandstone top's colour",
       'hay_block': "not a Java texture name: a copy of hay_block_side, graded to that picture"}
def colours(pack, out):
    rows = []
    for n in names(pack):
        ref = DRAWN_AS.get(n, n)
        if not game_file(ref): continue
        a = tile(pack, n, False); m = a[..., 3] > .5; mine = srgb(lin(a[..., :3])[m].mean(0)) * 255; G = game_colour(ref) * 255; d = mine - G
        r = {'name': n, 'game': [round(float(v)) for v in G], 'ours': [round(float(v)) for v in mine], 'diff': [round(float(v), 1) for v in d], 'max': round(float(np.abs(d).max()), 1)}
        if ref != n: r['measured_against'] = ref; r['why'] = f"the game draws this block from its own {ref}.png; the pack files it under Java Edition's name"
        if n in WHY: r['why'] = WHY[n]
        if n.endswith('_carpet'): r['why'] = 'not a Java texture name (carpets are drawn from the wool): a copy of the wool, graded to the wool picture'
        rows.append(r)
    rows.sort(key=lambda r: -r['max']); json.dump(rows, open(out, 'w'), indent=0)
    print(len(rows), 'textures; mean |diff| %.2f; over 4: %d; over 8: %d' % (np.mean([r['max'] for r in rows]), sum(r['max'] > 4 for r in rows), sum(r['max'] > 8 for r in rows)))
    for r in rows[:25]: print(' ', r['name'], r['game'], r['ours'], r['diff'], r.get('why', '')[:60])

if __name__ == '__main__':
    mode, pack, out = sys.argv[1:4]; rest = sys.argv[4:]
    if mode == 'contact': contact(pack, out, int(rest[0]) if rest else 96)
    elif mode == 'tiled': contact(pack, out, int(rest[0]) if rest else 64, 3)
    elif mode == 'far': far(pack, out, rest)
    elif mode == 'walls': walls(pack, out, rest)
    elif mode == 'colours': colours(pack, out)
