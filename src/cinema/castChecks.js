// What a film's cast page checks on every entry (film/README.md, "Every film has a cast page and a structure page";
// src/cinema/castPage.js draws them on the figure's card, film/scripts/build-inspectors.mjs --only=cast prints them).
// Every complaint the user has made about a figure on that page is measured here, so it cannot come back unseen:
//  - hair (the user, 2026-12-03, of episode 1's cast page: "Qin soldier doesn't have hair"; film/guides/CHARACTER_DESIGN.md,
//    "Hair, like Steve's"): a person has hair, or something covering the top of the head (a helmet, a hood, a cap), or
//    its cast entry says why the story leaves it without (`bald: 'why'`);
//  - beasts (the same day: "Ravager can't walk or turn head"): a beast is the game's own mob (cineRide.js
//    createRideHorse or createRideBeast, built from src/horseModel.js and src/mobs.js), its legs move when it walks and its
//    head turns and nods, measured on the joints' rotations;
//  - flat parts (the same day: "the frog's feet has clear flickering issue. We see similar issues in many other mobs
//    and characters before"): a part with no thickness that lies in the plane of the ground it stands on and is not
//    drawn a depth step over it (it flickers with the ground), or a box of no thickness lit as its underside
//    (outfitLayers.js flatFindings; measured in outputs/broken-blocks/episode 1 - Ashes of the Oath/build-critic/
//    round-02/FLICKER.md);
//  - the ground (the lead's review of the same page, the same day: the giant frog's hop put its feet 23 cm under the
//    ground; film/README.md guideline 2: nothing passes through anything solid): no part of a beast goes more than GROUND_TOL under the
//    ground it stands on, standing, turning its head, or over 3 s of its walk (a frog's hop: the crouch, the push, the
//    flight and the landing), measured on every vertex drawn.
// No DOM: it runs in node (tests/cineRide.test.js, tests/cineCarry.test.js) and in the page.
import * as T from 'three';
import { ridePath } from './cineRide.js';
import { flatFindings, partName } from '../outfitLayers.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const DEG = Math.PI / 180;

/** A person of the cast kit (ironFigure.js makeFigure): a torso, a chest and a head. */
export const isPerson = f => !!(f?.spec?.torso && f.head && f.chest);
/** A beast: a mount of cineRide.js, or anything with four legs and no torso (the kit's stand-ins). */
export const isBeast = f => !isPerson(f) && !!(f?.isMount || f?.isHorse || f?.legs?.length === 4 || f?.beast);

// ------------------------------------------------------------------ hair
/**
 * What is on the top of a person's head: rays straight down (in the head's own frame) on a 7 x 7 grid over 90% of its top
 * face; the first thing each meets is the head's own box (bare: skin, or the hair painted on it), the surface skill's hair
 * shell (props.hair), or something the head wears.
 * -> { hair: 'paint' | 'shell' | null, covered (0-1: the share of the top under something worn), by: [names of what covers it] }
 */
export function headCover(fig) {
  const kit = fig.userData?.kit ?? {}, skull = fig.skull, size = fig.spec?.head?.size;
  if (!skull || !size) return { hair: kit.hair ? 'paint' : null, covered: 0, by: [] };
  fig.updateMatrixWorld(true);
  const [hw, hh, hd] = size, meshes = [], shell = fig.props?.hair ?? null;
  fig.head.traverse(o => { if (o.isMesh && o.visible !== false) meshes.push(o); });
  const inShell = o => { for (let p = o; p; p = p.parent) if (p === shell) return true; return false; };
  const nameOf = o => { for (let p = o; p && p !== fig.head; p = p.parent) { const k = Object.entries(fig.props ?? {}).find(([, v]) => v === p)?.[0]; if (k) return k; if (p.name) return p.name; } return 'a piece on the head'; };
  const ray = new T.Raycaster(), down = V(0, -1, 0).transformDirection(fig.head.matrixWorld), by = new Map();
  let covered = 0, shellHits = 0, n = 0;
  for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) {
    const x = (i / 6 - .5) * hw * .9, z = (j / 6 - .5) * hd * .9, from = fig.head.localToWorld(V(x, hh + 3, z));
    ray.set(from, down); ray.far = 6; n++;
    const hit = ray.intersectObjects(meshes, false).find(h => h.object.visible !== false);
    if (!hit || hit.object === skull) continue;
    if (shell && inShell(hit.object)) { shellHits++; continue; }
    covered++; const nm = nameOf(hit.object); by.set(nm, (by.get(nm) ?? 0) + 1);
  }
  const hair = kit.hair ? 'paint' : shell && shellHits > n / 2 ? 'shell' : null;
  return { hair, covered: covered / n, by: [...by.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k) };
}
/** How much of the top of a head must be under something worn for it to count as covered. */
export const COVERED = .7;
/**
 * The hair check of one cast entry: [] when the person has hair, a covered head, or a reason the story leaves it without
 * (entry.bald); otherwise one finding { kind: 'hair', id, text }.
 */
