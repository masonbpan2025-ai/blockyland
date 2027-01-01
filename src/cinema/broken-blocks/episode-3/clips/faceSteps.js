// An acting face's pieces kept at their own depth steps in front of the skin (clip 7, 2026-12-24: Haldor's whites, pupils, mouth line and teeth were gone; clips 3, 4 and 6 use it too).
// The pieces of a face are ordered by cineFaceAct.js alone: the step of the skin they stand on, and each its own (white -1, iris -2, pupil -3 ... brow -7).
// outfitLayers.js, which orders clothes, takes them for clothes: settleLayers (compactCast, since 2026-12-23) pairs them with the head's planes while they are
// still at -1 to -7, and every later watchLayers that finds a pair works all of a figure's steps out again and puts them back there, behind the skin (-8), the
// iris (-9) before it. The face does not see it: setBaseStep returns at once when the skin's own step is the one it had.
// (cineFaceAct.js and outfitLayers.js were mended at 05:37 the same day; this stays as it is in the clips that call it.)
// Call it last in a frame's direction, after the layers' watch and the faces: only the figures in the picture are looked at, and only steps are written.
import * as T from 'three';
import { resolveLayers } from '../../../../outfitLayers.js';

const box = new T.Box3();
/** The step of the skin a face stands on: of the head and the planes within 8 mm of the face's surface, the one drawn closest (cineFaceAct.js installActingFace, under()). */
function skinStep(f, group) {
  const [hw] = f.spec?.head?.size ?? [.5], mouth = group.children.find(m => m.name === 'face:mouth'), surface = mouth ? -mouth.position.z - mouth.userData.front : .0035, front = group.position.z - surface;
  let st = 0;
  for (const o of f.head.children) {
    if (!o.isMesh || !o.geometry) continue; o.geometry.boundingBox ?? o.geometry.computeBoundingBox(); o.updateMatrix(); box.copy(o.geometry.boundingBox).applyMatrix4(o.matrix);
    if (Math.abs(box.min.z - front) < .008 && box.max.x > -hw / 4 && box.min.x < hw / 4) st = Math.min(st, o.userData.depthStep ?? 0);
  }
  return st;
}
// The watch of a figure that compactCast settled first gives the pieces that had no step one of -1 to -7 (offsetOverBody) and, when it finds no new pair, leaves the
// pairs already found as they were: the head's box at -7 over the plane with his hair and beard at -2 (clip 6's archers, 2026-12-24: 57 of 145 runs over the cast in
// node, none with this). So his pairs are worked out once more each time the watch has taken him anew.
const solved = new WeakMap();
function solveAgain(f) { const sig = f.userData.layerSig; if (sig === undefined || solved.get(f) === sig) return; solved.set(f, sig); resolveLayers(f, [], { grow: false }); }
/** Every visible figure of `figs`: his layers in order, then his acting face's pieces at their own steps. Returns how many face pieces had been moved. */
export function keepFaceSteps(figs) {
  if (globalThis.FACE_STEPS_OFF) return 0;   // (a look at the picture without this mend: set before the page's code runs, never by a film)
  let moved = 0;
  for (const f of figs) {
    if (!f?.visible) continue; solveAgain(f);
    const g = f.face?.acting && f.face.group; if (!g) continue;
    const n = skinStep(f, g); for (const m of g.children) { if (m.userData.faceStep === undefined) continue; const s = n + m.userData.faceStep; if (m.userData.depthStep !== s) { m.userData.depthStep = s; moved++; } }
  }
  return moved;
}
