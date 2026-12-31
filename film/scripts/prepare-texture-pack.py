"""An unpacked realistic resource pack (OptiFine connected textures, LabPBR relief maps) made ready for a film's structure page.

  python3.10 film/scripts/prepare-texture-pack.py <unpacked pack> <tiles.json> <out folder> --title="Optimum Realism 64x"

tiles.json: the block textures the page's world draws (build-inspectors.mjs --only=structure --tiles=<file>). Then
  node film/scripts/build-inspectors.mjs <film> --out=<folder> --only=structure --pack=<out folder>
What it writes is read by src/cinema/texturePackSwitch.js. The pack stays its maker's: keep it and the output in outputs/,
never under public/ or in git.
"""
import json, os, re, sys
import numpy as np
from PIL import Image

src, used, out = sys.argv[1:4]
title = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--title=')), 'Resource pack')
MC = os.path.join(src, 'assets', 'minecraft'); BLOCK = os.path.join(MC, 'textures', 'block'); CTM = os.path.join(MC, 'optifine', 'ctm')
os.makedirs(out, exist_ok=True)

# this project's names for textures the pack files under the game's
ALIAS = {'wheat_stage_7': 'wheat_stage7', 'farmland_dry': 'farmland', 'hay_block': 'hay_block_side', 'mangrove_roots': 'mangrove_roots_side', 'stripped_mangrove_wood': 'stripped_mangrove_log',
         'sandstone_bottom': 'sandstone_top', 'smooth_sandstone': 'sandstone_top', 'waxed_weathered_copper': 'weathered_copper'}
QUARTZ = {'smooth_quartz', 'quartz', 'quartz_block', 'quartz_block_top', 'quartz_block_side', 'quartz_block_bottom'}
# drawn on models of the pack's own, whose pictures are laid out for those models: ours stay
SKIP = re.compile(r'lantern|torch|chest|campfire|beacon|flower_pot|potted|sea_pickle|banner|redstone|fire|water|cauldron_(top|bottom)|glazed')
# seen on whole faces of blocks and without a direction of their own: drawn as patterns in the world, with relief
FULL = re.compile(r'^(stone|snow|sand|red_sand|dirt|coarse_dirt|gravel|mud|packed_mud|clay|granite|andesite|diorite|tuff|netherrack|obsidian|packed_ice|blue_ice|grass_block_(top|side)|dirt_path_top|farmland_dry|podzol_top|moss_block|'
                  r'(mossy_)?cobblestone|cobbled_deepslate|smooth_stone|polished_\w+|deepslate\w*|(mossy_|cracked_)?stone_bricks|bricks|\w*sandstone\w*|\w+_planks|\w+_wool|\w+_carpet|\w+_concrete|(\w+_)?terracotta|smooth_quartz|quartz|quartz_block\w*|gold_block|iron_block|waxed_\w+)$')
SRGB_GRASS, SRGB_LEAF = (0x91, 0xbd, 0x59), (0x77, 0xab, 0x2f)  # the game's plains colours, which the pack expects over its grey plants
PLAINS = {'grass_block_top': SRGB_GRASS, 'short_grass': SRGB_GRASS, 'tall_grass_top': SRGB_GRASS, 'tall_grass_bottom': SRGB_GRASS, 'oak_leaves': SRGB_LEAF, 'mangrove_leaves': SRGB_LEAF, 'jungle_leaves': SRGB_LEAF, 'acacia_leaves': SRGB_LEAF, 'dark_oak_leaves': SRGB_LEAF, 'spruce_leaves': (0x61, 0x99, 0x61), 'birch_leaves': (0x80, 0xa7, 0x55), 'vine': SRGB_LEAF}
# the colours our mesher multiplies in (src/vegetationRendering.js, src/mesher.js): divided out again
OURS = {'grass_block_top': (.48, .74, .31), 'short_grass': (.48, .74, .31), 'tall_grass_top': (.48, .74, .31), 'tall_grass_bottom': (.48, .74, .31), 'fern': (.48, .74, .31), 'birch_leaves': (.48, .65, .3), 'spruce_leaves': (.32, .5, .35),
        **{k: (.35, .65, .22) for k in ('oak_leaves', 'mangrove_leaves', 'jungle_leaves', 'acacia_leaves', 'dark_oak_leaves', 'vine')}}

