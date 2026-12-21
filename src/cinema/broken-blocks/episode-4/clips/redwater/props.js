// The battle of the Redwater (clips 3-6): its two hand-made props.
//   - Chu's banner on its pole (clips/INVENTIONS.md I-6: episode 2's P-4, as episode 3 built it: clip21/sets.js bannerGroup, copied here unchanged but for
//     Chu's colours, so this battle does not load episode 3's sets): the pole's fist at y 0 of the group, the cloth's face local +-z.
//   - Sorin's book held open (clips/INVENTIONS.md I-2): the game draws a held book only closed (the cast page's `book`, the game's item); open, it is two
//     leaves of the game's book's colours (its brown leather cover, its cream pages ruled with faint lines) hinged at the spine, lying on the palm. It is
//     shown only while he reads; the game's closed book is in his fist the rest of the time.
import * as T from 'three';

/** Chu's banner (teal with a white band: the colours of Chu's boards, allianceRushCast.js BOARDS.chu). */
export const CHU_BANNER = { cloth: 0x1f5a62, trim: 0xd8e2e0 };
export function bannerGroup(cloth, trim, tall = 1) {
  const g = new T.Group(); g.name = 'banner'; g.userData.hold = 'upright';
  const part = (sz, p, c) => { const m = new T.Mesh(new T.BoxGeometry(...sz), new T.MeshLambertMaterial({ color: c, side: T.DoubleSide })); m.position.set(...p); m.castShadow = true; g.add(m); return m; };
  part([.06, 4.3, .06], [0, 1.35, 0], 0x6b4a2a); part([.07, .1, .07], [0, 3.68, 0], 0xd8b040); part([.96, .06, .06], [0, 3.38, 0], 0x6b4a2a); const c = part([.9, 1.5, .03], [0, 2.6, 0], cloth); part([.9, .34, .035], [0, 2.7, 0], trim); g.userData.cloth = c;
  if (tall !== 1) g.scale.setScalar(tall);
  return g;
}

/** The pages' picture: cream, two columns of faint ruled lines (the game's book's pages are cream; its written book's text is lines at this size). */
function pageTexture(n = '') {   // (n: the page's number at its head: 42 on the left, 43 on the right: "Page forty-two"; 2026-12-18)
  const c = document.createElement('canvas'); c.width = 64; c.height = 96; const x = c.getContext('2d');
  x.fillStyle = '#efe4c6'; x.fillRect(0, 0, 64, 96); x.fillStyle = '#8a7a62';
  if (n) { x.save(); x.fillStyle = '#5a4630'; x.font = 'bold 13px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 32, 5.5); x.restore(); }
  for (let y = 12; y < 88; y += 6) x.fillRect(8, y, 48 - (y % 18 === 0 ? 14 : 0), 1.4);
  const t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; t.colorSpace = T.SRGBColorSpace; return t;
}
/**
 * The open book (I-2): openBook(scene) -> group, hidden. Its spine is the group's local z (the reader is at +z, the far edge at -z), the pages face +y; each
 * leaf is a cover and a block of pages, tipped up 0.16 rad from the spine. place(group, at: Vector3 (the middle of the spine), yaw (the reader's), tilt
 * (rad the pages are turned up toward him)). group.userData.page(side) -> a point on the left (-1) or right (+1) page, in the world.
 */
export function openBook(scene, { w = .2, d = .3, at = ['42', '43'] } = {}) {   // (at: the two pages' numbers; clip 6 reads page 100)
    // (a leaf 20 by 30 cm, the game's book's size in his fist: was 15 by 21, smaller than the book shut; 2026-12-18)
  const g = new T.Group(); g.name = 'open book (I-2)'; g.visible = false;
  const cover = new T.MeshLambertMaterial({ color: 0xa8703c }), edge = new T.MeshLambertMaterial({ color: 0xe6d8b4 }), pages = { '-1': new T.MeshLambertMaterial({ map: pageTexture(at[0]) }), 1: new T.MeshLambertMaterial({ map: pageTexture(at[1]) }) };
  for (const s of [-1, 1]) {
    const leaf = new T.Group(); leaf.rotation.z = s * .16; g.add(leaf);
    const cv = new T.Mesh(new T.BoxGeometry(w + .01, .012, d + .012), cover); cv.position.set(s * (w / 2 + .004), -.012, 0); leaf.add(cv);
    const blk = new T.Mesh(new T.BoxGeometry(w, .022, d), [edge, edge, pages[s], edge, edge, edge]); blk.position.set(s * (w / 2 + .004), .005, 0); leaf.add(blk);
  }
  const spine = new T.Mesh(new T.BoxGeometry(.02, .03, d + .012), cover); spine.position.y = -.01; g.add(spine);
  for (const m of [...g.children, ...g.children.flatMap(c => c.children)]) if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; }
  // open(k): 0 shut (the right leaf folded over the left), 1 open (each leaf tipped 0.16 rad up from the spine): the flip open, and the snap shut
  const leaves = g.children.slice(0, 2);
  g.userData.open = k => { leaves[0].rotation.z = -.16; leaves[1].rotation.z = .16 + (1 - Math.min(1, Math.max(0, k))) * (Math.PI - .32); };
  const local = new T.Vector3();
  g.userData.page = (side = -1, along = 0) => { g.updateMatrixWorld(true); return g.localToWorld(local.set(side * (w * .55), .03 + w * .55 * Math.sin(.16), along * d / 2)); };
  scene.add(g); return g;
}
export function placeBook(g, at, yaw, tilt = .45) { g.position.copy(at); g.rotation.set(tilt, yaw, 0, 'YXZ'); }
