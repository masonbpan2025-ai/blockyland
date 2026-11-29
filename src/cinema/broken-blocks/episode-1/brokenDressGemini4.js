// How episode 1 of The Age of Broken Blocks dresses its figures, in one place for the film (brokenFilmGemini4.js) and
// for its cast page (cast.html in the episode's theater_mode_clips, film/README.md "Every film has a cast page and a
// structure page"): the acting faces (FACIAL_ACTING.md), the lords' bearing, the surfaces (CHARACTER_SURFACE.md) and the
// weapons of the siege (SWORD_FIGHT.md).
import * as T from 'three';
import { replacePaintedFace, auditFaceDesign } from '../../cineFaceAct.js';
import { surfaceFigure, hairShell } from '../../cineFigureSurface.js';
import { paintedFace, wristFists, CARRY_BESIDE, CARRY_BETWEEN, CARRY_BETWEEN_AXE_CANT } from '../../ironFigure.js';
import { createMinecraftSword, createMinecraftShield } from '../../minecraftWeapons.js';
import { gripAtGuard } from '../../cineActing.js';
import { HELMET_STYLE, FACE_STYLE } from '../../brokenCastGemini4.js';
// Every human of episode 1 wears a short nose bridge, not the villager's long box nose (theater_mode_clips/NOTES.md
// N-26: the user, 2026-11-28, "citadel guard shouldn't have this big nose", then "All humans: short nose only"). Set
// here, before the film or the cast page builds a figure: both import this module first.
FACE_STYLE.shortNose = true;

// The Praetorians' galea open at the eyes (build-critic round 01, 13-11: from a lens at the eyes' height their brim and
// gold band lay across the brows, and across the eyes when they nodded; FACIAL_ACTING.md, a brim stops 1.5 px from the
// top of the face). Set as this module loads, before the film or its cast page builds a figure.
HELMET_STYLE.open = true;

export const lumaOf = c => { const n = parseInt(String(c).slice(1), 16); return .2126 * (n >> 16) + .7152 * (n >> 8 & 255) + .0722 * (n & 255); };
/** A kit figure that can take an acting face: a person of the kit with its own painted face, no mask, no glowing eyes,
 *  and a skin a face can be read on (not the warden's sculk, an ender or a wither skeleton). */
export const canAct = a => { const k = a.userData.kit; if (!k || k.ownFace || !a.face?.plane || !a.spec?.head) return false; const f = k.face ?? {}; return !f.mask && !f.glowEyes && !f.red && lumaOf(k.skin) >= 60; };

/** An iris that reads on this skin (FACIAL_ACTING.md, the design rules): the kit's hue, saturation 0.65 or more, its
 *  strongest channel 80 or more and no brighter than half the skin; where no such colour has the kit's hue (a dark
 *  skin), the hue is turned toward blue, the darkest of the three. */
export function irisFor(iris, skin) {
  const n = parseInt(iris.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
  let h = !d ? 120 : mx === r ? 60 * (((g - b) / d) % 6) : mx === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4); h = (h + 360) % 360;
  const limit = .5 * lumaOf(skin), S = Math.max(.65, mx ? d / mx : 0);
  const rgbOf = (hh, V) => { const c = V * S, x = c * (1 - Math.abs((hh / 60) % 2 - 1)), m = V - c, k = Math.floor(hh / 60) % 6; const [p, q, s] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][k]; return [p + m, q + m, s + m].map(u => Math.round(u * 255)); };
  for (let step = 0; step <= 12; step++) {
    const hh = (h + (230 - h) * step / 12 + 360) % 360;
    for (let V = Math.min(1, Math.max(mx, .45)); V >= 80 / 255; V -= .02) { const c = rgbOf(hh, V); if (.2126 * c[0] + .7152 * c[1] + .0722 * c[2] <= limit) return '#' + c.map(u => u.toString(16).padStart(2, '0')).join(''); }
  }
  return iris;
}

/**
 * The lords of the five realms (BROKEN_BLOCKS_STORY.md: Ignis of Qin, Vira of Chu, Florin of Qi, Aaron of Yan, Old
 * George and Tusker-Khan of Jin) look like men who rule (the user, 2026-11-27: they "looks too cute. They should look
 * authorative like lords"; film/README.md, general guideline 9). An acting face reads as young and soft when its eyes
 * are wide, round and bright: a lord's eyes are narrower and smaller (a tall face's eye 1.6 px high instead of 2, its
 * iris 1.2 instead of 1.5), its brows are full planks of 0.5 px, the glint is gone, and it carries a bearing under every
 * expression: heavier lids, brows lower and drawn in, the mouth's corners set.
 */
