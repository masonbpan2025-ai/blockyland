// Cast for The Age of Broken Blocks · Episode 2 · The First Hegemon
// Reuses Episode 1 shared models & costume atelier directly from brokenCastGemini4.js, adding GoT/LotR-styled
// characters matched to each historical figure's initial letter:
//   Xander (Duke Xiang), Wylan (Gongsun Wuzhi), Haldor (Duke Huan), Galen (Guan Zhong),
//   Bors (Bao Shuya), Jasper (Prince Jiu), Yorick (Yi Ya), Slythe (Shu Diao), Kaelen (Kai Fang).
import * as T from 'three';
import { part, glowBox, shade } from './ironFigure.js';
import {
  CAST_KIT, crown, sword, axe, dagger, bow, redstoneCrossbow, scroll, cup, torch, shield, lantern, spear,
  princeIlian, florin, aaron, vira, george, tusker, herald, ignis,
  qiScholar, qiMariner, yanScout, bogArcher, bogBoatman, jinWarden, piglinBrute, courtier, qinSoldier,
  beast,
} from './brokenCastGemini4.js';

export {
  princeIlian, florin, aaron, vira, george, tusker, herald, ignis,
  qiScholar, qiMariner, yanScout, bogArcher, bogBoatman, jinWarden, piglinBrute, courtier, qinSoldier,
  beast, crown, sword, axe, dagger, bow, redstoneCrossbow, scroll, cup, torch, shield, lantern, spear,
};

const { SKIN, pixels, worn, plates, robeEdge, strap, belt, fur, compose, person, cape, pauldron, bracers, hood, flatCap } = CAST_KIT;

// ------------------------------------------------------------------ Prince Haldor -> Duke Haldor of Qi (Huan)
export function haldor() {
  const blue = '#1b47a4';
  const gold = '#e8bd38';
  const fig = person({
    name: 'haldor',
    skin: SKIN.light,
    robe: blue,
    front: compose(
      worn(blue, 2, .08),
      plates('#d2a434', [.1, .62], 3, true),
      robeEdge(gold, '#ece6da'),
      belt('#4a2c14', gold, .66)
    ),
    skirt: [blue, .3, compose(worn(blue, 14, .08), robeEdge(gold))],
    legs: '#163274',
    boot: '#3c2516',
    sleeve: blue,
    cuff: gold,
    hair: '#4a2b16',
    tall: 1.0,
    face: { iris: '#2a7e56', brow: '#3a2010', hair: ['#4a2b16', 4], mustache: '#4a2b16' },
    extras: f => {
      pauldron(f, -1, '#d8aa38', { trim: '#1b47a4' });
      pauldron(f, 1, '#d8aa38', { trim: '#1b47a4' });
      bracers(f, '#4a2c14', gold);
      f.props.cape = cape(f, '#1a3888', { len: 1.08, ragged: false, trim: gold });
      // Signature absurdly large three-pound solid-gold belt buckle on torso front
      const buckle = new T.Group();
      buckle.position.set(0, .16, -.18);
      part(buckle, [.34, .22, .08], [0, 0, 0], gold, { metalness: .92, roughness: .22 });
      part(buckle, [.22, .12, .1], [0, 0, -.01], '#b8861c', { metalness: .85 });
      glowBox(buckle, [.08, .08, .02], [0, 0, -.06], 0x38e898, 1.3);
      f.chest.add(buckle);
      f.props.buckle = buckle;

      // Dented buckle + snapped crossbow bolt stub for Chapter III grudge
      const dented = new T.Group();
      dented.position.set(0, .16, -.18);
      part(dented, [.34, .22, .08], [0, 0, 0], gold, { metalness: .92, roughness: .25 });
      part(dented, [.1, .1, .03], [.02, 0, -.05], '#3a2a18');
      part(dented, [.04, .04, .34], [.02, 0, -.2], '#5a3a1e', null, [.12, -.1, 0]);
      dented.visible = false;
      f.chest.add(dented);
      f.props.dentedBuckle = dented;

      f.props.circlet = part(f.head, [.55, .07, .55], [0, .61, 0], gold, { metalness: .85 });
      f.props.crown = crown(f.head, .625, { c: gold, gem: 0x38e898, w: .54, tall: .95 });
      f.props.crown.visible = false;

      f.props.sword = sword(f.handR, '#e4e8f0', .95, gold);
      f.props.sword.visible = false;

      // Sweet-berry jam smudge on chin for fake death gag
      const jam = part(f.head, [.16, .08, .02], [0, .06, -.26], '#9c1e34');
      jam.visible = false;
      f.props.jam = jam;
    },
  });
  return fig;
}

