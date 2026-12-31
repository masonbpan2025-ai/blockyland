// Pictures packed for the graphics card (BC3 and BC5: a quarter of the memory), with their smaller copies (mips). A pack
// at 512 fills some 100 to 160 layers a scene: uncompressed that is over half a gigabyte for one side of a comparison. Pure:
// tests/shaderShowcase.test.js decodes what it writes.

/** One channel of a 4x4 block as BC4: two ends and 16 three-bit steps between. `at` = the block's first byte in `src`. */
function channel(src, at, row, out, o) {
  let lo = 255, hi = 0;
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const v = src[at + y * row + x * 4]; if (v < lo) lo = v; if (v > hi) hi = v; }
  out[o] = hi; out[o + 1] = lo;
  if (hi === lo) { out.fill(0, o + 2, o + 8); return; }
  // steps from hi (0) to lo (7) are stored as 0, 2, 3 ... 7, 1
  const k = 7 / (hi - lo); let bits = 0, n = 0, p = o + 2;
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const s = ((hi - src[at + y * row + x * 4]) * k + .5) | 0;
    bits |= (s === 0 ? 0 : s === 7 ? 1 : s + 1) << n; n += 3;
    while (n >= 8) { out[p++] = bits & 255; bits >>>= 8; n -= 8; }
  }
}
/** The colour of a 4x4 block as BC1: the ends of its colours' spread and 16 two-bit steps between. */
function colour(src, at, row, out, o) {
  let r0 = 255, g0 = 255, b0 = 255, r1 = 0, g1 = 0, b1 = 0, mr = 0, mg = 0, mb = 0;
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const i = at + y * row + x * 4, r = src[i], g = src[i + 1], b = src[i + 2]; if (r < r0) r0 = r; if (r > r1) r1 = r; if (g < g0) g0 = g; if (g > g1) g1 = g; if (b < b0) b0 = b; if (b > b1) b1 = b; mr += r; mg += g; mb += b; }
  mr /= 16; mg /= 16; mb /= 16;
  // the box's diagonal that follows the colours: red and blue may fall where green rises
  let rg = 0, bg = 0; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const i = at + y * row + x * 4, g = src[i + 1] - mg; rg += (src[i] - mr) * g; bg += (src[i + 2] - mb) * g; }
  if (rg < 0) { const t = r0; r0 = r1; r1 = t; } if (bg < 0) { const t = b0; b0 = b1; b1 = t; }
  const ir = (r1 - r0) / 32, ig = (g1 - g0) / 32, ib = (b1 - b0) / 32;
  const pack = (r, g, b) => (Math.round(r * 31 / 255) << 11) | (Math.round(g * 63 / 255) << 5) | Math.round(b * 31 / 255);
  let a = pack(r1 - ir, g1 - ig, b1 - ib), c = pack(r0 + ir, g0 + ig, b0 + ib);
  if (a < c) { const t = a; a = c; c = t; }
  out[o] = a & 255; out[o + 1] = a >> 8; out[o + 2] = c & 255; out[o + 3] = c >> 8;
  if (a === c) { out[o + 4] = out[o + 5] = out[o + 6] = out[o + 7] = 0; return; }
  const ar = (a >> 11) * 255 / 31, ag = (a >> 5 & 63) * 255 / 63, ab = (a & 31) * 255 / 31, dr = (c >> 11) * 255 / 31 - ar, dg = (c >> 5 & 63) * 255 / 63 - ag, db = (c & 31) * 255 / 31 - ab, k = 3 / (dr * dr + dg * dg + db * db);
  for (let y = 0; y < 4; y++) { let bits = 0; for (let x = 0; x < 4; x++) {
    const i = at + y * row + x * 4, t = ((src[i] - ar) * dr + (src[i + 1] - ag) * dg + (src[i + 2] - ab) * db) * k, s = t < .5 ? 0 : t < 1.5 ? 2 : t < 2.5 ? 3 : 1;
    bits |= s << (x * 2); } out[o + 4 + y] = bits; }
}

/** RGBA pixels (s x s) as blocks: 'bc3' (colour and alpha) or 'bc5' (red and green). A side under 4 repeats its pixels. */
export function compress(src, s, kind) {
  let row = s * 4;
  if (s < 4) { const d = new Uint8Array(64); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) for (let k = 0; k < 4; k++) d[(y * 4 + x) * 4 + k] = src[((y % s) * s + (x % s)) * 4 + k]; src = d; row = 16; s = 4; }
  const out = new Uint8Array(s * s); let o = 0;
  for (let y = 0; y < s; y += 4) for (let x = 0; x < s; x += 4, o += 16) {
    const at = y * row + x * 4;
    if (kind === 'bc3') { channel(src, at + 3, row, out, o); colour(src, at, row, out, o + 8); }
    else { channel(src, at, row, out, o); channel(src, at + 1, row, out, o + 8); }
  }
  return out;
}

const LIN = new Float32Array(256).map((_, i) => { const s = i / 255; return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4; });
const SRGB = new Uint8Array(4097).map((_, i) => { const l = i / 4096; return Math.round(255 * (l <= .0031308 ? l * 12.92 : 1.055 * l ** (1 / 2.4) - .055)); });

/** A picture and all its halves down to one pixel. `light`: average as light (a colour); `holes`: as many solid pixels at every size. */
export function mipChain(src, s, { light = false, holes = false } = {}) {
  const chain = [src];
  const share = a => { let n = 0; for (let i = 3; i < a.length; i += 4) if (a[i] >= 128) n++; return n / (a.length / 4); };
  const solid = holes ? share(src) : 1;
  for (let w = s >> 1; w >= 1; w >>= 1) {
    const from = chain.at(-1), W = w * 2, to = new Uint8ClampedArray(w * w * 4);
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
      const i = (y * 2 * W + x * 2) * 4, j = i + 4, k = i + W * 4, l = k + 4, o = (y * w + x) * 4;
      if (!light) { for (let c = 0; c < 4; c++) to[o + c] = (from[i + c] + from[j + c] + from[k + c] + from[l + c] + 2) >> 2; continue; }
      const a = from[i + 3], b = from[j + 3], d = from[k + 3], e = from[l + 3], sum = a + b + d + e;
      for (let c = 0; c < 3; c++) to[o + c] = sum ? SRGB[((LIN[from[i + c]] * a + LIN[from[j + c]] * b + LIN[from[k + c]] * d + LIN[from[l + c]] * e) / sum * 4096 + .5) | 0] : 0;
      to[o + 3] = (sum + 2) >> 2;
    }
    chain.push(to);
  }
  if (holes) {
    // no dark rims: a hole takes the colour of what is around it, from the smaller copies up
    for (let n = chain.length - 2; n >= 0; n--) { const a = chain[n], b = chain[n + 1], w = s >> n; for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4; if (a[o + 3] < 8) { const p = ((y >> 1) * (w >> 1) + (x >> 1)) * 4; a[o] = b[p]; a[o + 1] = b[p + 1]; a[o + 2] = b[p + 2]; } } }
    for (const a of chain.slice(1)) { // and far leaves neither close up nor thin out
      const count = new Uint32Array(257); for (let i = 3; i < a.length; i += 4) count[a[i]]++;
      let t = 256, n = 0; const want = solid * a.length / 4; while (t > 1 && n < want - .5) n += count[--t];
      if (t < 256 && t !== 128) for (let i = 3; i < a.length; i += 4) a[i] = a[i] * 128 / t;
    }
  }
  return chain;
}
