// The game's music, from when it plays (musicDirector.js) through how it is played (musicPlayer.js) and the player's
// own files (musicLibrary.js) to the pause-menu buttons (gameMusic.js). Web Audio is a fake that records what was
// scheduled, so the tests read what a listener would hear: when a piece starts, that every note sounds once, at its
// time, through the game's volume, and that it fades away when it should.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MusicDirector, MUSIC_TIMING, moodFor } from '../src/music/musicDirector.js';
import { MusicPlayer, LOOKAHEAD, MUSIC_LEVEL } from '../src/music/musicPlayer.js';
import { MusicLibrary, memoryStore, indexedDbStore, isMusicFile, trackTitle } from '../src/music/musicLibrary.js';
import { GameMusic, MUSIC_STORAGE_KEY } from '../src/music/gameMusic.js';
import { composePiece, seededRandom } from '../src/music/composer.js';

// ---------- a recording Web Audio ----------
class FakeParam {
  constructor(value = 1) { this.value = value; this.events = []; }
  setValueAtTime(v, t) { this.events.push(['set', v, t]); this.value = v; }
  linearRampToValueAtTime(v, t) { this.events.push(['ramp', v, t]); }
  setTargetAtTime(v, t, c) { this.events.push(['target', v, t, c]); }
  cancelScheduledValues(t) { this.events.push(['cancel', t]); }
}
class FakeNode {
  constructor(ctx, kind) { Object.assign(this, { ctx, kind, outputs: [] }); this.gain = new FakeParam(); this.frequency = new FakeParam(440); this.detune = new FakeParam(0); }
  connect(node) { this.outputs.push(node); return node; }
  disconnect() { this.outputs = []; this.disconnected = true; }
  /** Whether sound from this node reaches `target`. */
  reaches(target, seen = new Set()) {
    if (this === target) return true;
    if (seen.has(this)) return false;
    seen.add(this);
    return this.outputs.some(n => n.reaches(target, seen));
  }
}
class FakeSource extends FakeNode {
  start(t) { this.startAt = t; this.ctx.started.push(this); }
  stop(t) { (this.stops ??= []).push(t); }
}
class FakeContext {
  constructor() { this.currentTime = 0; this.sampleRate = 4000; this.destination = new FakeNode(this, 'destination'); this.started = []; this.decoded = []; }
  createGain() { return new FakeNode(this, 'gain'); }
  createBiquadFilter() { return new FakeNode(this, 'filter'); }
  createConvolver() { return new FakeNode(this, 'convolver'); }
  createOscillator() { return new FakeSource(this, 'oscillator'); }
  createBufferSource() { return new FakeSource(this, 'buffer'); }
  createBuffer(channels, length, rate) { const data = Array.from({ length: channels }, () => new Float32Array(length)); return { duration: length / rate, getChannelData: i => data[i] }; }
  async decodeAudioData(bytes) { this.decoded.push(bytes.byteLength); return { duration: 42, bytes: bytes.byteLength }; }
}
const fakeAudio = () => { const ctx = new FakeContext(); const output = new FakeNode(ctx, 'master'); output.connect(ctx.destination); return { ctx, output }; };

/** Run the player's clock forward, pumping as a frame loop would. */
function run(player, ctx, seconds, step = 0.05) {
  const end = ctx.currentTime + seconds;
  while (ctx.currentTime < end - 1e-9) { ctx.currentTime = +(ctx.currentTime + step).toFixed(6); player.pump(); }
}

/** Oscillators a composed note makes: the piano's partials under 9 kHz, or the pad's two. */
const partialsOf = n => (n.voice === 'pad' ? 2 : [1, 2, 3, 4.02, 5.03].filter(r => 440 * 2 ** ((n.midi - 69) / 12) * r <= 9000).length);

// ---------- when music plays ----------
function director(seed = 9) { return new MusicDirector({ random: seededRandom(seed) }); }
const IN_WORLD = { inWorld: true, enabled: true, mood: 'overworld', playing: false };

/** Step a director by `dt` until it asks for something or `limit` seconds pass. Returns [seconds, actions]. */
function until(d, state, limit, dt = 0.25) {
  for (let t = 0; t <= limit; t += dt) {
    const actions = d.update(dt, state);
    if (actions.length) return [t + dt, actions];
  }
  return [Infinity, []];
}

