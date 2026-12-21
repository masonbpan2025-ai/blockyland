// How episode 1 of The Age of Broken Blocks dresses its figures, in one place for the film (brokenFilmGemini4.js) and
// for its cast page (cast.html in the episode's theater_mode_clips, film/README.md "Every film has a cast page and a
// structure page"): the acting faces (FACIAL_ACTING.md), the lords' bearing, the surfaces (CHARACTER_SURFACE.md) and the
// weapons of the siege (SWORD_FIGHT.md).
import * as T from 'three';
import { replacePaintedFace, auditFaceDesign, faceFor, faceSignature, faceDistance, skinToneOf, FRINGES, VARIETY_RULES } from '../../cineFaceAct.js';
import { surfaceFigure, hairOnBox } from '../../cineFigureSurface.js';
import { paintedFace, wristFists, CARRY_BESIDE, CARRY_BETWEEN, CARRY_BETWEEN_AXE_CANT } from '../../ironFigure.js';
import { createMinecraftSword, createMinecraftShield } from '../../minecraftWeapons.js';
import { gripAtGuard } from '../../cineActing.js';
import { HELMET_STYLE, FACE_STYLE, CAST_KIT } from '../../brokenCastGemini4.js';
// Every human of episode 1 wears a short nose bridge, not the villager's long box nose (theater_mode_clips/NOTES.md
// N-26: the user, 2026-11-28, "citadel guard shouldn't have this big nose", then "All humans: short nose only"). Set
// here, before the film or the cast page builds a figure: both import this module first.
FACE_STYLE.shortNose = true;

// The Praetorians' galea open at the eyes (build-critic round 01, 13-11: from a lens at the eyes' height their brim and
// gold band lay across the brows, and across the eyes when they nodded; FACIAL_ACTING.md, a brim stops 1.5 px from the
// top of the face). Set as this module loads, before the film or its cast page builds a figure.
HELMET_STYLE.open = true;
// ... and its cheek guards down to the jaw, its neck guard no wider than the head: nothing stands beside the face and
// ends on the cheek (2026-12-04, the faces' redesign: cineFaceAct.js auditFaceClosed NOTCH)
HELMET_STYLE.jaw = true;

/** The colour darkened (only) to this luma at most. */
const toLuma = (c, max) => { const l = lumaOf(c); if (l <= max) return c; const k = Math.max(0, max) / Math.max(1, l), n = parseInt(c.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.round((n >> s & 255) * k).toString(16).padStart(2, '0')).join(''); };
const mixHex = (a, b, t) => { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.round((p >> s & 255) * (1 - t) + (q >> s & 255) * t).toString(16).padStart(2, '0')).join(''); };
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