lin = lambda s: np.where(s <= .04045, s / 12.92, ((s + .055) / 1.055) ** 2.4)
srgb = lambda l: np.where(l <= .0031308, l * 12.92, 1.055 * np.clip(l, 1e-9, None) ** (1 / 2.4) - .055)

def load(p, size=64):
    i = Image.open(p).convert('RGBA'); w = min(i.size); i = i.crop((0, 0, w, w))
    if i.width != size: i = i.resize((size, size), Image.Resampling.LANCZOS)
    return np.asarray(i, float) / 255

def props(name):
    f = os.path.join(CTM, name, name + '.properties')
    return dict(l.strip().split('=', 1) for l in open(f, encoding='utf8') if '=' in l and not l.lstrip().startswith(('#', '/'))) if os.path.exists(f) else {}

def pattern(name):
    """[the pictures' paths], w, h: the pack's repeating pattern for a texture, or its one picture."""
    p = props(name); one = os.path.join(BLOCK, name + '.png')
    if p.get('method') != 'repeat': return ([one], 1, 1) if os.path.exists(one) else None
    files = []
    for t in p['tiles'].split():
        m = re.fullmatch(r'(\d+)(?:-(\d+))?', t)
        if m: files += [os.path.join(CTM, name, f'{n}.png') for n in range(int(m[1]), int(m[2] or m[1]) + 1)]
        else: files.append(os.path.join(MC, t + '.png'))
    w, h = int(p['width']), int(p['height'])
    return (files, w, h) if len(files) == w * h and all(map(os.path.exists, files)) else ([one], 1, 1)

def fixed(kind, name):
    f = os.path.join(MC, 'optifine', 'colormap', 'blocks', kind, name + '.properties')
    m = os.path.exists(f) and re.search(r'color=([0-9a-fA-F]{6})', open(f, encoding='utf8').read())
    return tuple(int(m[1][k:k + 2], 16) for k in (0, 2, 4)) if m else None

def source(n):
    """What the pack has for our texture n: (paths, w, h, a colour to multiply in or None), or None."""
    if n in QUARTZ: q = os.path.join(CTM, 'quartz_block_side', '1.png'); return ([q], 1, 1, None) if os.path.exists(q) else None
    if n.endswith('_carpet'): n = n[:-7] + '_wool'
    if n == 'chiseled_sandstone': return [os.path.join(CTM, n, '1.png')], 1, 1, None
    if n.endswith('_concrete'): r = pattern('concrete'); r = ([os.path.join(CTM, 'concrete', f'{k}.png') for k in range(1, 5)], 2, 2); return (*r, fixed('concrete', n))
    if n.endswith('terracotta'): r = pattern('white_terracotta'); return (*r, fixed('terracotta', n)) if r else None
    r = pattern(ALIAS.get(n, n))
    return (*r, PLAINS.get(n)) if r else None

def picture(n, path, tint):
    a = load(path); rgb = a[..., :3]
    if tint: rgb = rgb * (np.array(tint) / 255)
    if tint and n.endswith('_leaves'):  # the pack's leaves are pink, for a shader's light: on our cubes they came out brown. Their light and shade kept, their mean colour the game's leaf green
        m = rgb[a[..., 3] > .4].mean(0); w = np.array([.2126, .7152, .0722]); g = np.array(tint) / 255; rgb = np.clip(rgb * (g * (m @ w) / (g @ w)) / m, 0, 1)
    if n in OURS: rgb = srgb(np.clip(lin(rgb) / np.array(OURS[n]), 0, 1))
    np_ = path[:-4] + '_n.png'
    rel = load(np_) if os.path.exists(np_) else np.dstack([np.full((64, 64), .5), np.full((64, 64), .5), np.ones((64, 64)), np.ones((64, 64))])
    return rgb, a[..., 3], rel