// ------------------------------------------------------------------ Master Galen / Father Galen (Guan Zhong)
export function galen() {
  const slate = '#233b56';
  const teal = '#2b6f86';
  const trim = '#d9c9a2';
  return person({
    name: 'galen',
    skin: SKIN.villager,
    robe: slate,
    front: compose(
      worn(slate, 4, .06),
      robeEdge(trim, teal),
      belt('#3a2618', '#d2ac42', .64)
    ),
    skirt: [slate, .3, compose(worn(slate, 9, .06), robeEdge(trim, teal))],
    legs: '#1a2838',
    boot: '#2c1e14',
    sleeve: slate,
    cuff: trim,
    hair: '#4a4e58',
    tall: 1.0,
    face: { iris: '#385c78', brow: '#3a3c44', beard: '#4a4e58', whiskers: '#4a4e58', wrinkles: true },
    extras: f => {
      f.props.hat = flatCap(f.head, teal, trim, { gem: 0x5ae0f0 });
      // Toggleable Chancellor Azure-Gold Sash (awarded when Haldor names him Father Galen)
      const sash = new T.Group();
      for (let i = 0; i < 8; i++) {
        part(sash, [.11, .11, .34], [-.2 + i * .058, .66 - i * .075, 0], i % 2 ? '#e4b838' : '#1b47a4');
      }
      sash.visible = false;
      f.chest.add(sash);
      f.props.sash = sash;

      // Iron prisoner chains on wrists for Ch. III
      const chains = new T.Group();
      for (const arm of [f.foreL, f.foreR]) {
        part(arm, [.27, .09, .27], [0, -.26, 0], '#4a4e56', { metalness: .75 });
      }
      part(chains, [.56, .06, .06], [0, .14, -.2], '#4a4e56', { metalness: .75 });
      chains.visible = false;
      f.chest.add(chains);
      f.props.chains = chains;

      // Crossbow for Ch. II ambush, Scroll/Ledger for Ch. IV+
      f.props.bow = redstoneCrossbow(f.handR, false);
      f.props.bow.visible = false;
      f.props.scroll = scroll(f.handL);
      f.props.scroll.visible = false;
      // Flat wooden abacus/ledger board in left hand
      const ledger = part(f.handL, [.34, .06, .42], [0, -.02, -.12], { all: '#5c3c20', top: '#ece0c4' });
      ledger.visible = false;
      f.props.ledger = ledger;
    },
  });
}

// ------------------------------------------------------------------ Sir Bors (Bao Shuya)
export function bors() {
  const bronze = '#9b6e3a';
  const navy = '#1b3878';
  return person({
    name: 'bors',
    skin: SKIN.villager,
    robe: navy,
    front: compose(
      worn(navy, 5, .07),
      plates(bronze, [.08, .64], 3, true),
      belt('#3d2516', '#c8a248', .66)
    ),
    skirt: [navy, .44, worn(navy, 6)],
    legs: '#2e241c',
    boot: '#301d12',
    sleeve: navy,
    cuff: bronze,
    hair: '#3e2414',
    tall: 1.04,
    wide: .54,
    face: { iris: '#386e44', brow: '#2e1b10', beard: '#3e2414', scar: true },
    extras: f => {
      pauldron(f, -1, bronze, { trim: '#d8b04c' });
      pauldron(f, 1, bronze, { trim: '#d8b04c' });
      bracers(f, bronze, '#d8b04c');
      f.props.cape = cape(f, '#583820', { len: .96, ragged: false, trim: bronze });
      f.props.sword = sword(f.handR, '#d8dce2', .92, bronze);
      f.props.shield = shield(f.armL, navy, bronze, [.58, .88]);
      f.props.scroll = scroll(f.handL);
      f.props.scroll.visible = false;
    },
  });
}

// ------------------------------------------------------------------ Prince Jasper (Prince Jiu)
export const balin = bors; // the old film's name for the same knight (archived)

