// Cast & Props for The Age of Broken Blocks · Episode 3 · Cracks in the Gold
// First-letter-matched fantasy characters reusing shared atelier helpers from Ep 1 & Ep 2:
//   Corin (Cao Gui), Duke Lucian (Lu Zhuanggong), Duke Sorin (Song Xianggong), Commander Zorn (Ziyu),
//   Consort Livia (Liji), Prince Caspian (Chong'er), Captain Hugh (Hu Yan), Jorah (Jie Zhitui).
import * as T from 'three';
import { part, glowBox } from './ironFigure.js';
import { CAST_KIT } from './brokenCastGemini4.js';
import {
  crown, sword, axe, dagger, bow, scroll, cup, shield, spear,
  princeIlian, haldor, galen, balin, yorick, slythe, kaelen,
  vira, george, tusker, herald, qiMariner, qiScholar, bogArcher, jinWarden, piglinBrute, courtier, beast,
} from './brokenCastEp2.js';

export {
  princeIlian, haldor, galen, balin, yorick, slythe, kaelen,
  vira, george, tusker, herald, qiMariner, qiScholar, bogArcher, jinWarden, piglinBrute, courtier, beast,
  crown, sword, axe, dagger, bow, scroll, cup, shield, spear,
};

const { SKIN, pixels, worn, plates, robeEdge, belt, fur, compose, person, cape, pauldron, bracers, hood, flatCap } = CAST_KIT;

// ------------------------------------------------------------------ Corin (Cao Gui · 曹刿)
export function corin() {
  const slate = '#384654';
  const oak = '#6c4e32';
  const trim = '#d2c29c';
  return person({
    name: 'corin',
    skin: SKIN.villager,
    robe: slate,
    front: compose(worn(slate, 4, .08), robeEdge(trim, oak), belt('#3a2414', '#b89448', .65)),
    skirt: [slate, .5, worn(slate, 7, .08)],
    legs: '#2c3038',
    boot: '#322014',
    sleeve: slate,
    cuff: oak,
    hair: '#3e2d20',
    face: { iris: '#385c48', brow: '#2c1e14', beard: '#3e2d20', wrinkles: false },
    extras: f => {
      f.props.cape = cape(f, '#4c3824', { len: .85, ragged: true, trim: '#a68854' });
      f.props.sword = sword(f.handR, '#d8dee6', .86, '#a68854');
      f.props.sword.visible = false;
      // Plain oak mallet to beat Luvale's war drum on the chariot!
      const mal = new T.Group();
      part(mal, [.05, .05, .42], [0, 0, -.18], '#5a3a1e');
      part(mal, [.16, .16, .18], [0, 0, -.38], '#d4b88c');
      f.handR.add(mal);
      mal.visible = false;
      f.props.mallet = mal;
    },
  });
}

// ------------------------------------------------------------------ Duke Lucian of Luvale (Duke Zhuang · 鲁庄公)
export function lucian() {
  const plum = '#4c2468';
  const gold = '#e0b840';
  return person({
    name: 'lucian',
    skin: SKIN.light,
    robe: plum,
    front: compose(worn(plum, 2, .07), plates('#98889e', [.12, .56], 2), belt('#381e2c', gold, .65)),
    skirt: [plum, .58, compose(worn(plum, 6), robeEdge(gold))],
    legs: '#2e1a3c',
    boot: '#2c1c14',
    sleeve: plum,
    cuff: gold,
    hair: '#2e1e18',
    face: { iris: '#463464', brow: '#241612', goatee: '#2e1e18' },
    extras: f => {
      pauldron(f, -1, '#98889e', { trim: gold });
      pauldron(f, 1, '#98889e', { trim: gold });
      f.props.circlet = part(f.head, [.55, .07, .55], [0, .61, 0], gold, { metalness: .85 });
      f.props.cape = cape(f, '#34164a', { len: .96, ragged: false, trim: gold });
      f.props.sword = sword(f.handR, '#e0e4ec', .9, gold);
      f.props.bread = part(f.handL, [.28, .12, .22], [0, -.02, -.12], '#d49a4c');
      f.props.bread.visible = false;
    },
  });
}

// ------------------------------------------------------------------ Luvale Neighbor & Soldiers
export function luNeighbor() {
  const hemp = '#7a6852';
  return person({
    name: 'neighbor',
    skin: SKIN.villager,
    robe: hemp,
    front: compose(worn(hemp, 9, .1), belt('#3e2b1c', '#887252', .64)),
    skirt: [hemp, .45, worn(hemp, 11)],
    legs: '#4c3e2e',
    boot: '#342416',
    hair: '#626266',
    face: { iris: '#4a4638', brow: '#48484c', wrinkles: true, beard: '#626266' },
  });
}

