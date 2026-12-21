// Episode 1's cast for its cast page (cast.html in the episode's theater_mode_clips; film/README.md, "Every film has a
// cast page and a structure page"): one of each figure brokenFilmGemini4.js builds, made, armed and dressed exactly as
// the film makes them (brokenCastGemini4.js, brokenDressGemini4.js), so the page shows the film's figures and nothing
// else. A figure added to the film is added here.
import * as C from '../../brokenCastGemini4.js';
import { createRideHorse } from '../../cineRide.js';
import * as T from 'three';
import { createRideBeast, ridePath, createMount } from '../../cineRide.js';
import { poseFigure } from '../../ironFigure.js';
import { reach, posesFor } from '../../cineActing.js';
import { createArcher } from '../../cineArchery.js';
import { createMinecraftSword } from '../../minecraftWeapons.js';
import { dressFigure, siegeArms, gameItems, LORDS, tuskerAxeArm } from './brokenDressGemini4.js';

export const FILM = { title: 'The Age of Broken Blocks', episode: 'Episode 1 · Ashes of the Oath', page: 'broken-blocks-gemini4.html' };

const P = (id, name, group, make, note = '') => ({ id, name, group, make, note, lord: LORDS.has(id) });
// (build-critic round 02, the user on this page, 2026-12-03: "Qin soldier doesn't have hair") a person with neither hair
// nor a covered head says why the story leaves it without (castChecks.js hairFindings; CHARACTER_DESIGN.md section 1:
// the game's illagers, piglins and endermen have none)
const bald = (entry, why) => ({ ...entry, bald: why });
const armed = (make, arms) => async () => { const f = make(); await arms(f); return f; };
const CITADEL = 'The Hallowed Citadel', QIN = 'Qin · the Redstone Legion', CHU = 'Chu · the Bog-Benders', QI = 'Qi · the Gilded Maritime',
  YAN = 'Yan · the Frost-Iron Vigil', JIN = 'Jin · the Grand Citadel', END = 'The End-Walkers', BEASTS = 'Beasts';