export function jasper() {
  const plum = '#542058';
  const gold = '#e0b83a';
  return person({
    name: 'jasper',
    skin: SKIN.pale,
    robe: plum,
    front: compose(
      worn(plum, 3, .06),
      robeEdge(gold, '#ded6e6'),
      belt('#3a1c2e', gold, .65)
    ),
    skirt: [plum, .3, compose(worn(plum, 7, .06), robeEdge(gold))],
    legs: '#2a1632',
    boot: '#241418',
    sleeve: plum,
    cuff: gold,
    hair: '#221820',
    tall: 1.0,
    face: { iris: '#4a3668', brow: '#1a1218', goatee: '#221820', hair: ['#221820', 4] },
    extras: f => {
      f.props.circlet = part(f.head, [.54, .06, .54], [0, .61, 0], gold, { metalness: .85 });
      f.props.cape = cape(f, '#3a1440', { len: 1.0, ragged: false, trim: gold });
      f.props.cup = cup(f.handR, '#ece6dc');
    },
  });
}

// ------------------------------------------------------------------ Ep. 3 Teaser Shadows: Yorick, Slythe, Kaelen
export function yorick() {
  return person({
    name: 'yorick',
    skin: SKIN.light,
    robe: '#e8e2d6',
    front: compose(worn('#e8e2d6', 2), g => { g.r(0, .6, 1, .08, '#7a2828'); g.r(.44, .18, .12, .4, '#c89e40'); }),
    skirt: ['#e8e2d6', .3, worn('#d6d0c4', 3)],
    legs: '#3a3430',
    face: { iris: '#2a221c', brow: '#3a2414', mustache: '#3a2414' },
    extras: f => {
      // Chef toque hat
      part(f.head, [.52, .12, .52], [0, .68, 0], '#f2eee6');
      part(f.head, [.56, .28, .56], [0, .86, 0], '#f8f6f0');
      // Silver cleaver in right hand
      const cl = new T.Group();
      part(cl, [.05, .05, .28], [0, 0, -.08], '#4a2c14');
      part(cl, [.04, .22, .3], [0, -.06, -.3], '#dce2ea', { metalness: .85, roughness: .2 });
      f.handR.add(cl);
      f.props.cleaver = cl;
    },
  });
}

export function slythe() {
  const obs = '#1f1826';
  const silv = '#a4a8b8';
  return person({
    name: 'slythe',
    skin: SKIN.pale,
    robe: obs,
    front: compose(worn(obs, 5), robeEdge(silv, '#342840'), belt('#14101a', silv, .64)),
    skirt: [obs, .3, worn(obs, 8)],
    legs: '#14101a',
    face: { iris: '#58684a', brow: '#18141c', wrinkles: true },
    extras: f => {
      part(f.head, [.54, .1, .54], [0, .64, 0], obs);
      f.props.cup = cup(f.handR, '#d8b848');
    },
  });
}

export function kaelen() {
  const charc = '#26242a';
  const crim = '#781d26';
  return person({
    name: 'kaelen',
    skin: SKIN.olive,
    robe: charc,
    front: compose(worn(charc, 6), robeEdge('#c8a248', crim), belt('#2a1816', '#c8a248', .65)),
    skirt: [charc, .3, worn(charc, 9)],
    legs: '#1e1c22',
    hair: '#1a1414',
    face: { iris: '#6a3e28', brow: '#161212', hair: ['#1a1414', 3], scar: true },
    extras: f => {
      cape(f, crim, { len: .98, ragged: true, trim: '#c8a248' });
      f.props.dagger = dagger(f.handR, '#dce0e6');
    },
  });
}

export function lucian() {
  const teal = '#245a60', ivory = '#e2dcc8', jade = '#86b894';
  return person({
    name: 'lucian',
    skin: SKIN.light,
    robe: teal,
    front: compose(worn(teal, 2, .06), robeEdge(jade, ivory), belt('#1a2a2c', jade, .64)),
    skirt: [teal, .3, compose(worn(teal, 8, .06), robeEdge(jade, ivory))],
    legs: '#1a3a40', boot: '#2a1c14', sleeve: teal, cuff: jade, hair: '#2a1a12', tall: 1.04, wide: .48, nose: [.1, .2, .1],
    face: { iris: '#3a5a8a', brow: '#2a1a12', split: true, thin: true, hair: ['#2a1a12', 2] },
    extras: f => {
      f.props.circlet = part(f.head, [.52, .06, .52], [0, .61, 0], jade, { metalness: .4 });
      f.props.scroll = scroll(f.handR);
    },
  });
}