export function luSoldier(i = 0) {
  const purp = '#3c2452';
  const silv = '#a2a6b2';
  return person({
    name: `luSoldier${i}`,
    skin: SKIN.olive,
    robe: purp,
    front: compose(worn(purp, 2 + i), plates(silv, [.1, .56], 2), belt('#2c2218', '#b89448', .64)),
    skirt: [purp, .44, worn(purp, 4 + i)],
    legs: '#241c30',
    boot: '#2a1c14',
    face: { iris: '#38464c', brow: '#261812' },
    extras: f => {
      hood(f.head, '#525660', { fur: false, c: '#a2a6b2' });
      if (i % 2 === 0) f.props.spear = spear(f.handR, 2.0, '#c8d0dc');
      else f.props.sword = sword(f.handR, '#ced4dc', .84, '#b89448');
      f.props.shield = shield(f.armL, purp, silv, [.54, .84]);
    },
  });
}

// ------------------------------------------------------------------ Duke Sorin of Song (Song Xianggong · 宋襄公)
export function sorin() {
  const white = '#e6e2da';
  const silv = '#b8bec8';
  return person({
    name: 'sorin',
    skin: SKIN.pale,
    robe: white,
    front: compose(worn(white, 2, .05), robeEdge('#c8a238', silv), belt('#4a3c2c', '#e0b840', .66)),
    skirt: [white, .6, compose(worn(white, 4), robeEdge('#c8a238'))],
    legs: '#8c8a86',
    boot: '#3e2c1e',
    sleeve: white,
    cuff: '#c8a238',
    hair: '#4a3624',
    face: { iris: '#44688c', brow: '#3a2a1c', mustache: '#4a3624' },
    extras: f => {
      pauldron(f, -1, silv, { trim: '#e0b840' });
      pauldron(f, 1, silv, { trim: '#e0b840' });
      // White-plumed steel knight helm!
      part(f.head, [.56, .14, .56], [0, .63, 0], silv, { metalness: .82 });
      part(f.head, [.12, .24, .34], [0, .78, .04], '#f8f6f2');
      f.props.cape = cape(f, '#c8c4bc', { len: 1.0, ragged: false, trim: '#e0b840' });
      f.props.sword = sword(f.handR, '#e4e8f0', .86, '#e0b840');
      // Golden Rulebook held in left hand!
      const book = new T.Group();
      part(book, [.3, .08, .38], [0, -.02, -.14], '#e0b840', { metalness: .75 });
      part(book, [.24, .05, .32], [0, .03, -.14], '#f4eedc');
      f.handL.add(book);
      f.props.rulebook = book;
      // Optional wooden splint crutch for Ch. VII comic exit!
      const crutch = new T.Group();
      part(crutch, [.07, 1.05, .07], [0, -.35, -.08], '#7c522c');
      part(crutch, [.24, .08, .08], [0, .18, -.08], '#5e3c1e');
      crutch.visible = false;
      f.handR.add(crutch);
      f.props.crutch = crutch;
    },
  });
}

export function songKnight(i = 0) {
  const white = '#dad6ce';
  const silv = '#969ca6';
  return person({
    name: `songK${i}`,
    skin: SKIN.light,
    robe: white,
    front: compose(worn(white, 3 + i), plates(silv, [.12, .56], 2), belt('#3c3024', '#c8a238', .65)),
    skirt: [white, .46, worn(white, 6 + i)],
    legs: '#54565c',
    boot: '#2e221a',
    face: { iris: '#3c546a', brow: '#2c2218' },
    extras: f => {
      hood(f.head, silv, { fur: false, c: '#dad6ce' });
      part(f.head, [.08, .16, .22], [0, .58, .03], '#f4f2ec');
      f.props.sword = sword(f.handR, '#dce0e8', .84, '#c8a238');
      f.props.shield = shield(f.armL, white, '#c8a238', [.54, .84]);
    },
  });
}