export const CAST = [
  P('emperor', 'Emperor Aurelian', CITADEL, C.emperor, 'Young Aurelian, the Old Emperor\'s son, crowned in III.1: the emperor who lights the beacon for a laugh (the story, 2026-12-03: "Emperor", never "King"; B-16, 2026-12-04: from clip 6 on)'),
  P('oldEmperor', 'The Old Emperor', CITADEL, C.oldEmperor, 'Young Aurelian\'s father, who made the Beacon Oath and ruled well for decades: the emperor of chapter I, clips 1-4 (B-16-B-18, 2026-12-04); his son\'s regalia'),
  P('consort', 'Selene', CITADEL, C.consort, 'the consort who never laughs; the silver-haired, pale-blue-and-gold design with the bell skirt (2026-12-04, replaces the old plum gown)'),
  P('maren', 'Queen Maren', CITADEL, C.maren, 'cast aside for Selene'),
  P('princeIlian', 'Crown Prince Ilian', CITADEL, C.princeIlian, "Maren's son, crowned in the Eastern Keep"),
  P('emperorIlian', 'Emperor Ilian', CITADEL, C.emperorIlian, "Ilian crowned with the sooted laurel in the ruins (VIII.3), emperor in the Eastern Keep from VIII.5; the next episode's emperor (B-58: the crown is fixed to his head, so it turns and bows with it)"),
  P('princeValen', 'Prince Valen', CITADEL, C.princeValen, "Selene's son, the heir in Ilian's place"),
  P('vesper', 'Vesper', CITADEL, C.vesper, 'the courtier with the plan'),
  P('bram', 'Commander Bram', CITADEL, armed(C.bram, f => siegeArms({ BR: f })), 'holds the gate alone; armed as at the siege'),
  P('pell', 'Old Pell', CITADEL, C.pell, 'keeper of the beacon, forty years polishing it'),
  P('herald', 'The herald', CITADEL, C.herald),
  P('jester', 'The jester', CITADEL, C.jester),
  P('mordrek', 'Mordrek', CITADEL, C.mordrek, "Maren's father, who opens the obsidian door"),
  P('courtier', 'A courtier', CITADEL, () => C.courtier(0), 'six in the film, each its own'),
  // (the story, 2026-12-03, C9: no spears or pikes; the Praetorians hold sword and shield, at the oath and at the siege)
  P('guardSword', 'A Praetorian', CITADEL, armed(() => C.citadelGuard(2, 'sword'), f => siegeArms({ guards: [f] })), 'sword and shield, at the oath and at the siege'),
  { ...P('archer', 'The young archer of the west wall', CITADEL, () => {
    const a = C.citadelGuard(11, 'sword');
    for (const k of ['sword', 'spear', 'shield']) if (a.props[k]) { a.props[k].parent?.remove(a.props[k]); delete a.props[k]; }
    a.props.bow = C.bow(a.handL); a.props.bow.rotation.x = -Math.PI / 2; a.props.bow.scale.setScalar(1.25);
    return a;
  }, 'a boy in his first battle; looses the siege\'s first arrow'), archer: { cheek: .045, arm: [-.55, -.7, .45] } },
  bald(P('ignis', 'Warlord Ignis', QIN, C.ignis, 'lord of Qin'), "STORY: \"a pillager warlord\"; the game's pillagers have no hair (his soldiers have, the user's note of 2026-12-03)"),
  P('qinCrossbow', 'A Qin soldier', QIN, () => C.qinSoldier(0, 'crossbow'), 'with a crossbow'),
  // (build-critic round 02, the user on this page, 2026-12-03: "Ravager can't walk or turn head": it was the kit's box stand-in)
  P('ravager', 'A ravager', QIN, gameBeast('ravager', { name: 'ravager0' }), "the game's ravager: vanilla's model on vanilla's ravager.png (src/ravagerModel.js, as src/mobs.js spawnRavager builds it) at 1.2 of its size, built to walk from a route (cineRide.js createRideBeast); led out snorting (V.5), at the Legion's flanks (V.10); nobody rides one"),
  P('vira', 'Spymaster Vira', CHU, C.vira, 'lord of Chu'),
  P('bogAssassin', 'A bog assassin', CHU, C.bogAssassin),
  { ...P('bogArcher', 'A bog archer', CHU, () => C.bogArcher(0)), archer: { quiver: false, fists: false, arm: [-.55, -.7, .45] } },
  P('bogBoatman', 'A bog boatman', CHU, () => C.bogBoatman(0)),
  P('frog', 'A giant frog', CHU, gameBeast('frog', { name: 'frog0' }), "the game's frog: vanilla's model on vanilla's cold_frog.png, the cold variant (the user: \"green with texture like https://minecraft.wiki/w/Frog#Cold\"; src/frogBehavior.js FROG_MODEL, as src/mobs.js spawnFrog builds it), at 2.4 of its size (cineRide.js createRideBeast); it hops, as the game's frog does: Walk shows its hops"),
  P('florin', 'Lord Florin', QI, C.florin, 'lord of Qi'),
  // (build-critic round 02, N-20) the second look the story gives him: Vesper, "sprinting here in their nightshirts"
  { ...P('florinNight', 'Lord Florin in his nightclothes', QI, C.florin, 'woken by the beacon, "sprinting here in their nightshirts" (clips 8, 9, 12): a striped linen nightshirt with a collar, horn buttons and cuffs, his hands bare, a striped nightcap'), after: f => f.wear('pyjamas') },
  // (N-23) and the third: "only Florin, riding a pig", the game's pig saddled, the game's carrot on a stick at its size, held out like a fishing rod over the snout
  P('florinPig', 'Lord Florin on his pig', QI, florinOnPig, '"The third time... only Florin, riding a pig" (clip 10): the game\'s pig, saddled; the game\'s carrot on a stick at its size, held out over the snout as the game holds it'),
  P('qiScholar', 'A Qi scholar', QI, () => C.qiScholar(0)),
  P('qiMariner', 'A Qi mariner', QI, () => C.qiMariner(0)),
  { ...P('aaron', 'Aaron', YAN, C.aaron, 'lord of Yan'), archer: { quiver: false, fists: false, arm: [-.55, -.7, .45] } },
  P('yanScout', 'A northern scout', YAN, () => C.yanScout(0)),
  // (build-critic round 02, A2-30, Gcast-04: the kit's box wolf and pig stood here beside the game's ones the film rides)
  // the game's dire-wolf, built as the film builds Aaron's (cineRide createRideBeast: src/mobs.js's wolf, the game's wolf.png)
  P('wolf', 'A dire-wolf of Yan', YAN, gameBeast('wolf', { name: 'wolfAaron', size: 2.4, collar: '#4a5a6a' }), "the game's wolf at 2.4 of its size, with the Yan's collar (cineRide.js createRideBeast); Aaron and his scouts ride them"),
  P('george', 'Old George', JIN, C.george, 'lord of Jin'),
  bald(P('tusker', 'Tusker-Khan', JIN, C.tusker, 'lord of Jin, beside George'), "STORY: \"a towering piglin\"; the game's piglins have no hair"),
  P('jinWarden', 'A Wei warden', JIN, () => C.jinWarden(0)),
  P('jinZhaoRider', 'The Zhao rider', JIN, C.jinZhaoRider),
  P('jinHanSmith', 'The Han smith', JIN, C.jinHanSmith),
  bald(P('piglinBrute', 'A piglin brute', JIN, () => C.piglinBrute(0)), "the game's piglin brutes have no hair"),
  P('horse', "George's horse", JIN, () => createRideHorse({ name: 'horse', coat: 'white', size: 1.68 }), "the game's horse at 1.68 of its size (HORSE_RIDING.md)"),
  bald(P('vexAhl', 'Vex-Ahl', END, armed(C.vexAhl, f => siegeArms({ VL: f })), 'lord of the End-Walkers; armed as at the gate'), "STORY: \"Sculk-dark skin. Curved horns tipped with cyan light\": an End-Walker's lord, horned, no hair"),
  bald(P('endWalker', 'An End-Walker', END, armed(() => C.endWalker(1), f => siegeArms({ enders: [f] })), 'ten in the film'), "STORY: \"tall, thin and black, with long arms and legs and purple eyes\": the game's endermen have no hair"),
  P('witherCultist', 'A wither cultist', END, () => C.witherCultist(0)),
  P('pig', 'The pig', BEASTS, gameBeast('pig', { name: 'pigFlorin', size: 1.5 }), "the game's pig at 1.5 of its size, saddled (cineRide.js createRideBeast); Florin rides it with a carrot on a stick (clip 10)"),
  P('hoglin', "Tusker's hoglin", BEASTS, gameBeast('hoglin', { name: 'hoglin' }), "the game's hoglin: vanilla's model on vanilla's hoglin.png, its eyes and tusks the sheet's (src/hoglinModel.js, as src/mobs.js spawnHoglin builds it) at 1.25 of its size, its back 1.875 m up (cineRide.js createRideBeast); Tusker rides it in the ride (story V.9-V.10, C12), seated behind its mane in the game's riding pose, his legs forward over its broad back"),
  // (build-critic round 02, the brief: the hoglin "carries a rider on a seat that fits") Tusker on it, as the ride seats him
  P('tuskerHoglin', 'Tusker-Khan on his hoglin', BEASTS, tuskerOnHoglin, `"Tusker-Khan heaves himself onto a great hoglin" (V.9; the ride, V.10, C12): the game's hoglin at 1.25, no saddle. He sits behind its mane with his legs forward and holds his golden axe beside his right shoulder.`),
];

