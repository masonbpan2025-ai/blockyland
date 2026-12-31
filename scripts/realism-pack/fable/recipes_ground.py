"""The ground: sand, dirt, grass, gravel, snow, mud, clay, ice. Scanned ground re-tiled over several blocks with no
period inside the pattern, greyed or tinted to the game's own colour, with its relief from the scan's height."""
from lib import *

PH, ACG = 'Poly Haven', 'ambientCG'
def src(*assets): return [{'asset': a, 'from': ACG if a[0].isupper() else PH, 'url': (f'https://ambientcg.com/view?id={a}' if a[0].isupper() else f'https://polyhaven.com/a/{a}'), 'license': 'CC0 1.0'} for a in assets]

def vary(col, S, seed, amount=.03, scale=.5):
    """A weak, wide change of tone over a pattern, so its blocks are not all one value (never a spot: spread out)."""
    return tone(col, 1 + amount * np.clip(noise(S, S * scale, seed + 7, beta=1.2, octaves=3), -2, 2))

def ground(name, asset, blocks, ctm=4, cells=None, depth=.02, keep=.5, std=None, hbias=0., iso=True, flat=.6, target=None, tonevary=0.,
           group='ground', also=(), res=None, post=None, rough=.85, sharp=6., one_cells=2, strength=1.3, even=.3, hsmooth=0., g64=.75, limit=2.6):
    """Register a ground texture made from one scan. blocks: how many blocks the scan is wide (its scale)."""
    def fn(N, seed):
        mat = scan(asset, blocks, res, flat)
        s = synth(mat, N, (cells or round(N * 1.6)) if N > 1 else one_cells, seed, hbias, sharp=sharp, iso=iso)
        col, h = s['col'], s.get('h')
        if even: col = flatten(col, even * PX); h = None if h is None else np.clip(flatten(h, even * 2 * PX), 0, 1)  # every part of the pattern as light as every other: nothing to see from far above
        if hsmooth and h is not None: h = blur(h, hsmooth)
        col = grade(col, target if target is not None else game_colour(name), keep, std=std, std64=g64 * game_std64(name) if g64 else None, limit=limit)  # the grain as strong at 64 px a block as three quarters of the game's
        if N > 1 and tonevary: col = vary(col, N * PX, seed, tonevary)
        t = Tex(col, h, depth, sources=src(asset), rough=rough, strength=strength,
                how=f'{asset} at {blocks} blocks a scan, re-tiled from random places of the scan ({"height-biased, " if hbias else ""}no period inside the pattern), '
                    f'graded to the mean colour of the game\'s {name}.png')
        return post(t, N, seed) if post else t
    recipe(name, ctm=ctm, group=group, also=also)(fn); return fn

# ---- sand: the scan's grain, with wind ripples in the height only
def ripples(t, N, seed, wave=.085, amount=.45):
    S = N * PX; x, y = grid(S); k = max(1, round(N / wave / 1.0)); ky = round(k * .22)
    warp = noise(S, PX * .9, seed + 3, beta=2.4) * 2.2 + noise(S, PX * .25, seed + 4) * .5
    ph = 2 * np.pi * (k * x + ky * y) / S + warp; r = np.sin(ph); r = np.sign(r) * np.abs(r) ** .8 * .5 + .5
    gate = smooth(noise(S, PX * 1.3, seed + 5, beta=2.2), -1.1, .6)
    hollows = noise(S, PX * .7, seed + 6, beta=2.6) * .5 + .5
    t.h = np.clip(t.h * (1 - amount) * .9 + (r * gate * .55 + hollows * .45) * amount, 0, 1)
    t.col = tone(t.col, 1 + .025 * (r - .5) * gate); t.how += '; wind ripples added to the height (procedural)'; return t

