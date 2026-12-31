"""Stone: natural rock, cobbles, and everything laid in courses (bricks and tiles, whose joints are the vanilla joints and
must read at any distance), dressed slabs, sandstone, quartz, concrete, terracotta."""
from lib import *
from recipes_ground import ground, src, vary

# ---------------------------------------------------------------- natural rock
ground('stone', 'rock_face_03', 3.0, ctm=4, depth=.03, keep=.12, std=0.17, flat=.5, group='stone', rough=.8)
ground('andesite', 'seaside_rock', 2.0, ctm=4, depth=.02, keep=.1, std=0.14, flat=.5, group='stone', limit=2.0)
ground('diorite', 'rock_2', 1.7, ctm=4, depth=.02, keep=.12, std=0.17, flat=.5, group='stone', limit=2.0)
ground('granite', 'rock_04', 1.7, ctm=4, depth=.02, keep=.55, std=0.16, flat=.5, group='stone', limit=2.0)
ground('tuff', 'rock_3', 1.7, ctm=4, depth=.025, keep=.25, std=0.16, flat=.5, group='stone', limit=2.0)
ground('calcite', 'marble_rock_02', 2.2, ctm=3, depth=.012, keep=.25, std=.05, flat=.5, group='stone')
ground('deepslate', 'dark_rock_02', 2.2, ctm=4, depth=.03, keep=.3, std=0.22, flat=.5, iso=False, group='stone', limit=2.0)
ground('deepslate_top', 'dark_rock', 2.4, ctm=0, depth=.025, keep=.3, std=.14, flat=.5, group='stone')
ground('netherrack', 'rock_06', 1.6, ctm=3, depth=.04, keep=.45, std=0.3, flat=.5, group='stone')
ground('obsidian', 'dark_rock', 2.2, ctm=2, depth=.015, keep=.5, std=.2, flat=.5, group='stone', rough=.15)
ground('end_stone', 'rock_2', 1.4, ctm=0, depth=.03, keep=.2, std=.1, flat=.5, group='stone')
ground('bedrock', 'dark_rock', 1.6, ctm=0, depth=.05, keep=.1, std=.3, flat=.5, group='stone')
ground('dripstone_block', 'rock_3', 1.4, ctm=0, depth=.04, keep=.4, std=.14, flat=.5, group='stone')
ground('smooth_basalt', 'seaside_rock', 1.5, ctm=0, depth=.015, keep=.1, std=.08, flat=.5, group='stone')
ground('blackstone', 'dark_rock', 1.8, ctm=0, depth=.04, keep=.2, std=.22, flat=.5, group='stone')

# ---------------------------------------------------------------- cobbles: the scan is the pattern (a stone about a quarter of a block)
COBBLE = 'cobblestone_floor_001'
def cobble(name, target=None, keep=.3, std=.4, moss=0., group='stone'):
    def fn(N, seed):
        mat = scan(COBBLE, 4, '4k', .7)
        s = tile_of(mat, 4) if N == 4 else synth(mat, N, max(2, N), seed, 1.5, sharp=10, iso=True)
        if N == 4:  # the scan's stones lie in courses, and a straight course reads as a stripe from far above: the courses are bent, each a different way
            S4 = s['col'].shape[0]; dy = noise(S4, PX * 4, seed + 5, octaves=1) * .11 * PX; dx = noise(S4, PX * 4, seed + 6, octaves=1) * .06 * PX  # one slow wave a pattern: a course is bent, its stones are not
            l = lin(np.clip(warp(s['col'], dx, dy), 0, 1)); Yl = np.log(np.maximum(l @ LUMA, 1e-4)); r = Yl.mean(1, keepdims=True); c = Yl.mean(0, keepdims=True)
            s = dict(s, col=srgb(np.clip(l * np.exp(-.6 * (r - r.mean() + c - c.mean()))[..., None], 0, 1)), h=np.clip(warp(s['h'], dx, dy), 0, 1))  # and no row or column of the pattern is lighter than another
        col = flatten(s['col'], .45 * PX); h = np.clip(flatten(s['h'], PX), 0, 1)
        h = smooth(h, .12, .78)  # flat worn tops, deep joints
        col = tone(col, .8 + .28 * h)  # the joints are darker, packed with dirt
        col = grade(col, target if target is not None else game_colour(name), keep, std=std, std64=.75 * game_std64(name))
        t = Tex(col, h, .05, sources=src(COBBLE), rough=.75, how=f'{COBBLE} scaled so a stone is about a quarter of a block (the 2.4 m scan is the 4 x 4 block pattern), joints deepened, graded to the mean colour of the game\'s {name}.png')
        if moss: t = mossed(t, N, seed, moss, name)
        return t
    recipe(name, ctm=4, group=group)(fn); return fn

