import * as T from 'three';
import { texBox } from '../../../../claudeStage.js';
import { solid } from './sets.js';

export const MUG_BODY_X = .143;
export const MUG_BASE_Y = -.084;
export const MUG_RIM = [MUG_BODY_X, .100, -.085];

/** The origin sits on the handle bar, where a closed right hand holds it. */
export function makeCocoaMug(color) {
  const cup = new T.Group(), clay = solid(color), drink = solid(0x56301a);
  const x = MUG_BODY_X;
  texBox(cup, [.182, .150, .182], [x, MUG_BASE_Y + .075, 0], clay);
  texBox(cup, [.146, .011, .146], [x, .080, 0], drink);
  for (const side of [-1, 1]) {
    texBox(cup, [.187, .036, .022], [x, .081, side * .083], clay);
    texBox(cup, [.022, .036, .144], [x + side * .083, .081, 0], clay);
  }
  texBox(cup, [.026, .120, .035], [0, 0, 0], clay);
  for (const y of [-.050, .050]) texBox(cup, [.070, .025, .034], [.028, y, 0], clay);
  return cup;
}

export function gripCocoaMug(cup, actor, rotation) {
  cup.visible = true;
  actor.handR.getWorldPosition(cup.position);
  cup.quaternion.copy(rotation);
}