// ------------------------------------------------------------------ Commander Zorn & Chu Bog-Warriors
export function zorn() {
  const crim = '#6e1820';
  const bog = '#28362a';
  return person({
    name: 'zorn',
    skin: SKIN.pillager,
    robe: crim,
    front: compose(worn(bog, 6), plates('#4e545c', [.08, .6], 3), belt('#1c1614', '#b89438', .66)),
    skirt: [bog, .5, worn(crim, 8)],
    legs: '#202420',
    boot: '#1a1814',
    tall: 1.12,
    wide: .6,
    face: { iris: '#d83828', brow: '#1a1414', warpaint: '#4a1414', scar: true },
    extras: f => {
      hood(f.head, bog, { fur: true, c: '#485844' });
      for (const s of [-1, 1]) part(f.head, [.1, .28, .1], [s * .32, .68, 0], '#d4cbb8', null, [0, 0, s * -.42]);
      f.props.cape = cape(f, crim, { len: 1.0, ragged: true, trim: '#28362a' });
      f.props.axe = axe(f.handR, '#a0a6ae', 1.25, true);
      f.props.shield = shield(f.armL, bog, '#8e2028', [.6, .92]);
    },
  });
}

export function bogWarrior(i = 0) {
  const moss = '#2e4430';
  return person({
    name: `bogW${i}`,
    skin: SKIN.pillager,
    robe: moss,
    front: compose(fur(moss, 5 + i), plates('#525852', [.1, .52], 2), belt('#1e221a', '#8c9484', .64)),
    skirt: [moss, .42, worn('#243426', 6 + i)],
    legs: '#1e281e',
    boot: '#1c1812',
    face: { iris: '#789e48', brow: '#182018', warpaint: '#1e2a1e' },
    extras: f => {
      hood(f.head, '#263828', { fur: false, c: '#5c7c48' });
      if (i % 2 === 0) f.props.spear = spear(f.handR, 2.0, '#96a098');
      else f.props.axe = axe(f.handR, '#90969e', 1.05, false);
      f.props.shield = shield(f.armL, '#263828', '#7c8868', [.52, .8]);
    },
  });
}

// ------------------------------------------------------------------ Jin Prelude Cast (Livia, Caspian, Hugh, Jorah)
export function livia() {
  const obs = '#1a1820';
  const em = '#2a8458';
  return person({
    name: 'livia',
    skin: SKIN.pale,
    robe: obs,
    front: compose(worn(obs, 3), robeEdge('#c8a238', em), belt('#141218', '#c8a238', .65)),
    skirt: [obs, .74, compose(worn(obs, 5), robeEdge('#c8a238', em))],
    legs: '#141218',
    hair: '#1e161c',
    face: { iris: '#2ee86a', brow: '#161216' },
    extras: f => {
      part(f.head, [.48, .08, .48], [0, .62, 0], '#c8a238', { metalness: .85 });
      const vial = glowBox(f.handR, [.12, .22, .12], [0, .02, -.12], 0x2ee86a, 2.2);
      f.props.vial = vial;
    },
  });
}

export function caspian() {
  const purp = '#46225a';
  const cop = '#b46e3c';
  return person({
    name: 'caspian',
    skin: SKIN.olive,
    robe: purp,
    front: compose(worn(purp, 6, .08), plates(cop, [.1, .58], 2), belt('#362014', '#d8a642', .66)),
    skirt: [purp, .46, worn(purp, 8)],
    legs: '#2c1836',
    boot: '#2c1c14',
    hair: '#261a14',
    face: { iris: '#52447a', brow: '#1c1410', scar: true, hair: ['#261a14', 4] },
    extras: f => {
      pauldron(f, -1, cop, { trim: '#d8a642' });
      pauldron(f, 1, cop, { trim: '#d8a642' });
      f.props.cape = cape(f, '#321640', { len: 1.0, ragged: true, trim: cop });
      f.props.sword = sword(f.handR, '#d8dce4', .88, cop);
    },
  });
}

export function hugh() {
  const brn = '#4c3828';
  return person({
    name: 'hugh',
    skin: SKIN.villager,
    robe: brn,
    front: compose(fur('#6c5640', 4), worn(brn, 6), belt('#2c1c12', '#c09040', .65)),
    skirt: [brn, .48, worn(brn, 8)],
    legs: '#34261c',
    hair: '#5c5854',
    face: { iris: '#465e4c', brow: '#3a3834', beard: '#5c5854', wrinkles: true },
    extras: f => {
      f.props.cape = cape(f, '#382a1e', { len: .92, ragged: true, trim: '#7c644c' });
      f.props.sword = sword(f.handR, '#ced4dc', .84, '#b88c3a');
    },
  });
}