export function hairFindings(entry, fig) {
  if (!isPerson(fig)) return [];
  const c = headCover(fig);
  if (c.hair || c.covered >= COVERED || entry.bald) return [];
  return [{ kind: 'hair', id: entry.id, text: `no hair and a bare head (${Math.round(c.covered * 100)}% of its top covered${c.by.length ? ` by ${c.by.join(', ')}` : ''}): give it hair (person({ hair })), or say in its cast entry why the story leaves it without (bald: '...')` }];
}

// ------------------------------------------------------------------ who looks like whom (film/guides/CAST_DIVERSITY.md)
const rgb = c => { const n = parseInt(String(c ?? '#000000').slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const far = (a, b, d) => (!a || !b ? a !== b : Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i])) > d);
const ON_HEAD = ['helmet', 'hood', 'cap', 'hat', 'crown', 'circlet', 'topknot', 'headband', 'ponytail'], ON_BODY = ['sash', 'cape', 'wrapL', 'wrapR', 'buckle', 'armour', 'breastplate', 'quiver'];
/** What a viewer knows a person by, in six words: { head, hair, facial, robe, skin, tall, wide, worn } of a dressed figure (its kit, its acting look and what it wears). */
export function lookSignature(fig) {
  const kit = fig.userData?.kit ?? {}, face = fig.userData?.actingLook ?? kit.face ?? {}, props = fig.props ?? {}, has = l => l.filter(k => props[k]).join('+');
  const fringe = face.fringe ?? [], long = Math.max(fringe[0] ?? 0, fringe[7] ?? 0) >= 5 || !!props.ponytail, bald = !kit.hair || (fringe.length > 0 && fringe.every(n => !n));
  const facial = [props.longBeard ? 'long beard' : face.beard ? `beard ${face.beardStyle ?? 'jaw'}` : '', face.goatee ? 'goatee' : '', face.moustache ? 'moustache' : ''].filter(Boolean).join('+');
  // (a figure of an earlier episode does not name what it wears: a covered head is read off the head itself, and under a hat a face is still seen; the game's mobs and a masked man have no acting face)
  const cover = has(ON_HEAD) || (!props.layeredHair && headCover(fig).covered >= COVERED ? 'covered' : 'bare'), mob = !fig.userData?.actingLook;
  return { mob, head: cover, hair: kit.hair, cut: bald ? 'bald' : props.layeredHair ? `locks ${props.layeredHair.userData.style}` : long ? 'long' : 'short', facial: facial || 'none', robe: kit.robe ?? null, skin: kit.skin ?? null, tall: fig.spec?.torso ? fig.scale?.y ?? 1 : 1, wide: fig.spec?.torso?.size?.[0] ?? .5, worn: has(ON_BODY) };
}
/** Which of the outline's features two people differ in (the more the better): head, hair, facial hair, robe, build, skin, the thing worn. */
export function lookApart(a, b) {
  const covered = s => /helmet|hood|covered/.test(s.head), out = [];
  if (a.head !== b.head) out.push('head');
  if (!(covered(a) && covered(b)) && (a.cut !== b.cut || far(a.hair, b.hair, 60))) out.push('hair');
  if (a.facial !== b.facial) out.push('facial hair');
  if (far(a.robe, b.robe, 60)) out.push('robe');
  if (Math.abs(a.tall - b.tall) > .05 || Math.abs(a.wide - b.wide) > .06) out.push('build');
  if (far(a.skin, b.skin, 50)) out.push('skin');
  if (a.worn !== b.worn) out.push('worn');
  return out;
}
/** The fewest features two people of a cast may differ in. */
export const APART = 3;
/** The pairs of a cast that look alike: people = [{ id, group, look, one: 'the same person in another dress' | null }]. Compared are people of one group of the page (they stand together) and any two named people (an id with no
 *  number); left out are two heads both under helmets or hoods (a uniform, on purpose), and the game's own mobs and masked men (no acting face). -> [{ a, b, apart }] */