export function corin() {
  const olive = '#5a5a38', leather = '#4a3320';
  return person({
    name: 'corin',
    skin: SKIN.villager,
    robe: olive,
    front: compose(worn(olive, 2, .08), belt(leather, '#b0a070', .64), g => g.r(.42, 0, .16, 1, leather)),
    skirt: [olive, .3, worn(olive, 8, .08)],
    legs: '#3a2c1e', boot: '#2a1a10', sleeve: olive, cuff: leather, hair: '#2a1c12', tall: 1.0, wide: .5, nose: [.1, .18, .1],
    face: { iris: '#3a4a2a', brow: '#2a1c12', beard: '#3a2c1e', split: true, hair: ['#2a1c12', 2] },
    extras: f => { f.props.dagger = dagger(f.handR, '#dce0e6'); },
  });
}

export function qiSoldier() {
  const azure = '#1b47a4', gold = '#e8bd38', steel = '#a4a8ae';
  return person({
    name: 'qiSoldier',
    skin: SKIN.light,
    robe: azure,
    front: compose(worn(azure, 2, .06), plates(steel, [.02, .55], 4), belt('#4a2c14', gold, .64)),
    skirt: [azure, .3, compose(worn(azure, 8, .06), g => g.r(0, .9, 1, .1, gold))],
    legs: '#162b5a', boot: '#2a1a12', sleeve: azure, cuff: gold, hair: '#2a1a12', wide: .5, tall: 1,
    face: { iris: '#3a6a8a', brow: '#2a1a12', hair: ['#2a1a12', 3] },
    extras: f => {
      part(f.head, [.54, .08, .54], [0, .66, 0], steel, { metalness: .6, roughness: .4 });
      part(f.head, [.09, .16, .09], [0, .74, -.02], gold, { metalness: .7 });
      f.props.spear = spear(f.handR);
      f.props.shield = shield(f.foreL, azure, gold);
    },
  });
}

export function luSoldier() {
  const teal = '#245a60', ivory = '#e2dcc8', steel = '#c8ccd2';
  return person({
    name: 'luSoldier',
    skin: SKIN.villager,
    robe: teal,
    front: compose(worn(teal, 2, .06), plates(steel, [.02, .5], 3), belt('#2a1c14', ivory, .64)),
    skirt: [teal, .3, compose(worn(teal, 8, .06), g => g.r(0, .9, 1, .1, ivory))],
    legs: '#1a3a40', boot: '#2a1a12', sleeve: teal, cuff: ivory, hair: '#2a1c12', wide: .5, tall: 1,
    face: { iris: '#3a5a8a', brow: '#2a1c12', hair: ['#2a1c12', 3] },
    extras: f => {
      part(f.head, [.54, .07, .54], [0, .655, 0], ivory, { metalness: .3, roughness: .5 });
      f.props.spear = spear(f.handR);
      f.props.shield = shield(f.foreL, teal, ivory);
    },
  });
}

export function xander() {
  const crim = '#8e1c26';
  const gold = '#e8bd38';
  return person({
    name: 'xander',
    skin: SKIN.pale,
    robe: crim,
    front: compose(worn(crim, 8, .08), robeEdge(gold, '#32141c'), belt('#2a1414', gold, .66)),
    skirt: [crim, .3, compose(worn(crim, 11, .08), robeEdge(gold))],
    legs: '#2c1618',
    boot: '#241412',
    sleeve: crim,
    cuff: gold,
    hair: '#3a1a18',
    tall: 1.02,
    face: { iris: '#7a2830', brow: '#2a1214', goatee: '#3a1a18', hair: ['#3a1a18', 5] },
    extras: f => {
      pauldron(f, -1, '#c89e38', { trim: crim });
      pauldron(f, 1, '#c89e38', { trim: crim });
      f.props.cape = cape(f, '#58121c', { len: 1.0, ragged: false, trim: gold });
      // Slightly cocked lopsided tyrant circlet
      f.props.circlet = part(f.head, [.55, .08, .55], [0, .61, 0], gold, { metalness: .88 }, [0, 0, .09]);
      // Flashing gold coin bar & sword
      const coin = part(f.handR, [.24, .1, .34], [0, -.04, -.12], gold, { metalness: .9, roughness: .2 });
      f.props.coin = coin;
      f.props.sword = sword(f.handL, '#dce0e6', .88, gold);
      f.props.sword.visible = false;
    },
  });
}

