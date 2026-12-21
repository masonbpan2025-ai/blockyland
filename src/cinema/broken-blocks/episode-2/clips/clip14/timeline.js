import { sequence } from '../../../../cineShots.js';
import * as DR from '../../../../cineDrum.js';

// Clip 14 (III.4, the second drum; the re-made Battle of Longspoon, 2026-12-12; rebuilt on the battle's change 2, 2026-12-12 evening): the shots, each shot's battle clock, the times of what happens, the lines.
// The battle is clip12/battle.js, its seconds 32 to 70 (PT.drum2 to PT.drum3). The plan is clips/clip14/ANNOTATED_STORY.md.
//   0-2.4      ha1    Haldor close, purple with fury: "Why are the horses stuck?!"
//   2.4-4.2    stuck  what he shouts at: the bogged horse alive (plunging, lashed, rearing), riderless horses, the wall beyond
//   4.2-7.3    slam   the flat of the golden sword slammed on the saddle (4.82, on "AGAIN"): "break that wall!"
//   7.3-10.5   drum   Qi's colossal drums a second time, flatter
//   10.5-12.8  go     the foot down the lane past the stuck horses
//   12.8-14.6  loose  Luvale's centre archers draw and loose at the horse
//   14.6-16.4  duck   (B-26) close on one of Qi's foot running at the south stake line, his board up: the arrows of the archers just seen thud into it one after another; he ducks behind it and comes on
//                     (ARCHERY IV "Onto the arrows", skillTests/archeryStory.js:43, archeryMoves.js:131-146, 275). From here every later shot is 1.8 s later than the list below says
//   14.6-16.8  pick   two riders shot out of the saddle (36.37, 36.47); their horses plunge on riderless
//   16.8-19.0  down   riders of the second rank get down into the mud (40.6, 41.9) and wade for the boards
//   19.0-20.9  back   two riders who turned back are shot in the back (42.83, 42.97)
//   20.9-26.2  c1, c2 the two on foot at the command drum; co-hold1 (4.77 s): "Not yet, my lord. Let them spend their rage against oak and mud."
//                     (2026-12-15, STORY_CONSISTENCY rule 15, the audit's B row: c2 is 1.9 s and `oak` (1.3 s, battle 48.0-49.3, straight on from c2) shows what he means under "oak and mud":
//                     Qi's foot at the north boards hacking, boots in the mud, the record's own blows (SWORD_FIGHT S6's cuts on a board))
//                     (2026-12-15, the cut rule (VANISH.md): oak is battle 45.4-46.7, so it ends where `wide` takes the battle up (46.7) at the same boards; at 48.0-49.3 the cut stepped back 2.6 s
//                      and 9 men went and 1 came at it (the pop-in finder). From c2 (Corin's face at the command drum) it steps back 2.6 s, to another place)
//   26.0-27.5  wide   (round 04, beat 10: the lead's fix list 8) the foot comes round the front of the stuck horses onto the wall, into the volley: a turning wide (CROWD_SHOTS S4, CAMERA_SHOTS 20)
//   27.5-29.7  round  a rider shot out of the saddle in that volley (round, roundD)
//   28.8-30.8  hack   swords on the boards
//   30.8-34.2  rim    the short cut over the rim; a wall man struck down; the wall holds
//   34.2-37.2  ebb    the assault gives back, spent
//   37.2-40.0  end    over the boards: the neck, spent
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { ha: 6.811, co: 4.77 };                 // public/cinema-broken-e2/audio/manifest.json
const parts = [['ha1', 2.4], ['stuck', 1.8], ['slam', 3.1], ['drum', 3.2], ['go', 2.3], ['loose', 1.8], ['duck', 1.8], ['pick', 1.3], ['pickD', .9], ['down', 2.2], ['back', 1.1], ['backD', .8], ['c1', 1.9], ['c2', 1.9], ['oak', 1.3], ['wide', 1.5], ['round', 1.3], ['roundD', .9], ['hack', 2.0], ['rim', 3.2], ['ebb', 2.6], ['end', 2.5]];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'keep', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const LEN = Object.fromEntries(parts);
export const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
// ---- the battle's clock under each shot: knots of [film seconds into the shot, battle seconds], straight between them. Held at 32 under Haldor's line (Qi's men stand until the drum), barely moving
// under the drums (nothing of the battle is in view), then the battle's own speed, cut forward between shots (a cut may go back a second where the next shot is another place). Last frame: the battle at 70.
const run = (name, b0) => [[0, b0], [LEN[name], b0 + LEN[name]]];
export const BT = { ha1: [[0, 32], [2.4, 32]], stuck: [[0, 32], [1.8, 32]], slam: [[0, 32], [3.1, 32]], drum: [[0, 32], [3.2, 32.4]], go: run('go', 33.4), loose: run('loose', 34.4), duck: run('duck', 34.8), pick: run('pick', 35.3), pickD: run('pickD', 36.6),
  down: run('down', 40.3), back: run('back', 42.5), backD: run('backD', 43.6), c1: run('c1', 44.2), c2: run('c2', 46.1), oak: run('oak', 45.4), wide: run('wide', 46.7), round: run('round', 48.2), roundD: run('roundD', 49.5), hack: run('hack', 57.1), rim: run('rim', 52.3), ebb: run('ebb', 59.6), end: run('end', 67.5) };   // (B-26: the foot runs now (clip12/battle.js `run`): it stands at its lane's end until 33.64, so `go` from 33.4; the ebb leaves at 59-60.2 and runs back, so `ebb` from 59.6. `pick` is the rider shot out of the saddle at 35.90 (qiC1:10) by the volley `loose` and `duck` show, not one of 55.5: the battle clock no longer goes back 14 s from `pick` to `down`)   // (round 04: ebb from 61, when the foot already walks back east, not turning on the spot (Gemini S-14-08); the last frame at 70)