export function alikePairs(people) {
  const out = [];
  for (let i = 0; i < people.length; i++) for (let j = i + 1; j < people.length; j++) {
    const a = people[i], b = people[j]; if ((a.one && a.one === b.one) || (/helmet|hood/.test(a.look.head) && /helmet|hood/.test(b.look.head)) || a.look.mob || b.look.mob || !a.look.robe || !b.look.robe) continue;
    const named = p => !/\d$/.test(p.id); if (a.group !== b.group && !(named(a) && named(b))) continue;
    const apart = lookApart(a.look, b.look); if (apart.length < APART) out.push({ a: a.id, b: b.id, apart });
  }
  return out;
}

// ------------------------------------------------------------------ beasts
/** A beast's walk, in place on the page (a treadmill): a route at a walk, posed at t and brought back to the origin. */
const WALKS = new WeakMap();
function walkRoute(b) {
  if (!WALKS.has(b)) { const v = b.walkSpeed ?? 1.4 * (b.size ?? 1); WALKS.set(b, ridePath([[0, 0, 0, { stop: true }], [1.2, 0, -.6 * v], [61.2, 0, -60.6 * v], [62.4, 0, -61.2 * v, { stop: true }]], { horse: b })); }
  return WALKS.get(b);
}
const STAND = new WeakMap();
const standRoute = b => { if (!STAND.has(b)) STAND.set(b, ridePath([[0, 0, 0, { stop: true }], [1, 0, 0, { stop: true }]], { horse: b })); return STAND.get(b); };
/**
 * Pose a mount (cineRide.js) on the cast page: standing, or walking in place (walk: its own gait from a route; a frog
 * hops), with its head turned and nodded through a range (turn: 0-1 of the sweep's time, or null).
 *   t: seconds; yaw: the turntable's turn. Returns false for a figure that is not a mount (nothing done).
 */
export function poseMount(b, { t = 0, walk = false, turn = null, yaw = 0 } = {}) {
  if (typeof b?.pose !== 'function' || !(b.isMount || b.isHorse)) return false;
  let st;
  if (walk) { const r = walkRoute(b), span = r.t1 - r.t0 - 4; st = r.at(2.4 + (t % span)); }
  else st = standRoute(b).at(.5);
  if (turn !== null) st = { ...st, headYaw: Math.sin(turn * 2 * Math.PI) * 1.0, headDown: .56 + .45 * Math.sin(turn * 4 * Math.PI + 1) };
  b.pose(st);
  // on the spot: the walk's place taken back to the origin (its legs keep the stride), the turntable's turn kept
  // (a frog stands where its last hop landed, behind the route's point: it is taken back from there, so it hops in place)
  const o = st.hop ?? st;
  b.position.x -= o.x; b.position.z -= o.z; b.rotation.y = yaw + (o.yaw ?? 0);
  b.updateMatrixWorld(true);
  return true;
}
/** The rotations a walk and a head turn must move: each leg's joints (hip or shoulder, knee or hock), the head (and the horse's neck). */
function joints(b) {
  const legs = (b.limbs ?? []).flatMap(L => [L.g, L.low].filter(Boolean)), out = legs.length ? legs : (b.legs ?? []);
  return { legs: out, head: [b.head, b.neck].filter((o, i, a) => o && a.indexOf(o) === i) };
}
const angle = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a.dot(b))));
/**
 * The beast check of one cast entry: findings when it is not the game's own mob (a mount of cineRide.js: the game's horse
 * or one of BEASTS), when its legs do not move as it walks (no joint turns 8 degrees over a second of walking), or when
 * its head does not turn and nod (it turns less than 10 degrees), or when any of it reaches more than GROUND_TOL under
 * the ground (groundReach). Measures the joints' rotations and every vertex; leaves it standing.
 */
