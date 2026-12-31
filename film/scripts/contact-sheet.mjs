// A numbered contact sheet of t<sec>.png frames:  node film/scripts/contact-sheet.mjs <dir> <out.jpg> [cols] [width] [only these seconds, "1.2,3"]
// One processor thread and no second compression: the old copies (clips/sheet.mjs of each episode) took three of the machine's eight
// threads while other jobs were drawing (2026-12-24). They call this file now.
import sharp from 'sharp';
import { readdirSync } from 'node:fs';
sharp.concurrency(1); sharp.cache(false);
const [dir, out, cols = '4', w = '480', only] = process.argv.slice(2), C = +cols;
const W = C * +w > 7680 ? Math.floor(+w / C) : +w, H = Math.round(W * 9 / 16); // [width] is a tile's; 8 tiles of 2400 can only mean a sheet of 2400
if (W !== +w) console.log(`tiles of ${w} would make a sheet ${C * +w} wide: ${w} is taken as the sheet's width, ${W} a tile`);
const fs = readdirSync(dir).filter(f => /^t[\d.]+\.png$/.test(f) && (!only || only.split(',').some(t => f === `t${(+t).toFixed(2)}.png`))).sort((a, b) => parseFloat(a.slice(1)) - parseFloat(b.slice(1)));
// Each tile is copied into the sheet's own pixels as it is read, so a set of 400 needs the memory of one sheet (kept side by side, they took 3 GB).
const across = Math.max(1, Math.min(C, fs.length)), width = across * W, height = Math.max(1, Math.ceil(fs.length / across)) * H, sheet = Buffer.alloc(width * height * 3);
for (const [i, f] of fs.entries()) {
  const label = Buffer.from(`<svg width="${W}" height="24"><rect width="70" height="24" fill="#000a"/><text x="6" y="17" font-size="16" fill="#ffe878" font-family="Arial">${f.slice(1, -4)}</text></svg>`);
  const tile = await sharp(`${dir}/${f}`, { sequentialRead: true }).resize(W, H).composite([{ input: label, left: 0, top: 0 }]).removeAlpha().toColourspace('srgb').raw().toBuffer();
  const x = (i % across) * W, y = Math.floor(i / across) * H; for (let r = 0; r < H; r++) tile.copy(sheet, ((y + r) * width + x) * 3, r * W * 3, (r + 1) * W * 3);
}
if (height > 65500) throw new Error(`the sheet would be ${height} high (a jpg ends at 65535): more columns, or fewer seconds`);
await sharp(sheet, { raw: { width, height, channels: 3 }, limitInputPixels: false }).jpeg({ quality: 82 }).toFile(out);
console.log(fs.length, 'frames ->', out);
