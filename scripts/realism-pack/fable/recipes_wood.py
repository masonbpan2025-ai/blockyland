"""Trees: bark, cut ends, stripped logs, planks, leaves. A different scanned bark and grain for each wood, graded to the
game's colour of that wood, so oak, spruce and birch stay themselves."""
from lib import *
from recipes_ground import src

WOODS = {  # bark scan, its scale (blocks a scan), log end scan, grain scan and its scale
    'oak': ('bark_brown_02', 1.0, 'TreeEnd003', 'oak_veneer_01', 1.83),
    'spruce': ('pine_bark', 1.5, 'TreeEnd002', 'walnut_veneer', 1.8),
    'birch': ('palm_tree_bark', 1.3, 'TreeEnd001', 'white_maple_veneer', 1.0),
    'jungle': ('japanese_hackberry_bark', 1.6, 'TreeEnd005', 'teak_veneer', 1.0),
    'acacia': ('bark_willow_02', 1.6, 'TreeEnd003', 'cherry_veneer', 1.0),
    'dark_oak': ('bark_willow', 1.0, 'TreeEnd002', 'wood_table_001', 1.5),
    'mangrove': ('japanese_cedar_bark', 1.0, 'TreeEnd005', 'sapele_veneer_02', 1.0),
    'cherry': ('sakura_bark', 1.4, 'TreeEnd001', 'cherry_veneer', 1.0),
    'pale_oak': ('tree_bark_03', 1.0, 'TreeEnd001', 'ash_veneer', 1.0),
    'poplar': ('metasequoia_bark', 1.6, 'TreeEnd005', 'ash_veneer', 1.0),
}
def has(name): return bool(game_file(name))

# ---------------------------------------------------------------- bark
def birch_marks(col, h, N, seed):
    """Birch: dark lenticels (short level dashes) and a few black scars on the white bark."""
    S = col.shape[1]; rng = np.random.default_rng(seed + 5); m = np.zeros((S, S), f32); big = np.zeros((S, S), f32)
    def blob(cx, cy, rx, ry, into):
        ww = np.arange(int(cx - rx * 2.5), int(cx + rx * 2.5) + 1); wh = np.arange(int(cy - ry * 3), int(cy + ry * 3) + 1); sub = np.ix_(wh % S, ww % S)
        d = ((ww[None, :] - cx) / rx) ** 2 + ((wh[:, None] - cy) / ry) ** 2; into[sub] = np.maximum(into[sub], np.exp(-d ** 1.5))
    for _ in range(90 * N * N): blob(rng.uniform(0, S), rng.uniform(0, S), rng.uniform(8, 34), rng.uniform(1.6, 4.2), m)
    for _ in range(5 * N * N):
        cx, cy, rx = rng.uniform(0, S), rng.uniform(0, S), rng.uniform(30, 70); blob(cx, cy, rx, rx * .3, big)
        for k in (-1, 1): blob(cx + k * rx * 1.3, cy + rx * .22, rx * .7, rx * .09, big)
    m = np.clip(m * (.75 + .25 * noise(S, 30, seed + 6, octaves=3)), 0, 1); big = np.clip(big * (.9 + .2 * noise(S, 40, seed + 7, octaves=3)), 0, 1)
    dark = np.maximum(m * .78, big * .93)
    return mix(col, np.array([.09, .08, .07], f32), dark), np.clip(h - dark * .35, 0, 1)

def log(wood, name, ctm=2):
    asset, blocks = WOODS[wood][:2]
    def fn(N, seed):
        mat = scan(asset, blocks, None, .45); s = synth(mat, N, max(2, round(N * 1.7)), seed, .5, iso=False)
        col = flatten(s['col'], .12 * PX); h = np.clip(flatten(s['h'], .8 * PX), 0, 1); tgt = game_colour(name)  # no light or dark patch on a trunk: only the ridges
        col = grade(col, tgt, .25 if wood in ('birch', 'pale_oak') else .5, std=.1 if wood == 'birch' else .3, std64=None if wood == 'birch' else .7 * game_std64(name))
        if wood == 'birch': col, h = birch_marks(col, h, N, seed); col = grade(col, tgt, 1.)
        else: col = grade(tone(col, .72 + .4 * h), tgt, 1.)  # the furrows darker: bark's own colour, not a cast shadow
        return Tex(col, h, .016 if wood == 'birch' else .04, sources=src(asset), rough=.9,
                   how=f'{asset} re-tiled along the grain, graded to the mean colour of the game\'s {name}.png' + ('; birch lenticels and scars drawn by rule' if wood == 'birch' else ''))
    recipe(name, ctm=ctm, group='trees')(fn); return fn

