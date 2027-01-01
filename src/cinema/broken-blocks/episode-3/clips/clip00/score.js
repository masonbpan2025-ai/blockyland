// The trailer's sound, clips 0 and 1 together (NOTES B-21): ONE mix from the logo to the title card, made whole on each page, and each page plays its own window of it, so the two clips join sample to sample however loud the cut is.
// The music is played on the house's instruments (epicSound.js: war drum, timpani, field drum, low strings, horns, choir) on the edit's own beat, 15 frames; every blow seen has its take from the library with its strike on the hit's frame.
// No sweep, no riser, no boom: the crescendos are players getting louder. It falls to wind at the stop.
import { createEpicSound } from '../../../../epicSound.js';
import { studioLogoSoundtrack } from '../../../../cineStudioLogo.js';
import { E as E1, LINES as LINES1 } from '../clip01/openTimeline.js';
import { RECIPES, SR, mixClip } from '../sound.js';
import { EDIT0, EDIT1, FPS, layout } from './trailer.js';

const A = layout(EDIT0), F0 = A.at(-1).to, T1 = F0 / FPS, B = layout(EDIT1).map(s => ({ ...s, at: s.at + T1 })), ALL = [...A, ...B], F1 = B.at(-1).to, END = (F0 + F1) / FPS;
const shot = Object.fromEntries(ALL.map(s => [s.id, s])), at = (id, f = 0) => { if (!shot[id]) throw new Error('score: no shot ' + id); return shot[id].at + f / FPS; }, end = id => at(id, shot[id].frames);
const act = a => { const L = ALL.filter(s => s.act === a); return [L[0].at, end(L.at(-1).id)]; };
const BEAT = .5, room = (t, len) => Math.min(len, +(END - t - .03).toFixed(3));

// ---- the takes. STRIKE: the second of the take on which it strikes (measured on the files); hit() puts that on the hit's frame, with `lead` s of the take before it
const STRIKE = { 'sfx-e3q-drumhit': .092, 'sfx-e3q-boom': .134, 'sfx-e3y-clang': .195, 'sfx-e3t-clang': .189, 'sfx-e3e-clash': .639, 'sfx-e3f-parry': .214, 'sfx-e3j-steelblock': .150, 'sfx-e3p-swordboard': .175, 'sfx-e3j-axeboard': .080, 'sfx-e3-buckle': .191,
  'sfx-e3b-ping': .068, 'sfx-e3j-bashwood': .258, 'sfx-e3f-bash': .280, 'sfx-e3p-kick': .090, 'sfx-e3p-bowl': .319, 'sfx-e3p-ridecut': .076, 'sfx-e3e-joust': .992, 'sfx-e3a-burst': .271, 'sfx-e3-ram-boom': .610, 'sfx-e3m-bolt': .492, 'sfx-e3m-blast': .080,
  'sfx-e3c-volley': .60, 'sfx-e3q-loose': .060, 'sfx-c15-shield': .060, 'sfx-e3m-dragonroar': .42, 'sfx-e3r-wing': .84, 'sfx-e3k-rear': .18, 'sfx-e3f-slow': .502, 'sfx-e3-fall': .080, 'sfx-e3m-bodyfall': .241, 'sfx-e3j-fallgrass': .078, 'sfx-c15-arrows-land': .180, 'sfx-e3m-arrowglow': .42, 'sfx-e3e-cryr': .68 };
const fx = (t, take, len, gain, what, x = {}) => ({ kind: 'SFX', recipe: 'takeTone', at: t, take, len: room(t, len), gain, what, meaningful: true, fadeIn: .004, ...x });
const hit = (id, f, take, gain, what, { len = 1.1, lead = .12, to = null, ...x } = {}) => { const s = STRIKE[take]; if (s === undefined) throw new Error('score: no strike for ' + take); const l = Math.min(lead, s), r = x.rate ?? 1; return fx(at(id, f) - l / r, take, to === null ? len : to - (at(id, f) - l / r), gain, what, { offset: s - l, ...x }); };
const bed = (id0, id1, take, gain, what, x = {}) => fx(at(id0) - .05, take, end(id1) - at(id0) + .1, gain, what, x);

