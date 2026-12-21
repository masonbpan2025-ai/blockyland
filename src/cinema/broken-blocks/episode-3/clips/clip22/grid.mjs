// stacks the jpgs/pngs of a folder (names sorted) into a grid: node grid.mjs <dir> <out.jpg> <cols> <tileW>
import sharp from 'sharp';
import { readdirSync } from 'node:fs';
const [dir, out, cols = '1', tw = '1500'] = process.argv.slice(2), W = +tw, C = +cols;
const files = readdirSync(dir).filter(f => /\.(jpg|png)$/i.test(f)).sort();
const tiles = []; for (const f of files) { const b = await sharp(`${dir}/${f}`).resize({ width: W }).jpeg({ quality: 82 }).toBuffer(); const m = await sharp(b).metadata(); tiles.push({ b, h: m.height }); }
const rows = Math.ceil(tiles.length / C), rowH = []; for (let r = 0; r < rows; r++) rowH.push(Math.max(...tiles.slice(r * C, r * C + C).map(t => t.h)));
const H = rowH.reduce((a, b) => a + b, 0); let y = 0; const comp = [];
for (let r = 0; r < rows; r++) { tiles.slice(r * C, r * C + C).forEach((t, c) => comp.push({ input: t.b, left: c * W, top: y })); y += rowH[r]; }
await sharp({ create: { width: W * C, height: H, channels: 3, background: '#000' } }).composite(comp).jpeg({ quality: 80 }).toFile(out);
console.log(files.length, 'tiles ->', out, W * C, 'x', H);
