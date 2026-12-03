// Every 2D canvas a film opens is kept in CPU memory (willReadFrequently), unless the page says ?gpucanvas.
//
// A film paints its figures' skin, cloth and armour on thousands of small canvases and reads each one back
// (getImageData) to retone it, floor it, average it and pack it into a compact figure's atlas. A canvas the browser
// keeps on the GPU makes every read wait for the GPU: measured 2026-12-02 on the review laptop (Iris Xe), the magic-vfx
// Opus film made 43,389 reads of 27,378 canvases and spent 40 of its 62 s of loading inside them; kept in CPU memory
// the same reads took 0.5 s and the film was ready in 20 s. The pixels are the same; WebGL uploads them as before.
//
// Imported for its effect, first, by the modules that paint and read canvases (ironFigure.js, cineFigureSurface.js,
// cineFaceAct.js, cineCompact.js, cineCrowd.js, claudeStage.js). An explicit { willReadFrequently: false } still wins.
const g = globalThis;
const off = /[?&]gpucanvas(=|&|$)/.test(g.location?.search ?? '');
if (!off && typeof g.HTMLCanvasElement === 'function' && !g.HTMLCanvasElement.prototype.getContext.cpuCanvases) {
  const getContext = g.HTMLCanvasElement.prototype.getContext;
  const cpu = function (type, opts) { return getContext.call(this, type, type === '2d' ? { willReadFrequently: true, ...(opts || {}) } : opts); };
  cpu.cpuCanvases = true;
  g.HTMLCanvasElement.prototype.getContext = cpu;
}
/** Whether this page's 2D canvases are CPU-backed (false under ?gpucanvas, in node, or before this module ran). */
export const cpuCanvases = () => Boolean(g.HTMLCanvasElement?.prototype?.getContext?.cpuCanvases);