// ---- the music, on the beat
const DM = ['D2', 'A2', 'D3', 'F3'], BB = ['Bb1', 'F2', 'D3', 'F3'], FF = ['F2', 'C3', 'F3', 'A3'], CC = ['C2', 'G2', 'E3', 'G3'], GM = ['G2', 'D3', 'G3', 'Bb3'], AA = ['A1', 'E2', 'A2', 'E3'];
RECIPES.trailerScore = M => {
  // the players of clip 0 play through a gate that shuts at the seam for good, so their hall's tail does not run into the silence (the last blow's own ring does); clip 1 has its own
  const gate = M.ctx.createGain(); gate.connect(M.stems.music); gate.gain.setValueAtTime(1, 0); gate.gain.setValueAtTime(1, T1); gate.gain.linearRampToValueAtTime(0, T1 + .05);
  let K = createEpicSound(M.ctx, { seed: 77, master: gate }); const far = M.ctx.createBiquadFilter(); far.type = 'lowpass'; far.frequency.value = 420; far.connect(K.music);
  const note = (t, to, what) => M.cues.push({ from: +t.toFixed(3), to: +Math.min(M.dur, to).toFixed(3), what });
  const bars = (t0, t1, len, chords, f) => { let i = 0; for (let t = t0; t < t1 - 1e-3; t += len, i++) f(t, Math.min(len, t1 - t), chords[i % chords.length], i); };
  // QUIET (about 12 dB under the run): one war drum far away, a low string, a few plucked notes over the home at peace
  { const [a, b] = act('quiet'); K.strings(a + .2, b - a - 1.2, ['D2', 'A2'], { gain: .017, a: 2.4, r: .8, bright: .5 });
    for (const s of ALL.filter(x => x.act === 'quiet')) { K.warDrum(s.at, { gain: .34, pitch: .82, out: far }); note(s.at, s.at + .4, 'a war drum far away'); }
    [['D4', 0], ['F4', .5], ['A4', 1], ['G4', 1.5]].forEach(([n, d]) => { K.pluck(at('home') + .25 + d, n, { gain: .058, len: 1.8, bright: .5 }); }); note(at('home') + .25, end('home'), 'plucked strings');
    K.strings(at('eyes') + .2, 2.0, ['D2', 'Eb2'], { gain: .029, a: 1.4, r: .25, bright: .7, trem: 9 }); note(at('eyes'), end('eyes'), 'low strings, close together'); }
  // the cards: one stroke each, then the air of the hall
  for (const c of ['card1', 'card2']) { K.warDrum(at(c), { gain: .55, pitch: .8 }); K.timpani(at(c), 'D2', { gain: .3 }); note(at(c), at(c) + .6, 'one stroke'); }
  K.timpani(end('card2') - .5, 'A1', { gain: .30, roll: .5 }); K.fieldDrum(end('black1') - .125, { gain: .05 }); K.fieldDrum(end('black1') - .25, { gain: .03 });
  // DROP: a stroke on every beat, the low strings in eighths, two horns over them
  { const [a, b] = act('drop'), OST = ['D2', 'D2', 'F2', 'D2', 'D2', 'A2', 'G2', 'F2'];
    for (let t = a, i = 0; t < b - 1e-3; t += BEAT, i++) { K.warDrum(t, { gain: i % 4 ? .40 : .60, pitch: i % 4 ? .95 : .82 }); if (i % 4 === 0) K.timpani(t, 'D2', { gain: .35 }); K.warDrum(t + .25, { gain: .16, pitch: 1.15, p: .3 }); if (i % 4 === 3) K.warDrum(t + .375, { gain: .2, pitch: 1.1, p: -.3 }); note(t, t + .4, 'war drums'); }
    for (let t = a, i = 0; t < b - 1e-3; t += .25, i++) { K.spiccato(t, OST[i % 8], { gain: .055, len: .16, p: -.2 }); K.spiccato(t, OST[i % 8].replace('2', '3'), { gain: .022, len: .14, p: .25 }); }
    bars(a, b, 2, [DM, BB, CC, DM], (t, l, c) => { K.strings(t, l - .1, c, { gain: .014, a: .12, r: .3, bright: .8 }); K.horn(t, l - .3, c.slice(1, 3), { gain: .030, a: .14, r: .3, bright: 1.1 }); note(t, t + l, 'low strings and horns'); }); }
  // RUN: twice as fast: sixteenths, field drums, a horn line that climbs, the choir for the second half, a roll into the last blow
  { const [a, b] = act('run'), half = a + Math.round((b - a) / 2 / 2) * 2, OST = ['D2', 'D2', 'D3', 'D2', 'F2', 'D2', 'D3', 'E2'];
    for (let t = a, i = 0; t < b - 1e-3; t += BEAT, i++) { const k = (t - a) / (b - a); K.warDrum(t, { gain: (i % 2 ? .42 : .62) + .15 * k, pitch: i % 2 ? .95 : .8 }); K.warDrum(t + .25, { gain: .24 + .12 * k, pitch: 1.1, p: i % 2 ? .35 : -.35 }); if (i % 2) K.warDrum(t + .375, { gain: .22, pitch: 1.2, p: .2 });
      if (i % 2 === 0) K.timpani(t, i % 8 < 4 ? 'D2' : 'A1', { gain: .4 }); note(t, t + .4, 'war drums'); }
    for (let t = a, i = 0; t < b - 1e-3; t += .125, i++) { const k = (t - a) / (b - a); K.spiccato(t, OST[i % 8], { gain: (i % 4 ? .042 : .062) * (1 + .3 * k), len: .1, p: -.2 }); if (t >= half) K.spiccato(t, OST[i % 8].replace('3', '4').replace('2', '3'), { gain: .028, len: .09, p: .25 }); if (i % 2 === 0 || i % 8 === 7) K.fieldDrum(t, { gain: (i % 4 ? .025 : .045) * (1 + k), p: .15 }); }
    bars(a, b, 2, [DM, BB, FF, CC, DM, GM, AA], (t, l, c, i) => { const k = (t - a) / (b - a); K.strings(t, l - .06, c, { gain: .017 * (1 + .5 * k), a: .08, r: .2, bright: 1.0 + .3 * k }); K.horn(t, l - .2, [['D3', 'A3'], ['D3', 'Bb3'], ['F3', 'C4'], ['E3', 'C4'], ['F3', 'D4'], ['G3', 'D4'], ['A3', 'E4']][i % 7], { gain: .036 * (1 + .3 * k), a: .1, r: .2, bright: 1.2 });
      if (t >= half) K.choir(t, l - .1, c.slice(1, 4).map(n => n.replace('3', '4').replace('2', '3')), { gain: .020, a: .15, r: .3, vowel: 'a' }); note(t, t + l, 'strings, horns' + (t >= half ? ', choir' : '')); });
    K.timpani(b - 1.5, 'D2', { gain: .45, roll: 1.4 }); note(b - 1.5, b, 'a roll into the last blow'); }
  K = createEpicSound(M.ctx, { seed: 78, master: M.stems.music });
  // THE STOP: nothing but wind; under the second half of the decree one low string, then a second above it
  { const [, b] = act('stop'); K.strings(b - 3.4, 3.0, ['D2'], { gain: .012, a: 1.6, r: .8, bright: .5 }); K.strings(b - 1.6, 1.4, ['A2', 'D3'], { gain: .012, a: 1.2, r: .5, bright: .6 }); note(b - 3.4, b, 'one low string'); }
  // THE CLIMAX: the bow goes up in B flat, the sun catches it in C, the swords answer in D (the major: the day is won)
  { const [a, b] = act('climax'), p = at('ping'), s = at('swords');
    K.strings(a, p - a - .05, ['Bb1', 'F2', 'D3', 'Bb3'], { gain: .024, a: 1.2, r: .2, bright: 1 }); K.horn(a + .5, p - a - .7, ['Bb2', 'F3', 'D4'], { gain: .040, a: .8, r: .3, bright: 1.1 }); K.timpani(a, 'Bb1', { gain: .3 }); K.timpani(p - 1, 'C2', { gain: .35, roll: 1 });
    K.strings(p, s - p, ['C2', 'G2', 'E3', 'C4'], { gain: .024, a: .06, r: .3, bright: 1.1 }); K.warDrum(p, { gain: .5, pitch: .85 });
    K.strings(s, b - s - .05, ['D2', 'A2', 'F#3', 'A3', 'D4'], { gain: .025, a: .1, r: .2, bright: 1.2 }); K.horn(s, b - s - .2, ['D3', 'A3', 'D4', 'F#4'], { gain: .040, a: .12, r: .3, bright: 1.25 }); K.choir(s, b - s - .1, ['D4', 'F#4', 'A4'], { gain: .030, a: .3, r: .3, vowel: 'a' });
    for (let t = s, i = 0; t < b - 1e-3; t += BEAT, i++) { K.warDrum(t, { gain: i % 2 ? .45 : .62, pitch: .85 }); K.warDrum(t + .25, { gain: .25, pitch: 1.1, p: .3 }); if (i % 2 === 0) K.timpani(t, 'D2', { gain: .4 }); }
    note(a, p, 'B flat: strings and horns'); note(p, s, 'C'); note(s, b, 'D major: strings, horns, choir, war drums'); }
  // THE BURST: a stroke on every cut, louder and louder; then one last stroke on the black
  { const L = ALL.filter(x => x.act === 'burst'), a = L[0].at, b = end(L.at(-1).id);
    L.forEach((x, i) => { const k = i / (L.length - 1); K.warDrum(x.at, { gain: .42 + .35 * k, pitch: .9 + .2 * k }); K.timpani(x.at, i < 6 ? 'A1' : 'D2', { gain: .25 + .2 * k }); K.warDrum(x.at + .1, { gain: .15 + .2 * k, pitch: 1.2, p: i % 2 ? .4 : -.4 }); });
    K.strings(a, b - a - .03, ['A2', 'E3', 'A3', 'C#4', 'E4'], { gain: .022, a: 1.8, r: .05, bright: 1.4, trem: 13 }); K.horn(a, b - a - .05, ['A3', 'E4'], { gain: .040, a: 1.5, r: .06, bright: 1.3 }); K.choir(a, b - a - .05, ['A4', 'C#5'], { gain: .024, a: 1.8, r: .06, vowel: 'a' }); note(a, b, 'a stroke on every cut, the chord climbing');
    K.warDrum(b, { gain: .85, pitch: .75 }); K.timpani(b, 'D2', { gain: .55 }); note(b, b + .8, 'the last stroke, and the hall'); }
  // THE TITLE: one stroke and the chord it leaves
  { const t = at('title'); K.warDrum(t, { gain: .5, pitch: .78 }); K.timpani(t, 'D2', { gain: .35 }); K.strings(t, 2.6, ['D2', 'A2', 'D3', 'A3', 'F#4'], { gain: .012, a: .3, r: 1.4, bright: .7 }); K.horn(t, 2.2, ['D3', 'A3'], { gain: .018, a: .4, r: 1.2, bright: .8 }); note(t, t + 4.2, 'the title\u2019s chord'); }
};

