import { E, END, S } from './timeline.js';

// Clip 11's sound. Round B-24 (2026-12-14): Qi's column on the road (the tramp, the drums, heavy horses with their bits and barding, banners; the riders' hooves as the low lens passes them); then the stone hall by
// day (room tone, a draught, the far host's tramp through the windows, the court's murmur), Lucian's boots and the breastplate's straps, the crowd shifting as Corin steps out; the wind on the wall over the far
// tramp; the storehouse (a chest, the loaves' crust, the silk lifted and handed, the captains' cloth as they bow); the street's murmur of the common people; the temple (the candles' flame, the offering set
// down, a robe as he bows his head, the hush); the vow's cloth; the farmers' quarrel murmured, the ruling's cloth, the loser's bow; the city gate's bar, its leaves, Lucian's horse blowing, thousands cheering.
// The takes are the episode's library (public/cinema-broken-e2/sfx/), none newly recorded. Never more than 3 s without a meaningful sound; no fade at a seam.
const room = (at, len) => Math.min(len, +(END - at - .03).toFixed(2));    // (a cue must end inside the clip: the joining rule)
const fx = (at, take, len, gain, what, extra = {}) => ({ kind: 'SFX', recipe: 'takeTone', at, take, len: room(at, len), gain, what, ...extra });
const M = { meaningful: true };
export function makeSound() {
  return [
    // ---- the march (0-6.0)
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: 0, to: S.buckle, take: 'sfx-c19-wind', gain: -24, lp: 1800, what: 'Wind over Luvale\'s plain, then through the tall windows', meaningful: true },
    fx(0, 'sfx-c15r10-march1', S.palace + .4, -7, 'Qi\'s column tramps along the highway', M),
    fx(0, 'sfx-ls12-host', S.palace + .3, -12, 'Heavy horses blowing, bits and barding, banners', M),
    fx(.2, 'sfx-c15r10-wardrums', S.palace + .2, -19, 'Qi\'s war drums keep the step', M),
    fx(.6, 'sfx-banners', S.palace - .2, -17, 'Banners snapping over the ranks', M),
    fx(E.DOWN - .2, 'sfx-c20-hooves', 3.4, -11, 'The flank riders\' hooves as the lens comes down to the road', M),
    fx(E.CALL + .3, 'sfx-ls13-roar', 1.3, -20, 'The first ranks answer the captain\'s call', { ...M, lp: 2600 }),
    // ---- the hall (the window, the strut, Corin steps out)
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.host, to: END, take: 'sfx-c20-hall', gain: -27, lp: 2600, what: 'A stone hall by day' },
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.host, to: S.wall, take: 'sfx-court-murmur', gain: -30, lp: 2200, what: 'The court waits, murmuring', meaningful: true },
    fx(S.palace, 'sfx-c15r10-march2', S.buckle + 1.1 - S.palace, -16, 'Qi\'s host tramps far down the road behind the lens, then beyond the walls', { ...M, lp: 2400 }),
    fx(S.palace + .1, 'sfx-c15r10-wardrums', S.buckle + .9 - S.palace, -22, 'Distant drums', M),
    fx(E.WALK + .05, 'sfx-c16-boots', 5.4, -9, 'Lucian\'s boots on the stone', M),
    fx(E.WALK + .4, 'sfx-cloth-squeaks', 1.4, -8, 'The breastplate\'s straps pulled tight', M),
    fx(E.WALK + 1.5, 'sfx-c16-steel', .8, -17, 'The buckle clinks home', M),
    fx(E.WALK + 1.8, 'sfx-cloth-squeaks', 1.2, -9, 'The second strap', M),
    fx(E.OUT + .1, 'sfx-c07-steps', 2.6, -13, 'Corin steps out of the crowd', M),
    fx(E.OUT + .3, 'sfx-cloth-squeaks', 1.6, -15, 'The crowd shifts, murmuring', M),
    fx(E.STOP - .3, 'sfx-hall-hush', 2.8, -13, 'The hall goes quiet', M),
    // ---- co-ask: the host against Luvale's few on the wall, then the hall
    fx(S.wall, 'sfx-c19-wind', 3.3, -14, 'Wind on the wall-walk', M),
    fx(S.wall, 'sfx-c15r10-march1', 3.3, -17, 'The host\'s tramp, far down the road', { ...M, lp: 2000 }),
    fx(S.wall + .4, 'sfx-banners', 2.8, -24, 'Banners, a far flutter', { ...M, lp: 2000 }),
    fx(S.ca2 - .3, 'sfx-court-whisper', 2.6, -24, 'A whisper in the crowd', M),
    // ---- lu-answer1: the storehouse
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.store1, to: S.people, take: 'sfx-c18-lamp', gain: -26, lp: 3000, what: 'Lanterns burning in the storehouse', meaningful: true },
    fx(S.store1, 'sfx-c17-chest', 1.6, -21, 'A chest lid in the storehouse', M),
    fx(E.PICK1 + .55, 'sfx-c20-crunch', .9, -19, 'The loaf\'s crust in his hand', M),
    fx(E.PICK1 + 1.55, 'sfx-silk-swish', .9, -16, 'The loaf handed over', M),
    fx(E.PICK1 + 2.2, 'sfx-cloth-squeaks', 1.1, -15, 'The captain bows', M),
    fx(E.PICK2 + .5, 'sfx-silk-rustle', 1.8, -11, 'The folded silk lifted', M),
    fx(E.PICK2 + 1.5, 'sfx-silk-swish', .9, -14, 'The silk handed over', M),
    fx(E.PICK2 + 2.25, 'sfx-ls15-cloth', 1.0, -15, 'The second captain bows', M),
    // ---- co-shake1: the common people, empty-handed; then Corin's shake
    fx(S.people, 'sfx-avenue-bustle', 3.0, -17, 'The street outside', M),
    fx(S.people + .2, 'sfx-court-whisper-2', 2.8, -18, 'The common people murmur', M),
    fx(E.SHAKE1 - .2, 'sfx-hall-hush-2', 2.6, -15, 'A held breath', M),
    // ---- lu-answer2: the temple, then the vow
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.temple, to: S.l2, take: 'sfx-c16-brazier', gain: -22, lp: 2600, what: 'The candles\' flame in the still temple', meaningful: true },
    fx(S.temple, 'sfx-hall-hush', 1.8, -19, 'The temple\'s hush', M),
    fx(E.PUT + .45, 'sfx-chest-drop', .8, -21, 'The offering set on the altar', M),
    fx(E.PRAY + .2, 'sfx-c07-robe', 1.3, -15, 'His sleeves as the hands meet', M),
    fx(E.PRAY + 1.3, 'sfx-court-whisper-3', 1.6, -27, 'A breath of prayer', M),
    fx(E.OATH + .1, 'sfx-silk-swish', 1.0, -11, 'Lucian\'s hand rises', M),
    fx(E.OATH + 2.2, 'sfx-cloth-squeaks', 1.2, -18, 'The crowd shifts', M),
    fx(E.S2 - .4, 'sfx-hall-hush', 2.6, -15, 'The hall holds still', M),
    // ---- lu-answer3: the hall of judgement
    fx(E.A3 + .05, 'sfx-court-whisper-2', 1.4, -14, 'The first farmer\'s complaint, murmured', M),
    fx(E.A3 + 1.4, 'sfx-court-whisper', 1.4, -14, 'The second answers him', M),
    fx(E.A3 + 2.7, 'sfx-court-whisper-3', 1.1, -15, 'And the first again', M),
    fx(E.LEAN, 'sfx-c07-robe', 1.2, -14, 'Lucian leans in', M),
    fx(E.POINT, 'sfx-silk-swish', .9, -12, 'The ruling: his arm out', M),
    fx(E.BOWF, 'sfx-cloth-squeaks', 1.3, -15, 'The other farmer bows', M),
    fx(E.BOWF + 1.4, 'sfx-hall-hush-2', 2.4, -17, 'Silence in the hall', M),
    // ---- co-nod: the gate, the horse, the cheer
    { kind: 'AMBIENCE', recipe: 'takeLoopTone', from: S.g1, to: S.n2, take: 'sfx-avenue-bustle', gain: -20, lp: 3200, what: 'The citizens gathering at the gate', meaningful: true },
    fx(S.g1 + .6, 'sfx-c12-snort', 2.0, -15, 'Lucian\'s horse blows', M),
    fx(E.BAR - .1, 'sfx-c07-gate-bar', 2.2, -3, 'The city gate\'s bar lifts', M),
    fx(E.BAR + 1.6, 'sfx-gate-open', 2.4, -7, 'The gate\'s leaves swing open', M),
    fx(E.GRIP - .1, 'sfx-c15r3-draw-sword', .9, -17, 'Leather and steel as his hand closes on the grip', M),
    fx(E.GRIP + 1.0, 'sfx-c07-walla', 1.0, -18, 'The crowd outside stirs', M),
    fx(E.CHEER, 'sfx-c19-cheer', 4.48, -4, 'Thousands of citizens cheer as one', M),
    fx(E.CHEER + .4, 'sfx-c07-cheer', 3.48, -6, 'The roar swells', M),
    fx(E.CHEER + 1.6, 'sfx-c15r3-cheer', 2.41, -7, 'And swells again', M),
    fx(E.CHEER + 2.5, 'sfx-ls12-blow', 1.2, -18, 'The horse tosses its head at the roar', M),
    { kind: 'MUSIC', recipe: 'strings', gain: -19, attack: .6, release: 1.4, bright: .45,
      chords: [[.1, E.CA - .3, ['E2', 'B2', 'G3']], [E.CA, 25.4, ['A2', 'E3', 'C4']], [E.CA + 25.6, 22.5, ['E2', 'B2', 'G3'], ['B3']], [E.NOD + 2.0, END - E.NOD - 2.05, ['C3', 'G3', 'E4'], ['G4']]] },
  ];
}
export const MIX = { levels: { voice: 0, story: -3, amb: -12, music: -12, master: -1.2 }, duck: { amb: -6, music: -8 }, ceil: -1.9 };
