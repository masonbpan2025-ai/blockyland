// A contact sheet of the t<sec>.png frames of a folder (clips/frames-any.mjs output): node film/scripts/sheet-pngs.mjs <dir> <out.jpg> [cols=4] [width=1568]
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp';
const [dir, out, cols = 4, width = 1568] = process.argv.slice(2);
const files = fs.readdirSync(dir).filter(f => /^t[\d.]+\.png$/.test(f)).sort((a, b) => parseFloat(a.slice(1)) - parseFloat(b.slice(1)));
const w = Math.floor(width / cols), h = Math.round(w * 9 / 16), rows = Math.ceil(files.length / cols);
const tiles = await Promise.all(files.map(async (f, i) => ({ input: await sharp(path.join(dir, f)).resize(w, h).composite([{ input: Buffer.from(`<svg width="${w}" height="26"><text x="4" y="20" font-size="20" font-weight="bold" fill="#ff0" stroke="#000" stroke-width="1">${f.slice(1, -4)}</text></svg>`), top: 0, left: 0 }]).png().toBuffer(), left: (i % cols) * w, top: Math.floor(i / cols) * h })));
await sharp({ create: { width: w * cols, height: h * rows, channels: 3, background: '#000' } }).composite(tiles).jpeg({ quality: 82 }).toFile(out); console.log(out, files.length);
