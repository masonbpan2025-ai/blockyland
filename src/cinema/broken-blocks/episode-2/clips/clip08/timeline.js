import { sequence } from '../../../../cineShots.js';
import { END as END7, TM, STOP } from '../clip07/timeline.js';

// Clip 8 (I.7 the tea, and the dash), the speed process, 2026-12-10: the shots, the times of what happens, the lines.
// PLAN (film seconds; the one table the clip is built from). It begins where clip 7 ends (Jura's road, scene time S0 = clip 7's END in its own scene clock: Haldor lying, Bors at his side, the horse at his head).
//   0-2.8     lick: Haldor lies with one eye squeezed shut, his horse lowers its head at his cheek (the game's graze); Bors stands over him
//   2.8-6.6   ledge: Galen on his shelf, the bow lowered in his hand, looks down the road at Haldor lying still, turns and goes (walked). He does not draw or shoot again (the user's B-08, 2026-12-12)
//   5.0-7.8   ride: Luvale's camp at the golden hour: Galen trots in to Jasper's fire (the column halted behind)
//   5.0-12.4 tea: Jasper, the decorated pot in his arms, the cauldron over the campfire; ja-tea4 (6.36 s); the kettle whistles under it, loudest at the end
//   18.4-26.2 Jura: Haldor sits up and spits (ha-jam 18.95-24.42), rises, vaults onto his horse (HORSE S2), Bors runs to his and vaults too
//   26.2-32.8 Goldport's gate by night: the pair gallops on the sand (S4), the portcullis grinds up
// B-23 (the user, 2026-12-14: "there lacks some transition between clip 8 and clip 9 ... Haldor got crowned for getting in first and then defeated Luvale army"; STORY.md I.8 "The Crown and the Cold Tea"),
// with the lead's fixes and the coordinator's scene-max rows (B-28, "use the scenes in the skill tests as much as possible"; build-critic/scene-max/OPPS-clip08.md rows 1-4, 7):
//   31.2-41.7 the Gilded Throne Hall at dawn: Haldor strides up the carpet's steps, turns to his court and kneels on the third; the eldest noble (clip 5's noble0) brings Xander's crown from the
//             throne's cushion, raises it in both hands over his head and sets it on (no-crown2); the court kneels on "Hail", each man on his own beat; Haldor rises and pats his buckle (ha-crown)
//   41.7-56.2 Dryford, six days later (the tea camp's set): Qi's horns; Haldor in gilded armour on the warhorse in gold at the head of his riders, "Your tea's gone cold, brother! Qi—CHARGE!", the
//             sword up in 3 frames; the ride-out at the lens; over the riders' backs as Luvale's column breaks and runs; Jasper's cup drops ("He's ALIVE?!"); a tea-bearer is bowled over his table
//             by Haldor's horse, tables, kettles and cups flying; three run at the lens (Jasper, Galen, a tea-bearer); Haldor reined up to a rear in the wreck, the sword up
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { ja: 6.36, hj: 5.472, nc: 6.88, hc: 1.92, hd: 4.344, jf: 3.54 };   // (B-23's four: the takes no-crown2, ha-crown, ha-dryford2, ja-flee2)                              // public/cinema-broken-e2/audio/manifest.json
export const END7_ = END7;
export const S0 = END7 - (TM.hit + STOP - (TM.release + TM.flight));          // clip 7's scene clock at its last frame: clip 8 begins there
const parts = [['lick', 2.8], ['ledge', 3.8], ['ride', 2.8], ['tea1', 3.6], ['tea2', 1.0], ['thr', .3], ['tea2B', 2.5], ['bolt', 2.6], ['vault', 2.8], ['bors', 2.4], ['gallop', 2.6], ['gate', 4.0],
  ['hall', 2.4], ['crown', 3.0], ['kneel', 2.2], ['hail', 2.9],                            // B-23: the crowning (10.5 s)
  ['camp', 2.4], ['order', 4.3], ['charge', 1.8], ['cup', 1.3], ['rout', 1.8], ['crash', 1.6], ['flee', 2.4], ['rear', 1.3]];   // B-23: Dryford (14.5 s; the scene-max round, 2026-12-14: Jasper sees them coming, then over the riders' backs into the camp)
