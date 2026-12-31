"""The tools the pack's recipes are made of: scanned materials read at a block's scale, patterns several blocks wide with
no visible period, colour graded to the game's own, layouts laid by rule, and height turned into LabPBR relief.

Everything is periodic (it wraps) unless said otherwise, a block is PX pixels, colour is sRGB float 0..1, height is 0..1
with 1 the top of the surface.
"""
import glob, json, os
import cv2
import numpy as np
from PIL import Image

PX = 512
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
OUT = os.path.join(ROOT, 'outputs', 'texture-packs', 'fable')
SRC = os.path.join(OUT, 'sources')
GAME = os.path.join(ROOT, 'public', 'assets', 'blocks')
GAME64 = os.path.join(ROOT, 'public', 'assets', 'packs', 'faithful_64x')  # the game's default look: its own 64 px vanilla set, drawn in place of the 16 px file of the same name
def game_file(name):
    """The picture the game draws for a texture name: the default 64 px set's when it has one, else the 16 px file. None: the game has no such texture."""
    for d in (GAME64, GAME):
        f = os.path.join(d, name + '.png')
        if os.path.exists(f): return f
f32 = np.float32

RECIPES = {}
def recipe(name, ctm=0, group='', also=(), seed=None, **kw):
    """Register fn(N, seed, **kw) -> Tex as the recipe of a block texture. ctm: the world draws it as a ctm x ctm pattern."""
    import zlib
    def deco(fn):
        if not game_file(name): return fn  # the pack holds the game's textures, by the game's names
        RECIPES[name] = dict(fn=fn, ctm=ctm, group=group, also=tuple(also), seed=seed if seed is not None else zlib.crc32(name.encode()) % 100000, kw=kw); return fn
    return deco

# ---------------------------------------------------------------- colour
def lin(s): s = np.asarray(s, f32); return np.where(s <= .04045, s / 12.92, ((s + .055) / 1.055) ** 2.4).astype(f32)
def srgb(l): l = np.clip(np.asarray(l, f32), 0, None); return np.where(l <= .0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - .055).astype(f32)
LUMA = np.array([.2126, .7152, .0722], f32)
def luma(rgb): return lin(rgb) @ LUMA

_target = {}
WRAPPED = {'red_sandstone', 'red_sandstone_top', 'red_sandstone_bottom', 'dark_prismarine', 'prismarine_bricks'}  # game pictures with a channel that wrapped round (pixels like 160,63,245 in an orange stone)
def game_colour(name):
    """The mean colour (sRGB 0..1) of the game's own texture: the colour a block must keep. A number, not pixels."""
    if name not in _target:
        a = game_rgba(name); m = a[..., 3] > .5; _target[name] = srgb(lin(a[..., :3])[m].mean(0)) if m.any() else np.array([.5, .5, .5], f32)
    return _target[name]

def game_alpha(name):
    return game_rgba(name)[..., 3]

def game_std64(name):
    """How much the game's texture varies in brightness when a block is 64 px (the relative spread): what the eye reads as its grain."""
    a = game_rgba(name); m = a[..., 3] > .5
    if a.shape[0] > 64: a = cv2.resize(a, (64, 64), interpolation=cv2.INTER_AREA)
    Y = luma(a[..., :3]); Y = Y[a[..., 3] > .5] if (a[..., 3] > .5).any() else Y.ravel(); return float(np.std(np.log(np.maximum(Y, 1e-4) / Y.mean())))