test('the first piece starts a few seconds after the player enters a world', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const d = director(seed);
    const [at, [action]] = until(d, IN_WORLD, 30);
    assert.ok(at >= MUSIC_TIMING.firstDelay[0] && at <= MUSIC_TIMING.firstDelay[1] + 0.25, `first piece at ${at}s`);
    assert.equal(action.type, 'play');
    assert.equal(action.mood, 'overworld');
    assert.ok(Number.isInteger(action.seed));
  }
  // on the title screen, nothing
  assert.deepEqual(until(director(), { ...IN_WORLD, inWorld: false }, 60), [Infinity, []]);
});

test('one piece at a time, then a quiet minute or more before the next', () => {
  const d = director(11);
  until(d, IN_WORLD, 30);
  assert.deepEqual(until(d, { ...IN_WORLD, playing: true }, 300), [Infinity, []], 'nothing while a piece plays');
  const [gap, [next]] = until(d, IN_WORLD, 400);
  assert.ok(gap >= MUSIC_TIMING.gap[0] && gap <= MUSIC_TIMING.gap[1] + 0.5, `the next piece came after ${gap}s`);
  assert.equal(next.type, 'play');
});

test('switching music off fades it out and keeps it quiet; on again, it comes back soon', () => {
  const d = director(12);
  until(d, IN_WORLD, 30);
  assert.deepEqual(d.update(0.1, { ...IN_WORLD, enabled: false, playing: true }), [{ type: 'stop', fade: MUSIC_TIMING.fadeOnSwitchOff }]);
  assert.deepEqual(until(d, { ...IN_WORLD, enabled: false }, 600), [Infinity, []]);
  const [at] = until(d, IN_WORLD, 30);
  assert.ok(at <= MUSIC_TIMING.firstDelay[1] + 0.25);
});

test('leaving the world fades the music out; entering again starts it on arrival', () => {
  const d = director(13);
  until(d, IN_WORLD, 30);
  assert.deepEqual(d.update(0.1, { ...IN_WORLD, inWorld: false, playing: true }), [{ type: 'stop', fade: MUSIC_TIMING.fadeOnLeave }]);
  const [at] = until(d, IN_WORLD, 30);
  assert.ok(at <= MUSIC_TIMING.firstDelay[1] + 0.25, 'not the long gap: the player has just arrived');
});

test('going through a portal fades the piece out and the new place\'s music follows', () => {
  const d = director(14);
  until(d, IN_WORLD, 30);
  const nether = { ...IN_WORLD, mood: 'nether' };
  assert.deepEqual(d.update(0.1, { ...nether, playing: true }), [{ type: 'stop', fade: MUSIC_TIMING.fadeOnMoodChange }]);
  const [at, [play]] = until(d, nether, 30);
  assert.ok(at >= MUSIC_TIMING.moodChangeDelay[0] && at <= MUSIC_TIMING.moodChangeDelay[1] + 0.25, `${at}s`);
  assert.equal(play.mood, 'nether');
  assert.equal(moodFor({ dimension: 'nether' }), 'nether');
  assert.equal(moodFor({ dimension: 'the_end' }), 'end');
  assert.equal(moodFor({ dimension: 'overworld', gamemode: 'creative' }), 'creative');
  assert.equal(moodFor({ dimension: 'overworld', gamemode: 'survival' }), 'overworld');
  assert.equal(moodFor(), 'overworld');
});

test('the player\'s own tracks play instead, each once before any repeats, never twice in a row', () => {
  const d = director(15);
  const order = [];
  for (let i = 0; i < 25; i++) {
    const [, [play]] = until(d, { ...IN_WORLD, ownTracks: 5 }, 400);
    assert.equal(play.seed, undefined);
    order.push(play.track);
    d.update(0.1, { ...IN_WORLD, ownTracks: 5, playing: true }); // it plays, then ends
  }
  for (let round = 0; round < 5; round++) assert.deepEqual(order.slice(round * 5, round * 5 + 5).sort(), [0, 1, 2, 3, 4], `round ${round}: ${order}`);
  for (let i = 1; i < order.length; i++) assert.notEqual(order[i], order[i - 1], `track ${order[i]} twice in a row`);
  // fewer tracks than the bag held (some were forgotten): only tracks that exist are asked for
  const [, [play]] = until(d, { ...IN_WORLD, ownTracks: 2 }, 400);
  assert.ok(play.track < 2);
});