tiles, tile_img, layers, colour, relief, kept, key = [], [], [], [], [], [], {}
for f in sorted(json.load(open(used))):
    n = f[:-4]; s = None if SKIP.search(n) else source(n)
    if not s: kept.append(n); continue
    paths, w, h, tint = s
    pics = [picture(n, p, tint) for p in paths]
    if FULL.match(n):
        k = (tuple(paths), tint, OURS.get(n))
        if k in key: layers[key[k]]['names'].append(f); continue
        C = np.ones((h * 64, w * 64, 3)); R = np.ones((h * 64, w * 64, 3))
        for i, (rgb, _, rel) in enumerate(pics): y, x = i // w * 64, i % w * 64; C[y:y + 64, x:x + 64] = rgb; R[y:y + 64, x:x + 64] = rel[..., :3]
        big = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('uint8')).resize((256, 256), Image.Resampling.NEAREST if w * h in (1, 4, 16) and w == h else Image.Resampling.LANCZOS)
        key[k] = len(layers); layers.append({'names': [f], 'w': w, 'h': h}); colour.append(big(C)); relief.append(big(R)); continue
    rgb, al, rel = pics[0]; rgb = rgb * rel[..., 2:3] if al.min() > .9 else rgb
    if n.endswith('_leaves'):  # the pack's leaves are sprigs on a bushy model; on our cubes several, the lower ones in shade, fill the face
        acc, cov = np.zeros((64, 64, 3)), np.zeros((64, 64))
        for d, (r, dy, dx) in enumerate([(0, 0, 0), (1, 32, 32), (2, 11, 40), (3, 45, 13), (0, 32, 0), (2, 0, 32), (1, 20, 20), (3, 50, 50)]):
            c = np.roll(np.rot90(rgb, r), (dy, dx), (0, 1)) * max(.45, 1 - .09 * d); a = (np.roll(np.rot90(al, r), (dy, dx), (0, 1)) > .4) & (cov < .5)
            acc[a] = c[a]; cov[a] = 1
        rgb, al = acc, cov
    if n.startswith('wheat'):  # a few stalks, which the pack's own model repeats across the block: four copies side by side, two mirrored
        acc, cov = rgb.copy(), al > .3
        for d, (flip, dx) in enumerate([(1, 7), (0, 23), (1, 41)]):
            c, a = (np.roll(v[:, ::-1] if flip else v, dx, 1) for v in (rgb, al)); m = (a > .3) & ~cov; acc[m] = c[m] * (.9 - .08 * d); cov |= m
        rgb, al = acc, cov.astype(float)
    tiles.append(f); tile_img.append(Image.fromarray((np.clip(np.dstack([rgb, al]), 0, 1) * 255 + .5).astype('uint8')))

COLS = 8
def sheet(ims, s, mode):
    im = Image.new(mode, (COLS * s, -(-len(ims) // COLS) * s))
    for i, p in enumerate(ims): im.paste(p, (i % COLS * s, i // COLS * s))
    return im
sheet(tile_img, 64, 'RGBA').save(os.path.join(out, 'tiles.png')); sheet(colour, 256, 'RGB').save(os.path.join(out, 'color.png')); sheet(relief, 256, 'RGB').save(os.path.join(out, 'relief.png'))
json.dump({'title': title, 'columns': COLS, 'tiles': tiles, 'layers': layers}, open(os.path.join(out, 'pack.json'), 'w'), indent=1)
print(f'{len(tiles)} plain tiles, {len(layers)} patterns for {sum(len(l["names"]) for l in layers)} textures; {len(kept)} stay ours: {" ".join(kept)}')