// ------------------------------------------------------------------ every face its own (2026-12-04)
// The user, after round 04 of the facial-acting skill: "Now re-design the faces of the characters" (the note that
// started it: "the emperor and the person next to him has almost the same face ... Selene and Queen Maren, they are the
// same face just with a different outfit ... the faces should fit the setup of the character"). Each person's face is
// made from who they are (cineFaceAct.js faceFor: role, rank, age, sex, temperament, life), apart from every face made
// before it by four or more features of shape (VARIETY_RULES.minShape), and keeps what the cast page made them: the skin,
// the hair's colour, the iris, a beard, a goatee, sideburns, a scar, red lips (memory: the cast look stays). Only the
// face's design changes: its eyes, brows, mouth, nose, jaw, hairline and bearing. Faces the user settled stay painted
// (Ignis, Vira, Tusker, the bog people, the cultists, the End: canAct).
const HEAD = [.5, .625];
/** Who each named figure is (CONTINUITY.md section 4, STORY.md "People"), by the figure's name. */
export const FACE_SETUPS = {
  // a young emperor, newly crowned, vain and spoiled: pompous, petulant
  emperor: { role: 'emperor', age: 23, sex: 'm', temperament: 'proud', life: 'court' },
  // the man at his shoulder: a smooth, whispering schemer, pale, a thin goatee and a monocle
  vesper: { role: 'chancellor', age: 52, sex: 'm', temperament: 'cunning', life: 'court' },
  // the old consort face (kept in this order so Maren's and the later faces do not change; the film's Selene uses the
  // late `selene` face in LATE_SETUPS)
  consort: { role: 'consort', age: 22, sex: 'f', temperament: 'cold', life: 'court' },
  // the lawful queen, cast aside: dignified, quiet and proud; Ilian's mother
  maren: { role: 'queen', age: 41, sex: 'f', temperament: 'proud', life: 'court' },
  // Maren's son, a youth: earnest, young but steady
  princeIlian: { role: 'prince', age: 17, sex: 'm', temperament: 'calm', life: 'court' },
  emperorIlian: { role: 'prince', age: 17, sex: 'm', temperament: 'calm', life: 'court' }, // (the same youth, crowned: VIII.3 on)
  // Selene's son: a small, pampered boy
  princeValen: { role: 'child', rank: 'high', age: 8, sex: 'm', temperament: 'proud', life: 'court' },
  // thirty years a soldier, the best sword in the Citadel: honest, steady and blunt; the hero
  bram: { role: 'captain', age: 55, sex: 'm', temperament: 'stern', life: 'war' },
  // keeper of the Great Beacon for forty years: warm and gravelly, the story's conscience (never suddenly happy, N-29)
  pell: { role: 'elder', age: 72, sex: 'm', temperament: 'kind', life: 'field' },
  // a ringing, theatrical court announcer
  herald: { role: 'herald', age: 31, sex: 'm', temperament: 'eager', life: 'court' },
  // the jester: tumbled into the fountain, squashed by a slime
  jester: { role: 'jester', age: 26, sex: 'm', temperament: 'warm', life: 'court' },
  // Maren's father, an old lord of the western marches: cold, shaking rage
  mordrek: { role: 'lord', age: 67, sex: 'm', temperament: 'hard', life: 'field' },
  // the lords of the realms (Ignis, Vira and Tusker keep their painted faces): a round merchant prince, loud and pompous;
  // a laconic northern captain; a proud old regent, forever exasperated
  florin: { role: 'lord', age: 48, sex: 'm', temperament: 'proud', life: 'court' },
  aaron: { role: 'lord', age: 36, sex: 'm', temperament: 'cold', life: 'field' },
  george: { role: 'lord', age: 74, sex: 'm', temperament: 'weary', life: 'war' },
  // Jin's two named men: the Zhao rider and the Han smith at his anvil
  jinZhaoRider: { role: 'soldier', age: 33, sex: 'm', temperament: 'hard', life: 'war' },
  jinHanSmith: { role: 'smith', age: 47, sex: 'm', temperament: 'calm', life: 'field' },
};
/** B-16 (2026-12-04, S/clips/NOTES.md B-16-B-18): faces added after the redesign above. Each is designed after every
 *  face before it (the named in FACE_SETUPS, then the copies of the first LATE_ROUNDS rounds, which hold every copy the
 *  hall shows) and apart from them all, and is not among the faces the copies keep apart from: no face made before it
 *  changes (lateFace). */