export const LORDS = new Set(['ignis', 'vira', 'florin', 'aaron', 'george', 'tusker']);
export const LORD_BEARING = Object.freeze({ lidU: .16, browY: -.22, browTilt: 8, smile: -.12 });
function lordFace(a) {
  const [hw, hh] = a.spec.head.size, tall = hh / hw > 1.1;
  return { eyeH: tall ? 1.6 : 1.25, irisH: tall ? 1.2 : .95, browThick: .5, browW: 2.3, glint: false, bearing: LORD_BEARING };
}

/** The look of an acting face from what the kit was given: the skin, the iris, the hair rows (the kit counts them on a
 *  20-row face, the acting face on 10), a beard, sideburns; brows take the hair's colour (or the kit's brow). A lord's
 *  face is drawn and carried as one (lordFace). */
export function actingLookOf(a) {
  const { skin, hair, face: f = {} } = a.userData.kit;
  const look = { skin, iris: irisFor(f.iris ?? '#2e8a3a', skin), hair: f.hair ? [f.hair[0], Math.max(1, Math.round(f.hair[1] / 2))] : [hair ?? f.brow ?? '#3a2a20', 0] };
  for (const k of ['beard', 'goatee', 'sideburns']) if (f[k]) look[k] = f[k];
  if (f.lashes) look.lashes = true; if (f.wrinkles) look.age = 1;
  if (LORDS.has(a.name)) Object.assign(look, lordFace(a));
  return look;
}

/** How episode 1's figures carry what they hold (film/guides/CHARACTER_DESIGN.md, "Carrying what a hand holds"): every
 *  thing in a hand is carried as the spear is, upright in front of the shoulder with the forearm level (the user,
 *  2026-11-27: "For all characters holding something in his/her hand, make it like the way the spear is held, then you
 *  won't have the bump into body problem"), a one-edged thing with its edge forward. A shield stays at the side, its
 *  board out; a crossbow of the kit's (built along -Z, 'level') is stood up the same way by the rig. */
export function carryAsDesigned(a) {
  if (!a.spec?.torso) return;
  a.userData.carryArms = true;
  // beside the head, not in front of the face (build-critic round 01, cast-01: carried 0.6 m ahead inside the shoulder
  // line, every pole crossed the face from the three-quarter lenses, Tusker's axe as the user saw it at 8:43): the fist
  // at the belt 0.4 m ahead and 0.6 m out from the middle (the forearm near level, turned out), the pole leaning out
  // 11 degrees, stood in the torso's frame
  // (ironFigure.js CARRY_BESIDE; held to it by cineBodies.js faceClear in tests/cineCarry.test.js)
  // The user chose the carry between the two on 2026-11-28 (NOTES.md N-07: "In between", the weapon in front but further
  // out, so it passes beside the face): CARRY_BETWEEN, with an axe leaning a little further out for its wide head (found
  // by the kit's name, so it holds before and after gameItems)
  a.userData.carry = a.props?.axe ? { ...CARRY_BETWEEN, cant: CARRY_BETWEEN_AXE_CANT } : CARRY_BETWEEN;
  // what the figure was built holding (a.props); a thing a scene puts in the hand for its own beat (Florin's carrot on a
  // stick dangled at the pig) keeps the hold it was made with
  for (const p of Object.values(a.props ?? {})) {
    if (!p?.isObject3D || (p.parent !== a.handL && p.parent !== a.handR)) continue;
    if (p.userData.hold === 'shield' || p.userData.hold === 'level') continue;
    p.userData.hold = 'upright';
  }
}

/**
 * The game's own items in place of the cast kit's hand-built ones (film/README.md, "Use the game and the skills
 * first"; the user, 2026-11-27, of a piglin brute's box axe: "why not use the axe in the game? I mentioned many times
 * that you must try not to invent things yourself"). Each replaces the kit's prop in the same hand, at the same length
 * and the same rest turn, under the same name in a.props (the film shows and hides them by it): axes (golden for
 * piglins, as the game's piglin brutes carry), spears, the trident, crossbows (Ignis's too, in the game's own colours: a
 * red tint for the story's Redstone Crossbow lost it against his red tunic), swords, the dagger (a short iron sword), bows, and a guard's shield. What the game has no item for stays
 * the kit's, with its reason in src/cinema/broken-blocks/episode-1/INVENTIONS.md. keep: prop names left as they are.
 */