def mossed(t, N, seed, amount, name, lowbias=1.6):
    """Moss in the low places and in patches. The whole is then brought back to the game's mean colour."""
    S = t.col.shape[1]; moss = synth(scan('Moss002', 1.3, None, .5), N, max(2, round(N * 1.5)), seed + 31, .3)
    patch = noise(S, PX * .8, seed + 32, beta=2.2) * .9 + noise(S, PX * .12, seed + 33) * .35
    m = smooth(patch + (.5 - t.h) * lowbias + (amount - .5) * 2.2, -.15, .35)
    mcol = grade(moss['col'], (.34, .42, .2), .7, std=.3)
    t.col = grade(mix(t.col, mcol, m * .94), game_colour(name), 1.); t.h = np.clip(np.maximum(t.h, m * (t.h * .4 + .35 + .3 * moss['h'])), 0, 1)
    t.sources += src('Moss002'); t.how += '; scanned moss laid by a procedural mask into the low places and in patches'; return t

cobble('cobblestone')
cobble('mossy_cobblestone', moss=.3)
cobble('cobbled_deepslate', keep=.3, std=.42)

# ---------------------------------------------------------------- coursed masonry
def masonry(N, seed, courses, face, mortar, joint=(1 / 16, 1 / 16), round_=.012, chip=.5, bevel=.03, tonevar=.07, huevar=.006, face_h=.22,
            mortar_h=.18, mortar_tone=.6, edge_light=.1, drop=0., tilt=.06, depth=.035, face_scale=1.):
    """Bricks laid by rule. courses: [(y of the joint line under the course, [x of its upright joints])] in fractions of a
    block, top to bottom, the same in every block. Every brick is cut from another place of the face scan, has its own
    tone, a worn lighter edge and chipped corners; the joints are low (shaded by AO) and darker."""
    S = N * PX; rng = np.random.default_rng(seed); x, y = grid(S)
    mo = synth(mortar, N, max(2, N * 2), seed + 1)
    col = tone(mo['col'], mortar_tone); h = (mo.get('h', np.full((S, S), .5, f32)) * mortar_h).astype(f32)
    edge_n = noise(S, 70, seed + 2, octaves=3) * .8 + noise(S, 14, seed + 3, octaves=2) * .2; big_n = noise(S, 90, seed + 4, octaves=3)  # worn edges and a few chips, never a fringe
    gh, gv = joint[0] * PX, joint[1] * PX; ys = [c[0] for c in courses]; tops = [ys[-1] - 1] + ys[:-1]
    for by in range(N):
        for ci, (yb, xs) in enumerate(courses):
            y0, y1 = (by + tops[ci]) * PX + gh / 2, (by + yb) * PX - gh / 2
            js = sorted((bx + xx) * PX for bx in range(N) for xx in xs if not (drop and rng.random() < drop))
            if not js: js = [xs[0] * PX]
            for k, x0 in enumerate(js):
                x1 = js[k + 1] if k + 1 < len(js) else js[0] + S
                cx, cy, hx, hy = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0 - gv) / 2, (y1 - y0) / 2
                r = int(max(hx, hy) + 12); ww = np.arange(int(cx) - int(hx) - 12, int(cx) + int(hx) + 13); wh = np.arange(int(cy) - int(hy) - 12, int(cy) + int(hy) + 13)
                ix, iy = ww % S, wh % S; sub = np.ix_(iy, ix); px, py = (ww + .5 - cx)[None, :], (wh + .5 - cy)[:, None]
                d = -sd_box(px, py, hx, hy, round_ * PX) + edge_n[sub] * chip * 4 + np.minimum(big_n[sub] + 1.15, 0) * chip * 18
                m = smooth(d, -1.2, 1.2)
                fc, fh = take(face, rng, len(ww), len(wh))
                g = 1 + np.clip(rng.normal(0, tonevar), -2.2 * tonevar, 2.2 * tonevar); hue = 1 + rng.normal(0, huevar, 3)
                prof = smooth(d, 0, bevel * PX); lite = 1 + edge_light * (1 - smooth(d, 1, bevel * PX * 1.4)) * m
                fcol = srgb(lin(fc) * (g * hue)[None, None, :] * lite[..., None])
                tl = (px * rng.normal(0, tilt) + py * rng.normal(0, tilt)) / max(hx, hy) * .12 + rng.normal(0, .035)
                fhh = (1 - face_h) * (.55 + .45 * prof) + face_h * fh + tl
                col[sub] = mix(col[sub], fcol, m); h[sub] = h[sub] * (1 - m) + np.clip(fhh, 0, 1) * m
    return col, np.clip(h, 0, 1)