export const LATE_SETUPS = {
  // the Old Emperor (宣王), Young Aurelian's father: he made the Beacon Oath and ruled well for decades; wise, just,
  // respected and loved; a kind sternness (B-17)
  oldEmperor: { role: 'emperor', age: 66, sex: 'm', temperament: 'kind', life: 'court' },
  // Selene (2026-12-04): the new design of the consort (the film's Selene, figure `consort`), a young, cold, stately
  // face for the silver-haired bell-skirt design. It is a late face, so the named faces and every other character keep
  // the faces they had; episodeLook sends `consort` here.
  selene: { role: 'consort', age: 21, sex: 'f', temperament: 'cold', life: 'court' },
  // Episode 2, "Honor the Emperor, Repel the Raiders" (2026-12-05): its cast, designed after every face above so the
  // episode 1 faces (and the two late ones) are unchanged. Each face follows its person's role and temperament.
  haldor: { role: 'duke', age: 26, sex: 'm', temperament: 'proud', life: 'court' },
  bors: { role: 'captain', age: 42, sex: 'm', temperament: 'grim', life: 'war' },
  galen: { role: 'chancellor', age: 48, sex: 'm', temperament: 'calm', life: 'study' },
  jasper: { role: 'prince', age: 30, sex: 'm', temperament: 'eager', life: 'court' },
  xander: { role: 'duke', age: 36, sex: 'm', temperament: 'cunning', life: 'court' },
  wylan: { role: 'lord', age: 28, sex: 'm', temperament: 'eager', life: 'court' },
  lucian: { role: 'duke', age: 40, sex: 'm', temperament: 'stern', life: 'court' },
  corin: { role: 'common', age: 30, sex: 'm', temperament: 'grim', life: 'field' },
  qiSoldier: { role: 'soldier', age: 24, sex: 'm', temperament: 'calm', life: 'war' },
  luSoldier: { role: 'soldier', age: 28, sex: 'm', temperament: 'wary', life: 'war' },
};
const LATE_ROUNDS = 24;
const nth = (k, list) => list[k % list.length];
/** The extras' templates, by the name their builder gives copy k (praetorian7, courtier3, qin2, ...): each copy a
 *  person of its own (the brief: "Copies in a rank may not share one face either"). */
export const COPY_SETUPS = {
  // the Praetorians (citadelGuard(k)): the young archer of the west wall (k 11) a boy in his first battle, intense
  // (N-27); the sergeant (k 14) an old hand
  praetorian: k => k === 11 ? { role: 'recruit', age: 16, sex: 'm', temperament: 'eager', life: 'war' }
    : k === 14 ? { role: 'veteran', age: 46, sex: 'm', temperament: 'grim', life: 'war' }
    : { role: 'guard', age: nth(k, [27, 35, 22, 41, 30, 19, 38, 25, 44, 29, 33, 21, 24, 36, 31]), sex: 'm', temperament: nth(k, ['grim', 'wary', 'stern', 'hard', 'calm', 'eager', 'stern']), life: 'war' },
  // six courtiers, each in his own colours; the giggler (k 3) a lady; the grey beard (k 4) an old man
  courtier: k => nth(k, [
    { role: 'courtier', age: 44, sex: 'm', temperament: 'cunning', life: 'court' }, { role: 'courtier', age: 35, sex: 'm', temperament: 'proud', life: 'court' },
    { role: 'courtier', age: 28, sex: 'm', temperament: 'wary', life: 'court' }, { role: 'lady', age: 23, sex: 'f', temperament: 'warm', life: 'court' },
    { role: 'courtier', age: 63, sex: 'm', temperament: 'weary', life: 'court' }, { role: 'courtier', age: 38, sex: 'm', temperament: 'sly', life: 'court' }]),
  // the Redstone Legion: disciplined crossbowmen
  qin: k => ({ role: 'soldier', age: nth(k, [24, 31, 20, 37, 27, 34, 22]), sex: 'm', temperament: nth(k, ['stern', 'grim', 'hard', 'wary', 'cold']), life: 'war' }),
  // Qi's mariners and scholars (the elder scholar with the map, k 0)
  mariner: k => ({ role: 'sailor', age: nth(k, [26, 41, 21, 52, 33]), sex: 'm', temperament: nth(k, ['warm', 'wary', 'eager', 'grim']), life: 'sea' }),
  qiScholar: k => k % 2 ? { role: 'scholar', age: nth(k >> 1, [34, 29, 40]), sex: 'm', temperament: 'wary', life: 'study' } : { role: 'scholar', age: nth(k >> 1, [61, 55, 66]), sex: 'm', temperament: 'calm', life: 'study' },
  // Yan's northern scouts in furs
  yanScout: k => ({ role: 'scout', age: nth(k, [28, 22, 35, 40]), sex: 'm', temperament: nth(k, ['wary', 'cold', 'hard']), life: 'field' }),
  // the Wei wardens; the villager at the bellows (k 3)
  jinWarden: k => k === 3 ? { role: 'smith', age: 52, sex: 'm', temperament: 'calm', life: 'field' } : { role: 'guard', age: nth(k, [30, 42, 24, 0, 36, 27]), sex: 'm', temperament: nth(k, ['grim', 'stern', 'hard']), life: 'war' },
  // Chu's boatmen
  bogBoatman: k => ({ role: 'boatman', age: nth(k, [38, 25, 50]), sex: 'm', temperament: nth(k, ['wary', 'grim', 'calm']), life: 'sea' }),
};
/** What the cast kit gives each (brokenCastGemini4.js; the cast page's look stays): hair on the head or not (a helmet,
 *  a hood, a coif), a beard, a goatee, sideburns, a scar, lashes, red lips. Named figures keep exactly their kit's
 *  facial hair; copies take faceFor's, in their own hair's colour. */