# ---------------------------------------------------------------- the cut end of a log
def game_region(name, inner):
    """The mean colour of the middle (inner) or of the rim of the game's texture."""
    a = game_rgba(name)[..., :3]; w = a.shape[0]; a = lin(a); b = max(1, w // 8)
    if inner: return srgb(a[b * 2:w - b * 2, b * 2:w - b * 2].mean((0, 1)))
    m = np.ones((w, w), bool); m[b:w - b, b:w - b] = False; return srgb(a[m].mean(0))

def log_end(end_asset, S, bark_w, seed):
    """A scanned log cross-section fitted to the square face: round rings at the heart, the outline square at the rim."""
    sc = scan(end_asset); col, hh, op = sc['col'], sc.get('h'), sc['a']; H, W = op.shape; m = op > .5
    ys, xs = np.nonzero(m); cx, cy = xs.mean(), ys.mean(); th = np.linspace(-np.pi, np.pi, 720, endpoint=False); rr = np.arange(0, min(H, W) * .75)
    px = np.clip((cx + np.cos(th)[:, None] * rr[None, :]).astype(int), 0, W - 1); py = np.clip((cy + np.sin(th)[:, None] * rr[None, :]).astype(int), 0, H - 1)
    inside = m[py, px]; Rd = np.where(inside.all(1), len(rr) - 1, np.argmin(inside, 1)).astype(f32)
    Rd = np.minimum(Rd, np.percentile(Rd, 60) * 1.12) * .88  # inside the scan's own bark
    Rd = np.convolve(np.r_[Rd[-10:], Rd, Rd[:10]], np.ones(21) / 21, 'valid')
    x, y = grid(S); u, v = x / S * 2 - 1, y / S * 2 - 1; ang = np.arctan2(v, u); r = np.hypot(u, v)
    Rsq = 1 / np.maximum(np.abs(np.cos(ang)), np.abs(np.sin(ang)))
    tw = 1 - bark_w * (1 + .1 * np.interp(ang, th, noise((1, 720), 90, seed)[0], period=2 * np.pi)) + .005 * noise(S, 70, seed + 1, octaves=3)
    t = r / Rsq; tt = np.clip(t / tw, 0, 1.25); f = tt * ((1 - tt * tt) * Rsq / 1.12 + tt * tt); f = np.where(tt > 1, tt, f)
    Rs = np.interp(ang, th, Rd, period=2 * np.pi) * f
    mx, my = (cx + Rs * np.cos(ang)).astype(f32), (cy + Rs * np.sin(ang)).astype(f32)
    wood = cv2.remap(col, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    wh = cv2.remap(hh, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT) if hh is not None else np.full((S, S), .5, f32)
    return wood, wh, t, tw, tt

def log_top(wood, name, bark_name, stripped=False):
    end_asset = WOODS[wood][2]
    def fn(N, seed):
        S = PX; bark_w = .035 if stripped else .115; wood_c, wh, t, tw, tt = log_end(end_asset, S, bark_w, seed)
        inner = t < tw; wood_c = grade(wood_c, game_region(name, True), .45, std=.11, mask=inner.astype(f32))
        wy = luma(wood_c); hp = wy / np.maximum(blur(wy, 7, False), 1e-4)  # the scan's own rings, made plainer
        nr = 15 if stripped else 13; ph = nr * np.clip(tt, 0, 1) ** 1.15 + .28 * noise(S, 200, seed + 3, octaves=2) + .03 * noise(S, 40, seed + 4, octaves=2)
        ring = np.clip((.5 + .5 * np.cos(2 * np.pi * ph)), 0, 1) ** 5 * smooth(tt, .04, .15)  # growth rings by rule in the fitted shape: thin dark late wood
        wood_c = tone(wood_c, np.clip(hp, .7, 1.4) ** 1.25 * (1 - .2 * ring) * (1 - .08 * smooth(tt, .0, .5) + .08 * smooth(tt, .55, 1.)))
        wood_c = grade(wood_c, game_region(name, True), 1., mask=inner.astype(f32)); wy = luma(wood_c); wy = wy / blur(wy, 6, False); h = np.clip(.62 + (wy - 1) * 1.6 + (wh - .5) * .12, 0, 1)  # the dark late wood of each ring lies lower
        if stripped:
            edge = smooth(t - tw, -.02, .03); col = tone(wood_c, 1 - .22 * edge); h = h * (1 - .5 * edge); srcs = src(end_asset)
        else:
            b = RECIPES[bark_name]; bt = b['fn'](1, b['seed']); bcol = grade(bt.col, game_region(name, False), .25)
            e = smooth(t - tw, -.006, .006); line = np.exp(-((t - tw) / .012) ** 2)
            col = mix(wood_c, tone(bcol, .9), e); col = tone(col, 1 - .45 * line); h = mix(h, .35 + .65 * bt.h, e) * (1 - .5 * line); srcs = src(end_asset, WOODS[wood][0])
        col = grade(col, game_colour(name), 1.)
        return Tex(col, h, .02, wrap=False, sources=srcs, rough=.8, how=f'the scanned cross-section {end_asset} fitted to the square face (round at the heart, square at the rim), graded to the game\'s {name}.png'
                   + ('' if stripped else f'; the rim is this wood\'s own bark ({WOODS[wood][0]})'))
    recipe(name, ctm=0, group='trees')(fn); return fn

# ---------------------------------------------------------------- grain: stripped logs and planks
def grain(asset, blocks, upright):
    """A veneer scan with its grain turned upright or level."""
    m = scan(asset, blocks, None, .4); Y = luma(m['col']); gx, gy = gradient(Y); is_up = np.abs(gx).mean() > np.abs(gy).mean()
    if is_up == upright: return m
    out = {'asset': asset, 'col': np.ascontiguousarray(np.rot90(m['col']))}
    if 'h' in m: out['h'] = np.ascontiguousarray(np.rot90(m['h']))
    return out

def pores(col, sigma=1.):
    """A height for cut wood from its picture: the dark lines of the grain lie lower."""
    Y = luma(col); d = Y / np.maximum(blur(Y, 9), 1e-4) - 1; return np.clip(.6 + blur(d, sigma * .6) * 2.2, 0, 1)

def stripped(wood, name, ctm=0):
    asset, blocks = WOODS[wood][3:5]
    def fn(N, seed):
        s = synth(grain(asset, blocks, True), N, 2 * N, seed, iso=False); col = grade(flatten(s['col'], .3 * PX), game_colour(name), .6, std=.1)
        S = N * PX; h = pores(col); rng = np.random.default_rng(seed); x, y = grid(S); chk = np.zeros((S, S), f32)
        for _ in range(7 * N * N):  # drying checks: thin upright splits
            cx, cy, ln = rng.uniform(0, S), rng.uniform(0, S), rng.uniform(40, 150)
            chk = np.maximum(chk, np.exp(-(wrapd(x - cx - 3 * np.sin(y / 31 + cx), S) / 1.3) ** 2) * smooth(ln - np.abs(wrapd(y - cy, S)), 0, ln * .5))
        col = tone(col, 1 - .45 * chk); h = np.clip(h - .5 * chk, 0, 1)
        return Tex(grade(col, game_colour(name), 1.), h, .008, sources=src(asset), rough=.6, how=f'{asset} with its grain upright, graded to the game\'s {name}.png; drying checks by rule')
    recipe(name, ctm=ctm, group='trees', also=((name.replace('_log', '_wood'),) if has(name.replace('_log', '_wood')) and name.endswith('_log') else ()))(fn); return fn

PLANK_JOINTS = (15.5 / 16, 7.5 / 16, 15.5 / 16, 7.5 / 16)  # the vanilla butt joint of each of a block's four boards
def planks(name, asset, blocks, ctm=2, keep=.6, std=.13, group='trees', drop=.4, gap=9, tonevar=.07, target=None, nails=True):
    def fn(N, seed):
        return planks_tex(N, seed, grain(asset, blocks, False), target if target is not None else game_colour(name), keep, std, drop if N > 1 else 0, gap, tonevar, nails,
                          src(asset), f'four boards a block on the vanilla joints of {name}, each board a different strip of {asset}, with its own tone; gaps and bevels in the height')
    recipe(name, ctm=ctm, group=group)(fn); return fn

def planks_tex(N, seed, mat, target, keep=.6, std=.13, drop=0., gap=9, tonevar=.07, nails=True, sources=(), how='', rows=4, joints=PLANK_JOINTS):
    S = N * PX; rng = np.random.default_rng(seed); m2 = dict(mat); m2['col'] = grade(mat['col'], target, keep, std=std)
    col = np.zeros((S, S, 3), f32) + lin(np.asarray(target, f32)) * .12; col = srgb(col); h = np.zeros((S, S), f32); rh = PX / rows; nail = np.zeros((S, S), f32)
    for r in range(N * rows):
        y0, y1 = r * rh, (r + 1) * rh; jx = joints[r % rows]
        js = sorted((b + jx) * PX for b in range(N) if not (drop and rng.random() < drop)) or [jx * PX]
        for k, x0 in enumerate(js):
            x1 = js[k + 1] if k + 1 < len(js) else js[0] + S
            cx, cy, hx, hy = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2 - gap * .3, rh / 2 - gap / 2
            ww = np.arange(int(x0) - 2, int(x1) + 3); wh = np.arange(int(y0) - 2, int(y1) + 3); sub = np.ix_(wh % S, ww % S)
            px, py = (ww + .5 - cx)[None, :], (wh + .5 - cy)[:, None]; d = -sd_box(px, py, hx, hy, 3.); m = smooth(d, -1., 1.)
            fc, _ = take(m2, rng, len(ww), len(wh)); g = 1 + np.clip(rng.normal(0, tonevar), -2 * tonevar, 2 * tonevar)
            prof = smooth(d, 0, 11.); cup = 1 - .1 * (py / hy) ** 2 + rng.normal(0, .03)
            fcol = tone(fc, g * (.82 + .18 * prof)); fh = np.clip((.5 + .5 * prof) * cup * (.78 + .22 * pores(fc)), 0, 1)
            col[sub] = mix(col[sub], fcol, m); h[sub] = h[sub] * (1 - m) + fh * m
            if nails:
                for ex in (x0 + 26, x1 - 26):
                    for ey in (y0 + rh * .27, y0 + rh * .73):
                        nw = np.arange(int(ex) - 9, int(ex) + 10); nh = np.arange(int(ey) - 9, int(ey) + 10); ns = np.ix_(nh % S, nw % S)
                        nail[ns] = np.maximum(nail[ns], smooth(4.6 - np.hypot((nw + .5 - ex)[None, :], (nh + .5 - ey)[:, None]), -1, 1))
    col = mix(col, tone(col, .42), nail); h = np.clip(h - .1 * nail, 0, 1)
    return Tex(grade(col, target, 1.), h, .018, sources=sources, rough=.7, how=how)

# ---------------------------------------------------------------- leaves
_sprites = {}
def sprites(atlas, min_area=1500):
    """The single leaves (or sprigs) of a scanned leaf atlas, cut out by its opacity map: [(rgb, alpha)], long side upright."""
    if atlas in _sprites: return _sprites[atlas]
    sc = scan(atlas); a = sc['a']; n, lab, stats, _ = cv2.connectedComponentsWithStats((a > .5).astype(np.uint8), 8); out = []
    for i in range(1, n):
        x, y, w, hh, area = stats[i]
        if area < min_area: continue
        al = np.where(lab[y:y + hh, x:x + w] == i, a[y:y + hh, x:x + w], 0).astype(f32); c = sc['col'][y:y + hh, x:x + w]
        if w > hh: c, al = np.rot90(c), np.rot90(al)
        out.append((np.ascontiguousarray(c), np.ascontiguousarray(al)))
    _sprites[atlas] = out; return out

def scatter(S, sp, rng, size, layers, cover, jitter=.25, bright=(.5, .68, .84, 1.), upright=0.):
    """Leaves scattered in layers over a wrapping S x S face, the lower ones in the shade of the upper. Returns colour, alpha, height."""
    col = np.zeros((S, S, 3), f32); al = np.zeros((S, S), f32); h = np.zeros((S, S), f32)
    for l in range(layers):
        lay_c = np.zeros((S, S, 3), f32); lay_a = np.zeros((S, S), f32); tries = 0
        while (np.maximum(al, lay_a) > .5).mean() < cover[l] and tries < 900:
            tries += 1; c, a = sp[int(rng.integers(len(sp)))]; L = size * S * rng.uniform(1 - jitter, 1 + jitter); k = L / c.shape[0]
            ang = rng.normal(0, 28) if upright and rng.random() < upright else rng.uniform(0, 360)
            w0, h0 = c.shape[1], c.shape[0]; D = int(np.hypot(w0, h0) * k) + 4; M = cv2.getRotationMatrix2D((w0 / 2, h0 / 2), ang, k); M[0, 2] += D / 2 - w0 / 2; M[1, 2] += D / 2 - h0 / 2
            if D >= S: continue
            rc = cv2.warpAffine(c, M, (D, D), flags=cv2.INTER_AREA if k < .6 else cv2.INTER_LINEAR); ra = cv2.warpAffine(a, M, (D, D), flags=cv2.INTER_AREA if k < .6 else cv2.INTER_LINEAR)
            ra = smooth(ra, .35, .65); ox, oy = int(rng.integers(S)), int(rng.integers(S)); sub = np.ix_((np.arange(D) + oy) % S, (np.arange(D) + ox) % S)
            g = rng.uniform(.86, 1.12)
            lay_c[sub] = lay_c[sub] * (1 - ra[..., None]) + rc * g * ra[..., None]; lay_a[sub] = np.maximum(lay_a[sub], ra)
        shade = 1 - .5 * blur(lay_a, 7) * (1 - lay_a)  # what lies under a leaf's edge is in its shade
        col = col * shade[..., None]; col = col * (1 - lay_a[..., None]) + lay_c * bright[min(l, len(bright) - 1) + (len(bright) - layers if layers < len(bright) else 0)] * lay_a[..., None]
        h = h * (1 - lay_a) + ((l + .6 + .4 * (lay_c @ LUMA)) / layers) * lay_a; al = np.maximum(al, lay_a)
    return col, al, h

def leaves(name, atlas, size, tinted=True, cover=(.42, .6, .72, .8), keep=.6, std=.42, upright=0., ctm=0, group='trees'):
    def fn(N, seed):
        S = N * PX; rng = np.random.default_rng(seed); col, al, h = scatter(S, sprites(atlas), rng, size / N, len(cover), cover, upright=upright)
        m = (al > .5).astype(f32); tgt = game_colour(name)
        col = grade(np.clip(col, 0, 1), tgt, 0. if tinted else keep, std=std, mask=m)
        fill = srgb(lin(col)[m > .5].mean(0) * .6); col = col * al[..., None] + fill * (1 - al[..., None])  # under the holes: a dark leaf colour, so small sizes do not go black
        return Tex(col, h, .05, alpha=al, sources=src(atlas), rough=.6, how=f'leaves cut from the scanned atlas {atlas}, scattered in {len(cover)} layers with the lower ones shaded'
                   + (', made grey for the game\'s tint' if tinted else f', graded to the game\'s {name}.png'))
    recipe(name, ctm=ctm, group=group)(fn); return fn

# ---------------------------------------------------------------- every wood
for wood, (bark, bscale, endscan, veneer, vscale) in WOODS.items():
    if has(f'{wood}_log'): log(wood, f'{wood}_log')
    if has(f'{wood}_log_top') and has(f'{wood}_log'): log_top(wood, f'{wood}_log_top', f'{wood}_log')
    if has(f'stripped_{wood}_log'): stripped(wood, f'stripped_{wood}_log')
    if has(f'stripped_{wood}_log_top'): log_top(wood, f'stripped_{wood}_log_top', None, True)
    if has(f'{wood}_planks'): planks(f'{wood}_planks', veneer, vscale, tonevar=.05 if wood in ('birch', 'pale_oak') else .07)
for other, veneer, vs in (('bamboo', 'bamboo_veneer', 1.0), ('crimson', 'oak_veneer_01', 1.83), ('warped', 'oak_veneer_01', 1.83)):
    if has(f'{other}_planks'): planks(f'{other}_planks', veneer, vs, ctm=0)

LEAF = {'oak': ('LeafSet016', .19), 'birch': ('LeafSet014', .14), 'spruce': ('LeafSet019', .44), 'jungle': ('LeafSet022', .24), 'acacia': ('LeafSet002', .26),
        'dark_oak': ('LeafSet023', .2), 'mangrove': ('LeafSet024', .18)}
for wood, (atlas, size) in LEAF.items(): leaves(f'{wood}_leaves', atlas, size, cover=(.5, .68, .8, .86) if wood == 'spruce' else (.42, .6, .72, .8))
for nm, atlas, size in (('cherry_leaves', 'LeafSet015', .2), ('azalea_leaves', 'LeafSet002', .24), ('flowering_azalea_leaves', 'LeafSet002', .24), ('pale_oak_leaves', 'LeafSet016', .19),
                        ('yellow_poplar_leaves', 'LeafSet004', .16), ('orange_poplar_leaves', 'LeafSet004', .16), ('red_poplar_leaves', 'LeafSet004', .16)):
    if has(nm): leaves(nm, atlas, size, tinted=False)