STONE_BRICK = [(7 / 16, [15.5 / 16]), (15 / 16, [7.5 / 16])]
DEEP_BRICK = [(7.2 / 16, [15.2 / 16]), (15.2 / 16, [7.2 / 16])]
BRICK = [(3.5 / 16, [3.5 / 16, 11.5 / 16]), (7.5 / 16, [7.5 / 16, 15.5 / 16]), (11.5 / 16, [3.5 / 16, 11.5 / 16]), (15.5 / 16, [7.5 / 16, 15.5 / 16])]
MUD_BRICK = [(7 / 16, [.5 / 16, 8.5 / 16]), (15 / 16, [4.5 / 16, 12.5 / 16])]
TILES = [(5.5 / 16, [3.5 / 16, 15.5 / 16]), (9.5 / 16, [8.5 / 16, 15.5 / 16]), (13.5 / 16, [.5 / 16, 4.5 / 16]), (16.5 / 16, [7.5 / 16, 12.5 / 16])]  # the game's own uneven tiles
END_BRICK = [(7.5 / 16, [15.5 / 16]), (15.5 / 16, [8.5 / 16])]
QUARTZ_BRICK = [(7.5 / 16, [15.5 / 16]), (15.5 / 16, [3.5 / 16, 11.5 / 16])]
GRID_BRICK = [((4 * k + .5) / 16 if k else 16.5 / 16, [.5 / 16, 8.5 / 16]) for k in (1, 2, 3, 0)]
SMALL_BRICK = [(3.5 / 16, [7.5 / 16, 15.5 / 16]), (7.5 / 16, [3.5 / 16, 11.5 / 16]), (11.5 / 16, [7.5 / 16, 15.5 / 16]), (15.5 / 16, [3.5 / 16, 11.5 / 16])]

def cracks(t, N, seed, n=3, width=2.2):
    """Cracks: random walks across the face, cut into the height and darkened."""
    S = t.col.shape[1]; rng = np.random.default_rng(seed + 77); m = np.zeros((S, S), np.uint8)
    for _ in range(n * N * N):
        p = rng.uniform(0, S, 2); a = rng.uniform(0, 2 * np.pi); pts = [p.copy()]
        for _ in range(int(rng.integers(14, 34))):
            a += rng.normal(0, .55); p = p + np.array([np.cos(a), np.sin(a)]) * rng.uniform(8, 26); pts.append(p.copy())
        for ox in (-S, 0, S):
            for oy in (-S, 0, S):
                cv2.polylines(m, [np.round(np.array(pts) + (ox, oy)).astype(np.int32)], False, 255, int(rng.integers(2, 5)), cv2.LINE_AA)
    c = blur(m.astype(f32) / 255, width * .6); c = np.clip(c * 1.6, 0, 1)
    t.h = np.clip(t.h * (1 - .8 * c), 0, 1); t.col = tone(t.col, 1 - .5 * c); t.how += '; cracks cut in by rule'; return t

