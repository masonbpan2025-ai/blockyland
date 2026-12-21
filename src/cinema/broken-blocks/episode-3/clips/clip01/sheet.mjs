// numbered contact sheet of t<sec>.png frames: node .../sheet.mjs <dir> <out.jpg> [cols] [width]
import sharp from 'sharp';
import { readdirSync } from 'node:fs';
const [dir, out, cols = '4', w = '480'] = process.argv.slice(2), W = +w, C = +cols;
const fs = readdirSync(dir).filter(f => /^t[\d.]+\.png$/.test(f)).sort((a, b) => parseFloat(a.slice(1)) - parseFloat(b.slice(1)));
const H = Math.round(W * 9 / 16), rows = Math.ceil(fs.length / C), comp = [];
for (let i = 0; i < fs.length; i++) {
  const t = fs[i].slice(1, -4);
  const img = await sharp(`${dir}/${fs[i]}`).resize(W, H).composite([{ input: Buffer.from(`<svg width="${W}" height="24"><rect width="70" height="24" fill="#000a"/><text x="6" y="17" font-size="16" fill="#ffe878" font-family="Arial">${t}</text></svg>`), top: 0, left: 0 }]).png().toBuffer();
  comp.push({ input: img, left: (i % C) * W, top: Math.floor(i / C) * H });
}
await sharp({ create: { width: C * W, height: rows * H, channels: 3, background: '#000' } }).composite(comp).jpeg({ quality: 82 }).toFile(out);
console.log(fs.length, 'frames ->', out);
