import * as T from 'three';
import { makeRedBow, holdRedBow } from '../redBow.js';

// THE RED BOW OF COMMAND in clips 22-25 (B-29, 2026-12-22): redBow.js's dragon bow in place of the item-card. One size in every shot (it never grows):
// BOW_SCALE .9 = 1.72 m, the size the user is shown on the cast page (the coordinator, 2026-12-22: ".9"); on the Envoy's silver tray it lies across both his hands on a crimson cloth, the dragon heads beyond the handles.
// The call order a clip must keep (redBow.js): pose the figure, THEN hold(...), then `bow.update(t)` with the clip's own time every frame the bow is in a shot.
export const BOW_SCALE = .9;
const sm = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
// the poses in the figure's frame [right, up, forward]: `along` where the upper head points, `back` where its back looks (the string is the other side, toward the lens when `back` points away from it)
export const HOLD = {
  carry: { along: [.5, .82, .12], back: [-.15, .05, -.99] },                // at the side, tilted outward and away from the body: nothing over the face
  sky: { along: [-.7, .71, .05], back: [.49, .59, -.64] },                  // the cast page's raised bow (castIndex.js raiseRedBow: arm [2.72, .5], elbow .12): broadside to a lens in front, the face clear
  give: { along: [.42, .9, .12], back: [-.1, .1, -.99] },                  // held upright out to Haldor, the string toward him
};
export function makeBowKit({ scene, TRAY = null }) {
  const bow = makeRedBow({ scale: BOW_SCALE }); bow.group.visible = false; scene.add(bow.group);
  const kit = { bow, TRAY, cloth: null };
  if (TRAY) {
    // the item cards the sets put on the tray: the meat, the bow, the book; the bow's goes, the other two make room along the other diagonal
    const planes = []; TRAY.group.traverse(o => { if (o.isMesh && o.geometry?.type === 'PlaneGeometry' && o.material?.map) planes.push(o); });
    if (planes[1]) planes[1].visible = false; if (planes[0]) planes[0].position.set(-.2, .042, -.16); if (planes[2]) planes[2].position.set(.22, .042, .16);      // (over the cloth's gold hem, .034: at the tray's own height they lay in the cloth's plane and flickered, B-43)
    const cloth = new T.Group(); cloth.name = 'the crimson cloth'; const y0 = .027;
    const part = (w, d, y, c) => { const m = new T.Mesh(new T.BoxGeometry(w, .006, d), new T.MeshStandardMaterial({ color: c, roughness: .8 })); m.position.y = y; m.receiveShadow = true; cloth.add(m); return m; };
    part(.64, .44, y0, 0x8c0f16); part(.62, .02, y0 + .004, 0xd8b040).position.z = .21; part(.62, .02, y0 + .004, 0xd8b040).position.z = -.21;
    TRAY.group.add(cloth); kit.cloth = cloth;
  }
  /** on the tray: lying along its length over both handles (across the Envoy's two hands and forearms), its plane flat */
  kit.onTray = () => {
    if (!TRAY) return; if (bow.group.parent !== TRAY.group) TRAY.group.add(bow.group);
    const ay = new T.Vector3(1, 0, 0), up = new T.Vector3(0, 1, 0), bx = new T.Vector3().crossVectors(ay, up), bz = new T.Vector3().crossVectors(bx, ay);
    bow.group.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(bx, ay, bz)); bow.group.position.set(0, .22, 0); bow.group.scale.setScalar(BOW_SCALE); bow.group.visible = true; if (kit.cloth) kit.cloth.visible = true;
  };
  kit.hide = () => { bow.group.visible = false; };
  /** in a fist (after the figure is posed): `pose` is HOLD.carry / .sky / .give or an own { along, back } */
  kit.hold = (fig, pose = HOLD.carry, side = 'R') => { bow.group.scale.setScalar(BOW_SCALE); holdRedBow(bow, fig, { side, ...pose }); bow.group.visible = true; if (kit.cloth) kit.cloth.visible = !!TRAY; };
  /** the hand-over: from the giver's fist to the taker's over [t0, t1], one object moving, never two bows */
  kit.pass = (giver, taker, t, t0, t1, poseA = HOLD.give, poseB = HOLD.give) => {
    const k = sm(t0, t1, t); if (k <= 0) return kit.hold(giver, poseA); if (k >= 1) return kit.hold(taker, poseB);
    kit.hold(giver, poseA); const pa = bow.group.getWorldPosition(new T.Vector3()), qa = bow.group.getWorldQuaternion(new T.Quaternion());
    kit.hold(taker, poseB); const pb = bow.group.getWorldPosition(new T.Vector3()), qb = bow.group.getWorldQuaternion(new T.Quaternion());
    const p = pa.lerp(pb, k), q = qa.slerp(qb, k); scene.attach(bow.group); bow.group.position.copy(p); bow.group.quaternion.copy(q); bow.group.updateMatrixWorld(true);
  };
  return kit;
}