export function wylan() {
  const green = '#1c4434';
  const silv = '#a4aab6';
  return person({
    name: 'wylan',
    skin: SKIN.olive,
    robe: green,
    front: compose(worn(green, 7, .07), robeEdge(silv, '#2c3438'), belt('#1c2224', silv, .65)),
    skirt: [green, .3, worn(green, 9, .07)],
    legs: '#1a2822',
    boot: '#1e1a18',
    sleeve: green,
    cuff: silv,
    hair: '#222628',
    tall: 1.0,
    face: { iris: '#3c5e44', brow: '#161a18', mustache: '#222628', hair: ['#222628', 3] },
    extras: f => {
      f.props.cape = cape(f, '#142a22', { len: .92, ragged: true, trim: silv });
      f.props.dagger = dagger(f.handR, '#dce2e8');
      f.props.insignia = part(f.chest, [.16, .16, .04], [0, .38, -.19], silv, { metalness: .85 });
    },
  });
}

// ------------------------------------------------------------------ Northern Mountain Raiders (Yan Siege)
export function mountainRaider(i = 0) {
  const pelt = i % 2 ? '#6e5a46' : '#5e5448'; // warm browns: near-black pelts made the Rong silhouettes on the snow (critic R2-15)
  return person({
    name: `raider${i}`,
    skin: SKIN.pillager,
    robe: pelt,
    front: compose(fur(pelt, 3 + i), strap('#1e1612', 1, '#989ca4'), belt('#1e1612', '#8a8e94', .64)),
    skirt: [pelt, .4, fur(pelt, 5 + i)],
    legs: '#241e1a',
    boot: '#1e1612',
    tall: 1.02 + (i % 3) * .03,
    face: { iris: '#9c3222', brow: '#1a1614', warpaint: '#1e2430', beard: '#241c16' },
    extras: f => {
      hood(f.head, pelt, { fur: true, c: '#7a7268' });
      for (const s of [-1, 1]) part(f.head, [.08, .22, .08], [s * .28, .66, 0], '#d8d0be', null, [0, 0, s * -.4]);
      f.props.axe = axe(f.handR, '#888c94', 1.1, i % 2 === 0);
      f.props.shield = shield(f.armL, '#3e2d20', '#7c8088', [.5, .76]);
    },
  });
}

// ------------------------------------------------------------------ Dire Horde Raiders (Westmarch Battle)
export function direRaider(i = 0) {
  const charcoal = i % 2 ? '#323034' : '#42362a';
  return person({
    name: `dire${i}`,
    skin: SKIN.pillager,
    robe: charcoal,
    front: compose(fur('#6e6860', 7 + i), plates('#525458', [.1, .52], 2), belt('#1e1814', '#9498a0', .64)),
    skirt: [charcoal, .42, fur('#5a544c', 11 + i)],
    legs: '#24201c',
    boot: '#1a1614',
    tall: 1.04 + (i % 2) * .04,
    face: { iris: '#b43422', brow: '#161414', warpaint: '#641c1a', scar: true },
    extras: f => {
      hood(f.head, '#5e5850', { fur: true, c: '#8c867c' });
      part(f.head, [.36, .16, .34], [0, .66, -.12], '#746e66'); // wolf snout helm crest
      f.props.cape = cape(f, '#3e3832', { len: .9, ragged: true, trim: '#6e6860' });
      if (i % 2 === 0) f.props.spear = spear(f.handR, 2.0, '#a0a6b0');
      else f.props.axe = axe(f.handR, '#9a9ea6', 1.15, true);
    },
  });
}

// ------------------------------------------------------------------ Westmarch Village Defenders
export function westmarchGuard(i = 0) {
  const copper = '#9c5c34';
  const slate = '#444c54';
  return person({
    name: `wmGuard${i}`,
    skin: SKIN.olive,
    robe: slate,
    front: compose(worn(slate, 2 + i), plates(copper, [.12, .56], 2), belt('#342214', '#c07e46', .65)),
    skirt: [slate, .44, worn(slate, 4 + i)],
    legs: '#2e3236',
    boot: '#2c1e14',
    face: { iris: '#4e6644', brow: '#2a1c12', beard: '#3a2414' },
    extras: f => {
      hood(f.head, '#5e646c', { fur: false, c: '#c07e46' });
      f.props.sword = sword(f.handR, '#ced4dc', .82, copper);
      f.props.shield = shield(f.armL, copper, slate, [.52, .8]);
    },
  });
}

