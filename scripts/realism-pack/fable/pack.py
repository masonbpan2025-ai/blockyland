"""The pack's recipes and the writer that turns each into the three packs (512, 256, 128 px a block).

A recipe is a function  fn(N, seed) -> Tex  that makes its texture as a wrapping pattern N blocks square. It is
registered with the name of the game's texture, and with ctm=N when the world should draw it as an N x N pattern
(OptiFine connected textures, method=repeat): then <name>.png is the recipe made at N=1 (it tiles by itself, for a game
without OptiFine) and optifine/ctm/<name>/0..N*N-1.png is the pattern.
"""
import json, os, shutil, sys, time, zlib
import cv2
import numpy as np
from lib import *

SIZES = (512, 256, 128)
PROV = os.path.join(os.environ.get('PACK_OUT', OUT), 'provenance')
def pack_dir(size): return os.path.join(os.environ.get('PACK_OUT', OUT), f'realism-fable-{size}x')
def block_dir(size): return os.path.join(pack_dir(size), 'assets', 'minecraft', 'textures', 'block')
def ctm_dir(size, name): return os.path.join(pack_dir(size), 'assets', 'minecraft', 'optifine', 'ctm', name)

def write_png(path, col, alpha=None):
    a = to8(col)
    if alpha is not None: a = np.dstack([a, to8(alpha)])
    a = a[..., [2, 1, 0, 3]] if a.shape[2] == 4 else a[..., ::-1]
    cv2.imwrite(path, a, [cv2.IMWRITE_PNG_COMPRESSION, 7])

def specular(t, rel):
    """LabPBR _s: R smoothness, G reflectance (F0; 230+ a named metal), B porosity, A emission (255: none)."""
    h = rel[..., 3]; sm = np.clip((1 - t.rough) + (h - h.mean()) * .15, 0, 1) * (rel[..., 2] ** .5)
    g = np.full_like(sm, t.metal if t.metal else 10 / 255.); b = np.full_like(sm, 0 if t.metal else min(64, int(t.rough * 60)) / 255.)
    return np.dstack([sm, g, b]), np.ones_like(sm)

def emit(name, t, N, sizes, spec=True, first=0, props=None):
    """Write a Tex (an N x N block pattern, or one tile when N is 0) into each pack. Returns what was written."""
    rel = relief(t.h, t.depth, wrap=t.wrap, strength=t.strength, ao=t.ao); S = t.col.shape[1] // max(N, 1); T = t.col.shape[0] // max(N, 1); files = []
    for size in sizes:
        k = size / S; w, h = round(t.col.shape[1] * k), round(t.col.shape[0] * k)
        col, alpha, r = reduce_tex(t.col, t.alpha, rel, (w, h), t.wrap)
        if alpha is not None: alpha = np.clip((alpha - .5) * 1.6 + .5, 0, 1)
        sc, sa = specular(t, r)
        if N:
            d = ctm_dir(size, name); os.makedirs(d, exist_ok=True); th = round(T * k)
            for i in range(N * N):
                y, x = i // N * th, i % N * size; sl = np.s_[y:y + th, x:x + size]
                write_png(os.path.join(d, f'{i + first}.png'), col[sl], None if alpha is None else alpha[sl]); write_png(os.path.join(d, f'{i + first}_n.png'), r[sl][..., :3], r[sl][..., 3])
                if spec: write_png(os.path.join(d, f'{i + first}_s.png'), sc[sl], sa[sl])
            open(os.path.join(d, f'{name}.properties'), 'w', newline='\n').write(f'{props or "matchTiles=" + name}\nmethod=repeat\nwidth={N}\nheight={N}\ntiles={first}-{N * N - 1 + first}\n')
            files.append(f'optifine/ctm/{name}/0..{N * N - 1}.png')
        else:
            d = block_dir(size); os.makedirs(d, exist_ok=True)
            write_png(os.path.join(d, f'{name}.png'), col, alpha); write_png(os.path.join(d, f'{name}_n.png'), r[..., :3], r[..., 3])
            if spec: write_png(os.path.join(d, f'{name}_s.png'), sc, sa)
            files.append(f'textures/block/{name}.png')
    return files

def build(name, sizes=SIZES):
    r = RECIPES[name]; t0 = time.time(); kw = r['kw']
    single = r['fn'](1, r['seed'], **kw); files = emit(name, single, 0, sizes); prov = {'sources': single.sources, 'how': single.how, 'pattern': None}
    for other in r['also']:
        if other in RECIPES: continue  # it has a recipe of its own
        for size in sizes:
            for suf in ('', '_n', '_s'):
                src = os.path.join(block_dir(size), f'{name}{suf}.png')
                if os.path.exists(src): shutil.copyfile(src, os.path.join(block_dir(size), f'{other}{suf}.png'))
    if r['ctm'] and not _one.flat:
        N = r['ctm']; pat = r['fn'](N, r['seed'], **kw); files += emit(name, pat, N, sizes); prov['pattern'] = f'{N}x{N} blocks'
    m = lin(single.col); m = srgb(m[single.alpha > .5].mean(0) if single.alpha is not None else m.mean((0, 1)))
    prov.update(files=files, also=list(r['also']), group=r['group'], mean=[round(float(v) * 255, 1) for v in m], seconds=round(time.time() - t0, 1))
    os.makedirs(PROV, exist_ok=True)
    json.dump(prov, open(os.path.join(PROV, name + '.json'), 'w'), indent=1)
    return name, prov['seconds']