const ITEM = {
  axe: a => (/piglin|tusker/i.test(a.name) ? 'golden_axe' : 'iron_axe'),
  spear: () => 'iron_spear', trident: () => 'trident', crossbow: () => 'crossbow_standby',
  sword: () => 'iron_sword', dagger: () => 'iron_sword', bow: () => 'bow',
  // Vira's 'potion of eternal friendship' (build-critic round 01, 03-05: the kit's bottle had no row): the game's potion
  // of harming, the purple of the kit's
  potion: () => 'potion_of_harming',
};
const AXIS = { crossbow: 'z' }; // the kit builds its crossbow along -Z; everything else along +Y
// a spear at the game's own size, not the kit's 2.3 m pike (the user, 2026-11-28, chose "Game size": stretched to a pike,
// the game's spear picture grows a large flat fork of a head)
const GAME_LENGTH = { spear: 1.3, potion: .36 };
/**
 * Where the fist holds a game item whose picture is not laid out like a sword's. The item builder
 * (minecraftWeapons.js buildExtrudedSwordGeometry) grips every 16 x 16 picture at its bottom-left corner and stands it
 * along the bottom-left to top-right diagonal, as a sword is drawn. The game's crossbow is drawn the other way: its
 * stock runs from the top-left (the front, where the prod is) to the bottom-right (the butt), and the bottom-left
 * corner is the tip of a limb (the user, 2026-11-28: "Qin characters need to hold the handle of the crossbow, not the
 * side tip"). The bow lies along the builder's diagonal, but its wrapped handle is at the middle of the arc, off to one
 * side, not on the string. [column, row] of the picture's pixel to hold, and whether its length runs along the other
 * diagonal (the crossbow's stock, front up).
 */
// A bottle is drawn upright, so the builder's diagonal stands it at 45 degrees: upright: [y, z] in pixels, where its middle
// sits from the fist once it is turned back upright in its own plane, its picture to the front.
const GRIP = { crossbow: { at: [10, 11], across: true }, bow: { at: [5, 6] }, potion: { upright: [5.5, -3.5] } };
/** The picture's pixel [col, row] in the builder's space (as buildExtrudedSwordGeometry: grip anchor col 2, 1.5 rows up from the bottom, turned 45 degrees). */
const pixelAt = ([col, row], px) => { const u = col - 2, v = (15 - row) - 1.5; return [(u + v) * Math.SQRT1_2 * px, (v - u) * Math.SQRT1_2 * px]; };
function extent(p, axis) {
  p.updateMatrixWorld(true); const inv = new T.Matrix4().copy(p.matrixWorld).invert(), box = new T.Box3(), b = new T.Box3();
  p.traverse(m => { if (!m.isMesh || !m.geometry) return; m.geometry.boundingBox ?? m.geometry.computeBoundingBox(); box.union(b.copy(m.geometry.boundingBox).applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld))); });
  return box.isEmpty() ? 1 : axis === 'z' ? box.max.z - box.min.z : box.max.y - box.min.y;
}
export async function gameItems(a, { keep = [] } = {}) {
  for (const [name, p] of Object.entries(a.props ?? {})) {
    if (!p?.isObject3D || keep.includes(name) || p.userData.item) continue; // already the game's
    const hand = p.parent;
    if (name === 'shield' && hand === a.foreL) { // the kit's board on the forearm: the game's shield in the fist
      const vis = p.visible; p.removeFromParent();
      const sh = createMinecraftShield(a.handL, { plankColor: '#734827', plankDark: '#54331a', trimColor: '#cbd5e1', rimEdgeColor: '#475569', handleColor: '#3a2212' });
      sh.userData.mcShield = true; sh.visible = vis; a.props.shield = sh; continue;
    }
    const item = ITEM[name]?.(a); if (!item || (hand !== a.handL && hand !== a.handR)) continue;
    const len = GAME_LENGTH[name] ?? Math.max(.3, extent(p, AXIS[name])), scale = p.scale.x;
    const g = await createMinecraftSword(null, item, { length: len / scale, hand: hand === a.handL ? 'L' : 'R' });
    const grip = GRIP[name];
    if (grip) {
      const px = (len / scale) / (13.5 * Math.SQRT2), [y, z] = grip.at ? pixelAt(grip.at, px) : [0, 0];
      for (const c of g.children) {
        if (grip.upright) { c.rotation.set(-Math.PI / 4, Math.PI / 2, 0, 'YXZ'); c.position.set(grip.upright[0] * px, grip.upright[1] * px, 0); }
        else if (grip.across) { c.rotation.x = -Math.PI / 2; c.position.set(0, z, -y).multiplyScalar(-1); } // the stock along +Y, its front up, the grip at the origin
        else c.position.set(0, -y, -z);
      }
    }
    // the kit's rest turn (a guard's sword laid forward, a bow turned to the side), and for a crossbow the turn from the
    // game's length (+Y) to the kit's (-Z), so a scene that poses the wrist finds it where it found the kit's
    const w = new T.Group(); w.add(g); // (carried upright like everything else; its length is +Y)
    w.position.copy(p.position); w.quaternion.copy(p.quaternion); w.scale.copy(p.scale); w.visible = p.visible;
    Object.assign(w.userData, g.userData, { gameItem: item });
    p.removeFromParent(); hand.add(w); a.props[name] = w;
  }
  return a;
}