/** The blows and the places, shot by shot (the frame of each blow is where it is seen). */
export function makeSound() {
  return [
    // the quiet
    fx(at('black0') + .1, 'sfx-c19-wind', at('home') - at('black0'), -12.5, 'wind over the snow', { offset: 3.0, fadeIn: .3 }),
    fx(at('snow') + .5, 'sfx-e3a-storm', 2.2, -19, 'snow blowing', { offset: 1.5, lp: 3000, fadeIn: .3 }),
    fx(at('beam') + .1, 'sfx-c15-creak', 1.8, -9, 'the beam creaks', { offset: 0 }),
    fx(at('eyes') - .3, 'sfx-e3-mist', 2.8, -11.5, 'mist on the river', { offset: .2, fadeIn: .3 }),
    fx(at('eyes') + .1, 'sfx-e3m-oars', 2.4, -9.5, 'oars', { offset: 0 }),
    fx(at('eyes') + 1.2, 'sfx-e3-dragon', 1.5, -9, 'the dragon breathes', { offset: .3, lp: 2400 }),
    { kind: 'MUSIC', recipe: 'trailerScore', meaningful: true, what: 'the trailer\u2019s score' },
    ...blows(),
    // the stop
    fx(T1 + .02, 'sfx-summit-wind', 11.5, -8, 'the wind on the bluff', { offset: 2.6, lp: 4200, fadeIn: .25 }),
    fx(at('title') + .1, 'sfx-c19-wind', 4.2, -20, 'the wind, alone, under the card', { offset: 1.0 }),
    fx(T1 + .15, 'sfx-c07-robe', 1.6, -17, 'the Envoy\u2019s robes in the wind', { offset: 2.0 }),
    fx(T1 + E1.RAISE - .1, 'sfx-c07-robe', 1.3, -12, 'Haldor\u2019s sleeve as the bow goes up', { offset: 3.0 }),
    fx(T1 + E1.PING - .068, 'sfx-e3b-ping', 1.6, -3, 'PING! the low sun on the gold buckle', { offset: 0 }),
    fx(T1 + E1.BEAT0 - .05, 'sfx-e3-ku-meat-sfx', act('burst')[0] - T1 - E1.BEAT0 + .05, -3, 'the swords beaten on the shields, round the ring', { offset: 5.0 }),
    ...[0, 1, 2, 3, 4, 5].map(k => fx(T1 + E1.BEAT0 + k * .275 - .06, k % 2 ? 'sfx-e3p-swordboard' : 'sfx-c15-shield', .5, -7 + k * .3, 'a board struck as the beat rolls round', { offset: k % 2 ? .115 : 0, pan: [-.4, .1, .4][k % 3] })),
    fx(at('ringA') - .1, 'sfx-e3-cheer', act('burst')[0] - at('ringA') + .1, -6, 'six armies answer', { offset: 10.0 }),
    fx(end('bOath') - .02, 'sfx-e3-buckle', 2.0, -5, 'a ring dying away in the black', { offset: .16 }),
  ];
}
/** the frame a shot's blow lands on (trailer.js) */
const H = id => { if (shot[id].hit === undefined) throw new Error('score: ' + id + ' has no hit frame'); return shot[id].hit; };
function blows() {
  const L = [], on = (id, take, gain, what, x) => L.push(hit(id, H(id), take, gain, what, x)), run = (id, take, gain, what, x = {}) => L.push(fx(at(id) - .06, take, shot[id].frames / FPS + .16, gain, what, x));
  // the drop: Yan
  run('chief', 'sfx-e3a-roar', -3, 'the Chief and his raiders roar', { offset: 2.0, len: 1.2 });
  on('gate', 'sfx-e3a-burst', -1, 'the gate bursts', { len: 1.4 }); on('gate', 'sfx-e3j-bashwood', -3, 'its boards break');
  run('draw', 'sfx-c15-creak', -9, 'the bow drawn', { offset: .3 });
  on('falls', 'sfx-e3m-bodyfall', -2, 'the champion falls', { len: 1.0 });
  run('dawn', 'sfx-ls16-horn', 0, 'the horn of Qi over the snow', { offset: 2.75, len: 1.6 });
  on('level', 'sfx-e3y-clang', -7, 'the sword comes level', { len: .7 });
  run('charge', 'sfx-e3y-gallop', -2, 'the hammer: Qi\u2019s riders', { offset: .2, len: 1.7 });
  on('clash', 'sfx-e3p-ridecut', -1, 'the riders meet', { len: 1.2 }); on('clash', 'sfx-e3-fall', -5, 'a man thrown from his horse', { len: 1.0 });
  // the run
  run('pour', 'sfx-e3y-charge', -4, 'the Horde pours in', { offset: 2.6, len: 1.0 });
  run('mother', 'sfx-e3h-cry', -7, 'cries', { offset: 1.05 });
  run('riders', 'sfx-e3k-gallop', -3, 'a rider in from the right', { offset: 3.1 }); on('riders', 'sfx-e3e-clash', -2, 'the sword comes down', { len: .8 });
  on('axe', 'sfx-e3j-axeboard', 0, 'the axe on the raised board', { len: .8 });
  run('order', 'sfx-e3a-roar', -4, 'Bors shouts', { offset: 2.6 });
  run('wings', 'sfx-e3r-wing', -1, 'the dragon opens its wings', { offset: 2.7 }); run('wings', 'sfx-e3m-dragonroar', -4, 'it roars', { offset: .2 });
  run('vira', 'sfx-e3m-staffcharge', -6, 'the staff', { offset: .6 });
  run('breath', 'sfx-e3m-blast', -1, 'the dragon\u2019s breath', { len: 1.1 });
  on('loose', 'sfx-e3q-loose', -2, 'Aaron looses', { len: .6 });
  on('lands', 'sfx-c15-arrows-land', 0, 'the arrows land', { len: .8 }); on('lands', 'sfx-e3p-swordboard', -3, 'on a board', { len: .5 });
  run('chuRun', 'sfx-e3-charge', -3, 'Chu charges', { offset: 2.3 });
  on('mallet', 'sfx-e3q-drumhit', 1, 'Galen\u2019s mallet on the drum', { len: .8 });
  on('saddle', 'sfx-e3p-ridecut', 0, 'the sword from the saddle', { len: .8 }); on('saddle', 'sfx-e3t-clang', -4, 'steel', { len: .7 });
  run('staff', 'sfx-e3m-bolt', -6, 'light gathers on the staff', { offset: .0, len: .5 });
  on('strike', 'sfx-e3m-blast', 1, 'the lightning strikes', { len: 1.4, lead: .06 });
  on('tossed', 'sfx-e3f-bash', -1, 'a man goes over the hoglin\u2019s tusks', { len: .8 }); run('tossed', 'sfx-e3r-hoglin', -6, 'the hoglin', { offset: .95 });
  run('rears', 'sfx-e3k-rear', -2, 'the horse rears before the dragon', { offset: 0 }); run('rears', 'sfx-e3m-dragonroar', -2, 'the dragon', { offset: .5 });
  run('fear', 'sfx-e3e-cryh', -7, 'Chu sees the wall coming', { offset: .65 });
  on('crash', 'sfx-c15-shield', -1, 'the wall hits', { len: .7 }); on('crash', 'sfx-e3f-parry', -4, 'steel', { len: .6 });
  run('tusk', 'sfx-e3s-hogline', -5, 'Tusker\u2019s men', { offset: 1.15 });
  on('smash', 'sfx-e3j-bashwood', 1, 'the axe through the board', { len: .8 }); on('smash', 'sfx-e3j-axeboard', -2, 'splinters', { len: .5 });
  run('sword', 'sfx-e3g-cheer', -6, 'the wedge behind Haldor', { offset: 1.4 });
  on('slam', 'sfx-e3-ram-boom', 3, 'the dragon comes down', { to: T1 + .07, fade: .06 }); on('slam', 'sfx-e3-fall', 1, 'the ground under it', { to: T1 + .07, fade: .06 }); on('slam', 'sfx-e3m-blast', 1, 'its breath driven out', { to: T1 + .07, fade: .06 });
  // the stop: the axe on the buckle, remembered: slow, and far off
  on('buckle', 'sfx-e3-buckle', -7, 'the axe on the gold buckle, slow and far away', { rate: .7, lp: 5200, len: 1.6 });
  // the burst: one blow to a cut
  const Q = { bHoglin: ['sfx-e3f-bash', -4], bWall: ['sfx-e3p-swordboard', -2], bSplit: ['sfx-e3j-axeboard', -3], bDragon: ['sfx-e3m-dragonroar', -3], bChief: ['sfx-e3e-cryr', -4], bKick: ['sfx-e3p-kick', -1], bEyes: ['sfx-e3m-blast', -5], bRear: ['sfx-e3k-rear', -4], bGate: ['sfx-e3j-steelblock', -5], bLeap: ['sfx-e3j-bashwood', -3], bPass: ['sfx-e3f-parry', -4], bOath: ['sfx-e3y-clang', -2] };
  for (const [id, [take, g]] of Object.entries(Q)) L.push(hit(id, 1, take, g, 'the burst: ' + id, { len: .34, lead: .05, fade: .06 }));
  return L;
}