def bricks(name, layout, face_asset, face_blocks, mortar_asset='ground_grey', ctm=2, group='stone', keep=.3, std=None, mortar_tone=.6, moss=0., crack=0, final_keep=1.,
           face_keep=None, face_target=None, mortar_target=None, **kw):
    def fn(N, seed):
        face = scan(face_asset, face_blocks, None, .5); mortar = scan(mortar_asset, 1.2, None, .4)
        f2 = dict(face); f2['col'] = grade(face['col'], face_target if face_target is not None else game_colour(name), keep if face_keep is None else face_keep, std=std)
        m2 = dict(mortar); m2['col'] = grade(mortar['col'], mortar_target if mortar_target is not None else (face_target if face_target is not None else game_colour(name)), .15, std=.12)
        col, h = masonry(N, seed, layout, f2, m2, mortar_tone=mortar_tone, **kw)
        t = Tex(col, h, kw.get('depth', .035), sources=src(face_asset, mortar_asset), rough=.75,
                how=f'bricks laid by rule on the vanilla joints of {name}; each face a different piece of {face_asset}, joints {mortar_asset}; worn light edges, chipped corners, low dark joints')
        if crack: t = cracks(t, N, seed, crack)
        if moss: t = mossed(t, N, seed, moss, name)
        t.col = grade(t.col, game_colour(name), final_keep); return t
    recipe(name, ctm=ctm, group=group)(fn); return fn

STONE_FACE = dict(face_asset='rock_face_03', face_blocks=2.6)
bricks('stone_bricks', STONE_BRICK, joint=(1.5 / 16, 1 / 16), std=.15, keep=.12, mortar_tone=.5, **STONE_FACE)
bricks('mossy_stone_bricks', STONE_BRICK, joint=(1.5 / 16, 1 / 16), std=.15, keep=.12, mortar_tone=.5, moss=.3, **STONE_FACE)
bricks('cracked_stone_bricks', STONE_BRICK, joint=(1.5 / 16, 1 / 16), std=.15, keep=.12, mortar_tone=.5, crack=2, chip=.9, **STONE_FACE)
bricks('deepslate_bricks', DEEP_BRICK, 'dark_rock_02', 2.0, joint=(1.5 / 16, 1.3 / 16), std=.12, keep=.3, mortar_tone=.34, edge_light=.3, bevel=.035, tonevar=.09, chip=.35)
bricks('cracked_deepslate_bricks', DEEP_BRICK, 'dark_rock_02', 2.0, joint=(1.5 / 16, 1.3 / 16), std=.12, keep=.3, mortar_tone=.34, edge_light=.3, bevel=.035, tonevar=.09, crack=2)
bricks('deepslate_tiles', TILES, 'dark_rock', 2.0, joint=(1.1 / 16, 1.1 / 16), std=.1, keep=.3, mortar_tone=.32, edge_light=.34, bevel=.03, tonevar=.1, chip=.25, face_h=.12)
bricks('cracked_deepslate_tiles', TILES, 'dark_rock', 2.0, joint=(1.1 / 16, 1.1 / 16), std=.1, keep=.3, mortar_tone=.32, edge_light=.34, bevel=.03, tonevar=.1, chip=.25, face_h=.12, crack=2)
bricks('polished_blackstone_bricks', DEEP_BRICK, 'dark_rock', 1.8, joint=(1.1 / 16, 1.1 / 16), std=.12, keep=.25, mortar_tone=.36, edge_light=.32, bevel=.03, tonevar=.09, chip=.3, face_h=.12)
bricks('bricks', BRICK, 'rock_04', 1.2, 'grey_plaster', joint=(1 / 16, 1 / 16), std=.16, keep=.5, mortar_tone=1.0, tonevar=.12, huevar=.035, chip=.4, bevel=.02, edge_light=.03, face_h=.3, depth=.025,
       face_target=(.56, .27, .21), mortar_target=(.66, .62, .57))
bricks('mud_bricks', MUD_BRICK, 'dirt_floor', 1.6, 'dirt_floor', joint=(1.5 / 16, 1 / 16), std=.08, keep=.6, mortar_tone=.62, tonevar=.06, chip=.5, bevel=.035)
bricks('nether_bricks', SMALL_BRICK, 'rock_06', 1.2, joint=(1 / 16, 1 / 16), std=.12, keep=.5, mortar_tone=.4, edge_light=.3, tonevar=.1, ctm=0)
bricks('red_nether_bricks', SMALL_BRICK, 'rock_06', 1.2, joint=(1 / 16, 1 / 16), std=.12, keep=.6, mortar_tone=.5, edge_light=.2, tonevar=.1, ctm=0)
bricks('end_stone_bricks', END_BRICK, 'rock_2', 1.4, joint=(1 / 16, 1 / 16), std=.07, keep=.2, mortar_tone=.7, ctm=0)
bricks('tuff_bricks', DEEP_BRICK, 'rock_3', 1.6, joint=(1.1 / 16, 1.1 / 16), std=.1, keep=.25, mortar_tone=.55, edge_light=.14, ctm=0)
bricks('prismarine_bricks', GRID_BRICK, 'rock_face_03', 1.6, joint=(1 / 16, 1 / 16), std=.1, keep=.3, mortar_tone=1.25, ctm=0)
bricks('quartz_bricks', QUARTZ_BRICK, 'marble_rock_02', 2.0, joint=(1 / 16, 1 / 16), std=.04, keep=.3, mortar_tone=.78, chip=.2, ctm=0, face_h=.1)