// ---------- how it is played ----------
test('a piece is played note by note: each note once, at its time, never far ahead', () => {
  const audio = fakeAudio();
  const player = new MusicPlayer(() => audio);
  const piece = composePiece(77, 'overworld');
  assert.equal(player.playPiece(piece), true);
  assert.equal(player.playing, true);
  assert.equal(player.kind, 'composed');
  const start = player.current.start;
  // at the start only the first notes are scheduled
  assert.ok(audio.ctx.started.every(s => s.startAt <= start + LOOKAHEAD + 0.01));
  let mostLive = 0;
  const end = start + piece.duration + 1;
  while (audio.ctx.currentTime < end) {
    audio.ctx.currentTime = +(audio.ctx.currentTime + 0.05).toFixed(6);
    player.pump();
    const now = audio.ctx.currentTime;
    assert.ok(audio.ctx.started.every(s => s.startAt <= now + LOOKAHEAD + 0.01), 'nothing is scheduled beyond the lookahead');
    mostLive = Math.max(mostLive, audio.ctx.started.filter(s => s.startAt <= now && s.stops.at(-1) > now).length);
  }
  const expected = piece.notes.reduce((sum, n) => sum + partialsOf(n), 0);
  assert.equal(audio.ctx.started.length, expected, 'every note sounded, once');
  const starts = new Set(audio.ctx.started.map(s => s.startAt.toFixed(4)));
  for (const n of piece.notes) assert.ok(starts.has((start + n.t).toFixed(4)), `the note at ${n.t}s was not on time`);
  assert.ok(mostLive < 160, `${mostLive} oscillators at once`);
  assert.equal(player.playing, false, 'the piece ends by itself');
});

test('the music goes through the game\'s volume, softly, and through a room', () => {
  const audio = fakeAudio();
  const player = new MusicPlayer(() => audio);
  player.playPiece(composePiece(5, 'nether'));
  run(player, audio.ctx, 3);
  assert.ok(audio.ctx.started.length > 0);
  assert.ok(audio.ctx.started.every(s => s.reaches(audio.output)), 'every voice reaches the master volume');
  const bus = player.current.bus;
  assert.deepEqual(bus.gain.events.find(e => e[0] === 'ramp'), ['ramp', MUSIC_LEVEL, bus.gain.events[0][2] + 0.05]);
  assert.ok(player.current.nodes.some(n => n.kind === 'convolver'), 'a reverb room');
});

test('stopping fades the piece away and schedules nothing more', () => {
  const audio = fakeAudio();
  const player = new MusicPlayer(() => audio);
  player.playPiece(composePiece(6, 'overworld'));
  run(player, audio.ctx, 10);
  const bus = player.current.bus;
  const before = audio.ctx.started.length;
  const now = audio.ctx.currentTime;
  player.stop(3);
  assert.equal(player.playing, false);
  assert.deepEqual(bus.gain.events.at(-1), ['ramp', 0.0001, now + 3]);
  // in Web Audio a source's last stop() is the one that counts
  assert.ok(audio.ctx.started.every(s => s.stops.at(-1) <= now + 3.05 + 1e-9), 'every voice is silent by the end of the fade');
  run(player, audio.ctx, 20);
  assert.equal(audio.ctx.started.length, before, 'no note after the stop');
  assert.ok(player.current === null);
});

test('one of the player\'s own tracks fades in, plays to its end, and then the music is free again', () => {
  const audio = fakeAudio();
  const player = new MusicPlayer(() => audio);
  assert.equal(player.playBuffer({ duration: 30 }, { title: 'Sweden' }), true);
  assert.equal(player.kind, 'file');
  const [source] = audio.ctx.started;
  assert.equal(source.kind, 'buffer');
  assert.ok(source.reaches(audio.output));
  assert.deepEqual(player.current.bus.gain.events.find(e => e[0] === 'ramp')[1], MUSIC_LEVEL);
  assert.ok(player.current.bus.gain.events.find(e => e[0] === 'ramp')[2] >= 2, 'faded in over two seconds');
  source.onended();
  assert.equal(player.playing, false);
});

test('without an audio context nothing plays and nothing breaks', () => {
  const player = new MusicPlayer(() => null);
  assert.equal(player.playPiece(composePiece(1)), false);
  assert.equal(player.playBuffer({ duration: 3 }), false);
  player.pump();
  player.stop();
  assert.equal(player.playing, false);
});