export const MIX = { levels: { voice: 3, story: 0, amb: -10, music: -12, master: 0 }, duck: { amb: -3, music: -5 }, ceil: -1.5 };
export const SOUND = makeSound();
const addInto = (out, src) => { for (let c = 0; c < out.numberOfChannels; c++) { const o = out.getChannelData(c), s = src.getChannelData(Math.min(c, src.numberOfChannels - 1)); for (let i = 0; i < s.length && i < o.length; i++) o[i] += s[i]; } };
/** The mix of the whole trailer, cut to clip `part`'s own frames (0 or 1): both pages make the same samples, so the seam is exact. */
let whole = null;      // (the full mix, kept: the export asks for it twice)
export async function trailerMix(part, opts = {}) {
  const plain = !opts.only; if (plain && whole) return whole;
  const cues = opts.only && !opts.only.includes('music') ? SOUND.filter(s => s.kind !== 'MUSIC') : SOUND;      // (a stem without music does not play the score for nothing)
  const lines = LINES1.map(l => ({ ...l, start: l.start + T1 })), all = await mixClip({ frames: F0 + F1, fps: FPS, lines, sound: cues, seed: 100, ...MIX, ...opts });
  if (!opts.only || opts.only.includes('story')) addInto(all.buffer, (await studioLogoSoundtrack(EDIT0[0].frames / FPS)).buffer);
  const i0 = part ? Math.round(T1 * SR) : 0, n = Math.round((part ? F1 : F0) / FPS * SR), buffer = new AudioBuffer({ numberOfChannels: all.buffer.numberOfChannels, length: n, sampleRate: SR });
  let peak = 0; for (let c = 0; c < buffer.numberOfChannels; c++) for (const v of all.buffer.getChannelData(c)) peak = Math.max(peak, Math.abs(v)); const g = !opts.only && peak > .89 ? .89 / peak : 1;      // (one gain for the whole trailer)
  for (let c = 0; c < buffer.numberOfChannels; c++) { const s = all.buffer.getChannelData(c), d = buffer.getChannelData(c); for (let i = 0; i < n; i++) d[i] = s[i0 + i] * g; }
  const a = part ? T1 : 0, b = a + n / SR, heard = all.report.cues.filter(q => q.to > a && q.from < b).map(q => ({ ...q, from: Math.max(0, q.from - a), to: Math.min(b, q.to) - a }));
  const out = { ...all, buffer, report: { ...all.report, cues: heard, length: n, seconds: n / SR } }; if (plain) whole = out; return out;
}