/** Florin on the game's pig (cineRide createRideBeast and the riding kit's seat), the carrot on a stick held as the film holds it (holdRod). */
async function florinOnPig() {
  const g = new T.Group(); g.name = 'florinPig'; g.props = {};
  const pig = createRideBeast({ kind: 'pig', name: 'pigFlorin', size: 1.5 }), fl = C.florin();
  await gameItems(fl); dressFigure(fl);
  const rod = await createMinecraftSword(null, 'carrot_on_a_stick', { length: .98, hand: 'L' }); fl.handL.add(rod); fl.props.carrot = rod;
  g.add(pig, fl);
  const path = ridePath([[0, 0, 0, { stop: true }], [1, 0, 0, { stop: true }]], { horse: pig }), st = path.at(.5), m = createMount(pig, fl, q => poseFigure(fl, { phase: 0, stride: 0, ...q }));
  const base = {}, arms = { ...reach(fl, base, { side: 'L', toward: [.1, .12, 1], extend: .9, blade: null }), ...reach(fl, base, { side: 'R', toward: [.35, -.85, .4], extend: .95, blade: null }) };
  pig.pose(st); const q = m.keys(st, { path, hands: 'none', extra: { armL: arms.armL, elbowL: arms.elbowL, armR: arms.armR, elbowR: arms.elbowR } }); m.put(q);
  g.updateMatrixWorld(true);
  const fist = fl.handL.getWorldPosition(new T.Vector3()), fwd = new T.Vector3(0, 0, -1).applyQuaternion(pig.getWorldQuaternion(new T.Quaternion()));
  // (build-critic round 02, Gcast-02, N-23 contested: the rod was laid along a line to a point over the snout, 15 degrees
  //  down, and the item's picture stood with its own "down" 45 degrees back from the world's, so the carrot on its line
  //  hung back toward his waist) the picture is held upright, as the game holds an item: its up is the world's up, so the
  //  rod, the picture's diagonal (minecraftWeapons.js rot45: +Y the diagonal, +Z the diagonal's normal in the picture),
  //  points forward and up at 45 degrees over the pig's head and the carrot hangs straight down from its tip
  const up = new T.Vector3(0, 1, 0), Y = fwd.clone().add(up).normalize(), Z = up.clone().sub(fwd).normalize(), X = Y.clone().cross(Z);
  rod.quaternion.copy(fl.handL.getWorldQuaternion(new T.Quaternion()).invert().multiply(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Z))));
  return g;
}

