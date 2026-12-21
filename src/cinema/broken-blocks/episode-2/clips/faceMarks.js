// Marks painted INTO a figure's own skin pixels (character-surface: the skin is placed by hand in tones, flush with the face, no proud panels on a face): a bruise, mud, a graze. The acting face's skin
// plane (cineFaceAct.js replacePaintedFace: faceSkin's 8 x 10 or 8 x 8 flat pixels on a canvas) is copied once; show(list) repaints the copy and then the listed cells [column, row, '#rrggbb'] on it, so the
// marks come and go with the film's time (a seek gives the same picture). Column 6 is the figure's left cheek (the viewer's right as he faces the lens), column 1 his right. The eyes, brows and mouth are the acting face's own pieces drawn over the skin
// plane: keep the marks off the eye rows (rows 4-5 on a 10-row head), the mouth row (8) and the brow, and they stay clear.
export function skinMarks(fig) {
  const hd = fig.spec.head.size[2];
  const plane = fig.head.children.filter(o => o.isMesh && o.visible !== false && o.material?.map?.image?.getContext && o.geometry?.type === 'PlaneGeometry')
    .sort((a, b) => Math.abs(a.position.z + hd / 2 + .0035) - Math.abs(b.position.z + hd / 2 + .0035))[0];
  if (!plane) throw new Error('skinMarks: no skin plane on ' + fig.name);
  const map = plane.material.map, cv = map.image, W = cv.width, H = cv.height, rows = H / W > 1.1 ? 10 : 8;
  const base = document.createElement('canvas'); base.width = W; base.height = H; base.getContext('2d').drawImage(cv, 0, 0);
  let key = null;
  return {
    rows, plane,
    show(list) {
      const k = JSON.stringify(list); if (k === key) return; key = k;
      const g = cv.getContext('2d'); g.clearRect(0, 0, W, H); g.drawImage(base, 0, 0);
      for (const [x, y, c] of list) { g.fillStyle = c; const x0 = Math.round(x * W / 8), x1 = Math.round((x + 1) * W / 8), y0 = Math.round(y * H / rows), y1 = Math.round((y + 1) * H / rows); g.fillRect(x0, y0, x1 - x0, y1 - y0); }
      map.needsUpdate = true;
    },
  };
}
// Haldor's marks (clip 17's mud on his face, clip 18's bruise): cells on his 10-row face
export const MUD = '#7a3a24', MUD2 = '#6a3020';
export const HALDOR_MUD_KEEP = [[5, 2, MUD], [6, 2, MUD2], [6, 1, MUD]];   // (the forehead's smear: what the wipe leaves)
export const HALDOR_MUD = [...HALDOR_MUD_KEEP, [4, 1, MUD2], [6, 7, MUD], [5, 7, MUD2]];
// (column 6 is the figure's LEFT cheek in the frames: the viewer's right when he faces the lens; the same side as clip 18's nursing hand)
export const HALDOR_BRUISE = [[6, 6, '#54348a'], [5, 6, '#5e3c92'], [6, 7, '#64449a'], [5, 7, '#7a58a0'], [7, 6, '#9a9a52'], [7, 7, '#9a9050'], [4, 7, '#a08a50']];
// Clip 19 (IV.1, Kestrel): Haldor's bruise, faded to a yellow-brown shadow on the same left cheek; and his sweat, pale beads and a sheen painted into the same skin (the face kit has tears, no sweat)
export const HALDOR_BRUISE_FADED = [[6, 6, '#8a7650'], [5, 7, '#8f8a56'], [6, 7, '#9a8650']];
export const HALDOR_SWEAT = [[2, 2, '#e6d6c8'], [5, 2, '#dccaba'], [1, 3, '#e8dccf'], [6, 3, '#e8dccf'], [2, 6, '#dccdbd'], [4, 7, '#e2d4c6']];
