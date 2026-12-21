// Every ruler of places.js REALMS before his host, as realmHost stands him in a flash, seen through its three lenses
// (lead, face at FLASH_CLOSE, mid): what each holds, which way up (cineHeld heldFacing: an upright thing's top against
// straight up, 1 = straight up; the grips check reports under -0.2), and whether it covers his face in each lens
// (cinePocket heldOverHead). No world: a plain field under a day sky, each ruler 80 m from the next. The lead's notes on
// the pocket demo, 2026-12-15: George's staff point down, Ignis's crossbow across his face; "check every ruler in REALMS".
// Run: node src/cinema/broken-blocks/episode-2/pockets/rulers.mjs <outDir> (a detached job).
import * as T from 'three';
import { REALMS } from '../places.js';
import { realmCast, realmBanner } from '../pockets.js';
import { hostCrowd, realmHost } from '../../../cineRealmHost.js';
import { heldThings, heldFacing } from '../../../cineHeld.js';
import { heldOverHead, FLASH_CLOSE } from '../../../cinePocket.js';

const W = 640, H = 360, FPS = 30, AT = 1, T1 = AT + 4 / FPS;   // (each lens read on the 5th of its 9 frames)
const LENSES = [['lead', { size: .54, x: .12 }], ['face', { size: FLASH_CLOSE, x: -.22 }], ['mid', { size: 1.0, x: .2 }]];
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.outputColorSpace = T.SRGBColorSpace; document.body.appendChild(renderer.domElement);
const scene = new T.Scene(); scene.background = new T.Color(0x9fc6ea);
scene.add(new T.HemisphereLight(0xdfefff, 0x5a6a3a, 1.5));
const sun = new T.DirectionalLight(0xfff2dc, 2.0); sun.position.set(-30, 60, 40); scene.add(sun);
const ground = new T.Mesh(new T.PlaneGeometry(4000, 4000), new T.MeshStandardMaterial({ color: 0x6a9a4a, roughness: 1 })); ground.rotation.x = -Math.PI / 2; scene.add(ground);
const camera = new T.PerspectiveCamera(40, W / H, .05, 1500);
const act = (f, w, t, q = {}) => { f.visible = true; (f.poseFn ?? (() => {}))(f, { ...q, x: w.x, z: w.z, yaw: w.yaw, phase: 0, stride: 0, y: q.y ?? w.y ?? 0, breathe: t }); };

const out = { rulers: [], tiles: [] };
window.__rulers = null;
try {
  const realms = Object.entries(REALMS).filter(([, R]) => R.ruler);
  const hosts = [];
  for (const [i, [realm, R]] of realms.entries()) {
    const cast = await realmCast(realm, { templates: 1 });
    for (const f of cast.list) scene.add(f);
    const crowd = await hostCrowd(scene, cast.templates, 24, { keep: R.host.keep, army: R.host.army ?? {} });
    const h = realmHost({ scene, ruler: cast.ruler, aides: cast.aides, crowd, act, mark: { x: 80 * i, z: 0, yaw: Math.PI, y: 0 }, layout: { rows: 2, cols: 12 }, seed: 11 + 7 * i,
      cheer: { at: AT - .75, spread: .6, rise: .3 }, aidesAt: [AT + 3 / FPS, AT + 6 / FPS], banner: realmBanner(scene, realm), fps: FPS });
    hosts.push([realm, R, cast, h]);
  }
  for (const [realm, R, cast, h] of hosts) {
    for (const [, , , o] of hosts) o.show(false);
    const rec = { realm, ruler: cast.ruler.name, holds: h.held, lenses: [] };
    for (const [kind, o] of LENSES) {
      const cam = h.cams[kind]({ at: AT, flash: true, len: 9 / FPS, rate: .3, ...o });
      const c = cam(T1); h.pose(T1);
      camera.fov = c.fov; camera.updateProjectionMatrix(); camera.position.copy(c.pos); camera.up.set(0, 1, 0); camera.lookAt(c.look); if (c.roll) camera.rotateZ(c.roll);
      renderer.render(scene, camera);
      const held = heldThings(cast.ruler).map(x => { const f = heldFacing(cast.ruler, x); return { name: x.name, hand: x.hand, kind: x.kind, hold: x.prop.userData?.hold ?? null, upY: f?.upY ?? null }; });
      const over = heldOverHead(cast.list, cast.ruler, c);
      const lens = h.lenses.find(l => l.kind === kind);
      rec.lenses.push({ kind, side: lens?.side, tried: lens?.tried, over: over.over, of: over.of, held });
      out.tiles.push({ label: `${realm} · ${cast.ruler.name} · ${kind}`, url: renderer.domElement.toDataURL('image/png') });
    }
    out.rulers.push(rec);
    console.info(`pocket ruler ${JSON.stringify(rec)}`);
  }
  // one sheet: a row a ruler, a column a lens
  const cols = LENSES.length, rows = out.rulers.length, s = document.createElement('canvas'); s.width = cols * W; s.height = rows * (H + 22);
  const g = s.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, s.width, s.height); g.font = '15px sans-serif';
  for (const [i, tile] of out.tiles.entries()) {
    const img = new Image(); img.src = tile.url; await img.decode();
    const x = (i % cols) * W, y = Math.floor(i / cols) * (H + 22);
    g.drawImage(img, x, y + 22, W, H); g.fillStyle = '#eee'; g.fillText(tile.label, x + 6, y + 16);
  }
  out.sheet = s.toDataURL('image/jpeg', .9).split(',')[1];
  out.tiles = out.tiles.map(t => t.label);
} catch (e) { out.error = String(e?.stack ?? e); console.error(out.error); }
window.__rulers = out;
