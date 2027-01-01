// The trailer's footage on the page (clips 0 and 1; NOTES B-21): the frames capture.mjs drew from the finished clips, each shown full-frame through the director's overlay on exactly its own film frame, so a paused, a scrubbed, a played
// and an exported frame are the same picture. Every frame is loaded and decoded before the page says it is ready; a missing frame stops the page with its name (run capture.mjs).
export async function loadFootage(files, shots, fps = 30) {
  const url = {}; for (const [p, u] of Object.entries(files)) { const m = p.match(/([^/]+)\/(\d+)\.jpg$/); if (m) (url[m[1]] ??= [])[+m[2]] = u; }
  const film = shots.filter(s => s.kind === 'film'), pic = {}, jobs = [];
  for (const s of film) { pic[s.id] = []; for (let i = 0; i < s.frames; i++) { if (!url[s.id]?.[i]) throw new Error(`footage: ${s.id} frame ${i} is missing: run clips/clip00/capture.mjs, then build again`); jobs.push([s.id, i, url[s.id][i]]); } }
  let next = 0; await Promise.all(Array.from({ length: 12 }, async () => { while (next < jobs.length) { const [id, i, src] = jobs[next++], im = new Image(); im.src = src; await im.decode(); pic[id][i] = im; } }));
  const frameOf = (s, t) => Math.min(s.frames - 1, Math.max(0, Math.floor((t - s.at) * fps + 1e-3)));
  /** Shot s at the film's second t over the whole picture. In the export the picture's vignette is drawn before the overlay (in the Theater it lies over it), so there it is drawn here. */
  function draw(ink, s, t) {
    const L = pic[s.id], i = frameOf(s, t); ink.imageSmoothingQuality = 'high'; ink.drawImage(L[i], 0, 0, 1280, 720);
    if (!ink.canvas.classList.contains('th-fx')) { const vg = ink.createRadialGradient(640, 380, 260, 640, 380, 820); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.32)'); ink.fillStyle = vg; ink.fillRect(0, 0, 1280, 720); }
    for (const k of [2, 5]) L[i + k]?.decode?.().catch(() => {});      // (the browser may drop a decoded picture to save memory: the next ones are asked for again ahead of time)
  }
  return { draw, frameOf, count: jobs.length };
}
/** Two to four words on black, the English over the Chinese, growing slowly for as long as they stand (3 % in a second). k 0-1: how far through the card. */
export function wordCard(ink, en, zh, k) {
  ink.fillStyle = '#000'; ink.fillRect(0, 0, 1280, 720); ink.save(); ink.translate(640, 360); const s = 1 + .035 * k; ink.scale(s, s);
  ink.globalAlpha = Math.min(1, k / .08); ink.textAlign = 'center'; ink.textBaseline = 'alphabetic'; ink.fillStyle = '#f3e7c8';
  ink.font = 'italic 76px Georgia, "Times New Roman", serif'; ink.fillText(en, 0, -4); ink.font = '44px "Microsoft YaHei", "PingFang SC", sans-serif'; ink.fillText(zh, 0, 66); ink.restore();
}