const S = CAST_KIT.SKIN, by = list => k => list[k % list.length];
const KIT_FACTS = {
  emperor: { skin: S.light, hair: true }, vesper: { skin: S.pale, hair: true, goatee: true }, consort: { skin: '#cfa894', hair: true, lashes: true, lip: true },
  maren: { skin: '#cfa894', hair: true, lashes: true }, princeIlian: { skin: S.light, hair: true }, emperorIlian: { skin: S.light, hair: true }, princeValen: { skin: '#d4b09c', hair: true },
  bram: { skin: S.villager, hair: false, beard: 'full', scar: 'L' }, pell: { skin: S.old, hair: true, beard: 'full', scar: 'R' }, herald: { skin: S.villager, hair: true },
  jester: { skin: S.light, hair: false }, mordrek: { skin: S.old, hair: true, beard: 'full' }, florin: { skin: S.light, hair: true, sideburns: true },
  aaron: { skin: S.dark, hair: false, scar: 'brow' }, george: { skin: S.old, hair: true, beard: 'full' }, jinZhaoRider: { skin: S.villager, hair: true, scar: 'R' },
  jinHanSmith: { skin: S.light, hair: true },
  oldEmperor: { skin: S.light, hair: true, beard: 'full' }, // B-16: his son's skin, silver hair and beard
  selene: { skin: '#d5b4ac', hair: true, lashes: true, lip: true }, // the new Selene (the consort figure)
  // episode 2's cast (2026-12-05): the old builders' skins and facial hair, now given acting faces
  haldor: { skin: S.light, hair: true }, bors: { skin: S.villager, hair: true, beard: 'full', scar: 'L' },
  galen: { skin: S.villager, hair: true, beard: 'full' }, jasper: { skin: S.pale, hair: true, goatee: true },
  xander: { skin: S.pale, hair: true, goatee: true }, wylan: { skin: S.olive, hair: true },
  lucian: { skin: S.light, hair: true }, corin: { skin: S.villager, hair: true, beard: 'full' },
  qiSoldier: { skin: S.light, hair: true }, luSoldier: { skin: S.villager, hair: true },
  praetorian: { skin: by([S.villager, S.light, S.dark]), hair: false, copy: true }, courtier: { skin: by([S.villager, S.light, S.dark]), hair: true, copy: true },
  qin: { skin: by([S.pillager]), hair: true, copy: true, sameSkin: true }, mariner: { skin: by([S.light, S.villager, S.dark]), hair: true, copy: true },
  qiScholar: { skin: by([S.light]), hair: true, copy: true }, yanScout: { skin: by([S.dark, S.villager]), hair: true, copy: true },
  jinWarden: { skin: by([S.villager, S.dark]), hair: true, copy: true }, bogBoatman: { skin: by([S.villager]), hair: false, copy: true },
};
/** How far down the face what the head wears comes (face px from its top: a helmet's bowl and brow band, a hood's brow
 *  strip, a coif, a hat's brim, the smith's goggles): the brows keep bare skin under it in every emotion (faceFor). */
const HAIRLINE = { bram: 1.45, praetorian: 1.45, aaron: 1, yanScout: k => (k % 2 ? 0 : 1), mariner: 1, bogBoatman: .3, jester: .5, florin: .5, princeIlian: .75, emperorIlian: .75, jinHanSmith: 2.25, courtier: k => (k % 6 === 2 ? .3 : 0) };
/** Who looks like they rule (N-02, film/README.md guideline 9): smaller eyes, full brows, no glint, a stern bearing. */
const AUTHORITY = new Set(['emperor', 'maren', 'mordrek', 'florin', 'aaron', 'george', 'oldEmperor']);
/**
 * What was changed by hand after faceFor, and why (FACIAL_ACTING.md: "a starting point to make individual by hand").
 */
