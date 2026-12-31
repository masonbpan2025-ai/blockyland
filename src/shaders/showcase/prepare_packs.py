"""The texture packs made ready for the showcase: only the textures its scenes draw, each at the pack's own size.

  python3.10 src/shaders/showcase/prepare_packs.py <scene-tiles.json> <data folder> [--only=fable-128,...]

It reads outputs/texture-packs/<tag>/realism-<tag>-<n>x/ (128, 256, 512) and outputs/references/optimum-realism/pack
(64), and writes, for the page to load by script tags when a pack is chosen:
  <data>/<tag>-<n>/<texture>.js      one file a texture: every tile of its pattern as three pictures (see below)
  <data>/optimum-realism-64.js       Optimum Realism in ONE file: delete it and the page works without it
  <data>/packs.js                    which packs are there
A tile's pictures: the colour; (normal x, normal y, shade in the cracks); (height, smoothness, F0), or the glow in place of
F0 where the pack has any. Optimum Realism forbids redistribution: its file stays under outputs/.
"""
import base64, io, json, os, re, sys, time
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageFile
ImageFile.MAXBLOCK = 1 << 23  # room for a whole picture: PIL's optimised JPEG needs it

SRGB_GRASS, SRGB_LEAF = (0x91, 0xbd, 0x59), (0x77, 0xab, 0x2f)  # the game's plains colours, which a pack expects over its grey plants
# texture -> (the colour multiplied in, which of the mesher's own tints the page takes out again: packMaterial.js TINTS)
TINT = {n: (SRGB_GRASS, 1) for n in ('grass_block_top', 'short_grass', 'tall_grass_top', 'tall_grass_bottom', 'fern', 'large_fern_top', 'large_fern_bottom')}
TINT.update({n: (SRGB_LEAF, 2) for n in ('oak_leaves', 'jungle_leaves', 'acacia_leaves', 'dark_oak_leaves', 'mangrove_leaves', 'vine')})
TINT.update({'birch_leaves': ((0x80, 0xa7, 0x55), 3), 'spruce_leaves': ((0x61, 0x99, 0x61), 4)})
ALIAS = {'wheat_stage_7': 'wheat_stage7', 'farmland_dry': 'farmland', 'hay_block': 'hay_block_side', 'smooth_sandstone': 'sandstone_top', 'cactus_bottom': 'cactus_bottom', 'stone_brick': 'stone_bricks'}
# seen on whole faces and laid out by the world's own axes, so a pattern runs on from block to block
FULL = re.compile(r'^(stone|snow|sand|red_sand|dirt|coarse_dirt|gravel|clay|andesite|\w*ice|grass_block_(top|side)|dirt_path_top|farmland_dry|podzol_(top|side)|moss_block|(mossy_)?cobblestone|cobbled_deepslate|'
                  r'smooth_stone|polished_\w+|deepslate|deepslate_(top|bricks|tiles)|cracked_\w+|(mossy_)?stone_bricks|stone_brick|bricks|(cut_|smooth_)?sandstone(_top|_bottom)?|\w+_planks|\w+_log|\w+_terracotta|'
                  r'\w+_wool|\w+_concrete|granite|diorite|tuff|calcite|packed_mud|mud|mud_bricks|netherrack|obsidian|quartz_block(_side)?|red_sandstone(_top)?)$')
SPRITE = re.compile(r'^(short_grass|tall_grass_(top|bottom)|(large_)?fern(_top|_bottom)?|\w+_tulip|allium|azure_bluet|blue_orchid|lily_of_the_valley|dead_bush|poppy|dandelion|cornflower|oxeye_daisy|wheat_stage_\d|sugar_cane|lily_pad)$')
# drawn on models of the pack's own, whose pictures are laid out for those models: the game's stay
SKIP = re.compile(r'lantern$|torch|chest|campfire|water|lava|fire$|stained_glass|tinted_glass|^quartz$|banner')
WORLD, IS_SPRITE, GLOWS = 1, 2, 4

def square(path, size):
    """A picture as size x size RGBA 0-1 (an animated strip: its first frame). None when it is another size than the pack says."""
    i = Image.open(path).convert('RGBA'); w = min(i.size); i = i.crop((0, 0, w, w))
    if w != size: i = i.resize((size, size), Image.Resampling.LANCZOS if w > size else Image.Resampling.NEAREST)
    return np.asarray(i, np.float32) / 255

