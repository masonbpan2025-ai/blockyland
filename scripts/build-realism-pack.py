"""The game's own copy of the Blockyland Realism pack (Fable 5.2's build, the user's choice of 2026-12-22), 128 px a block.

  python3.10 scripts/build-realism-pack.py [--from=outputs/texture-packs/fable/realism-fable-128x]

It writes public/assets/packs/realism_128x/*.webp and src/realism128xManifest.js. Only colour pictures: the game samples
no normal or height maps. The pack is grey where Minecraft tints by biome; the game multiplies a tint of its own into those
blocks, so the plains colour the pack was made for goes in here and the game's tint comes out again. A grass block's side
gets its green fringe here, since the game draws one picture there.
"""
import os, sys
import numpy as np
from PIL import Image

SRC = next((a[7:] for a in sys.argv if a.startswith('--from=')), 'outputs/texture-packs/fable/realism-fable-128x')
BLOCK = os.path.join(SRC, 'assets', 'minecraft', 'textures', 'block')
OUT, KNOWN = 'public/assets/packs/realism_128x', 'public/assets/packs/faithful_64x'
GRASS, LEAF = (0x91, 0xbd, 0x59), (0x77, 0xab, 0x2f)
# picture -> (the colour the pack expects, the tint the game multiplies in: src/vegetationRendering.js, src/mesher.js)
TINT = {n: (GRASS, (.48, .74, .31)) for n in ('grass_block_top', 'short_grass', 'tall_grass_top', 'tall_grass_bottom', 'fern', 'large_fern_top', 'large_fern_bottom')}
TINT.update({n: (LEAF, (.35, .65, .22)) for n in ('oak_leaves', 'jungle_leaves', 'acacia_leaves', 'dark_oak_leaves', 'mangrove_leaves', 'vine')})
TINT.update({'birch_leaves': ((0x80, 0xa7, 0x55), (.48, .65, .3)), 'spruce_leaves': ((0x61, 0x99, 0x61), (.32, .5, .35))})
# the pack's panes are all but clear, which the game's alpha test drops; quartz.png is the item here, not the block
SKIP = lambda n: n.endswith('stained_glass') or n in ('tinted_glass', 'quartz', 'grass_block_side_overlay')

linear = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
read = lambda n: np.asarray(Image.open(os.path.join(BLOCK, n + '.png')).convert('RGBA'), np.float64) / 255

def main():
    os.makedirs(OUT, exist_ok=True); names, total = [], 0
    for f in sorted(os.listdir(BLOCK)):
        n = f[:-4]
        if not f.endswith('.png') or n.endswith(('_n', '_s')) or SKIP(n) or not os.path.exists(os.path.join(KNOWN, f)): continue
        a = read(n); rgb = a[..., :3]
        if n in TINT: want, own = TINT[n]; rgb = srgb(np.clip(linear(rgb * np.array(want) / 255) / np.array(own), 0, 1))
        if n == 'grass_block_side': o = read('grass_block_side_overlay'); k = o[..., 3:]; rgb = rgb * (1 - k) + o[..., :3] * np.array(GRASS) / 255 * k
        im = Image.fromarray((np.dstack([rgb, a[..., 3]]) * 255 + .5).astype('uint8'))
        if a[..., 3].min() == 1: im = im.convert('RGB')
        p = os.path.join(OUT, n + '.webp'); im.save(p, 'WEBP', quality=95, method=4); names.append(f); total += os.path.getsize(p)
    with open('src/realism128xManifest.js', 'w', encoding='utf8', newline='\n') as m:
        m.write('// Written by scripts/build-realism-pack.py: the block textures of public/assets/packs/realism_128x (.webp files).\nexport const REALISM_128X_FILES = [\n' + ''.join(f"  '{f}',\n" for f in names) + '];\n')
    print(f'{len(names)} textures, {total / 1e6:.1f} MB')

if __name__ == '__main__': main()