const toJaw = l => ({ fringe: [10, ...l.fringe.slice(1, 7), 10] }); // hair down both sides of the face to the jaw; the brows keep their skin
export const FACE_HAND = {
  // the old consort face (kept in the named order; the film's Selene uses the late `selene` face) and Maren's hair fall
  // down both sides of the face to the jaw, painted on the one head (the kit built them as boxes round it); the fringe
  // over the brows is faceFor's, which keeps the brows on skin
  consort: toJaw, maren: toJaw,
  // the courtier who giggles: her hair to the jaw
  courtier3: toJaw,
  // the Old Emperor (B-16, B-17): his son's eyes and nose (the family likeness); a kind sternness: the brows set low and
  // level, the lower lids lifted (the warmth lives in them), the mouth at rest
  oldEmperor: l => {
    const son = episodeFace('emperor'), same = {};
    for (const k of ['eyeW', 'eyeDX', 'eyeY', 'irisW', 'nose']) if (son?.[k] !== undefined) same[k] = son[k];
    return { ...same, bearing: { ...(l.bearing ?? {}), lidU: .14, lidL: .12, browY: -.14, browTilt: 4, smile: .02 } };
  },
  // Selene (the consort): her silver hair falls down both sides of the face to the jaw behind a short fringe (the
  // picture's), the brows are the picture's dark grey (silver hair would otherwise paint pale brows), the eyes show white
  // round a small coloured iris, and she carries a cool, composed face (not the court's smirk)
  selene: l => ({
    ...toJaw({ ...l, fringe: [...FRINGES.bangs] }), brow: '#3a3440',
    eyeW: 2, eyeH: 2, irisW: 1.1, irisH: 1.45, irisIn: .4, browW: 2, browThick: .32, browGap: .1, browArch: .04,
    nose: { w: 2, len: 2, tone: .84, bridge: 1 }, mouthY: .82, jaw: -.3,
    bearing: { ...(l.bearing ?? {}), lidU: .12, lidL: 0, smile: .06, smirk: .02, browY: -.02 },
  }),
  // episode 2's old facial marks kept by hand: Haldor's and Wylan's moustaches (the kit paints them, but an acting face
  // takes only the facial hair the look names)
  haldor: l => ({ ...l, moustache: '#4a2b16' }),
  wylan: l => ({ ...l, moustache: '#222628' }),
};
const keyOf = name => {
  if (FACE_SETUPS[name]) return { name, base: name, k: 0 };
  const m = /^(\D+?)(\d+)$/.exec(name ?? ''); return m && COPY_SETUPS[m[1]] ? { name, base: m[1], k: +m[2] } : null;
};
const at = (v, k) => (typeof v === 'function' ? v(k) : v ?? 0);
const FACIAL_HAIR = ['beard', 'beardStyle', 'goatee', 'moustache', 'stubble', 'sideburns'];
/** One try at a person's face: faceFor from the setup, then the kit's facts, the rules of the episode and the hand. */
function designFace(key, seed) {
  const setup = FACE_SETUPS[key.name] ?? LATE_SETUPS[key.name] ?? COPY_SETUPS[key.base](key.k), facts = KIT_FACTS[key.base] ?? KIT_FACTS[key.name] ?? { hair: true };
  const hairline = at(HAIRLINE[key.name] ?? HAIRLINE[key.base], key.k);
  const { setup: _s, ...look } = faceFor(setup, { seed, size: HEAD, hairline, tries: 1 });
  // the kit's skin (the skin's own light and shade, which a viewer reads as the nose, the cheeks and the lines, is
  // painted on it: the cast check is made on the skin the figure will have)
  look.skin = typeof facts.skin === 'function' ? facts.skin(key.k) : facts.skin ?? look.skin;
  // hair: none on the face under a helmet, a hood or a coif; never bald where the cast page shows hair
  if (!facts.hair) { look.fringe = [...FRINGES.bald]; look.hair = [look.hair[0], 0]; } else if (look.fringe.every(n => !n)) look.fringe = [...FRINGES.receding];
  // under a hood's, a helmet's or a cap's edge the fringe ends at the edge: a lock below it in one column is a light
  // square on the forehead (the Yan scout's blond hair under his hood) and reads as a hole in the face; long hair down
  // the sides stays
  if (hairline >= 1) look.fringe = look.fringe.map((n, c) => ((c === 0 || c === 7) && n > 3 ? n : Math.min(n, Math.ceil(hairline))));
  // facial hair: a named person's is the kit's, no more and no less
  if (!facts.copy) for (const k of FACIAL_HAIR) delete look[k];
  // (the colours here hold the place of the figure's own, which episodeLook puts in: colour is not shape)
  if (facts.beard) { for (const k of FACIAL_HAIR) delete look[k]; look.beard = '#3a2418'; if (facts.beard !== 'jaw') look.beardStyle = facts.beard; }
  if (facts.goatee) look.goatee = '#3a2418';
  if (facts.sideburns) look.sideburns = '#3a2418';
  if (facts.lashes) look.lashes = true;
  if (facts.lip) look.lip = '#9e2a3a';
  if (facts.scar) look.scar = facts.scar;
  // the Legion's grey-green skin is one skin for all of them (the user, the cast page, 2026-12-03): no weathering on it
  if (facts.sameSkin) delete look.weathered;
  // short noses on every human (N-26): a nose painted two rows long at most
  if (look.nose) look.nose = { ...look.nose, len: Math.min(look.nose.len, 2) };
  if (AUTHORITY.has(key.name)) {
    look.glint = false; look.eyeH = Math.min(look.eyeH, 1.6); look.irisH = Math.min(look.irisH, 1.2); look.browThick = Math.max(look.browThick, .46);
    const b = { ...(look.bearing ?? {}) }; b.lidU = Math.max(b.lidU ?? 0, .14); b.browY = Math.min(b.browY ?? 0, -.12); b.smile = Math.min(b.smile ?? 0, -.04); look.bearing = b;
  }
  const hand = FACE_HAND[key.name]; Object.assign(look, typeof hand === 'function' ? hand(look) : hand ?? {});
  // hair down the face's sides (long hair, sideburns) and the brows inside it: a brow keeps to columns 1-6
  if (look.sideburns || look.fringe[0] > 3 || look.fringe[7] > 3) { const room = 2.95 - look.eyeDX; if (look.browW / 2 > room) look.browW = +Math.max(1.7, 2 * room).toFixed(2); if (look.browW / 2 > room) look.eyeDX = +(2.95 - look.browW / 2).toFixed(2); }
  look.hairline = hairline; look.setup = { ...setup }; look.who = key.name;
  return look;
}
/** The first try that stands apart from every face in `apart` (signatures) by one feature of shape more than
 *  VARIETY_RULES.minShape (the figure's own hair and beard colours, put in later, move the skin's median, and with it the
 *  light and shade a viewer reads as the nose and the cheeks: a margin of one); failing that, the try that stands furthest. */