def pattern(mc, name):
    """(the tiles' paths, w, h): the pack's repeating pattern for a texture, or its one picture; None without either."""
    folder = os.path.join(mc, 'optifine', 'ctm', name); f = os.path.join(folder, name + '.properties'); one = os.path.join(mc, 'textures', 'block', name + '.png')
    if os.path.exists(f):
        p = dict(l.strip().split('=', 1) for l in open(f, encoding='utf8') if '=' in l and not l.lstrip().startswith(('#', '/')))
        files = []
        for t in p.get('tiles', '').split():
            m = re.fullmatch(r'(\d+)(?:-(\d+))?', t)
            if m: files += [os.path.join(folder, f'{n}.png') for n in range(int(m[1]), int(m[2] or m[1]) + 1)]
            else: files.append(os.path.join(mc, t + '.png') if '/' in t else os.path.join(folder, t + '.png'))
        if p.get('method') == 'repeat':
            w, h = int(p['width']), int(p['height'])
            if len(files) == w * h and all(map(os.path.exists, files)): return files, w, h
        elif files and os.path.exists(files[0]) and p.get('method') in ('fixed', 'random'): return files[:1], 1, 1
    return ([one], 1, 1) if os.path.exists(one) else None

def fixed_colour(mc, kind, name):
    f = os.path.join(mc, 'optifine', 'colormap', 'blocks', kind, name + '.properties')
    m = os.path.exists(f) and re.search(r'color=([0-9a-fA-F]{6})', open(f, encoding='utf8').read())
    return tuple(int(m[1][k:k + 2], 16) for k in (0, 2, 4)) if m else None

def fill_leaves(rgb, al, rel):
    """Optimum Realism's leaves are sprigs for a bushy model: on our cubes several, the lower in shade, fill the face."""
    s = len(al); acc, cov, r2 = np.zeros((s, s, 3), np.float32), np.zeros((s, s), np.float32), np.dstack([np.full((s, s, 2), .5, np.float32), np.ones((s, s, 2), np.float32)])
    for d, (r, y, x) in enumerate([(0, 0, 0), (1, .5, .5), (2, .17, .62), (3, .7, .2), (0, .5, 0), (2, 0, .5), (1, .31, .31), (3, .78, .78)]):
        roll = lambda v: np.roll(np.rot90(v, r), (int(y * s), int(x * s)), (0, 1))
        a = (roll(al) > .4) & (cov < .5); acc[a] = (roll(rgb) * max(.45, 1 - .09 * d))[a]; cov[a] = 1; r2[a, 2] = max(.5, 1 - .07 * d)
    return acc, cov, r2

def encoded(a, kind, size):
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('uint8')); b = io.BytesIO()
    if kind == 'alpha': im.save(b, 'WEBP', quality=92, method=4, exact=False); mime = 'webp'
    elif size <= 128: im.save(b, 'JPEG', quality=95, subsampling=0); mime = 'jpeg'
    else: im.save(b, 'JPEG', quality={'colour': 89, 'normal': 88, 'surface': 82}[kind], subsampling=0 if kind != 'colour' else 2, optimize=True); mime = 'jpeg'
    return f'data:image/{mime};base64,' + base64.b64encode(b.getvalue()).decode()