// the bogged horse's own life (battle.js bogActs) runs on while the battle is held: under `stuck` its acts are those of 32 to 33.8 (where it stands is the battle's at 32)
const LIFE = { stuck: [[0, 32], [1.8, 33.8]] };
const lerpK = (K, x, a, b) => { if (x <= K[0][a]) return K[0][b]; for (let i = 1; i < K.length; i++) if (x <= K[i][a]) { const p = K[i - 1], q = K[i]; return q[a] === p[a] ? q[b] : p[b] + (q[b] - p[b]) * (x - p[a]) / (q[a] - p[a]); } return K.at(-1)[b]; };
export const btAt = t => { const s = shotAt(Math.min(t, END - 1e-4)); return lerpK(BT[s.name], t - s.at, 0, 1); };
export const lifeAt = t => { const s = shotAt(Math.min(t, END - 1e-4)); return lerpK(LIFE[s.name] ?? BT[s.name], t - s.at, 0, 1); };
/** The film second a battle second is seen at in a shot (null when the shot does not hold it). */
const filmOne = (name, bt) => { const K = BT[name]; if (K[0][1] === K.at(-1)[1] || bt < K[0][1] - 1e-6 || bt >= K.at(-1)[1]) return null; return S[name] + lerpK(K, bt, 1, 0); };
export const filmOf = (name, bt) => filmOne(name, bt) ?? (BT[name + 'D'] ? filmOne(name + 'D', bt) : null);   // (B-18: round, pick and back are two shots each, the hit and the down; the second is the first's)
const HA = .2, CO = S.c1 + .3;
export const E = {
  HA, CO,
  PUSH: HA + 2.15,          // "Push through!"
  BEAT: HA + 3.55,          // "Beat the drums AGAIN"
  SLAM: HA + 4.62,          // the flat of the golden sword on the saddle's bow (on "AGAIN")
  BREAK: HA + 5.45,         // "break that wall!"
  DRUM: 7.45,               // the first stroke of the second beating
  DRUM_END: S.ebb - .5,     // the last: the arms give out as the assault does
  LET: CO + 1.55,           // "Let them spend their rage against oak and mud."
  // the record's moments each shot shows, in battle seconds (clip12/battle.js as played after change 2; builder2/q.mjs prints them)
  PICK: [['qiC1:10', 36.37], ['qiC1:3', 36.47]],      // shot out of the saddle by the centre's volleys of 35.5 and 36 (their horses plunging)
  DOWN: [['qiC1:2', 40.6], ['qiC1:5', 41.9]],          // get down into the mud (GET_DOWN), and wade for the boards
  BACK: [['qiC2:9', 42.83], ['qiC2:12', 42.97]],       // turned back at 36.5 (TURN_BACK), shot in the back by the centre's volley of 41.5-42
  ROUND: [['qiC1:4', 49.17], ['qiC1:1', 49.37]],       // two more out of the saddle in the volley of 48.5
  P1: { cut: 54.03 },   // (B-28: the record after B-26's runs: luW0:0's cut into qiNi1:2 at 54.03, him down 54.06; the rim's clock from 52.3 puts it 1.7 s into the shot, so the finisher's slow motion and his fold end in it)     // change 3: luW1:2's cut into qiNi0:1 at the boards of the north section (52.95), the Qi man down (52.98). (clip14.js reads the cut off the record)
};
export const DUEL = { W1: 'luW0:0', Q1: 'qiNi1:2' };   // (change 3, the Kill Zone: the middle wall's north end, where the record has Qi's foot at the boards: his cut on the board 54.8, the wall man's into him 56.6)
// ---- the second beating (cineDrum: one great mallet a drummer, 126 strokes a minute; DRUMMING S10's second: power 1.0 falling, the arms tiring). Each drummer's own list: nobody in step, the tired late and weak
export const tiredAt = t => Math.min(.85, .4 + .15 * Math.min(1, Math.max(0, (t - E.DRUM) / 3)) + .3 * Math.min(1, Math.max(0, (t - 13) / 20)));
const BEAT = DR.drumBeats([{ from: E.DRUM, to: S.go, bpm: 126, power: [1.0, .88], hands: 'R', accent: 4, accentBy: .1 }, { from: S.go + .02, to: E.DRUM_END, bpm: 126, power: [.88, .6], hands: 'R' }]);
/** Drummer i's own tiredness (the same for his strokes' times and for his body). */
export const tiredOf = i => t => Math.min(1, tiredAt(t) * (1 + .11 * ((i * 37) % 5 - 2)));
const LISTS = new Map();
export const drumList = i => { if (!LISTS.has(i)) LISTS.set(i, DR.humanize(BEAT, { seed: 140 + i * 7, spread: .012, tired: tiredOf(i) })); return LISTS.get(i); };
export const LINES = [
  { id: 'ha-drum2', who: 'haldor', face: 'haldor', start: HA, en: 'Why are the horses stuck?! Push through! Beat the drums AGAIN—break that wall!',
    parts: [{ at: 0, en: 'Why are the horses stuck?!', zh: '战马怎么陷住了？！' }, { at: 2.15, en: 'Push through!', zh: '给寡人硬冲！' }, { at: 3.5, en: 'Beat the drums AGAIN—break that wall!', zh: '再擂鼓——砸碎那面破盾墙！' }] },
  { id: 'co-hold1', who: 'corin', face: 'corin', start: CO, en: 'Not yet, my lord. Let them spend their rage against oak and mud.',
    parts: [{ at: 0, en: 'Not yet, my lord.', zh: '未可。' }, { at: 1.5, en: 'Let them spend their rage against oak and mud.', zh: '让他们把力气全耗在木盾和泥巴里。' }] },
];