ground('sand', 'sand_01', 2.2, ctm=4, depth=.014, keep=.55, std=0.095, post=ripples, flat=.5, hsmooth=2.5, strength=1.0)
ground('red_sand', 'red_sand', 3, ctm=4, depth=.014, keep=.7, std=0.095, post=ripples, flat=.5, hsmooth=2.5, strength=1.0)
ground('dirt', 'brown_mud_dry', 1.7, ctm=4, depth=.03, keep=.6, std=0.36, hbias=.6, flat=.5)
ground('coarse_dirt', 'red_dirt_mud_01', 1.6, ctm=4, depth=.03, keep=.45, std=0.36, hbias=.6, flat=.5, limit=2.0)
ground('gravel', 'ganges_river_pebbles', 1.35, ctm=4, cells=8, depth=.03, keep=.42, std=.36, hbias=1.2, flat=.4, sharp=12, rough=.7)
ground('mud', 'brown_mud_03', 1.6, ctm=4, depth=.04, keep=.4, std=0.3, hbias=.4, flat=.5, rough=.35, limit=2.0)
ground('packed_mud', 'dirt_floor', 2.2, ctm=3, depth=.012, keep=.55, std=0.14, flat=.5)
ground('clay', 'ground_grey', 1.2, ctm=4, depth=.01, keep=.3, std=.06, flat=.4, rough=.6, limit=2.0)
ground('podzol_top', 'dry_decay_leaves', 2.2, ctm=4, depth=.025, keep=.5, std=0.35, hbias=.5, flat=.5, limit=2.0)
ground('dirt_path_top', 'forrest_ground_03', 2.0, ctm=3, depth=.015, keep=.5, std=0.2, flat=.5)
ground('rooted_dirt', 'brown_mud_dry', 1.5, ctm=0, depth=.03, keep=.6, std=0.36, hbias=.6, flat=.5)
ground('soul_sand', 'brown_mud_03', 1.3, ctm=0, depth=.04, keep=.3, std=.2, hbias=.4)
ground('moss_block', 'Moss002', 1.3, ctm=4, depth=.03, keep=.7, std=0.3, hbias=.3, flat=.5, limit=2.0)
ground('pale_moss_block', 'Moss002', 1.3, ctm=0, depth=.03, keep=.2, std=.2, hbias=.3, flat=.5)

# ---- snow: soft drifts, fine grain, almost no colour
def snow_post(t, N, seed):
    S = N * PX; drift = noise(S, PX * 1.1, seed + 2, beta=3.0) * .5 + .5; grain = noise(S, 5, seed + 3, beta=.4)
    t.h = np.clip(t.h * .45 + drift * .5 + grain * .02, 0, 1)
    t.col = np.clip(t.col * (1 + .012 * grain[..., None]), 0, 1); t.how += '; soft drifts and grain added (procedural)'; return t
ground('snow', 'Snow003', 3.2, ctm=4, depth=.03, keep=.25, std=0.015, post=snow_post, flat=.4, rough=.55, strength=1.0, hsmooth=3)
ground('powder_snow', 'Snow004', 2.6, ctm=0, depth=.02, keep=1., std=.02, flat=.5, rough=.6)

# ---- grass: scanned turf made grey, for the game's tint
ground('grass_block_top', 'Grass001', 1.3, g64=1., ctm=4, cells=7, depth=.03, keep=0., std=0.27, hbias=.3, flat=.35, rough=.8)