function faceApart(key, apart, seed0) {
  let best = null;
  for (let t = 0; t < 150; t++) {
    const look = designFace(key, seed0 + t * 7.31), sig = faceSignature(look, { size: HEAD });
    const n = apart.length ? Math.min(...apart.map(o => faceDistance(sig, o).shape.length)) : 99;
    if (n > VARIETY_RULES.minShape) return { look, sig };
    if (!best || n > best.n) best = { look, sig, n };
  }
  return best;
}
let NAMED = null; const COPIES = { looks: {}, sigs: [], n: 0 };
function namedFaces() {
  if (NAMED) return NAMED;
  NAMED = { looks: {}, sigs: [] };
  for (const name of Object.keys(FACE_SETUPS)) { const r = faceApart({ name, base: name, k: 0 }, NAMED.sigs, 1); NAMED.looks[name] = r.look; NAMED.sigs.push(r.sig); }
  return NAMED;
}
const LATE = {};
/** A face of LATE_SETUPS (B-16): after the named and the copies of the first LATE_ROUNDS rounds (made as they always
 *  are), apart from them all and from the late faces before it. */
function lateFace(name) {
  if (LATE[name]) return LATE[name].look;
  const N = namedFaces(), T = Object.keys(COPY_SETUPS);
  episodeFace(T[T.length - 1] + (LATE_ROUNDS - 1));
  // build the late faces before this one in LATE_SETUPS order, so a page opened on a later entry (cast.html#consort)
  // does not design an earlier late face after it and change it: the film's cast is written once, not by load order
  const order = Object.keys(LATE_SETUPS);
  for (let i = 0; i < order.indexOf(name); i++) lateFace(order[i]);
  const before = [...N.sigs, ...COPIES.sigs.slice(0, LATE_ROUNDS * T.length), ...Object.values(LATE).map(l => l.sig)];
  const r = faceApart({ name, base: name, k: 0 }, before, 1);
  LATE[name] = r; return r.look;
}
/**
 * The designed face (shape only: the colours are the figure's own, episodeLook) of a figure of the episode, by its
 * name, or null for a name the episode does not design. Deterministic: the named in FACE_SETUPS' order, then the
 * copies in the order copy 0 of every template, copy 1, ..., each apart from the named and the 200 copies before it.
 */
