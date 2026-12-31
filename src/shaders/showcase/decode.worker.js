// One tile of a pack, off the page's own thread: its three pictures read, their smaller copies made and, for the bigger packs, packed for
// the graphics card. In: { id, tile: [colour, normal, surface] as data: addresses, size, holes, bc }.
import { compress, mipChain } from './blockCompress.js';

async function pixels(src, size) {
  const text = atob(src.slice(src.indexOf(',') + 1)), bytes = new Uint8Array(text.length); for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i);
  const bitmap = await createImageBitmap(new Blob([bytes], { type: src.slice(5, src.indexOf(';')) }), { colorSpaceConversion: 'none' });
  const g = new OffscreenCanvas(size, size).getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(bitmap, 0, 0, size, size); bitmap.close();
  return g.getImageData(0, 0, size, size).data;
}
self.onmessage = async ({ data: { id, tile, size, holes, bc } }) => {
  try {
    const [colour, normal, surface] = await Promise.all(tile.map(t => pixels(t, size)));
    // the surface picture is (height, smoothness, F0 or glow) and the crack shade is the normal picture's blue: (shade, smoothness, F0, height)
    for (let i = 0; i < surface.length; i += 4) { const h = surface[i]; surface[i] = normal[i + 2]; surface[i + 3] = h; }
    const maps = [mipChain(colour, size, { light: true, holes }), mipChain(normal, size), mipChain(surface, size)]
      .map((chain, k) => chain.map((m, n) => bc ? compress(m, size >> n, k === 1 ? 'bc5' : 'bc3') : new Uint8Array(m.buffer)));
    self.postMessage({ id, maps }, maps.flat().map(m => m.buffer));
  } catch (error) { self.postMessage({ id, error: String(error?.message ?? error) }); }
};