// (thr, 2026-12-15: the pocket kit's flash of the crown on the empty throne on '...an EMPTY THRONE...' (ja-tea4's take 4.4-4.8 s: the film's 14.0-14.4), 9 frames out of tea2, whose lens runs on through tea2B)
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'keep', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  TURN: S.ledge + 1.9,      // Galen has seen enough: he turns from the road (0.8 s, on the spot)
  GO: S.ledge + 2.75,       // and walks off along the shelf
  JA: S.tea1 + .2,          // ja-tea4 starts (to +6.36)
  WHISTLE: S.tea2 + 1.6,    // the kettle begins to whistle, to the end of the shot (the steam and the smoke answer it)
  HJ: S.bolt + .55,         // ha-jam starts (to +5.47)
  SIT: S.bolt + .5,         // Haldor sits up and spits ("Ptooey!")
  GRIND: S.gate + .3,       // the portcullis begins to grind up
  // ---- B-23, the crowning (STORY I.8). Haldor kneels on the carpet's third step (0.5 m under the dais): the figures' heads are 0.625 m and their arms 0.8 m, so the noble on the dais
  // holds the crown over a kneeling head with his hands under his own chin (B-23 fix: on the dais the crown went over the noble's face and his forearm crossed it)
  H_GO: S.hall + .05,       // Haldor strides from the nave up the carpet's steps (3 m, walked)
  H_AT: S.hall + 2.0,       // and stops on the third step
  HTURN: S.hall + 2.1,      // turns to face his court (0.7 s on the spot)
  HKNEEL: S.hall + 2.85,    // and goes down on both knees (0.7 s, A.collapse 'knees')
  NPICK: S.hall + .1,       // the noble's pickUp of the crown from the cushion (cineGesture G.pickUp)
  NTURN: S.hall + .95,      // the noble turns from the throne to the hall (0.7 s)
  N_GO: S.hall + 1.6,       // and walks down the dais to behind Haldor (2.8 m)
  N_ARR: S.hall + 3.55,     // and stands behind him
  NC: S.hall + .9,          // no-crown2 starts: "The first prince home takes the throne." to +3.13, "Hail Haldor, Duke of Qi!" +4.15 to +6.79
  NCROWN: S.hall + 3.8,     // the noble raises the crown in both hands: over his head at +17 frames, held 3, down onto it by +29 (in the line's pause), hands at rest by +46
  HRISE: S.hall + 5.3,      // "Hail": Haldor rises, crowned (0.7 s)
  HAIL: S.hall + 5.3,       // the court goes down on its knees, each man on his own beat (BODY_ACTING II's answers: 0-34 frames after, about 7 apart)
  NBACK: S.hall + 5.45,     // the noble steps back from behind him (walked backwards, 0.9 m) and kneels too
  HC: S.hall + 7.98,        // ha-crown (1.92 s), patting his buckle (0.12 s clear of no-crown2: claudeDirector.js:143)
  // ---- B-23, Dryford
  HORN: S.order + .05,      // Qi's horns
  HD: S.order + .25,        // ha-dryford2 (4.34 s): "Your tea's gone cold, brother!" to +2.17, "Qi—" +2.67, "CHARGE!" +3.46 to +4.19
  CH: S.order + .25 + 3.46, // "CHARGE!": the sword up in 3 frames (ARMY_RUSH S2's order), held 13
  GOH: S.order + .25 + 3.76,// the horses go (cineRide: up to the gallop in 1.5 s)
  ROUT: S.cup + .7,         // Luvale's column breaks and runs (CROWD_SHOTS fleeing), each man from where he stood, as Jasper's cup falls (behind him in the cup shot): it keeps ahead of his three
  JF: S.cup + .15,          // ja-flee2 (3.54 s): "He's ALIVE?!" to +1.06, "Fall back, back to Luvale!" +1.44 to +3.48
  DROP: S.cup + .6,         // Jasper's cup leaves his hand (A.dropPath) and smashes at his feet 9 frames later
  GRUN: S.cup + .85,        // Galen turns and runs west (0.45 s turn, then the run): moving before Jasper's line is out
  BRUN: S.cup + 1.05,       // the second tea-bearer turns and runs
  JRUN: S.cup + 1.2,        // Jasper turns and runs after them
  TB: S.crash + .4,         // the first tea-bearer is bowled over his table by Haldor's horse's shoulder (HORSE_RIDING VIII bowl8)
  REAR: S.rear + .1,        // Haldor's horse rears in the wreck (cineRide rears: 9 up, 16 held, 7 down), the sword up
};
// B-23, Dryford: the riders' way (Luvale's x, metres, west). Each horse stands at x0 until go, gallops up to VR in TA (s = VR t^2 / 2 TA), holds VR, and brakes to a stand at xs in TBK
// (a skid: horse-riding II's 7 m in about 1.1 s). Haldor (lane z 2.5) is at x B0 + 0.9 (his shoulder at the tea-bearer) at E.TB; the three riders follow in their lanes, b metres behind
export const DRY = { VR: 12, TA: 1.5, TBK: 1.12, LANE: 2.5, B0: [42.5, 1.78], T1: [40.0, 1.6], JTABLE: [37.7, 4.1], XS: 36.4,
  CAV: [{ z: -3.4, b: 4.5, xs: 41.0 }, { z: -5.2, b: 8.0, xs: 40.5 }, { z: -6.5, b: 6.0, xs: 37.5 }] };
