// The cast of the drumming skill test (film/guides/DRUMMING.md): our own people, of no film.
//   the corps   Oswin (a big veteran), Hetta (the soloist), Dunn, Rook (the youngest): teal tunics, an ochre sash, bare
//               arms (an arm of another colour than the trunk is read against it; a drummer's arms are the picture)
//   the warden  Aldous: grey, stern, a slate gambeson under a steel breast and shoulders, nothing hanging from the arms
//   the host    two soldiers of the same colours in helmets, with the game's iron sword and a board: templates for
//               instanced copies (cineFigureSurface.js createSurfacedArmy)
// Each of the five is built as a film builds a figure that acts with its face: the cast kit's `person`, a face made from
// who he is (cineFaceAct.js faceFor, each apart from the others), hair painted on the head's one box
// (cineFigureSurface.js hairOnBox), and the surface pass (surfaceFigure). Needs a DOM.
import * as T from 'three';
import { paintedFace, wristFists } from '../ironFigure.js';
import { CAST_KIT, FACE_STYLE } from '../brokenCastGemini4.js';
import { replacePaintedFace, faceFor, skinToneOf, auditFaceDesign } from '../cineFaceAct.js';
import { createMinecraftSword, createMinecraftShield } from '../minecraftWeapons.js';
import * as A from '../cineActing.js';
import * as SF from '../cineFigureSurface.js';

const { worn, belt, strap, compose, person } = CAST_KIT;
const TEAL = '#2f5f66', TEAL2 = '#285058', SASH = '#c89a3a', SLATE = '#3c4658';

/** Who each is: what faceFor makes the face from, and the body. `hairLen`: how far down the sides of the head the hair falls. */
export const PEOPLE = {
  oswin: { setup: { role: 'veteran', age: 46, sex: 'm', temperament: 'grim', life: 'war', origin: 'south' }, seed: 3, tall: 1.03, wide: .56, hairLen: .28, robe: TEAL2 },
  hetta: { setup: { role: 'soldier', age: 27, sex: 'f', temperament: 'eager', life: 'field', origin: 'north' }, seed: 5, tall: .96, wide: .5, hairLen: .62, robe: TEAL },
  dunn: { setup: { role: 'soldier', age: 36, sex: 'm', temperament: 'stern', life: 'war', origin: 'steppe' }, seed: 8, tall: 1.05, wide: .55, hairLen: .3, robe: TEAL },
  rook: { setup: { role: 'recruit', age: 19, sex: 'm', temperament: 'eager', life: 'field', origin: 'heartland' }, seed: 12, tall: .98, wide: .5, hairLen: .4, robe: TEAL2 },
  aldous: { setup: { role: 'lord', rank: 'high', age: 54, sex: 'm', temperament: 'stern', life: 'war', origin: 'heartland' }, seed: 2, tall: 1.1, wide: .56, hairLen: .34, robe: SLATE, lord: true },
};

function build(name, looks) {
  const P = PEOPLE[name], { setup: _s, seed: _n, ...look } = faceFor(P.setup, { seed: P.seed, hairline: 1.45, apart: Object.values(looks) });
  if (P.lord) look.hair = ['#5c5a5e', look.hair?.[1] ?? 1];               // grey
  looks[name] = look;
  const hair = look.hair?.[0] ?? '#2a1c14', bare = look.skin, leg = P.lord ? '#2a2f3c' : '#3a3026';
  const fig = person({
    name, nose: false, skin: look.skin, hair, tall: P.tall, wide: P.wide, robe: P.robe,
    front: P.lord ? compose(worn(P.robe, 2), belt('#2a1c14', '#c8a440', .7)) : compose(worn(P.robe, 3), strap(SASH), belt(SASH, '#8a6a24', .68)), side: worn(P.robe, 6),
    skirt: P.lord ? ['#343d4e', .46] : [P.robe, .3], legs: leg, boot: '#1c1410',
    sleeve: P.lord ? '#4a556a' : bare, cuff: P.lord ? '#2a3140' : SASH,       // (the corps plays bare-armed, a cloth band at the wrist)
    face: { iris: look.iris, hair: [hair, 2] },
    extras: f => { if (P.lord) { SF.breastplate(f, { seed: 21 }); SF.pauldrons(f, { k: .85, seed: 22 }); SF.cuffs(f, { seed: 23 }); } },
  });
  const { skinPlane } = replacePaintedFace(fig, look, paintedFace);
  skinPlane.userData.surface = { kind: 'skin', name: 'face skin', designed: true };   // the designed skin is kept through the surface pass
  SF.hairOnBox(fig, hair, { len: P.hairLen, skin: skinToneOf(look), seed: 4 });
  SF.surfaceFigure(fig, { skin: look.skin });
  fig.userData.actingLook = look; fig.userData.faceProblems = auditFaceDesign(look, { size: fig.spec.head.size.slice(0, 2), hairline: 1.45 }) ?? [];
  wristFists(fig);
  return fig;
}