// ---------- the player's own files ----------
const file = (name, type = 'audio/ogg', bytes = 16) => ({ name, type, arrayBuffer: async () => new ArrayBuffer(bytes) });

test('only music files are kept, under readable titles', () => {
  assert.equal(isMusicFile(file('sweden.ogg')), true);
  assert.equal(isMusicFile(file('wet_hands.mp3', '')), true, 'by its name when there is no type');
  assert.equal(isMusicFile(file('song.flac', 'application/octet-stream')), true);
  assert.equal(isMusicFile(file('notes.txt', 'text/plain')), false);
  assert.equal(isMusicFile(file('cover.png', 'image/png')), false);
  assert.equal(isMusicFile(file('readme', '')), false);
  assert.equal(isMusicFile(null), false);
  assert.equal(trackTitle('minecraft/sounds/music/game/sweden.ogg'), 'Sweden');
  assert.equal(trackTitle('03 - wet_hands.mp3'), 'Wet Hands');
  assert.equal(trackTitle('C:\\Music\\subwoofer-lullaby.ogg'), 'Subwoofer Lullaby');
});

test('picked files are kept for the next visit, and can be forgotten', async () => {
  const store = memoryStore();
  const lib = new MusicLibrary(store);
  await lib.load();
  assert.equal(lib.count, 0);
  assert.equal(await lib.replace([file('sweden.ogg'), file('notes.txt', 'text/plain'), file('mice_on_venus.mp3', 'audio/mpeg')]), 2);
  assert.deepEqual(lib.tracks.map(t => t.title), ['Sweden', 'Mice On Venus']);
  const later = new MusicLibrary(store);
  await later.load();
  assert.deepEqual(later.tracks.map(t => t.title), ['Sweden', 'Mice On Venus'], 'a new visit finds them');
  assert.equal(await later.replace([file('notes.txt', 'text/plain')]), 0);
  assert.equal(later.count, 2, 'picking no music keeps what was there');
  const ctx = new FakeContext();
  assert.equal((await later.decode(1, ctx)).duration, 42);
  assert.deepEqual(ctx.decoded, [16]);
  assert.equal(await later.decode(9, ctx), null);
  await later.clear();
  assert.equal(later.count, 0);
  const again = new MusicLibrary(store);
  await again.load();
  assert.equal(again.count, 0);
  // a browser without IndexedDB keeps them for the visit only
  const plain = indexedDbStore(undefined);
  await plain.replace([{ name: 'a.ogg', blob: {} }]);
  assert.equal((await plain.all()).length, 1);
});

// ---------- in the game ----------
function fakeGame(over = {}) {
  const audio = fakeAudio();
  const sounds = { ctx: null, masterGain: null, soundEnabled: true, ensureContext() { this.ctx = audio.ctx; this.masterGain = audio.output; } };
  return { audio, game: { sounds, worldReady: true, lifecycle: { phase: 'ready' }, currentDimension: 'overworld', player: { gamemode: 'survival' }, modRuntime: null, ...over } };
}
const storage = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), map: m }; };
/** A button as the pause menu has it. */
const button = () => { const names = new Set(); return { textContent: '', attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, classList: { add: c => names.add(c), remove: c => names.delete(c), contains: c => names.has(c) }, clicks: 0, click() { this.clicks++; } }; };
function tickFor(music, seconds, step = 50) { for (let ms = 0; ms <= seconds * 1000; ms += step) { music.tick((music.lastTick ?? 0) + step); music.player.current?.ctx && (music.player.current.ctx.currentTime += step / 1000); } }

test('in a world, the game\'s own music is heard within seconds of arriving', async () => {
  const { game, audio } = fakeGame();
  const music = new GameMusic(game, { storage: storage(), library: new MusicLibrary(memoryStore()), director: director(21) });
  await music.libraryReady;
  tickFor(music, 10);
  assert.equal(music.player.kind, 'composed');
  assert.equal(music.player.current.piece.mood, 'overworld');
  assert.ok(audio.ctx.started.length > 0 && audio.ctx.started.every(s => s.reaches(audio.output)));
});