export function jorah() {
  const pine = '#2c4632';
  return person({
    name: 'jorah',
    skin: SKIN.olive,
    robe: pine,
    front: compose(worn(pine, 5, .08), belt('#342416', '#988868', .64)),
    skirt: [pine, .54, worn(pine, 7)],
    legs: '#263428',
    hair: '#3a2c20',
    face: { iris: '#385840', brow: '#2a1e16' },
    extras: f => {
      hood(f.head, pine, { fur: false, c: '#7a8a68' });
      f.props.cape = cape(f, '#223826', { len: .95, ragged: true, trim: '#6a7858' });
    },
  });
}

// ------------------------------------------------------------------ Episode 3 Key Props
/** Oak-and-bronze two-wheeled battle chariot with rail & war-drum mount for Longspoon Ford! */
export function warChariot(scene) {
  const g = new T.Group(); scene.add(g);
  part(g, [1.8, .18, 2.2], [0, .55, 0], '#6c4220'); // floor platform
  part(g, [1.8, .92, .16], [0, 1.05, -1.02], '#523016'); // front breastwork rail
  part(g, [1.85, .1, .22], [0, 1.54, -1.02], '#d4a638', { metalness: .78 }); // brass handrail for Corin to stand/watch from
  for (const s of [-1, 1]) {
    part(g, [.14, .88, 2.1], [s * .86, 1.0, 0], '#5a361a');
    const w = new T.Mesh(new T.CylinderGeometry(.56, .56, .16, 14), new T.MeshStandardMaterial({ color: 0x3e2412, roughness: .8 }));
    w.rotation.z = Math.PI / 2; w.position.set(s * 1.02, .56, .1); g.add(w);
  }
  part(g, [.16, .16, 2.5], [0, .52, -2.2], '#4a2c14'); // yoke pole
  // Mounted Luvale battle war-drum right on front left corner!
  part(g, [.56, .54, .56], [-.45, 1.35, -.75], { all: '#782028', top: '#ecd8b4', bottom: '#ecd8b4' });
  return g;
}

/** Towering Qi gilded oak war-drum sledge on Longspoon Field. */
export function qiWarDrum(scene) {
  const g = new T.Group(); scene.add(g);
  part(g, [1.8, .22, 1.8], [0, .18, 0], '#4a2e16');
  part(g, [1.3, 1.35, 1.3], [0, 1.05, 0], { all: '#1b47a4', top: '#ece0c8' });
  part(g, [1.45, .18, 1.45], [0, 1.68, 0], '#e8bd38', { metalness: .82 });
  return g;
}

/** Bricked stone & oak bar blockade across Haldor's chamber doorway for Ch. V. */
export function brickSealWall(scene) {
  const g = new T.Group(); scene.add(g);
  part(g, [.42, 3.6, 3.4], [0, 1.8, 0], '#6c7078');
  part(g, [.48, .26, 3.6], [0, 1.6, 0], '#4a2c14');
  return g;
}

/** Haldor's rain-swept stone cairn memorial for Ch. V end. */
export function stoneCairn(scene) {
  const g = new T.Group(); scene.add(g);
  part(g, [2.2, .45, 1.6], [0, .22, 0], '#5c6068');
  part(g, [1.4, .55, 1.0], [0, .7, 0], '#4c5058');
  part(g, [.35, .14, .28], [0, 1.02, 0], '#c89e2e', { metalness: .85 });
  return g;
}

/** Long stone dining table with grey stew bowls & spoons for Ch. IV comic beat. */
export function stewTable(scene) {
  const g = new T.Group(); scene.add(g);
  part(g, [2.6, .16, 1.5], [0, .92, 0], '#5a381c');
  for (const x of [-1.05, 1.05]) for (const z of [-.55, .55]) part(g, [.22, .9, .22], [x, .45, z], '#3a2210');
  part(g, [.48, .18, .48], [-.3, 1.1, 0], '#dcd8ce');
  part(g, [.38, .06, .38], [-.3, 1.19, 0], '#868c7a'); // dull watery grey turnip soup!
  part(g, [.24, .24, .24], [.6, 1.12, .2], '#e8c040', { metalness: .8 });
  return g;
}

/** Tangled muddy chariot wheel ruts decal group for Ch. III "视其辙乱" inspection! */
export function wheelTracks(scene) {
  const g = new T.Group(); scene.add(g);
  const dirs = [[-1.6, .12, .35, .28], [.4, .12, .35, -.42], [2.2, .12, .35, .52], [-.6, -.9, .35, -.18], [1.4, .95, .35, .38]];
  for (const [x, z, w, ry] of dirs) {
    part(g, [3.4, .06, w], [x, .03, z], '#4e3824', null, [0, ry, 0]);
  }
  return g;
}