/** How far a beast may reach under the ground it stands on before it is a finding (m): a hoof's corner rolled onto it. */
export const GROUND_TOL = .005;
/** The lowest point of what is drawn of a figure: { y (world), part }, over every vertex (Box3 precise). */
export function lowestPoint(fig) {
  fig.updateMatrixWorld(true); let y = Infinity, part = null; const box = new T.Box3();
  fig.traverseVisible(o => { if (!o.isMesh || o.isInstancedMesh) return; box.setFromObject(o, true); if (box.min.y < y) { y = box.min.y; part = o; } });
  return { y, part };
}
/**
 * A beast against the ground (y = 0, where poseMount stands it): standing, through the head's sweep, and over 3 s of its
 * walk at 60 frames a second (a frog: a whole hop). -> { lowest (m; negative: under the ground), part, at (when) }.
 */
export function groundReach(b) {
  let worst = { y: Infinity };
  const take = at => { const l = lowestPoint(b); if (l.y < worst.y) worst = { ...l, at }; };
  poseMount(b, {}); take('standing');
  for (const turn of [.125, .25, .375, .5, .625, .75, .875]) { poseMount(b, { turn }); take('turning its head'); }
  for (let f = 0; f <= 180; f++) {
    const t = f / 60; poseMount(b, { walk: true, t }); const h = b.userData?.hop;
    take(`walking (${t.toFixed(2)} s in${h ? `, the hop's ${h.phase}${h.phase === 'sit' ? '' : ` at ${Math.round(h.k * 100)}%`}` : ''})`);
  }
  poseMount(b, {});
  return { lowest: worst.y, part: worst.part ? partName(worst.part) : null, at: worst.at };
}
export function beastFindings(entry, b) {
  if (!isBeast(b)) return [];
  const out = [], id = entry.id, game = b.isHorse ? 'horse' : b.userData?.gameMob?.kind ?? null;
  if (!game) out.push({ kind: 'beast-model', id, text: 'not the game\'s own mob: build it with cineRide.js createRideBeast (or createRideHorse) from the game\'s model' });
  if (!poseMount(b, {})) { out.push({ kind: 'beast-walk', id, text: 'it cannot walk: it takes no route (a mount of cineRide.js walks from ridePath)' }, { kind: 'beast-head', id, text: 'its head cannot turn: it takes no pose' }); return out; }
  const J = joints(b), grab = list => list.map(o => o.quaternion.clone());
  // the legs over a second and a half of walking: the most any joint turns from where it was at the first frame
  let legMove = 0; poseMount(b, { walk: true, t: 0 }); const leg0 = grab(J.legs);
  for (let f = 1; f <= 45; f++) { poseMount(b, { walk: true, t: f / 30 }); J.legs.forEach((o, i) => { legMove = Math.max(legMove, angle(o.quaternion, leg0[i])); }); }
  // the head: standing, turned one way and the other, nodded
  poseMount(b, {}); const head0 = grab(J.head); let headMove = 0;
  for (const turn of [.25, .75, .125, .625]) { poseMount(b, { turn }); J.head.forEach((o, i) => { headMove = Math.max(headMove, angle(o.quaternion, head0[i])); }); }
  poseMount(b, {});
  const g = groundReach(b);
  if (g.lowest < -GROUND_TOL) out.push({ kind: 'beast-ground', id, text: `its ${g.part} goes ${Math.round(-g.lowest * 1000)} mm under the ground ${g.at}: nothing passes through the ground (more than ${GROUND_TOL * 1000} mm under it is a finding)` });
  if (!(legMove > 8 * DEG)) out.push({ kind: 'beast-walk', id, text: `its legs do not move as it walks: the most any leg joint turns in 1.5 s of walking is ${(legMove / DEG).toFixed(1)} degrees` });
  if (!(headMove > 10 * DEG)) out.push({ kind: 'beast-head', id, text: `its head does not turn: ${(headMove / DEG).toFixed(1)} degrees through the page's turn` });
  if (b.userData) b.userData.castCheck = { game, legMove: +(legMove / DEG).toFixed(1), headMove: +(headMove / DEG).toFixed(1), ground: +(g.lowest * 1000).toFixed(1), groundPart: g.part, groundAt: g.at };
  return out;
}
/** The flat parts of an entry that flicker with the ground or are lit as their underside, as it stands (outfitLayers.js flatFindings). */
export function flatPartFindings(entry, fig) {
  fig.updateMatrixWorld?.(true);
  return flatFindings(fig).map(f => ({ kind: f.kind, id: entry.id, text: f.text }));
}
/** Every check of one built entry: [{ kind, id, text }]. */
export const castFindings = (entry, fig) => [...hairFindings(entry, fig), ...beastFindings(entry, fig), ...flatPartFindings(entry, fig)];