PLAINS = np.array([0x91, 0xbd, 0x59], f32) / 255  # the game's plains grass colour, which a baked grass edge takes
def grass_side(N, seed):
    """Soil with the turf hanging over its top edge: the soil is the dirt pattern itself (same seed, same pattern size),
    so a grass block's side runs on into the dirt under it."""
    d = RECIPES['dirt']; t = d['fn'](N, d['seed']); S = N * PX; x, y = grid(S); rng = np.random.default_rng(seed)
    turf = scan('Grass001', 1.8, None, .35); g = synth(turf, N, max(2, N * 2), seed + 1, .3)
    gl = luma(g['col']); gl = gl / gl.mean()
    yb = y % PX  # distance down from the top of each block
    # blades: columns of random length, in three widths
    edge = np.zeros(S, f32)
    for wdt, amp, sd in ((34, .09, 1), (13, .08, 2), (5, .06, 3)):
        r = np.random.default_rng(seed + sd).random(S // wdt + 2); e = np.interp(np.arange(S) / wdt, np.arange(len(r)), r)
        e = np.abs((np.arange(S) / wdt) % 1 - .5) * -2 * .5 + e  # pointed tips
        edge += amp * e
    edge = (.13 + edge) * PX; edge = np.maximum(edge, .1 * PX)
    m = smooth(edge[None, :] - yb, -2.5, 2.5)
    streak = noise((S, S), 9, seed + 4, beta=.6); streak = blur(streak, 1.2); streak = cv2.resize(cv2.resize(streak, (S, S // 6), interpolation=cv2.INTER_AREA), (S, S), interpolation=cv2.INTER_CUBIC)
    G = game_rgba('grass_block_side'); Gl = lin(G[..., :3]); green = Gl[..., 1] > Gl[..., 0] * 1.05; turf_c = Gl[green].mean(0) if green.any() else lin(PLAINS)  # the game's own turf colour
    gcol = srgb(turf_c[None, None] * (gl * (.92 + .13 * streak))[..., None] * (.78 + .3 * smooth(edge[None, :] - yb, 0, .2 * PX))[..., None])
    under = smooth(yb - edge[None, :], 0, .07 * PX)  # the soil just under the turf is in its shade: in the height (AO), not painted
    col = mix(t.col, gcol, m); h = np.where(m > .5, .75 + .25 * g['h'], t.h * (.55 + .2 * under))
    return Tex(col, h, .035, sources=src('brown_mud_dry', 'Grass001'), how='the dirt pattern with scanned turf (in the green of the game\'s own grass_block_side.png) hanging over the top edge in procedural blades')
recipe('grass_block_side', ctm=4, group='ground')(grass_side)

def turf_edge(N, seed):
    """The turf's mask on a grass block's side (1 in the turf), exactly as grass_side draws it."""
    S = N * PX; x, y = grid(S); yb = y % PX; edge = np.zeros(S, f32)
    for wdt, amp, sd in ((34, .09, 1), (13, .08, 2), (5, .06, 3)):
        r = np.random.default_rng(seed + sd).random(S // wdt + 2); e = np.interp(np.arange(S) / wdt, np.arange(len(r)), r)
        edge += amp * (np.abs((np.arange(S) / wdt) % 1 - .5) * -2 * .5 + e)
    edge = np.maximum((.13 + edge) * PX, .1 * PX); return smooth(edge[None, :] - yb, -2.5, 2.5)

def grass_side_overlay(N, seed):
    """Java Edition draws the side's turf a second time, from this picture, in the biome's colour: the same turf, grey,
    and nothing else, so the tinted turf lies exactly on the one in grass_block_side."""
    sd = RECIPES['grass_block_side']['seed']; m = turf_edge(N, sd); turf = scan('Grass001', 1.8, None, .35); g = synth(turf, N, max(2, N * 2), sd + 1, .3)
    col = grade(g['col'], game_colour('grass_block_side_overlay'), 0., std=.2, mask=m)
    return Tex(col, .75 + .25 * g['h'], .035, alpha=m, sources=src('Grass001'), how='the turf of grass_block_side alone, grey for the biome tint, transparent below it')
recipe('grass_block_side_overlay', ctm=4, group='ground')(grass_side_overlay)

def snowy_side(N, seed):
    """The dirt pattern under a cap of snow that sags over the top third, as the game's grass_block_snow has it."""
    d = RECIPES['dirt']; t = d['fn'](N, d['seed']); sn = RECIPES['snow']; top = sn['fn'](N, sn['seed']); S = N * PX; x, y = grid(S); yb = y % PX
    if top.col.shape[0] != S: top.col, top.h = resize(top.col, S), resize(top.h, S)
    e1 = noise(S, 230, seed, octaves=1)[0]; e2 = noise(S, 90, seed + 1, octaves=1)[0]
    for _ in range(3): e1 = np.convolve(np.tile(e1, 3), np.ones(41) / 41, 'same')[S:2 * S]; e2 = np.convolve(np.tile(e2, 3), np.ones(17) / 17, 'same')[S:2 * S]  # round lobes, no points: snow sags
    edge = (.31 + .022 * e1 / (e1.std() + 1e-6) + .008 * e2 / (e2.std() + 1e-6)) * PX; m = smooth(edge[None, :] - yb, -4, 4)
    lip = smooth(yb - edge[None, :], -.05 * PX, 0) * m  # the rounded lip of the cap is a little in its own shade
    return Tex(mix(t.col, tone(top.col, 1 - .07 * lip), m), np.where(m > .5, .8 + .2 * top.h - .25 * lip, t.h * .6), .04, sources=src('brown_mud_dry', 'Snow003'), how='the dirt pattern under a cap of the snow texture, its lower edge sagging by rule')
recipe('grass_block_snow', ctm=4, group='ground')(snowy_side)

def path_side(N, seed):
    """A dirt path is a sixteenth lower than a block: nothing in the top sixteenth, then the trodden top's edge, then the dirt."""
    d = RECIPES['dirt']; t = d['fn'](N, d['seed']); pt = RECIPES['dirt_path_top']; top = pt['fn'](N if N > 1 else 1, pt['seed']); S = N * PX; x, y = grid(S); yb = y % PX
    if top.col.shape[0] != S: top.col, top.h = resize(top.col, S), resize(top.h, S)
    edge = (2.4 / 16 + .012 * noise(S, 60, seed, octaves=2)[0] + .008 * noise(S, 12, seed + 1, octaves=2)[0]) * PX; m = smooth(edge[None, :] - yb, -3, 3)
    alpha = (yb >= PX / 16).astype(f32)
    return Tex(mix(t.col, top.col, m), np.where(m > .5, .7 + .3 * top.h, t.h * .7), .03, alpha=alpha, sources=src('brown_mud_dry', 'forrest_ground_03'), how='the dirt pattern with the path top over its upper edge; the top sixteenth is empty, as the block is lower')
recipe('dirt_path_side', ctm=0, group='ground')(path_side)

def podzol_side(N, seed):
    d = RECIPES['dirt']; t = d['fn'](N, d['seed']); p = RECIPES['podzol_top']; top = p['fn'](N if N > 1 else 1, p['seed']); S = N * PX; x, y = grid(S); yb = y % PX
    if top.col.shape[0] != S: top.col, top.h = resize(top.col, S), resize(top.h, S)
    edge = (.16 + .05 * noise(S, 40, seed)[0] + .03 * noise(S, 9, seed + 1)[0]) * PX; m = smooth(edge[None, :] - yb, -3, 3)
    return Tex(mix(t.col, top.col, m), np.where(m > .5, .7 + .3 * top.h, t.h * .7), .03, sources=src('brown_mud_dry', 'dry_decay_leaves'), how='the dirt pattern with the podzol top over its top edge')
recipe('podzol_side', ctm=0, group='ground')(podzol_side)

# ---- farmland: the dirt, furrowed
def farmland(N, seed, wet=False):
    d = RECIPES['dirt']; t = d['fn'](N, seed + 5); S = N * PX; x, y = grid(S)
    f = np.cos(2 * np.pi * (y / PX) * 4 + noise(S, PX * .6, seed)[..., :] * .25) * .5 + .5
    t.h = np.clip(t.h * .45 + f * .55, 0, 1); t.depth = .05
    t.col = grade(tone(t.col, .86 + .2 * f), game_colour('farmland_moist' if wet else 'farmland_dry'), 1.)
    t.how += '; four furrows a block cut into the height'; t.rough = .5 if wet else .85; return t
recipe('farmland_dry', ctm=0, group='ground', also=('farmland',))(farmland)
recipe('farmland_moist', ctm=0, group='ground', wet=True)(farmland)

# ---- ice: scanned cracked ice, kept at the game's pale colours (never a stronger blue than the game's)
def ice(name, asset, blocks, keep, std, ctm=4, depth=.008, alpha=None):
    def fn(N, seed):
        mat = scan(asset, blocks, None, .5); s = synth(mat, N, max(2, round(N * 1.4)), seed, 0., iso=True)
        col = grade(s['col'], game_colour(name), keep, std=std, std64=.5 * game_std64(name), limit=2.0)  # a frozen lake is seen from above: no white patch to count
        t = Tex(col, s.get('h'), depth, sources=src(asset), rough=.12, how=f'{asset} re-tiled, graded to the mean colour of the game\'s {name}.png (kept as pale as the game\'s)')
        if alpha: t.alpha = np.full(col.shape[:2], alpha, f32)
        return t
    recipe(name, ctm=ctm, group='ground')(fn)
ice('packed_ice', 'Ice003', 2.4, .35, .07)
ice('blue_ice', 'Ice002', 2.4, .35, .06)
ice('ice', 'Ice003', 2.4, .3, .06, alpha=.72)