DRY.XR = DRY.B0[0] + .9 + DRY.VR * (E.TB - E.GOH - DRY.TA / 2);
export const RIDE = [{ x0: DRY.XR, go: E.GOH, xs: DRY.XS, z: DRY.LANE }, ...DRY.CAV.map(c => ({ x0: DRY.XR + c.b, go: E.GOH + c.b / DRY.VR, xs: c.xs, z: c.z }))];
const brakeFrom = o => o.xs + DRY.VR * DRY.TBK / 2, brakeAt = o => (o.x0 - brakeFrom(o)) / DRY.VR + DRY.TA / 2;
export const stopOf = o => o.go + brakeAt(o) + DRY.TBK;
export const xOf = (o, t) => { const u = t - o.go, V = DRY.VR; if (u <= 0) return o.x0; const ub = brakeAt(o);
  if (u < ub) return o.x0 - (u < DRY.TA ? V * u * u / (2 * DRY.TA) : V * (u - DRY.TA / 2));
  const w = Math.min(DRY.TBK, u - ub); return brakeFrom(o) - (V * w - V * w * w / (2 * DRY.TBK)); };
export const whenAt = (o, x) => { const V = DRY.VR, xb = brakeFrom(o); if (x >= xb) { const s = o.x0 - x; return o.go + (s < V * DRY.TA / 2 ? Math.sqrt(2 * DRY.TA * s / V) : s / V + DRY.TA / 2); }
  return o.go + brakeAt(o) + DRY.TBK * (1 - Math.sqrt(Math.max(0, 1 - 2 * (xb - x) / (V * DRY.TBK)))); };
export const hitOf = x => whenAt(RIDE[0], x + 1.6);   // a table in Haldor's lane is struck as his horse's chest (1.6 m ahead of its middle) reaches it
DRY.STOP = stopOf(RIDE[0]); DRY.T0HIT = E.TB + 3 / FPS; DRY.T1HIT = hitOf(DRY.T1[0]);
// (rule 15 and 16, 2026-12-15, AUDIT.md B clip 8 row ha-dryford2, the high row, and A21): `camp`, before `order`: the tea camp at Dryford six days later, high over it, Luvale's column at rest on the road,
// Qi's riders on the road beyond; the caption on it, 2.5 s, ending before ha-dryford2's subtitle (S.order + .25). 2.4 s, not the audit's 1.5: a caption of 2.5 s must not cross the subtitle's start
export const LABELS = [{ from: S.camp + .1, to: S.camp + 2.6, text: 'Dryford · six days later  /  乾时 · 六日后' }];
export const LINES = [
  { id: 'ja-tea4', who: 'jasper', face: 'jasper', start: E.JA, en: "Dead as a dried cod! Steep the tea, Galen—why sprint to an empty throne that's already ours?", zh: '死得像条咸鱼干！管仲，扎营煮茶吧——君位已是囊中之物，急什么？' },
  { id: 'ha-jam', who: 'haldor', face: 'haldor', start: E.HJ, en: 'Ptooey! Sweet-berry jam! Ride, Bors, RIDE!', zh: '呸！甜莓果酱！鲍叔，飙马——冲回临淄！' },
  { id: 'no-crown2', who: 'noble0', face: 'noble0', start: E.NC, en: 'The first prince home takes the throne. Hail Haldor, Duke of Qi!', zh: '先入者为君。拜见齐侯！' },
  { id: 'ha-crown', who: 'haldor', face: 'haldor', start: E.HC, en: "Told you I'd look magnificent!", zh: '早说了，寡人进城一定帅呆了！' },
  { id: 'ha-dryford2', who: 'haldor', face: 'haldorA', start: E.HD, en: "Your tea's gone cold, brother! Qi—CHARGE!", zh: '王兄，你的茶凉了！齐军——冲锋！' },
  { id: 'ja-flee2', who: 'jasper', face: 'jasper', start: E.JF, en: "He's ALIVE?! Fall back—back to Luvale!", zh: '他还活着？！撤——撤回鲁国！' },
];