def _one(name):
    try: return build(name, _one.sizes)
    except Exception as e:
        import traceback; return name, 'FAILED ' + ''.join(traceback.format_exception(type(e), e, e.__traceback__)[-4:])

def _init(sizes, flat=False): load_recipes(); _one.sizes = sizes; _one.flat = flat
_one.flat = False

def load_recipes():
    import recipes_ground, recipes_stone, recipes_wood, recipes_built, recipes_plants  # noqa: each registers its recipes

PACK_FORMAT = 75  # Java Edition 1.21.11 (minecraft.wiki, "Pack format", read 2026-12-22)
DESCRIPTION = 'Blockyland Realism (Fable build) %dx - original block textures: CC0 photo scans and procedural work'

def hexc(c): return ''.join(f'{int(round(float(np.clip(v, 0, 1)) * 255)):02X}' for v in c)

def finish(sizes=SIZES, zips=True):
    """What every pack needs beside its textures: the patterns several blocks share, the single tiles the structure-page
    tool looks for, pack.mcmeta, pack.png, PROVENANCE.json and the zip."""
    import datetime, recipes_stone
    from recipes_stone import DYES
    from recipes_ground import src as srcs
    base = recipes_stone.concrete_base(2); concretes = [f'{d}_concrete' for d in DYES if f'{d}_concrete' in RECIPES]
    emit('concrete', base, 2, sizes, first=1, props='matchBlocks=' + ' '.join(concretes))
    bmean = srgb(lin(base.col).mean((0, 1))); terr = [n for n in ['terracotta'] + [f'{d}_terracotta' for d in DYES] if n in RECIPES]; tmean = game_colour('white_terracotta')
    manifest = json.load(open(os.path.join(SRC, 'manifest.json'), encoding='utf8')) if os.path.exists(os.path.join(SRC, 'manifest.json')) else {}
    prov = {n: json.load(open(os.path.join(PROV, n + '.json'))) for n in sorted(RECIPES) if os.path.exists(os.path.join(PROV, n + '.json'))}
    prov['concrete (shared pattern)'] = {'sources': base.sources, 'how': base.how + '; nearly white, tinted per colour by optifine/colormap/blocks/concrete', 'pattern': '2x2 blocks', 'files': ['optifine/ctm/concrete/1..4.png'], 'group': 'concrete'}
    assets = sorted({x['asset'] for v in prov.values() for x in v['sources']})
    for size in sizes:
        root = pack_dir(size); mc = os.path.join(root, 'assets', 'minecraft'); cm = os.path.join(mc, 'optifine', 'colormap', 'blocks')
        for kind, names, mean in (('concrete', concretes, bmean), ('terracotta', terr, tmean)):
            os.makedirs(os.path.join(cm, kind), exist_ok=True)
            for n in names:
                tint = np.clip(game_colour(n) / np.maximum(mean, 1e-3), 0, 1)
                open(os.path.join(cm, kind, n + '.properties'), 'w', newline='\n').write(f'format=fixed\nblocks={n}\ncolor={hexc(tint)}\n')
        wt = os.path.join(ctm_dir(size, 'white_terracotta'), 'white_terracotta.properties')
        if os.path.exists(wt): open(wt, 'w', newline='\n').write('matchBlocks=' + ' '.join(terr) + '\nmethod=repeat\nwidth=2\nheight=2\ntiles=0-3\n')
        for nm in ('chiseled_sandstone', 'quartz_block_side'):  # one fixed tile each (the structure-page tool reads <name>/1.png)
            d = ctm_dir(size, nm); os.makedirs(d, exist_ok=True)
            for suf in ('', '_n', '_s'):
                f = os.path.join(block_dir(size), f'{nm}{suf}.png')
                if os.path.exists(f): shutil.copyfile(f, os.path.join(d, f'1{suf}.png'))
            open(os.path.join(d, nm + '.properties'), 'w', newline='\n').write(f'matchTiles={nm}\nmethod=fixed\ntiles=1\n')
        json.dump({'pack': {'description': DESCRIPTION % size, 'pack_format': PACK_FORMAT, 'min_format': PACK_FORMAT, 'max_format': PACK_FORMAT}}, open(os.path.join(root, 'pack.mcmeta'), 'w'), indent=2)
        # pack.png: four of the pack's own textures
        def tex(n, tint=None):
            a = cv2.imread(os.path.join(block_dir(size), n + '.png'), cv2.IMREAD_COLOR)[..., ::-1].astype(f32) / 255; a = cv2.resize(a, (128, 128), interpolation=cv2.INTER_AREA)
            return a * (np.array(tint, f32) / 255) if tint else a
        try:
            icon = np.vstack([np.hstack([tex('grass_block_top', (0x91, 0xbd, 0x59)), tex('stone_bricks')]), np.hstack([tex('oak_planks'), tex('sand')])])
            icon[126:130] *= .25; icon[:, 126:130] *= .25; write_png(os.path.join(root, 'pack.png'), icon)
        except Exception as e: print('pack.png not made:', e)
        files = [os.path.relpath(os.path.join(dp, f), root).replace('\\', '/') for dp, _, fs in os.walk(root) for f in fs]
        doc = {'pack': f'realism-fable-{size}x', 'made': datetime.date.today().isoformat(), 'by': 'Claude Fable 5.2 for Blockyland, generator in scripts/realism-pack/fable/',
               'statement': 'Every picture in this pack was made by the generator from the sources listed here (photo scans under CC0 1.0) and from procedural work. Nothing was taken from Optimum Realism or any other texture pack: no pixel, crop, trace, colour sample or layout. '
                            'Layouts (brick joints, plank lines, door panels, ore spots, a plant\'s height) follow the game\'s own textures (the 64 px set it draws by default, public/assets/packs/faithful_64x/, and public/assets/blocks/ for a name that set lacks): they are measured, never copied. Each texture is graded to the mean colour of the game\'s texture of the same name; sheets/colours.json lists the differences.',
               'license_of_sources': 'CC0 1.0 Universal (public domain dedication): Poly Haven https://polyhaven.com/license , ambientCG https://docs.ambientcg.com/license/',
               'counts': {'block textures': len([f for f in files if f.startswith('assets/minecraft/textures/block/') and not f.endswith(('_n.png', '_s.png'))]), 'world patterns (CTM repeat)': len([n for n in RECIPES if RECIPES[n]['ctm']]) + 1, 'files': len(files)},
               'sources': [{**srcs(a)[0], 'files': sorted(k for k, v in manifest.items() if v.get('asset') == a)} for a in assets],
               'textures': {n: {'sources': [x['asset'] for x in v['sources']], 'how': v['how'], 'pattern': v.get('pattern'), 'also_written_as': v.get('also', []), 'mean_colour': v.get('mean')} for n, v in prov.items()}}
        json.dump(doc, open(os.path.join(root, 'PROVENANCE.json'), 'w', encoding='utf8'), indent=1)
        open(os.path.join(root, 'README.txt'), 'w', newline='\n').write(
            f'Blockyland Realism (Fable build), {size} px a block.\nA Java Edition resource pack of block textures only (pack format {PACK_FORMAT}, 1.21.11).\n'
            'OptiFine connected textures (method=repeat) draw the ground, stone, planks and bricks as patterns several blocks wide; LabPBR 1.3 normal (_n) and specular (_s) pictures are beside every texture.\n'
            'Grass tops, leaves, grass, fern and vine are grey for the game\'s biome tint.\nSources and licences: PROVENANCE.json. Rebuild: scripts/realism-pack/fable/README.md.\n')
        print(f'{size}x: {len(files)} files', flush=True)
        if zips: z = shutil.make_archive(root, 'zip', root); print('  zip', os.path.getsize(z) // (1 << 20), 'MB', flush=True)

if __name__ == '__main__':
    load_recipes()
    args = [a for a in sys.argv[1:] if not a.startswith('--')]; opt = {a[2:].split('=')[0]: a.split('=', 1)[1] if '=' in a else '1' for a in sys.argv[1:] if a.startswith('--')}
    names = [n for n in RECIPES if (not args and 'group' not in opt) or n in args or RECIPES[n]['group'] in opt.get('group', '').split(',')]
    if 'missing' in opt: names = [n for n in names if not os.path.exists(os.path.join(PROV, n + '.json'))]
    if 'list' in opt: print(len(RECIPES), 'recipes:', ' '.join(sorted(RECIPES))); sys.exit()
    if 'finish' in opt: finish(tuple(int(v) for v in opt.get('sizes', '512,256,128').split(',')), 'nozip' not in opt); sys.exit()
    sizes = tuple(int(s) for s in opt.get('sizes', '512,256,128').split(',')); _one.sizes = sizes; _one.flat = 'flat' in opt; jobs = int(opt.get('jobs', 3)); t0 = time.time()
    print(f'building {len(names)} textures at {sizes}', flush=True)
    if jobs > 1 and len(names) > 1:
        from multiprocessing import Pool
        with Pool(jobs, initializer=_init, initargs=(sizes, 'flat' in opt)) as p:
            for n, s in p.imap_unordered(_one, names): print(f'  {n}: {s}', flush=True)
    else:
        for n in names: print(f'  {n}: {_one(n)[1]}', flush=True)
    print(f'built in {time.time() - t0:.0f} s', flush=True)