export function episodeFace(name) {
  if (LATE_SETUPS[name]) return lateFace(name);
  const key = keyOf(name); if (!key) return null;
  const N = namedFaces(); if (!key.base || FACE_SETUPS[key.name]) return N.looks[key.name] ?? null;
  const R = COPIES;
  while (!R.looks[key.name]) {
    const i = R.n++;
    for (const t of Object.keys(COPY_SETUPS)) { const r = faceApart({ name: t + i, base: t, k: i }, [...N.sigs, ...R.sigs.slice(-200)], 1 + i * 3.7); R.looks[t + i] = r.look; R.sigs.push(r.sig); }
    if (i > 400) return null;
  }
  return R.looks[key.name];
}
/** A figure's acting face: its designed face (episodeFace) in the figure's own colours, from the kit (the skin, the
 *  hair, the iris as irisFor makes it read, the beard's and goatee's colours, red lips); null when it has none. */
export function episodeLook(a) {
  // the film's consort wears the late `selene` face; the old named `consort` face stays in namedFaces so every face
  // after it is unchanged (FACIAL_ACTING.md: never regenerate a filmed cast)
  const shape = episodeFace(a.name === 'consort' ? 'selene' : a.name); if (!shape) return null;
  const { skin, hair, face: f = {} } = a.userData.kit, look = { ...shape, skin };
  const hairC = hair ?? f.brow ?? '#3a2a20';
  look.iris = irisFor(f.iris ?? '#2e8a3a', skin);
  look.hair = [hairC, shape.hair?.[1] ? 1 : 0];
  const facial = f.beard ?? f.goatee ?? f.sideburns ?? hairC;
  if (look.beard) look.beard = f.beard ?? facial;
  if (look.goatee) look.goatee = f.goatee ?? facial;
  if (look.sideburns) look.sideburns = f.sideburns ?? facial;
  if (look.moustache) look.moustache = facial;
  if (look.stubble) look.stubble = mixHex(f.beard ?? hairC, skin, .15);
  if (look.lip) look.lip = toLuma(f.lip ?? '#120608', .14 * lumaOf(skin)); // red lips, deep enough to be the mouth's line (DESIGN_RULES.lip)
  if (lumaOf('#efeae2') < 1.31 * lumaOf(skin)) look.sclera = '#fcfaf5'; // whites 1.3 x a pale skin at least (DESIGN_RULES.sclera; #efeae2 is the default)
  if (!hair) look.hair[0] = toLuma(hairC, lumaOf(skin) - 46); // no hair shows under a helmet or a hood: the colour is the brows'
  if (look.beard && !f.beard && Math.abs(lumaOf(look.beard) - lumaOf(skin)) < 45) look.beard = toLuma(look.beard, lumaOf(skin) - 50);
  return look;
}

