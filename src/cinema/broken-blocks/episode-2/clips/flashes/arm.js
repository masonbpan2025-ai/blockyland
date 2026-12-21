import * as T from 'three';
import * as A from '../../../../cineActing.js';
import { createMinecraftSword } from '../../../../minecraftWeapons.js';
import { wristFists } from '../../../../ironFigure.js';

/** A sword the sword-fight and body-acting kits can read (fig.props.weapon and fig.props.tip), as clip 5 arms its fighters (clip05.js:50-56): the cast's own
 *  sword taken out of the hand, the game's iron sword put in the right fist, gripped at its guard. Shown (clip 5 hides it until the draw). B-28, 2026-12-14. */
export async function armSword(f) {
  for (const k of ['sword', 'weapon', 'spear']) if (f.props?.[k]) { f.props[k].parent?.remove(f.props[k]); delete f.props[k]; }
  const sw = await createMinecraftSword(f.handR, 'iron_sword', { length: .98, depth: .062 });
  const pommel = new T.Object3D(); pommel.name = 'PommelGrip'; pommel.position.set(0, -.12, 0); sw.add(pommel); sw.userData.pommelGrip = pommel;
  sw.userData.mcSword = true; sw.userData.hold = 'upright';
  f.props.sword = sw; f.props.weapon = sw; const tip = new T.Object3D(); tip.position.y = .98; sw.add(tip); f.props.tip = tip;
  A.gripAtGuard(sw); wristFists(f);
  return sw;
}
