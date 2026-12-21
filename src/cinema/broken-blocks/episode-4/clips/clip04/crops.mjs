// Clip 4's frames, a region close: (round 02, the look at its own frames)
// node crops.mjs <out.jpg> <x> <y> <w> <h> <h_out> <png>... : the same region of each frame side by side, each labelled with its file name
import sharp from 'sharp';
import path from 'path';
const [out, x, y, w, h, ho, ...files] = process.argv.slice(2), H = +ho, W = Math.round(+w * H / +h);
const tiles = await Promise.all(files.map(async f => { const svg = Buffer.from(`<svg width="${W}" height="18"><rect width="${W}" height="18" fill="black" opacity=".6"/><text x="4" y="13" font-size="12" fill="white" font-family="Arial">${path.basename(f)}</text></svg>`);
  return sharp(await sharp(f).extract({ left: +x, top: +y, width: +w, height: +h }).resize(W, H).toBuffer()).composite([{ input: svg, top: 0, left: 0 }]).png().toBuffer(); }));
await sharp({ create: { width: W * tiles.length, height: H, channels: 3, background: '#000' } }).composite(tiles.map((input, i) => ({ input, left: i * W, top: 0 }))).jpeg({ quality: 88 }).toFile(out);
console.log(out);