/** How episode 1's figures carry what they hold (film/guides/CHARACTER_DESIGN.md, "Carrying what a hand holds"): every
 *  thing in a hand is carried as the spear is, upright in front of the shoulder with the forearm level (the user,
 *  2026-11-27: "For all characters holding something in his/her hand, make it like the way the spear is held, then you
 *  won't have the bump into body problem"), a one-edged thing with its edge forward. A shield stays at the side, its
 *  board out; a crossbow of the kit's (built along -Z, 'level') is stood up the same way by the rig. */
const TUSKER_CARRY = { ...CARRY_BETWEEN, cant: .36,
  upright: { fwd: .17, swing: .04, out: .51, elbow: 1.12, turn: .63 },
};

// Keep the axe outboard of the rider and the hoglin while his left hand can steady him.
export function tuskerAxeArm(raise = 0) {
  const { fwd, out, turn, elbow } = TUSKER_CARRY.upright;
  return { armR: [fwd + .12 + .21 * raise, out + .11 * raise, -turn], elbowR: elbow + .21 - .10 * raise };
}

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
  a.userData.carry = a.name === 'tusker' ? TUSKER_CARRY
    : a.props?.axe ? { ...CARRY_BETWEEN, cant: CARRY_BETWEEN_AXE_CANT } : CARRY_BETWEEN;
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
    const len = name === 'axe' && a.name === 'tusker' ? 1.24 : GAME_LENGTH[name] ?? Math.max(.3, extent(p, AXIS[name]));
    const scale = p.scale.x;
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
    if (name === 'axe') {
      // Axe hafts follow the builder's +Y diagonal. Close the fist around the wood just above the pommel.
      const px = (len / scale) / (13.5 * Math.SQRT2);
      const [x, z] = g.userData.haftAt;
      g.position.set(-x, -1.75 * Math.SQRT1_2 * px, -z);
      w.userData.haftAt = [0, 0];
    }
    p.removeFromParent(); hand.add(w); a.props[name] = w;
  }
  return a;
}

/** Dress one figure as the film does: how it carries what it holds, its acting face (when it can take one: its own
 *  designed face, episodeLook, or for a name the episode does not design the kit's one layout, actingLookOf), the hair
 *  painted on its one head, and its surfaces. Returns the face design's problems (auditFaceDesign), empty when none. */
export function dressFigure(a, { faces = true, surface = true } = {}) {
  carryAsDesigned(a);
  let problems = [];
  if (faces && canAct(a)) {
    const look = episodeLook(a) ?? actingLookOf(a), size = a.spec.head.size.slice(0, 2);
    const { skinPlane } = replacePaintedFace(a, look, paintedFace);
    a.userData.actingLook = look;
    problems = auditFaceDesign(look, { size, hairline: look.hairline ?? 0 }) ?? [];
    if (look.setup) {
      // the designed skin (faceSkin: its nose, jaw, lines and marks) is kept through the surface pass, which would retone
      // the plane and paint them out (FACIAL_ACTING.md, known limit 13)
      skinPlane.userData.surface = { kind: 'skin', name: 'face skin', designed: true };
      // one head, one box: the hair painted on the head's own box, as far down its sides as the face's own locks come
      // (never a shell of boxes round it: the user, 2026-12-04, "let's make sure we don't make the head using more than
      // one piece"); Old Pell's grey reads as hair there (it read as pale cloth on the kit's paint: build-critic round 01)
      const kit = a.userData.kit, rows = a.spec.head.size[1] / a.spec.head.size[0] > 1.1 ? 10 : 8;
      if (kit.hair) hairOnBox(a, kit.hair, { len: Math.max(look.fringe?.[0] ?? 0, look.fringe?.[7] ?? 0) / rows, skin: skinToneOf(look), seed: 4 });
      const mono = a.head.getObjectByName('monocle');
      if (mono) { const [hw, hh] = size, px = hw / 8; mono.position.x = Math.sign(mono.position.x || 1) * look.eyeDX * px; mono.position.y = hh * (1 - look.eyeY); }
    }
  }
  if (surface && a.userData.kit) surfaceFigure(a, { skin: a.userData.kit.skin });
  return problems;
}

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
