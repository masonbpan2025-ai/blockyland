// Clip 4's heads, close: node src/cinema/broken-blocks/episode-4/clips/clip04/headCrops.mjs <dir with rolls.mjs's t*.png> <rolls log> <out.jpg> [size=150]
// Crops each measured head (rolls.mjs's "at") from its frame and tiles them, each labelled with the time, the name and the
// measured screen roll / world roll / picture tilt, so the heads a reviewer called rolled are seen beside their numbers.
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
const [dir, log, out, size = "150", zoom = "2"] = process.argv.slice(2), S = +size, Z = +zoom, cells = [];
let W = 0, H = 0;
for (const line of readFileSync(log, 'utf8').split('\n')) {
  const m = /^([\d.]+) (\{.*\})$/.exec(line.trim()); if (!m) continue;
  const t = +m[1], info = JSON.parse(m[2]);
  for (const [n, o] of Object.entries(info.out)) {
    if (!W) ({ width: W, height: H } = await sharp(`${dir}/t${t.toFixed(2)}.png`).metadata());
    const cx = (o.at[0] + 1) / 2 * W, cy = (1 - o.at[1]) / 2 * H, half = S / 2 / Z;
    const left = Math.round(Math.max(0, Math.min(W - 2 * half, cx - half))), top = Math.round(Math.max(0, Math.min(H - 2 * half, cy - half)));
    const label = `${t} ${n} s${o.screen} w${o.world}${o.tilt !== undefined ? ` p${o.tilt}/${o.neck}` : ''}`;
    const crop = await sharp(`${dir}/t${t.toFixed(2)}.png`).extract({ left, top, width: Math.round(2 * half), height: Math.round(2 * half) }).resize(S, S).toBuffer();
    const svg = Buffer.from(`<svg width="${S}" height="${S}"><rect x="0" y="0" width="${S}" height="16" fill="black" opacity=".7"/><text x="3" y="12" font-size="11" fill="white" font-family="Arial">${label}</text></svg>`);
    cells.push(await sharp(crop).composite([{ input: svg, top: 0, left: 0 }]).png().toBuffer());
  }
}
const cols = Math.min(8, cells.length), rows = Math.ceil(cells.length / cols);
await sharp({ create: { width: cols * S, height: rows * S, channels: 3, background: '#222' } }).composite(cells.map((input, i) => ({ input, left: (i % cols) * S, top: Math.floor(i / cols) * S }))).jpeg({ quality: 85 }).toFile(out);
console.log(out, cells.length, 'heads');