# ---------------------------------------------------------------- dressed stone: one slab a block, with carved grooves
def carve(h, col, m, depth=.6, dark=.25):
    """Cut a groove (m: 0..1 mask) into the height and darken it a little."""
    return np.clip(h * (1 - depth * m), 0, 1), tone(col, 1 - dark * m)

def frame_mask(S, N, inset, width):
    """A square outline in every block, `inset` from its edge (fractions of a block)."""
    x, y = grid(S); u, v = (x / PX) % 1, (y / PX) % 1; d = np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v))
    return smooth(width / 2 - np.abs(d - inset), -1.2 / PX, 1.2 / PX)

def hline_mask(S, ys, width, wob=0., seed=0):
    x, y = grid(S); v = (y / PX) % 1; m = np.zeros((S, S), f32); w = (noise(S, PX * .5, seed + 9)[0] * wob) if wob else 0
    for yy in ys: m = np.maximum(m, smooth(1 - np.abs(wrapd(v - yy - w, 1)) / (width / 2), 0, .7))  # a cut groove: sloping sides, a narrow floor
    return m

def dressed(name, asset, blocks, ctm=2, keep=.3, std=.07, depth=.012, border=None, lines=None, frames=None, polish=0., group='stone', target=None, rough=.6,
            iso=True, also=(), motif=None, even=.3, hsmooth=0., strata=0., register=True, g64=.7):
    """A cut or polished stone: the scan, smoothed, with the block's vanilla borders and bands carved in.
    border: (width, depth) of the low edge round each block; lines: ([y...], width, depth); frames: [(inset, width, depth)]."""
    def fn(N, seed):
        mat = scan(asset, blocks, None, .5); s = synth(mat, N, max(2, round(N * 1.5)), seed, iso=iso); S = N * PX
        col = flatten(s['col'], even * PX); h = np.clip(flatten(s.get('h', np.full((S, S), .5, f32)), PX * .6), 0, 1)
        if polish: h = mix(h, blur(h, 3), polish) * (1 - .6 * polish) + .4 * polish
        if strata:
            st = noise((S, S), 60, seed + 5, beta=1.6); st = cv2.resize(cv2.resize(st, (S // 8, S), interpolation=cv2.INTER_AREA), (S, S), interpolation=cv2.INTER_CUBIC)
            x, y = grid(S); wave = noise((1, S), 220, seed + 6, octaves=3)[0] * 7; bed1 = noise((1, S), 11, seed + 7, octaves=2)[0]  # bedding: thin level seams, a little wavy
            bed = smooth(bed1[((y + wave[None, :]) % S).astype(int)], 1.15, 1.7) * (.6 + .4 * smooth(noise(S, 150, seed + 8), -.6, .6))
            h = np.clip(h + strata * st * .25 - strata * .3 * bed, 0, 1); col = tone(col, (1 + strata * .09 * st) * (1 - strata * .13 * bed))
        col = grade(col, target if target is not None else game_colour(name), keep, std=std, std64=g64 * game_std64(name) if (g64 and game_file(name)) else None)
        if border: h, col = carve(h, col, 1 - smooth(np.minimum.reduce([(grid(S)[0] / PX) % 1, 1 - (grid(S)[0] / PX) % 1, (grid(S)[1] / PX) % 1, 1 - (grid(S)[1] / PX) % 1]), border[0] * .45, border[0] * .8), border[1], border[2] if len(border) > 2 else .18)
        if lines: h, col = carve(h, col, hline_mask(S, lines[0], lines[1], lines[3] if len(lines) > 3 else 0, seed), lines[2], .16)
        for f in frames or (): h, col = carve(h, col, frame_mask(S, N, f[0], f[1]), f[2], .28)
        if motif: h, col = motif(h, col, N, seed)
        col = grade(col, target if target is not None else game_colour(name), 1.)
        return Tex(col, h, depth, sources=src(asset), rough=rough, how=f'{asset} re-tiled and graded to the mean colour of the game\'s {name}.png; the block\'s vanilla borders and bands carved into the height by rule')
    if register: recipe(name, ctm=ctm, group=group, also=also)(fn)
    return fn
dressed.__wrapped__ = lambda name, **kw: dressed(name, register=False, **kw)

dressed('smooth_stone', 'rock_01', 1.6, ctm=3, keep=.1, std=.045, depth=.012, border=(1.3 / 16, .75, .2), polish=.5)
dressed('polished_andesite', 'seaside_rock', 1.8, ctm=3, keep=.1, std=.08, depth=.01, border=(.9 / 16, .7, .16), polish=.7, rough=.35)
dressed('polished_diorite', 'rock_2', 1.6, ctm=2, keep=.12, std=.11, depth=.01, border=(.9 / 16, .7, .14), polish=.7, rough=.35)
dressed('polished_granite', 'rock_04', 1.6, ctm=2, keep=.55, std=.1, depth=.01, border=(.9 / 16, .7, .16), polish=.7, rough=.35)
dressed('polished_deepslate', 'dark_rock_02', 2.0, ctm=2, keep=.3, std=.1, depth=.012, border=(1 / 16, .75, .3), polish=.6, rough=.4)
dressed('polished_tuff', 'rock_3', 1.6, ctm=0, keep=.25, std=.09, depth=.01, border=(.9 / 16, .7, .16), polish=.7, rough=.4)
dressed('polished_blackstone', 'dark_rock', 1.8, ctm=0, keep=.2, std=.12, depth=.012, border=(1 / 16, .75, .3), polish=.6, rough=.4)
dressed('chiseled_stone_bricks', 'rock_face_03', 2.4, ctm=0, keep=.12, std=.09, depth=.03, border=(1.2 / 16, .9, .4), frames=[(3.5 / 16, 1.2 / 16, .7), (6.2 / 16, 1 / 16, .55)])
dressed('chiseled_deepslate', 'dark_rock_02', 2.0, ctm=0, keep=.3, std=.1, depth=.03, border=(1.2 / 16, .9, .45), frames=[(3.5 / 16, 1.2 / 16, .7), (6.2 / 16, 1 / 16, .55)])

# ---- sandstone: bedded stone, the vanilla bands carved
SAND_ROCK = 'worn_rock_natural_01'
dressed('sandstone', SAND_ROCK, 2.0, ctm=2, keep=.25, std=.085, depth=.02, lines=([2.5 / 16], 1 / 16, .55, .004), strata=1., iso=False, group='sandstone')
dressed('sandstone_top', SAND_ROCK, 2.0, ctm=4, keep=.25, std=.05, depth=.008, polish=.5, group='sandstone', also=('smooth_sandstone',))
dressed('sandstone_bottom', SAND_ROCK, 1.6, ctm=3, keep=.25, std=.07, depth=.012, group='sandstone')
dressed('cut_sandstone', SAND_ROCK, 2.0, ctm=2, keep=.25, std=.055, depth=.014, lines=([2.5 / 16, 15.5 / 16], .9 / 16, .6), polish=.5, group='sandstone')
dressed('red_sandstone', 'sandstone_cracks', 2.0, ctm=2, keep=.5, std=.1, depth=.02, lines=([2.5 / 16], 1 / 16, .55, .004), strata=1., iso=False, group='sandstone')
dressed('red_sandstone_top', 'sandstone_cracks', 2.0, ctm=2, keep=.5, std=.07, depth=.008, polish=.5, group='sandstone', also=('smooth_red_sandstone',))
dressed('red_sandstone_bottom', 'sandstone_cracks', 1.6, ctm=0, keep=.5, std=.09, depth=.012, group='sandstone')
dressed('cut_red_sandstone', 'sandstone_cracks', 2.0, ctm=0, keep=.5, std=.07, depth=.014, lines=([2.5 / 16, 15.5 / 16], .9 / 16, .6), polish=.5, group='sandstone')

def frieze(h, col, N, seed):
    """An original carved band between the two lines of a chiseled block: a row of squares within squares."""
    S = h.shape[1]; x, y = grid(S); u, v = (x / PX) % 1, (y / PX) % 1; m = np.zeros((S, S), f32)
    for k in range(4):
        cx = (k + .5) / 4; d = np.maximum(np.abs(wrapd(u - cx, 1)), np.abs(v - 6 / 16))
        for inset, w in ((.1, .02), (.048, .018)): m = np.maximum(m, smooth(w / 2 - np.abs(d - inset), -1.2 / PX, 1.2 / PX))
    return carve(h, col, m, .7, .3)
dressed('chiseled_sandstone', SAND_ROCK, 2.0, ctm=0, keep=.25, std=.055, depth=.016, lines=([2.5 / 16, 9.5 / 16, 15.5 / 16], .9 / 16, .6), polish=.5, motif=frieze, group='sandstone')
dressed('chiseled_red_sandstone', 'sandstone_cracks', 2.0, ctm=0, keep=.5, std=.07, depth=.016, lines=([2.5 / 16, 9.5 / 16, 15.5 / 16], .9 / 16, .6), polish=.5, motif=frieze, group='sandstone')

# ---- quartz: pale marble, almost flat
Q = 'marble_rock_02'
dressed('quartz_block_side', Q, 2.4, ctm=0, keep=.3, std=.03, depth=.006, polish=.8, group='quartz', rough=.3, also=('quartz_block', 'smooth_quartz', 'quartz_block_bottom'))
dressed('quartz', Q, 2.4, ctm=0, keep=.3, std=.03, depth=.006, polish=.8, group='quartz', rough=.3)
dressed('quartz_block_top', Q, 2.4, ctm=0, keep=.3, std=.03, depth=.006, polish=.8, border=(.8 / 16, .6, .08), group='quartz', rough=.3)
def flutes(h, col, N, seed):
    S = h.shape[1]; x, y = grid(S); u = (x / PX) % 1; f = np.cos(u * 2 * np.pi * 8) * .5 + .5; m = smooth(f, .55, 1.) * .9
    return carve(h, col, m, .75, .16)
dressed('quartz_pillar', Q, 2.4, ctm=0, keep=.3, std=.03, depth=.03, polish=.8, motif=flutes, group='quartz', rough=.3, iso=False)
dressed('quartz_pillar_top', Q, 2.4, ctm=0, keep=.3, std=.03, depth=.02, polish=.8, frames=[(2 / 16, 1 / 16, .6), (5 / 16, 1 / 16, .5)], group='quartz', rough=.3)
dressed('chiseled_quartz_block', Q, 2.4, ctm=0, keep=.3, std=.03, depth=.025, polish=.8, border=(1 / 16, .7, .1), frames=[(3.2 / 16, 1 / 16, .65), (5.8 / 16, .9 / 16, .5)], group='quartz', rough=.3)

# ---- concrete, terracotta: one fine surface, sixteen colours. Each colour has its own picture; in the world all of a kind
# share one pale pattern (optifine/ctm/concrete, optifine/ctm/white_terracotta) that a fixed colour map tints (pack.py).
DYES = 'white orange magenta light_blue yellow lime pink gray light_gray cyan purple blue brown green red black'.split()
CONCRETE = dict(asset='concrete_wall_008', blocks=2.4, keep=.0, std=.03, depth=.004, polish=.6, group='concrete', rough=.7, even=.2)
TERRACOTTA = dict(asset='grey_plaster', blocks=1.6, keep=.0, std=.045, depth=.007, polish=.3, group='terracotta', rough=.8, even=.2)
for dye in DYES:
    dressed(f'{dye}_concrete', ctm=0, **CONCRETE)
    dressed(f'{dye}_terracotta', ctm=2 if dye == 'white' else 0, **TERRACOTTA)
    ground(f'{dye}_concrete_powder', 'dense_sand', 1.6, ctm=0, depth=.012, keep=0., std=.07, group='concrete')
dressed('terracotta', ctm=0, **TERRACOTTA)
CONCRETE_BASE = (.9, .9, .9)  # the shared concrete pattern: nearly white, so every colour's tint fits under 255
def concrete_base(N, seed=77):
    return dressed.__wrapped__('concrete', target=CONCRETE_BASE, **{k: v for k, v in CONCRETE.items() if k != 'group'})(N, seed)