// ------------------------------------------------------------------ Episode 2 custom props (cauldron, altar, war map table)
export function cauldronProp(scene) {
  const g = new T.Group(); scene.add(g);
  part(g, [1.4, 1.0, 1.4], [0, .6, 0], '#2c2e34', { metalness: .65, roughness: .4 });
  part(g, [1.1, .08, 1.1], [0, 1.02, 0], '#7ab8d8', { roughness: .15 });
  for (const [x, z] of [[-.55, -.55], [.55, -.55], [-.55, .55], [.55, .55]]) part(g, [.22, .25, .22], [x, .12, z], '#1e2024');
  return g;
}

export function treatyAltar(scene) {
  const g = new T.Group(); scene.add(g);
  part(g, [3.2, .45, 2.2], [0, .22, 0], '#dfc9a4');
  part(g, [2.4, .9, 1.5], [0, .9, 0], { all: '#e6d6b6', front: g2 => { g2.r(0, 0, 1, 1, '#e6d6b6'); g2.r(.1, .15, .8, .7, '#e4b838'); g2.r(.22, .28, .56, .44, '#8c1e24'); } });
  // no platter of its own: the Emperor's gift (HEG_PLATTER) is laid here on screen (a baked one doubled it: critic 4-02)
  return g;
}

/** Carved oak strategy map table with toggleable imperial vs. jealous-coalition tokens for Chapter V debate. */
export function warMapTable(scene) {
  const g = new T.Group(); scene.add(g);
  // Heavy carved oak frame & pedestal legs
  for (const [x, z] of [[-1.5, -.9], [1.5, -.9], [-1.5, .9], [1.5, .9]]) part(g, [.26, .88, .26], [x, .44, z], '#422814');
  part(g, [3.6, .16, 2.3], [0, .92, 0], '#5a381c');
  // Embossed parchment map canvas showing realms & rivers
  part(g, [3.2, .05, 1.95], [0, 1.02, 0], {
    top: g2 => {
      g2.r(0, 0, 1, 1, '#e4d4ac');
      g2.r(.15, .1, .06, .8, '#3d72a4'); // western river
      g2.r(.72, .05, .28, .9, '#2e5d8e'); // eastern coast
      g2.r(.28, .24, .34, .48, '#b49e6e'); // central plains
      g2.r(.4, .12, .22, .12, '#eef2f6'); // snowy northern Yan range
    },
    all: '#c8b48a',
  });
  // Carved miniature keep for East-Hollow (red-gold emperor seat) & Qi banner marker
  const empKeep = part(g, [.26, .24, .26], [.65, 1.15, -.15], '#9e2028');
  part(empKeep, [.06, .35, .06], [0, .2, 0], '#e8bd38');
  const qiToken = part(g, [.24, .16, .24], [1.05, 1.12, .05], '#1b47a4');
  part(qiToken, [.05, .38, .05], [0, .22, 0], '#e8bd38');
  // Four rival realm pawns (Jin, Qin, Chu, Yan) whose facing flags flip during debate
  const pawns = [
    [-.65, -.35, '#a85a2c'], // Jin
    [-.95, -.05, '#3a3438'], // Qin
    [-.55, .58,  '#2a6234'], // Chu
    [.35, -.68,  '#d8e0ec'], // Yan
  ].map(([x, z, c]) => {
    const p = new T.Group(); p.position.set(x, 1.04, z);
    part(p, [.2, .22, .2], [0, .11, 0], c);
    part(p, [.06, .28, .22], [0, .26, -.04], '#e8bd38');
    g.add(p); return p;
  });
  // Imperial Crimson Banner placed beside Qi when Galen explains "Honor the Emperor"
  const impBanner = new T.Group(); impBanner.position.set(.85, 1.05, -.1);
  part(impBanner, [.04, .55, .04], [0, .27, 0], '#5a3a1e');
  part(impBanner, [.28, .2, .04], [.14, .42, 0], '#b81f2a');
  impBanner.visible = false;
  g.add(impBanner);
  g.userData = { empKeep, qiToken, pawns, impBanner };
  return g;
}
