// The Age of Broken Blocks, episode 4: what its clips share. Everything general is episode 1's (the look, the water, the world's builder, the light, the
// figures' helpers): imported, never copied, and episode 1's files are not edited. Only what differs is here.
import * as T from 'three';
import { CAST, buildEntry } from '../castIndex.js';
export * from '../../episode-1/clips/common.js';
/** The voices' folder under public/ (its audio/ and sfx/), the episode's own. */
export const AUDIO_DIR = 'cinema-broken-e4';

/** A figure of episode 4's cast, built by the same calls as cast.html (castIndex.js buildEntry: made, armed with the game's items, dressed). name: what the director and faceScript find it by. */
export async function makeFigure(id, { name = null } = {}) {
  const entry = CAST.find(e => e.id === id); if (!entry) throw new Error(`makeFigure: no cast entry ${id}`);
  const { figure } = await buildEntry(entry);
  if (name) figure.name = name;
  return figure;
}

/**
 * A head held upright after the faces (the round-02 fix of clip 4's rolled heads, for every figure of every clip that calls it). Measured on clip 4's frames:
 * nothing moved the heads after the faces and the head node is the visible head; what read as rolled was what holdRoll let through. A.POSES.restStand
 * stands each man in contrapposto (tilt .09, twist -.18, the head turned .2 and rolled back -.1), the films lean it forward (lean .12, spine .1), and the
 * facial emotions add their own head move (GRIM bows the head .14): turned on a body that leans, the head's eye line rose 4-9 degrees in the world (held at
 * the old 3-degree cap, never under it) and the face pointed 16-27 degrees down, which from the side is a head tipped over in the picture.
 * holdHead(head, { roll, pitch: [down, up] }) levels the eye line in the world (to within `roll`, 0.5 degrees) and keeps the face's pitch inside
 * [down, up] (-8 to +15 degrees: a look down at something near, or the head thrown back in a shout, are inside it), turning the head about its own axes.
 * Aim the eyes again after it (faceScript's apply with eyesOnly).
 */
const _hq = new T.Quaternion(), _hx = new T.Vector3(), _hf = new T.Vector3(), D2R = Math.PI / 180;
const clampA = x => Math.max(-1, Math.min(1, x));
export function headAngles(head) { head.getWorldQuaternion(_hq); _hx.set(1, 0, 0).applyQuaternion(_hq); _hf.set(0, 0, -1).applyQuaternion(_hq); return { roll: Math.asin(clampA(_hx.y)), pitch: Math.asin(clampA(_hf.y)) }; }
export function holdHead(head, { roll = .5 * D2R, pitch = [-8 * D2R, 15 * D2R] } = {}) {
  for (let i = 0; i < 4; i++) {
    const a = headAngles(head), dr = a.roll - Math.max(-roll, Math.min(roll, a.roll)), dp = a.pitch - Math.max(pitch[0], Math.min(pitch[1], a.pitch));
    if (Math.abs(dr) < .002 && Math.abs(dp) < .002) return;
    const z0 = head.rotation.z, x0 = head.rotation.x;
    head.rotation.z = z0 - dr; head.rotation.x = x0 - dp;   // (rotation.z > 0 raises the head's +x end; rotation.x > 0 lifts the face, which is -z)
    const b = headAngles(head);
    if (Math.abs(b.roll) > Math.abs(a.roll) + 1e-4 && Math.abs(dr) >= .002) head.rotation.z = z0 + dr;
    if (Math.abs(b.pitch - Math.max(pitch[0], Math.min(pitch[1], b.pitch))) > Math.abs(dp) + 1e-4) head.rotation.x = x0 + dp;
  }
}