def texture(job):
    mc, name, size, bushy = job
    src = ALIAS.get(name, name)
    if name.endswith('_terracotta') and not os.path.exists(os.path.join(mc, 'textures', 'block', name + '.png')) or (name.endswith('_terracotta') and fixed_colour(mc, 'terracotta', name)): found, tint = pattern(mc, 'white_terracotta'), fixed_colour(mc, 'terracotta', name)
    else: found, tint = pattern(mc, src) or pattern(mc, name), TINT.get(name, (None,))[0]
    if name.endswith('_concrete') and fixed_colour(mc, 'concrete', name): found, tint = pattern(mc, 'concrete') or found, fixed_colour(mc, 'concrete', name)
    if not found: return name, None
    paths, w, h = found; flags = (WORLD if FULL.match(name) else 0) | (IS_SPRITE if SPRITE.match(name) else 0)
    if not flags & WORLD: paths, w, h = paths[:1], 1, 1
    over = pattern(mc, 'grass_block_side_overlay') if name == 'grass_block_side' else None
    raw = []
    for i, p in enumerate(paths):
        c = square(p, size); rgb, al = c[..., :3], c[..., 3]
        n = p[:-4] + '_n.png'; s = p[:-4] + '_s.png'
        rel = square(n, size) if os.path.exists(n) else np.dstack([np.full((size, size, 2), 128 / 255, np.float32), np.ones((size, size, 2), np.float32)])
        spec = square(s, size) if os.path.exists(s) else np.dstack([np.full((size, size), .25, np.float32), np.full((size, size), 10 / 255, np.float32), np.zeros((size, size), np.float32), np.ones((size, size), np.float32)])
        if tint:
            t = np.array(tint, np.float32) / 255
            if bushy and name.endswith('_leaves'):  # pink, for a shader's light: their light and shade kept, their mean colour the game's leaf green
                m = (rgb * t)[al > .4].mean(0); lum = np.array([.2126, .7152, .0722]); rgb = np.clip(rgb * t * (t * (m @ lum) / (t @ lum)) / m, 0, 1)
            else: rgb = rgb * t
        if over and len(over[0]) == len(paths):  # the grey fringe of grass, coloured as the top is
            o = square(over[0][i], size); a = o[..., 3:]; rgb = rgb * (1 - a) + o[..., :3] * (np.array(SRGB_GRASS) / 255) * a
        if bushy and name.endswith('_leaves'): rgb, al, rel = fill_leaves(rgb, al, rel)
        glow = np.where(spec[..., 3] > 254.5 / 255, 0, spec[..., 3] * 255 / 254)
        raw.append((rgb, al, rel, spec, glow))
    glows = any(g.max() > .02 for *_, g in raw)
    if glows: flags |= GLOWS
    holes = any(al.min() < .99 for _, al, *_ in raw)
    tiles = []
    for rgb, al, rel, spec, glow in raw:
        tiles.append([encoded(np.dstack([rgb, al]), 'alpha', size) if holes else encoded(rgb, 'colour', size), encoded(rel[..., :3], 'normal', size),
                      encoded(np.dstack([rel[..., 3], spec[..., 0], glow if glows else spec[..., 1]]), 'surface', size)])
    return name, {'w': w, 'h': h, 'flags': flags, 'tint': TINT.get(name, (0, 0))[1], 'holes': holes, 'tiles': tiles}

def main():
    used, out = sys.argv[1:3]; only = next((a[7:].split(',') for a in sys.argv if a.startswith('--only=')), None)
    names = sorted({n[:-4] for s in json.load(open(used)).values() for n in s['tiles'] if not SKIP.search(n[:-4])})
    os.makedirs(out, exist_ok=True)
    packs = [(f'{tag}-{n}', tag, n, f'outputs/texture-packs/{tag}/realism-{tag}-{n}x') for tag in ('fable', 'opus') for n in (128, 256, 512)]
    packs.append(('optimum-realism-64', 'optimum-realism', 64, 'outputs/references/optimum-realism/pack'))
    index_file = os.path.join(out, 'packs.json'); index = json.load(open(index_file)) if os.path.exists(index_file) else {}
    with ProcessPoolExecutor(3) as pool:
        for key, tag, size, folder in packs:
            if only and key not in only: continue
            mc = os.path.join(folder, 'assets', 'minecraft')
            if not os.path.exists(os.path.join(mc, 'textures', 'block', 'stone.png')): print(f'{key}: not there', flush=True); continue
            t0 = time.time(); one = tag == 'optimum-realism'; made, missing, total, whole = [], [], 0, []
            if not one: os.makedirs(os.path.join(out, key), exist_ok=True)
            for name, tex in pool.map(texture, [(mc, n, size, one) for n in names]):
                if not tex: missing.append(name); continue
                made.append(name); line = f'__SHOWCASE__.add({json.dumps(key)},{json.dumps(name)},{json.dumps(tex, separators=(",", ":"))});\n'; total += len(line)
                if one: whole.append(line)
                else: open(os.path.join(out, key, name + '.js'), 'w').write(line)
            if one: open(os.path.join(out, key + '.js'), 'w').write(''.join(whole))
            index[key] = {'tag': tag, 'size': size, 'oneFile': one, 'textures': made}
            json.dump(index, open(index_file, 'w')); open(os.path.join(out, 'packs.js'), 'w').write(f'__SHOWCASE__.packs({json.dumps(index)});\n')
            print(f'{key}: {len(made)} textures, {total / 1e6:.1f} MB in {time.time() - t0:.0f} s; the game keeps its own: {" ".join(missing) or "none"}', flush=True)
    print('ALL DONE', flush=True)

if __name__ == '__main__': main()