/** The five who act: { oswin, hetta, dunn, rook, aldous } and their looks. */
export function buildDrumCast() {
  FACE_STYLE.human = true;
  const looks = {}, out = {};
  for (const name of Object.keys(PEOPLE)) out[name] = build(name, looks);
  return { ...out, looks };
}

// ------------------------------------------------------------------ the host's soldiers (templates for instanced copies)
function soldier(i) {
  const skin = ['#c48a66', '#b07a58', '#cf9670'][i % 3], c = i % 2 ? TEAL2 : TEAL;
  const f = person({
    name: 'hostSoldier' + i, skin, hair: '#2a1c14', tall: 1, robe: c, front: compose(worn(c, 2 + i), belt('#2a1c14', '#b4b8be', .68)), side: worn(c, 5 + i), skirt: [c, .34], legs: '#3a3026', boot: '#1c1410', sleeve: '#4a556a', cuff: '#2a3140',
    face: { iris: '#3a2a1a', brow: '#1e140e' },
    extras: g => { SF.helmet(g, { crest: false, seed: 31 + i }); SF.breastplate(g, { seed: 33 + i }); SF.pauldrons(g, { k: .8, seed: 35 + i }); SF.cuffs(g, { seed: 37 + i }); },
  });
  SF.surfaceFigure(f, { skin, floor: false });
  return f;
}
/** The blade of a template turned in its fist to point ahead with the arm down: a copy moves only its arm's joints (the crowd-shots test's way). */
function bladeAhead(f) {
  const w = f.props.weapon; f.updateMatrixWorld(true);
  const inv = f.matrixWorld.clone().invert(), base = w.getWorldPosition(new T.Vector3()).applyMatrix4(inv), cur = w.localToWorld(new T.Vector3(0, .8, 0)).applyMatrix4(inv).sub(base).normalize();
  const qf = new T.Quaternion().setFromUnitVectors(cur, new T.Vector3(0, -.25, -1).normalize()), figQ = f.getWorldQuaternion(new T.Quaternion()), parQ = w.parent.getWorldQuaternion(new T.Quaternion());
  w.quaternion.premultiply(parQ.clone().invert().multiply(figQ.clone().multiply(qf).multiply(figQ.clone().invert())).multiply(parQ));
}
/** Two soldiers with the game's iron sword and a board, for createSurfacedArmy's `figures`. */
export async function buildHostTemplates() {
  FACE_STYLE.human = true;
  const out = [];
  for (const i of [0, 1]) {
    const f = soldier(i);
    f.props.weapon = await createMinecraftSword(f.handR, 'iron_sword', { length: 1.0, depth: .06, hand: 'R', metalness: .28, roughness: .6 }); f.props.sword = f.props.weapon;
    const tip = new T.Object3D(); tip.position.y = 1.0; f.props.weapon.add(tip); f.props.tip = tip;
    A.gripAtGuard?.(f.props.weapon); wristFists(f); bladeAhead(f);
    f.props.shield = createMinecraftShield(f.handL, { width: .62, height: .94, gripGap: .125, plankColor: i ? '#5a3a22' : '#734827' }); f.props.shield.userData.face = .185;
    out.push(f);
  }
  return out;
}