test('no music on the title screen, while a world loads, in a mod\'s own game, or with sound off', async () => {
  for (const over of [{ worldReady: false }, { lifecycle: { phase: 'loading' } }, { modRuntime: { exclusiveSimulation: true } }]) {
    const { game } = fakeGame(over);
    const music = new GameMusic(game, { storage: storage(), library: new MusicLibrary(memoryStore()), director: director(22) });
    tickFor(music, 30);
    assert.equal(music.player.playing, false, JSON.stringify(over));
  }
  const { game } = fakeGame();
  game.sounds.soundEnabled = false;
  const music = new GameMusic(game, { storage: storage(), library: new MusicLibrary(memoryStore()), director: director(23) });
  tickFor(music, 30);
  assert.equal(music.player.playing, false, 'sound off is music off');
  // and a mod's game that starts while music plays fades it out
  const playing = fakeGame();
  const m2 = new GameMusic(playing.game, { storage: storage(), library: new MusicLibrary(memoryStore()), director: director(24) });
  tickFor(m2, 10);
  assert.equal(m2.player.playing, true);
  playing.game.modRuntime = { exclusiveSimulation: true };
  tickFor(m2, 1);
  assert.equal(m2.player.playing, false);
});

test('the Nether and the End play their own music', async () => {
  for (const [dimension, mood] of [['nether', 'nether'], ['the_end', 'end']]) {
    const { game } = fakeGame({ currentDimension: dimension });
    const music = new GameMusic(game, { storage: storage(), library: new MusicLibrary(memoryStore()), director: director(25) });
    tickFor(music, 10);
    assert.equal(music.player.current.piece.mood, mood);
  }
});

test('the Music button switches it off and on, and the choice is remembered', async () => {
  const { game } = fakeGame();
  const store = storage();
  const music = new GameMusic(game, { storage: store, library: new MusicLibrary(memoryStore()), director: director(26) });
  const toggle = button();
  music.bindButtons({ toggle });
  assert.equal(toggle.textContent, 'Music: ON');
  assert.equal(toggle.attrs['aria-pressed'], 'true');
  tickFor(music, 10);
  assert.equal(music.player.playing, true);
  toggle.onclick();
  assert.equal(toggle.textContent, 'Music: OFF');
  assert.equal(store.map.get(MUSIC_STORAGE_KEY), 'off');
  tickFor(music, 1);
  assert.equal(music.player.playing, false, 'it fades out at once');
  tickFor(music, 300);
  assert.equal(music.player.playing, false);
  const nextVisit = new GameMusic(fakeGame().game, { storage: store, library: new MusicLibrary(memoryStore()) });
  assert.equal(nextVisit.enabled, false, 'still off next time');
});

test('the player\'s own music files are picked from the pause menu and play in place of the game\'s', async () => {
  const { game, audio } = fakeGame();
  const music = new GameMusic(game, { storage: storage(), library: new MusicLibrary(memoryStore()), director: director(27) });
  await music.libraryReady;
  const files = button(), clear = button(), input = { ...button(), files: [], value: 'x' };
  music.bindButtons({ files, input, clear });
  assert.equal(files.textContent, '🎵 Add Your Own Music');
  assert.equal(clear.classList.contains('hidden'), true);
  tickFor(music, 10);
  assert.equal(music.player.kind, 'composed');

  files.onclick();
  assert.equal(input.clicks, 1, 'the button opens the file picker');
  input.files = [file('sweden.ogg'), file('cover.png', 'image/png'), file('wet_hands.ogg')];
  await input.onchange();
  assert.equal(files.textContent, '🎵 Your Music: 2 tracks');
  assert.equal(clear.classList.contains('hidden'), false);
  assert.equal(input.value, '', 'the same files can be picked again');
  assert.equal(music.player.playing, false, 'the game\'s piece makes way');

  tickFor(music, 10);
  await new Promise(resolve => setImmediate(resolve)); // the file decodes
  await new Promise(resolve => setImmediate(resolve));
  tickFor(music, 0.1);
  assert.equal(music.player.kind, 'file');
  assert.ok(['Sweden', 'Wet Hands'].includes(music.player.current.title));
  assert.deepEqual(audio.ctx.decoded, [16]);

  await clear.onclick();
  assert.equal(files.textContent, '🎵 Add Your Own Music');
  assert.equal(clear.classList.contains('hidden'), true);
  assert.equal(music.player.playing, false, 'the file stops');
  tickFor(music, 10);
  assert.equal(music.player.kind, 'composed', 'and the game\'s own music comes back');
});