/** Dress one figure as the film does: how it carries what it holds, its acting face (when it can take one) and its
 *  surfaces. Returns the face design's problems (auditFaceDesign), empty when there are none. */
export function dressFigure(a, { faces = true, surface = true } = {}) {
  carryAsDesigned(a);
  let problems = [];
  if (faces && canAct(a)) {
    const look = actingLookOf(a);
    replacePaintedFace(a, look, paintedFace);
    a.userData.actingLook = look;
    problems = auditFaceDesign(look, { size: a.spec.head.size.slice(0, 2) }) ?? [];
  }
  // hair with thickness where the kit's paint did not read as hair (CHARACTER_SURFACE.md section 3, hairShell): Old
  // Pell's grey on the head's faces was retoned as pale cloth into speckle and read bald at film distance (build-critic
  // round 01: cast-04, group C's 12-15)
  const shell = HAIR_SHELL[a.name];
  if (surface && shell && !a.props?.hair) hairShell(a, shell.colour, shell.opts);
  if (surface && a.userData.kit) surfaceFigure(a, { skin: a.userData.kit.skin });
  return problems;
}
/** Who wears the surface skill's hair shell, its colour and cut (crown: how far it comes down the brow; len: of the head). */
export const HAIR_SHELL = { pell: { colour: '#d8dbde', opts: { crown: .08, len: .42, seed: 4 } } };

/**
 * The siege's weapons (SWORD_FIGHT.md): the game's own swords (a +Y blade in handR) and shields (the rear handle in
 * handL) for Bram, the first nine guards, Vex-Ahl and the End-Walkers; the duellists' swords held under the guard in a
 * fist that turns with the wrist (body-acting round 06), with a tip the sword-fight kit reads.
 */
export async function siegeArms({ BR, guards = [], VL, enders = [] }) {
  const replaceWeapon = async (actor, item, opts = {}) => {
    for (const k of ['sword', 'spear']) {
      if (actor.props[k]) { actor.props[k].parent?.remove(actor.props[k]); delete actor.props[k]; }
    }
    const sw = await createMinecraftSword(actor.handR, item, opts);
    const pommel = new T.Object3D(); pommel.name = 'PommelGrip'; pommel.position.set(0, -.12, 0); sw.add(pommel);
    sw.userData.pommelGrip = pommel;
    sw.userData.mcSword = true; sw.userData.hold = 'upright'; // carried upright like a spear when the scene leaves the wrist (ironFigure.js carryHeld)
    actor.props.sword = sw;
    return sw;
  };
  const replaceShield = (actor, opts = {}) => {
    if (actor.props.shield) { actor.props.shield.parent?.remove(actor.props.shield); }
    const sh = createMinecraftShield(actor.handL, opts);
    sh.userData.mcShield = true;
    actor.props.shield = sh;
    return sh;
  };
  if (BR) {
    await replaceWeapon(BR, 'golden_sword', { length: 1.08, depth: .068 });
    replaceShield(BR, { plankColor: '#7a1c1c', plankDark: '#5a1212', trimColor: '#e2c258', rimEdgeColor: '#926f1e', handleColor: '#3a2212' });
  }
  await Promise.all(guards.slice(0, 9).map(async g => {
    await replaceWeapon(g, 'iron_sword', { length: .98, depth: .062 });
    replaceShield(g, { plankColor: '#734827', plankDark: '#54331a', trimColor: '#cbd5e1', rimEdgeColor: '#475569', handleColor: '#3a2212' });
  }));
  if (VL) await replaceWeapon(VL, 'netherite_sword', { length: 1.38, depth: .082, metalness: .45, roughness: .28 });
  await Promise.all(enders.map(e => replaceWeapon(e, 'netherite_sword', { length: 1.12, depth: .068, metalness: .42, roughness: .32 })));
  // the duels at the gate (brokenGateDuel.js) are on the sword-fight kit, which reads a fighter's weapon and its tip and
  // holds it under the guard in a fist that turns with the wrist (SWORD_FIGHT.md section 3, body-acting round 06)
  for (const [a, len] of [...(BR ? [[BR, 1.08]] : []), ...(VL ? [[VL, 1.38]] : []), ...enders.map(e => [e, 1.12])]) {
    const w = a.props.sword; a.props.weapon = w;
    const tip = new T.Object3D(); tip.position.y = len; w.add(tip); a.props.tip = tip;
    gripAtGuard(w); wristFists(a);
  }
}