/** Tusker on the game's hoglin (cineRide createRideBeast and the riding kit's seat: the forward seat, legs over the back),
 *  his axe outboard in his right hand, as he rides in V.9–V.10. */
async function tuskerOnHoglin() {
  const g = new T.Group(); g.name = 'tuskerHoglin'; g.props = {};
  const hog = createRideBeast({ kind: 'hoglin', name: 'hoglinTusker', size: 1.25 }), tu = C.tusker();
  await gameItems(tu); dressFigure(tu);
  g.add(hog, tu);
  const path = ridePath([[0, 0, 0, { stop: true }], [1, 0, 0, { stop: true }]], { horse: hog }), st = path.at(.5), m = createMount(hog, tu, q => poseFigure(tu, { phase: 0, stride: 0, ...q }));
  m.ride(st, { path, hands: 'none', steady: .76, extra: { armL: [.36, -.27], elbowL: .73, ...tuskerAxeArm() } });
  g.updateMatrixWorld(true);
  return g;
}

/** One of the game's beasts as the film builds it (cineRide createRideBeast), stood on the riding kit's route. */
function gameBeast(kind, o) {
  return () => { const b = createRideBeast({ kind, ...o }), path = ridePath([[0, 0, 0, { stop: true }], [1, 0, 0, { stop: true }]], { horse: b }); b.pose(path.at(.5)); return b; };
}

/** (the user's N-22, 2026-11-28: "take a look at how skeleton hold bow in Minecraft. All archers are holding the bow in
 *  the wrong way"; build-critic round 02, A2-29, Gcast-01) an archer of the cast is the archery kit's, as the film makes
 *  its archers (ARCHERY.md; cineArchery createArcher): the bow in a fist that turns with it, the string at rest, carried
 *  between shots by archer.carry, upright with its back forward, out in front and low as the game's skeleton holds it
 * (the arm's keys from body-acting's reach: 0.4 m ahead and 0.68 m out, where no lens round its front at 0, 30 or 45 degrees sees the bow over its face, builder-01-04/tools/study-bowarm.mjs). The bow it was armed with is taken off the hand.
 *  The page poses it through fig.userData.castPose (castPage.js), and its audits measure the bow as carried. */
function archerOf(fig, { arm = null, ...o } = {}) {
  const old = fig.props.bow; if (old) { old.parent?.remove(old); delete fig.props.bow; }
  const arch = createArcher(fig, { hand: 'L', pose: q => poseFigure(fig, q), ...o });
  let keys = {};
  if (arm) { const q = reach(fig, posesFor(fig).heroStand, { side: 'L', toward: arm, extend: .95, blade: null }); keys = { armL: q.armL, elbowL: q.elbowL }; }
  fig.userData.archer = arch;
  fig.userData.castPose = q => arch.carry({ ...q, ...keys }, { tilt: .35 + .3 * (q.run ?? 0) }); // (in a run the bow tips further forward: upright, its limb met the forearm leaning with the run, tests/cineCarry.test.js)
  return arch;
}

/** Build one entry as the film builds it: made, armed, then dressed (its acting face and surfaces). Returns
 *  { figure, faceDesign } (the face design's problems, from auditFaceDesign). */
export async function buildEntry(entry) {
  const figure = await entry.make();
  await gameItems(figure, entry.id === 'archer' ? { keep: ['bow'] } : {}); // the game's items, as the film arms them
  const faceDesign = dressFigure(figure);
  entry.after?.(figure); // (a second look: put on after the dressing, as the film does)
  if (entry.archer) archerOf(figure, entry.archer); // (N-22: the archery kit's archer, as the film makes it)
  return { figure, faceDesign };
}
