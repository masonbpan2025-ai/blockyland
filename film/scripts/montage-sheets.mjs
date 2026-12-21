import fs from 'fs'; import path from 'path'; import sharp from 'sharp';
const [dir, out, a, b] = process.argv.slice(2);
const files = fs.readdirSync(dir).filter(f => /^\d\d-.*\.jpg$/.test(f)).sort().slice(+a, +b);
const W = 784; const ims = await Promise.all(files.map(async f => { const im = sharp(path.join(dir, f)).resize({ width: W }); const buf = await im.toBuffer(); const m = await sharp(buf).metadata(); return { buf, h: m.height, f }; }));
const rows = Math.ceil(ims.length / 2), H = Math.max(...ims.map(i => i.h)); const comp = ims.map((i, k) => ({ input: i.buf, left: (k % 2) * W, top: Math.floor(k / 2) * H }));
await sharp({ create: { width: W * 2, height: H * rows, channels: 3, background: '#000' } }).composite(comp).jpeg({ quality: 80 }).toFile(out); console.log(files.join(' '), H);