def grade(rgb, target, keep=.5, contrast=1., std=None, mask=None, limit=2.6, std64=None, px=None):
    """Tint a picture to a mean colour. keep: how much of its own colour variation stays (0 = one hue); contrast: its
    light-dark range, or std: the relative spread of its brightness to reach. std64: the spread it must have when a
    block is 64 px (only ever raised): a scan's grain is finer than the game's, and averages to nothing at that size,
    so what is wider than 1/64 block is made stronger until the block reads as the game's does."""
    l = lin(rgb); Y = l @ LUMA; m = (mask > .5) if mask is not None else np.ones(Y.shape, bool)
    l = Y[..., None] + (l - Y[..., None]) * keep
    Ym = max(float(Y[m].mean()), 1e-6)
    if std is not None:
        s = float(np.std(np.log(np.maximum(Y[m], 1e-4) / Ym))); contrast = std / max(s, 1e-4)
    dev = np.log(np.maximum(Y, 1e-4) / Ym); sd = float(dev[m].std()) + 1e-6; L = limit * sd
    if std64:
        coarse = blur(dev, (px or PX) / 128.); gc = float(np.clip(std64 / (float(coarse[m].std()) + 1e-6), 1., 4.5))
        Lc = limit * .85 * (float(coarse[m].std()) + 1e-6); coarse_l = Lc * np.tanh(coarse / Lc)  # no clod or fleck stands out of the rest: one that does is seen again at every period
        d2 = coarse_l * gc + (dev - coarse) * contrast; L = limit * (float(d2[m].std()) + 1e-6); new = L * np.tanh(d2 / L)
    else: new = L * np.tanh(dev / L) * contrast  # no single patch much darker or lighter than the rest: nothing to mark a repeat
    l = l * np.exp(new - dev)[..., None]
    t = lin(np.asarray(target, f32))
    for _ in range(4):
        l = np.clip(l * (t / np.maximum(l[m].mean(0), 1e-6)), 0, 1)
    return srgb(l)

def tone(rgb, gain):
    """Multiply the light of a picture (gain: a number or a map)."""
    g = np.asarray(gain, f32); return srgb(lin(rgb) * (g[..., None] if g.ndim == 2 else g))

def mix(a, b, t):
    t = np.asarray(t, f32); t = t[..., None] if t.ndim == 2 and a.ndim == 3 else t
    return a * (1 - t) + b * t

def smooth(x, lo=0., hi=1.):
    t = np.clip((np.asarray(x, f32) - lo) / (hi - lo), 0, 1); return t * t * (3 - 2 * t)

# ---------------------------------------------------------------- noise (periodic by construction)
def noise(shape, scale, seed=0, beta=2., octaves=None):
    """Periodic fractal noise, mean 0, std 1. scale: the size in pixels of its largest features."""
    h, w = (shape, shape) if isinstance(shape, int) else shape
    rng = np.random.default_rng(seed); F = np.fft.rfft2(rng.standard_normal((h, w)))
    fy = np.fft.fftfreq(h)[:, None]; fx = np.fft.rfftfreq(w)[None, :]; f = np.sqrt(fx * fx + fy * fy); f0 = 1 / scale
    amp = np.where(f < f0 * .7, 0, 1 / np.maximum(f, f0) ** (beta / 2 + .5)); amp[0, 0] = 0
    if octaves: amp = amp * (f < f0 * 2 ** octaves)
    n = np.fft.irfft2(F * amp, s=(h, w)); return ((n - n.mean()) / (n.std() + 1e-9)).astype(f32)

