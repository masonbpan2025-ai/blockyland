"""Plants drawn on crossed planes: grass, ferns, wheat and cane are grown by rule, blade by blade, to the height the
game's own picture has in each column (so a tuft is as tall and as wide as the game's); flowers, saplings and the like
keep the game's drawing, redrawn large. Grass, fern and vine stay grey for the game's tint."""
from lib import *
from recipes_ground import src
from recipes_wood import sprites, scatter, LEAF
from recipes_built import guided, has

def silhouette(name):
    """How high the game's plant stands in each of its columns (0..1 from the bottom), and how much of the column it fills."""
    a = game_rgba(name)[..., 3] > .5; w = a.shape[0]; top = np.where(a.any(0), w - np.argmax(a, 0), 0) / w; return top.astype(f32), a.mean(0).astype(f32)

class Canvas:
    def __init__(self, S=PX): self.S = S; self.col = np.zeros((S, S, 3), f32); self.a = np.zeros((S, S), f32); self.h = np.zeros((S, S), f32)
    def poly(self, pts, colour, height=.5, shade=None):
        m = np.zeros((self.S, self.S), np.uint8); cv2.fillPoly(m, [np.round(np.asarray(pts) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); m = m.astype(f32) / 255
        c = np.asarray(colour, f32)[None, None, :] * (shade[..., None] if shade is not None else 1)
        self.col = self.col * (1 - m[..., None]) + c * m[..., None]; self.a = np.maximum(self.a, m); self.h = self.h * (1 - m) + height * m
    def line(self, pts, colour, width=2, height=.6, amount=1.):
        m = np.zeros((self.S, self.S), np.uint8); cv2.polylines(m, [np.round(np.asarray(pts) * 16).astype(np.int32)], False, 255, max(1, int(width)), cv2.LINE_AA, 4); m = m.astype(f32) / 255 * amount
        self.col = self.col * (1 - m[..., None]) + np.asarray(colour, f32)[None, None, :] * m[..., None]; self.a = np.maximum(self.a, m); self.h = self.h * (1 - m) + height * m
    def tex(self, name, seed, sources=(), how='', grey=None, depth=.02, keep=1., std=None):
        S = self.S; m = (self.a > .5).astype(f32); col = np.clip(self.col * np.exp(noise(S, 5, seed, octaves=2) * .05)[..., None], 0, 1)
        col = grade(col, game_colour(name) if grey is None else grey, keep, std=std, mask=m)
        fill = srgb(lin(col)[m > .5].mean(0) * .8); col = col * self.a[..., None] + fill * (1 - self.a[..., None])
        return Tex(col, self.h, depth, alpha=self.a, wrap=False, sources=list(sources), how=how, rough=.6)

def bezier(p0, p1, p2, n=14):
    t = np.linspace(0, 1, n)[:, None]; return (1 - t) ** 2 * np.asarray(p0) + 2 * (1 - t) * t * np.asarray(p1) + t ** 2 * np.asarray(p2)

def blade(cv, rng, x0, height, lean, width, colour, g, S=PX, base_y=None, rib=True):
    """One blade of grass: a tapering curve from the ground, darker at its foot, with a midrib."""
    y0 = (S + 4) if base_y is None else base_y; tip = (x0 + lean, y0 - height); ctl = (x0 + lean * rng.uniform(.05, .35), y0 - height * rng.uniform(.5, .75))
    c = bezier((x0, y0), ctl, tip); d = np.gradient(c, axis=0); nrm = np.stack([-d[:, 1], d[:, 0]], 1); nrm /= np.maximum(np.linalg.norm(nrm, axis=1, keepdims=True), 1e-6)
    t = np.linspace(0, 1, len(c))[:, None]; w = width * (1 - t) ** .75 * (.55 + .45 * np.minimum(t * 5, 1)) / 2
    y = grid(S)[1]; shade = (.55 + .6 * np.clip((y0 - y) / max(height, 1), 0, 1)) * g
    cv.poly(np.vstack([c + nrm * w, (c - nrm * w)[::-1]]), colour, .35 + .5 * g, shade)
    if rib and width > 7: cv.line(c[:-2], np.asarray(colour) * g * .62, max(1, width / 9), amount=.5)

def tuft(name, n=70, wmul=1., bottom=False, leanmul=1.):
    def fn(N, seed):
        S = PX; rng = np.random.default_rng(seed); top, fill = silhouette(name); cvs = Canvas(S); w = len(top); cols = np.nonzero(top > 0)[0]
        xs = rng.choice(cols, n, p=(fill[cols] + .15) / (fill[cols] + .15).sum()); order = np.argsort(rng.random(n))
        for i, k in enumerate(order):
            x_tip = (xs[k] + rng.uniform(0, 1)) / w * S; depth_ = i / n  # the first drawn stand behind: shorter and darker
            hgt = max(.12, top[xs[k]] * rng.uniform(.6 + .35 * depth_, 1.02)) * S; lean = rng.normal(0, .07) * S * leanmul + (x_tip - S / 2) * .12
            x0 = x_tip - lean if bottom else np.clip(x_tip - lean, .1 * S, .9 * S) * .55 + S / 2 * .45 + rng.normal(0, .05) * S
            if bottom: x0 = x_tip - lean
            blade(cvs, rng, x0, hgt, x_tip - x0, rng.uniform(16, 30) * wmul, (1, 1, 1), .5 + .55 * depth_ * rng.uniform(.8, 1.1))
        return cvs.tex(name, seed, how=f'{n} blades grown by rule to the height the game\'s {name}.png has in each column; grey for the game\'s tint', std=.3)
    recipe(name, ctm=0, group='plants')(fn)
tuft('short_grass', 70); tuft('tall_grass_top', 80, bottom=True); tuft('tall_grass_bottom', 90, bottom=True, wmul=1.1)
tuft('short_dry_grass', 50, .8); tuft('tall_dry_grass', 70, .8); tuft('seagrass', 30, 1.3); tuft('tall_seagrass_top', 30, 1.3, True); tuft('tall_seagrass_bottom', 34, 1.3, True)

def frond(cv, rng, base, tip, bend, g, S=PX, leaf=1.):
    """One fern frond: a bowed stem with leaflets on both sides, shorter towards its tip."""
    ctl = ((base[0] + tip[0]) / 2 + bend, (base[1] + tip[1]) / 2 - abs(bend) * .5); c = bezier(base, ctl, tip, 30); d = np.gradient(c, axis=0); d /= np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-6)
    L = np.linalg.norm(np.asarray(tip) - np.asarray(base)); cv.line(c, np.array([.7, .7, .7]) * g, max(2, L / 70), .5)
    for i in range(3, len(c) - 1, 2):
        t = i / len(c); ln = L * .2 * leaf * np.sin(np.pi * min(1, t * 1.25 + .12)) ** .8 * (1 - t * .55)
        for side in (-1, 1):
            a = np.deg2rad(58) * side; dirv = np.array([d[i, 0] * np.cos(a) - d[i, 1] * np.sin(a), d[i, 0] * np.sin(a) + d[i, 1] * np.cos(a)]); nv = np.array([-dirv[1], dirv[0]]); wd = ln * .13
            p = c[i]; cv.poly([p, p + dirv * ln * .35 + nv * wd, p + dirv * ln, p + dirv * ln * .35 - nv * wd], (1, 1, 1), .4 + .4 * g, np.full((S, S), g * rng.uniform(.85, 1.1), f32))

def fern(name, n=9, bottom=False):
    def fn(N, seed):
        S = PX; rng = np.random.default_rng(seed); top, fill = silhouette(name); cvs = Canvas(S); w = len(top); cols = np.nonzero(top > 0)[0]
        for i in range(n):
            k = cols[int(i / (n - 1) * (len(cols) - 1))] if i % 2 == 0 else rng.choice(cols); g = .55 + .5 * i / n
            tipx = (k + .5) / w * S; tipy = S - max(.2, top[k] * rng.uniform(.8, 1.)) * S; bx = tipx if bottom else S / 2 + (tipx - S / 2) * .15
            frond(cvs, rng, (bx, S + 6), (tipx, tipy), (tipx - S / 2) * rng.uniform(.1, .35), g, S)
        return cvs.tex(name, seed, how=f'{n} fronds grown by rule within the outline of the game\'s {name}.png; grey for the game\'s tint', std=.3)
    recipe(name, ctm=0, group='plants')(fn)
fern('fern', 13); fern('large_fern_top', 13, True); fern('large_fern_bottom', 13, True)

def wheat(stage):
    name = f'wheat_stage_{stage}'
    def fn(N, seed):
        S = PX; rng = np.random.default_rng(seed); top, fill = silhouette(name); cvs = Canvas(S); w = len(top); cols = np.nonzero(top > 0)[0]; G = game_rgba(name); op = G[..., 3] > .5
        gl = lin(G[..., :3]); rows = np.nonzero(op.any(1))[0]; head = srgb(gl[rows[0]:rows[0] + max(2, len(rows) // 3)][op[rows[0]:rows[0] + max(2, len(rows) // 3)]].mean(0)); foot = srgb(gl[rows[-1] - max(1, len(rows) // 3):][op[rows[-1] - max(1, len(rows) // 3):]].mean(0))
        n = 26 + stage * 3
        for i in range(n):
            k = rng.choice(cols); x_tip = (k + rng.uniform(0, 1)) / w * S; hgt = max(.08, top[k] * rng.uniform(.72, 1.)) * S; g = .6 + .5 * i / n; lean = rng.normal(0, .035) * S
            c = mix(np.asarray(foot, f32), np.asarray(head, f32), .35)
            if stage >= 5:  # a stalk with an ear of grain and its awns
                ear = hgt * rng.uniform(.3, .4); blade(cvs, rng, x_tip - lean, hgt - ear * .5, lean, rng.uniform(7, 11), foot, g, rib=False)
                ex, ey = x_tip, S + 4 - hgt + ear * .5
                for j in range(9):
                    yy = ey - ear * j / 9 + ear * .45; side = (-1) ** j; r = ear * .09 * (1 - .05 * j)
                    pts = cv2.ellipse2Poly((int(ex + side * r * .9), int(yy)), (int(r * 1.15) + 1, int(r * 1.9) + 1), int(-18 * side), 0, 360, 30); cvs.poly(pts, np.asarray(head) * (1.05 if side > 0 else .9), .7, np.full((S, S), g, f32))
                    cvs.line([(ex + side * r, yy - r), (ex + side * r * 4.2 + rng.normal(0, 3), yy - ear * rng.uniform(.45, .7))], np.asarray(head) * g * 1.1, 1.6, .6, .8)
            else: blade(cvs, rng, x_tip - lean, hgt, lean, rng.uniform(9, 17), c, g)
        return cvs.tex(name, seed, how=f'stalks {"with ears and awns " if stage >= 5 else ""}grown by rule to the height of the game\'s {name}.png, in its colours', keep=1.)
    recipe(name, ctm=0, group='plants', also=(f'wheat_stage{stage}',))(fn)
for st in range(8): wheat(st)

def cane(name='sugar_cane'):
    def fn(N, seed):
        S = PX; rng = np.random.default_rng(seed); top, fill = silhouette(name); cvs = Canvas(S); w = len(top); x, y = grid(S)
        run = fill > .75; xs = []; k = 0  # the canes: runs of columns the game's picture fills
        while k < w:
            if run[k]:
                j = k
                while j < w and run[j]: j += 1
                xs.append(((k + j) / 2 / w * S, (j - k) / w * S)); k = j
            else: k += 1
        if not xs: xs = [(S * .25, S * .12), (S * .55, S * .12), (S * .8, S * .1)]
        for cx, wd in xs:
            wd = max(wd, S * .08); prof = np.sqrt(np.clip(1 - ((x - cx) / (wd / 2)) ** 2, 0, 1)); off = rng.uniform(0, S)
            ring = np.minimum(1, np.abs(wrapd(y + off, S / 3.) / 7.)); shade = (.55 + .5 * prof) * (.7 + .3 * ring) * (1 + .06 * np.sin(x / 2.3))
            cvs.poly([(cx - wd / 2, -4), (cx + wd / 2, -4), (cx + wd / 2, S + 4), (cx - wd / 2, S + 4)], (1, 1, 1), .8, shade); cvs.h = np.where(np.abs(x - cx) < wd / 2, .3 + .6 * prof, cvs.h)
            for _ in range(3):
                by = rng.uniform(.15, .95) * S; side = rng.choice((-1, 1)); blade(cvs, rng, cx + side * wd * .3, rng.uniform(.18, .34) * S, side * rng.uniform(.1, .2) * S, rng.uniform(14, 22), (1, 1, 1), rng.uniform(.75, 1.05), base_y=by)
        return cvs.tex(name, seed, how=f'canes with joints and leaves drawn by rule where the game\'s {name}.png has its canes, in its colour', std=.3)
    recipe(name, ctm=0, group='plants')(fn)
cane()

# vine: ivy leaves from a scan over as much of the face as the game's vine covers; grey for the tint
def vine(name='vine'):
    def fn(N, seed):
        S = PX; rng = np.random.default_rng(seed); cover = float((game_rgba(name)[..., 3] > .5).mean()); col, al, h = scatter(S, sprites('LeafSet017'), rng, .34, 2, (cover * .6, cover))
        m = (al > .5).astype(f32); col = grade(np.clip(col, 0, 1), game_colour(name), 0., std=.3, mask=m); fill = srgb(lin(col)[m > .5].mean(0) * .7)
        return Tex(col * al[..., None] + fill * (1 - al[..., None]), h, .03, alpha=al, sources=src('LeafSet017'), rough=.6, how='ivy leaves cut from the scanned atlas LeafSet017, scattered over as much of the face as the game\'s vine covers; grey for the game\'s tint')
    recipe(name, ctm=0, group='plants')(fn)
vine()

# flowering azalea: its leaves, with small five-petal flowers set by rule
def flowering(name='flowering_azalea_leaves', base_atlas='LeafSet002'):
    if name not in RECIPES: return
    inner = RECIPES[name]['fn']
    def fn(N, seed):
        t = inner(N, seed); S = t.col.shape[1]; rng = np.random.default_rng(seed + 9); cvs = Canvas(S); G = game_rgba(name); gl = lin(G[..., :3]); pink = (gl[..., 0] > gl[..., 1] * 1.25) & (G[..., 3] > .5)
        pc = srgb(gl[pink].mean(0)) if pink.any() else np.array([.86, .48, .8], f32); n = max(4, int(pink.mean() * 60))
        for _ in range(n * N * N):
            cx, cy, r = rng.uniform(.08, .92) * S, rng.uniform(.08, .92) * S, rng.uniform(.045, .07) * PX; a0 = rng.uniform(0, 360)
            for p in range(5):
                a = np.deg2rad(a0 + p * 72); pts = cv2.ellipse2Poly((int(cx + np.cos(a) * r * .62), int(cy + np.sin(a) * r * .62)), (int(r * .62), int(r * .4)), int(a0 + p * 72), 0, 360, 20); cvs.poly(pts, pc * rng.uniform(.9, 1.08), .95)
            cvs.poly(cv2.ellipse2Poly((int(cx), int(cy)), (int(r * .2) + 1, int(r * .2) + 1), 0, 0, 360, 30), (.98, .9, .6), 1.)
        t.col = t.col * (1 - cvs.a[..., None]) + cvs.col * cvs.a[..., None]; t.alpha = np.maximum(t.alpha, cvs.a); t.h = np.maximum(t.h, cvs.h * cvs.a)
        t.col = grade(t.col, game_colour(name), 1., mask=(t.alpha > .5).astype(f32)); t.how += '; five-petal flowers set by rule in the colour of the game\'s'; return t
    RECIPES[name]['fn'] = fn
flowering()

# the game's own drawings, redrawn large: flowers, saplings, crops, cactus and the like
PLANT = dict(asset=None, depth=.012, hgame=.8, group='plants', rough=.6, grain=.07)
for name in ('dandelion', 'poppy', 'blue_orchid', 'allium', 'azure_bluet', 'red_tulip', 'orange_tulip', 'white_tulip', 'pink_tulip', 'oxeye_daisy', 'cornflower', 'lily_of_the_valley', 'wither_rose', 'torchflower',
             'sunflower_front', 'sunflower_back', 'sunflower_top', 'sunflower_bottom', 'lilac_top', 'lilac_bottom', 'rose_bush_top', 'rose_bush_bottom', 'peony_top', 'peony_bottom', 'dead_bush', 'lily_pad',
             'oak_sapling', 'spruce_sapling', 'birch_sapling', 'jungle_sapling', 'acacia_sapling', 'dark_oak_sapling', 'cherry_sapling', 'mangrove_propagule', 'azalea_top', 'azalea_side', 'flowering_azalea_top', 'flowering_azalea_side',
             'brown_mushroom', 'red_mushroom', 'sweet_berry_bush_stage0', 'sweet_berry_bush_stage1', 'sweet_berry_bush_stage2', 'sweet_berry_bush_stage3', 'bamboo_stalk', 'bamboo_large_leaves', 'bamboo_small_leaves',
             'kelp', 'kelp_plant', 'cactus_side', 'cactus_top', 'cactus_bottom', 'cactus_flower', 'carrots_stage0', 'carrots_stage1', 'carrots_stage2', 'carrots_stage3', 'potatoes_stage0', 'potatoes_stage1', 'potatoes_stage2',
             'potatoes_stage3', 'beetroots_stage0', 'beetroots_stage1', 'beetroots_stage2', 'beetroots_stage3', 'melon_stem', 'pumpkin_stem', 'attached_melon_stem', 'attached_pumpkin_stem', 'nether_wart_stage0',
             'nether_wart_stage1', 'nether_wart_stage2', 'cocoa_stage0', 'cocoa_stage1', 'cocoa_stage2', 'pink_petals', 'pink_petals_stem', 'wildflowers', 'wildflowers_stem', 'leaf_litter', 'spore_blossom', 'spore_blossom_base',
             'big_dripleaf_top', 'big_dripleaf_stem', 'big_dripleaf_side', 'small_dripleaf_top', 'small_dripleaf_side', 'small_dripleaf_stem_top', 'small_dripleaf_stem_bottom', 'hanging_roots', 'moss_carpet', 'glow_lichen',
             'cobweb', 'bush', 'firefly_bush', 'cactus_flower', 'short_dry_grass', 'tall_dry_grass', 'mangrove_roots_top'):
    if name not in RECIPES: guided(name, **PLANT)
guided('mangrove_roots', 'japanese_cedar_bark', 1.0, detail=.7, depth=.03, hgame=.6, group='trees', rough=.9, cdetail=.3, also=('mangrove_roots_side',))