def blur(a, sigma, wrap=True):
    """Gaussian blur. A wide one is done on a reduced copy (the result has no fine detail to lose)."""
    if sigma <= 0: return a
    H, W = a.shape[:2]
    if sigma > 6:
        f = int(sigma // 3); h2, w2 = max(4, round(H / f)), max(4, round(W / f))
        small = cv2.resize(a, (w2, h2), interpolation=cv2.INTER_AREA)
        return cv2.resize(blur(small, sigma * w2 / W, wrap), (W, H), interpolation=cv2.INTER_CUBIC)
    pad = int(sigma * 3) + 2
    if pad >= min(H, W):
        t = np.tile(a, (3, 3) + (1,) * (a.ndim - 2)) if wrap else np.pad(a, ((H, H), (W, W)) + ((0, 0),) * (a.ndim - 2), mode='reflect')
        return cv2.GaussianBlur(t, (0, 0), sigma)[H:2 * H, W:2 * W]
    b = cv2.copyMakeBorder(a, pad, pad, pad, pad, cv2.BORDER_WRAP if wrap else cv2.BORDER_REFLECT)
    return cv2.GaussianBlur(b, (0, 0), sigma)[pad:-pad, pad:-pad]

def resize(a, size, wrap=True):
    """Resize (to (w, h) or a square side) with an area/Lanczos filter, keeping a wrapping picture wrapping."""
    w, h = (size, size) if isinstance(size, int) else size; H, W = a.shape[:2]
    if (W, H) == (w, h): return a
    if W > w: interp = cv2.INTER_AREA
    else: interp = cv2.INTER_CUBIC
    if not wrap or (interp == cv2.INTER_AREA and W % w == 0 and H % h == 0): return cv2.resize(a, (w, h), interpolation=interp)
    p = 8 * max(1, round(W / w)); p = min(p, H, W); b = cv2.copyMakeBorder(a, p, p, p, p, cv2.BORDER_WRAP); qx = round(p * w / W); qy = round(p * h / H)
    r = cv2.resize(b, (w + 2 * qx, h + 2 * qy), interpolation=interp); return r[qy:qy + h, qx:qx + w]

def warp(a, dx, dy):
    """Move the pixels of a wrapping picture by the maps (dx, dy), in pixels; it still wraps when the maps do."""
    H, W = a.shape[:2]; p = int(max(np.abs(dx).max(), np.abs(dy).max())) + 3; b = cv2.copyMakeBorder(a, p, p, p, p, cv2.BORDER_WRAP)
    x, y = np.meshgrid(np.arange(W, dtype=f32), np.arange(H, dtype=f32)); return cv2.remap(b, x + dx.astype(f32) + p, y + dy.astype(f32) + p, cv2.INTER_CUBIC)

def sharpen(a, amount=.35, sigma=.8, wrap=True): return a + (a - blur(a, sigma, wrap)) * amount

# ---------------------------------------------------------------- scanned materials
_cache = {}
def _read(path, grey=False):
    im = cv2.imread(path, cv2.IMREAD_UNCHANGED)
    if im is None: raise FileNotFoundError(path)
    mx = 65535. if im.dtype == np.uint16 else 255.
    if im.ndim == 3: im = im[..., :3][..., ::-1]
    if grey and im.ndim == 3: im = im.mean(2)
    return (im.astype(f32) / mx)

def scan(asset, blocks=None, res=None, flat=None):
    """A scanned material: {'col': sRGB, 'h': height 0..1, 'a': opacity}, resized so the scan covers `blocks` blocks
    (a number, or None to leave it at its own size). flat: take out light-dark drift wider than this many blocks.
    Poly Haven ids are lower case, ambientCG ids start with a capital."""
    key = (asset, blocks, res, flat)
    if key in _cache: return _cache[key]
    acg = asset[0].isupper(); d = os.path.join(SRC, 'ambientcg' if acg else 'polyhaven', asset); out = {'asset': asset}
    def find(*pats):
        for p in pats:
            f = sorted(glob.glob(os.path.join(d, p)))
            if res: f = [x for x in f if res.lower() in os.path.basename(x).lower()] or f
            if f: return f[-1]
    c = find('*_Color.*', 'Diffuse_[24]k.*', 'Diffuse_*'); hh = find('*_Displacement.*', 'Displacement_[24]k.*', 'Displacement_*'); op = find('*_Opacity.*')
    out['col'] = _read(c)
    if hh: out['h'] = _read(hh, True)
    if op: out['a'] = _read(op, True)
    if 'h' in out:
        lo, hi = np.percentile(out['h'], [.5, 99.5]); out['h'] = np.clip((out['h'] - lo) / max(hi - lo, 1e-6), 0, 1)
    if blocks:
        s = round(blocks * PX)
        for k in ('col', 'h', 'a'):
            if k in out: out[k] = resize(out[k], s)
    if flat:
        out['col'] = flatten(out['col'], flat * PX)
        if 'h' in out: out['h'] = np.clip(flatten(out['h'], flat * PX * 1.5), 0, 1)
    _cache[key] = out; return out

def flatten(a, sigma):
    """Take the large light-dark drift out of a scan (what makes a tile's repeat show), keeping its mean."""
    if a.ndim == 3:
        l = lin(a); low = np.dstack([blur(l[..., i], sigma) for i in range(3)]); return srgb(np.clip(l * (low.mean((0, 1)) / np.maximum(low, 1e-3)), 0, 1))
    low = blur(a, sigma); return a - low + low.mean()

class Tex:
    """One texture or pattern: colour, height, how deep the height is (metres), alpha, and what it is made of."""
    def __init__(self, col, h=None, depth=.02, alpha=None, wrap=True, sources=(), how='', rough=.8, metal=0., ao=1., strength=1.3):
        self.col = np.clip(col.astype(f32), 0, 1); self.h = np.full(col.shape[:2], 1, f32) if h is None else np.clip(h.astype(f32), 0, 1)
        self.depth, self.alpha, self.wrap, self.sources, self.how, self.rough, self.metal, self.ao, self.strength = depth, alpha, wrap, list(sources), how, rough, metal, ao, strength

def synth(mat, N, cells=3, seed=0, hbias=0., sharp=6., iso=True, warp=.35, size=None):
    """An N x N block pattern from a wrapping scan, with no period inside it: the pattern is cut into irregular cells
    (cells x cells a pattern) and each cell is filled from another place in the scan (turned, when the material has no
    direction). hbias > 0 lets the higher of two overlapping surfaces win, so pebbles and stones stay whole."""
    S = size or N * PX; col, h = mat['col'], mat.get('h'); P = col.shape[0]; rng = np.random.default_rng(seed)
    K = cells; cell = S / K
    seeds = []  # scattered with a least distance, not on a grid: a grid of cells shows from far above
    while len(seeds) < K * K:
        for _ in range(400):
            c = rng.uniform(0, S, 2)
            if all(np.hypot(wrapd(c[0] - a, S), wrapd(c[1] - b, S)) > cell * .62 for a, b in seeds): seeds.append((c[0], c[1])); break
        else: seeds.append(tuple(rng.uniform(0, S, 2)))
    wx = noise(S, cell * 1.2, seed + 11, octaves=4) * cell * warp; wy = noise(S, cell * 1.2, seed + 12, octaves=4) * cell * warp
    hb = blur(h, 5) if (hbias and h is not None) else None  # the height that decides which surface wins, without its grain
    fine = noise(S, 40, seed + 13, octaves=2) * cell * .05  # (no pixel-scale part: a border must be a line, not a stipple)
    acc = np.zeros((S, S, 3), f32); acch = np.zeros((S, S), f32); wsum = np.zeros((S, S), f32)
    R = int(min(cell * 1.2, S / 2 - 1)); dx = np.arange(-R, R); rad = np.sqrt(dx[None, :] ** 2 + dx[:, None] ** 2).astype(f32); edge = smooth(R - rad, 0, R * .15)
    for sx, sy in seeds:
        ox, oy = rng.integers(0, P, 2); k = int(rng.integers(0, 4)) if iso else 0; fl = iso and rng.random() < .5
        c = np.rot90(col, k); hh = np.rot90(h, k) if h is not None else None; hbk = np.rot90(hb, k) if hb is not None else None
        if fl: c = c[:, ::-1]; hh = hh[:, ::-1] if hh is not None else None; hbk = hbk[:, ::-1] if hbk is not None else None
        ix = (int(sx) + dx) % S; iy = (int(sy) + dx) % S; px, py = (dx + ox) % P, (dx + oy) % P; sub = np.ix_(iy, ix)
        d = np.sqrt((dx[None, :] + wx[sub]) ** 2 + (dx[:, None] + wy[sub]) ** 2) + fine[sub]
        w = np.exp(-sharp * (d / cell) ** 2 * 4)
        pc = c[np.ix_(py, px)]; ph = hh[np.ix_(py, px)] if hh is not None else None
        if hbk is not None: w = w * np.exp(hbias * (hbk[np.ix_(py, px)] - .5) * 8)
        w = w * edge + 1e-12
        acc[sub] += pc * w[..., None]; wsum[sub] += w
        if ph is not None: acch[sub] += ph * w
    out = {'col': acc / wsum[..., None], 'asset': mat.get('asset')}
    if h is not None: out['h'] = acch / wsum
    return out

def tile_of(mat, N, size=None):
    """The scan itself as an N x N pattern (the scan covers the whole pattern)."""
    S = size or N * PX; out = {'asset': mat.get('asset')}
    for k in ('col', 'h', 'a'):
        if k in mat: out[k] = resize(mat[k], S)
    return out

def take(mat, rng, w, h, flip=True):
    """A w x h piece of a wrapping scan from a random place."""
    P, Q = mat['col'].shape[:2]; oy, ox = int(rng.integers(0, P)), int(rng.integers(0, Q))
    iy, ix = (np.arange(h) + oy) % P, (np.arange(w) + ox) % Q
    c = mat['col'][np.ix_(iy, ix)]; hh = mat['h'][np.ix_(iy, ix)] if 'h' in mat else np.full((h, w), .5, f32)
    if flip and rng.random() < .5: c, hh = c[:, ::-1], hh[:, ::-1]
    if flip and rng.random() < .5: c, hh = c[::-1], hh[::-1]
    return c, hh

# ---------------------------------------------------------------- relief (LabPBR)
def gradient(h, wrap=True):
    if wrap: return (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / 2, (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / 2
    p = np.pad(h, 1, mode='edge'); return (p[1:-1, 2:] - p[1:-1, :-2]) / 2, (p[2:, 1:-1] - p[:-2, 1:-1]) / 2

def relief(h, depth, px=PX, wrap=True, strength=1.3, ao=1.):
    """LabPBR normal picture from a height map: R, G the normal (DirectX: green points down the picture), B the
    ambient occlusion, A the height (255 the top). depth: the height's full range in metres; px: pixels a metre."""
    hm = h.astype(f32) * depth; gx, gy = gradient(hm, wrap); k = px * strength
    nx, ny = -gx * k, -gy * k; nz = 1 / np.sqrt(nx * nx + ny * ny + 1); nx, ny = nx * nz, ny * nz
    occ = np.zeros_like(hm)
    for r, wgt in ((2.5, .5), (7, .6), (20, .7), (56, .5)):
        rr = r * px / PX
        occ += wgt * np.clip((blur(hm, rr, wrap) - hm) / (rr / px), 0, 1.2)
    a = np.clip(1 - np.tanh(occ * .9 * ao) * .6, .4, 1)
    full = .12  # metres: the depth that takes the whole of the height channel
    A = np.clip(1 - (1 - h) * depth / full, 1 / 255, 1)
    return np.dstack([nx * .5 + .5, ny * .5 + .5, a, A]).astype(f32)

def to8(a): return (np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)

def reduce_tex(col, alpha, rel, size, wrap=True):
    """A master reduced to size (w, h): area filter and a light sharpen for the colour, normals renormalised."""
    if col.shape[1] == size[0] and col.shape[0] == size[1]: return col, alpha, rel
    c = np.clip(sharpen(resize(col, size, wrap), .3, .7, wrap), 0, 1)
    a = None if alpha is None else np.clip(resize(alpha, size, wrap), 0, 1)
    r = resize(rel, size, wrap); n = r[..., :2] * 2 - 1; z = np.sqrt(np.clip(1 - (n ** 2).sum(2), .05, 1)); ln = np.sqrt((n ** 2).sum(2) + z * z)
    r = np.dstack([n[..., 0] / ln * .5 + .5, n[..., 1] / ln * .5 + .5, np.clip(r[..., 2], 0, 1), np.clip(r[..., 3], 1 / 255, 1)])
    return c, a, r

# ---------------------------------------------------------------- shapes
def wrapd(a, period):
    """A distance wrapped into [-period/2, period/2)."""
    return (a + period / 2) % period - period / 2

def sd_box(px, py, hx, hy, r=0.):
    """Signed distance to a box of half-size (hx, hy) with corners of radius r (negative inside)."""
    qx, qy = np.abs(px) - (hx - r), np.abs(py) - (hy - r)
    return np.sqrt(np.maximum(qx, 0) ** 2 + np.maximum(qy, 0) ** 2) + np.minimum(np.maximum(qx, qy), 0) - r

def grid(S, T=None):
    y, x = np.mgrid[0:(T or S), 0:S].astype(f32); return x + .5, y + .5

# ---------------------------------------------------------------- the game's own layout, as a guide
def game_rgba(name):
    f = game_file(name); a = np.asarray(Image.open(f).convert('RGBA'), f32) / 255; w = min(a.shape[:2]); a = a[:w, :w].copy()
    if name in WRAPPED and f.startswith(GAME + os.sep):  # the wrapped pixels take the picture's middle colour: the block as it was meant
        med = np.median(a[..., :3].reshape(-1, 3), 0); bad = (np.abs(a[..., :3] - med) > .45).any(2); a[bad, :3] = med
    return a

def vector_up(name, S=PX, K=28, soft=26., wrap=False, crisp=False):
    """The game's small texture redrawn large as clean shapes: its colours are taken as regions, each region's mask is
    enlarged smoothly, and every output pixel takes the region that is strongest there. Returns colour (sRGB), alpha,
    and the regions' brightness as a smooth height guide."""
    G = game_rgba(name); w = G.shape[0]; a = G[..., 3]; rgb = G[..., :3]; op = a > .5
    cols = rgb[op] if op.any() else rgb.reshape(-1, 3); uniq, inv = np.unique((cols * 255).round().astype(np.int32), axis=0, return_inverse=True); inv = inv.reshape(-1)
    if len(uniq) > K:
        _, lab, cen = cv2.kmeans(uniq.astype(f32), K, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 30, .5), 3, cv2.KMEANS_PP_CENTERS); inv = lab.ravel()[inv]; uniq = cen
    pal = uniq.astype(f32) / 255; idx = np.full((w, w), -1, np.int32); idx[op if op.any() else np.ones_like(op)] = inv
    if (idx < 0).any():  # carry the nearest colour under the holes, so an edge has no dark fringe
        filled = idx.copy()
        for _ in range(w):
            if not (filled < 0).any(): break
            for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
                sh = np.roll(filled, (dy, dx), (0, 1)); m = (filled < 0) & (sh >= 0); filled[m] = sh[m]
        idx = filled
    mode = cv2.BORDER_WRAP if wrap else cv2.BORDER_REPLICATE; pad = 2
    def up(m):
        m = cv2.copyMakeBorder(m.astype(f32), pad, pad, pad, pad, mode); k = S // w
        if crisp: m = cv2.GaussianBlur(cv2.resize(m, ((w + 2 * pad) * k, (w + 2 * pad) * k), interpolation=cv2.INTER_NEAREST), (0, 0), k * .2)  # straight edges stay straight, corners a little round
        else: m = cv2.resize(m, ((w + 2 * pad) * k, (w + 2 * pad) * k), interpolation=cv2.INTER_CUBIC)
        return m[pad * k:pad * k + S, pad * k:pad * k + S]
    acc = np.zeros((S, S, 3), f32); ws = np.zeros((S, S), f32)
    for i in range(len(pal)):
        m = up(idx == i); wgt = np.exp(np.clip(soft * (m - .5), -30, 30)); acc += lin(pal[i])[None, None, :] * wgt[..., None]; ws += wgt
    col = srgb(acc / ws[..., None]); alpha = smooth(up(a), .42, .58) if (a < .99).any() else None
    return col, alpha, luma(col)
