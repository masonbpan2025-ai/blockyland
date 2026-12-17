// The game's own music: calm piano pieces composed from a seed (src/music/composer.js). What a listener hears is
// checked on the notes: in the key, in a piano's range, slow and sparse, a few minutes long, settling on home.
import test from 'node:test';
import assert from 'node:assert/strict';
import { composePiece, MODES, MOODS, seededRandom } from '../src/music/composer.js';

const SEEDS = Array.from({ length: 40 }, (_, i) => 1000 + i * 7919);
const MOOD_NAMES = Object.keys(MOODS);

test('the same seed is the same piece; another seed is another piece', () => {
  assert.deepEqual(composePiece(42, 'overworld'), composePiece(42, 'overworld'));
  const pieces = SEEDS.map(s => JSON.stringify(composePiece(s, 'overworld').notes));
  assert.equal(new Set(pieces).size, pieces.length, 'every seed makes its own piece');
  // the random source itself is seeded
  const a = seededRandom(5), b = seededRandom(5);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
});

test('every note is in the piece\'s key and on a piano', () => {
  for (const mood of MOOD_NAMES) for (const seed of SEEDS) {
    const piece = composePiece(seed, mood);
    const allowed = new Set(MODES[piece.mode].map(s => (s + piece.root) % 12));
    for (const n of piece.notes) {
      assert.ok(allowed.has(n.midi % 12), `${mood} ${seed}: ${n.midi} is not in ${piece.mode} on ${piece.root}`);
      assert.ok(n.midi >= 28 && n.midi <= 96, `${mood} ${seed}: note ${n.midi} is off the keyboard`);
      assert.ok(n.vel > 0 && n.vel <= 1 && n.dur > 0 && n.t >= 0);
    }
  }
});

test('a piece is slow, a minute and a half to four minutes long, and leaves room between notes', () => {
  for (const mood of MOOD_NAMES) for (const seed of SEEDS) {
    const p = composePiece(seed, mood);
    assert.ok(p.bpm >= 48 && p.bpm <= 82, `${mood} ${seed}: ${p.bpm} bpm`);
    assert.ok(p.duration >= 60 && p.duration <= 240, `${mood} ${seed}: ${p.duration.toFixed(1)} s`);
    const onsetsPerSecond = p.notes.filter(n => n.voice === 'piano').length / p.duration;
    assert.ok(onsetsPerSecond < 4, `${mood} ${seed}: ${onsetsPerSecond.toFixed(2)} notes a second is busy`);
    // never a cluster: at most five notes struck within 60 ms of each other
    const piano = p.notes.filter(n => n.voice === 'piano');
    for (let i = 0; i < piano.length; i++) {
      const together = piano.filter(n => Math.abs(n.t - piano[i].t) < 0.06).length;
      assert.ok(together <= 5, `${mood} ${seed}: ${together} notes at ${piano[i].t}s`);
    }
    // the notes are in time order and all end before the piece does
    for (let i = 1; i < p.notes.length; i++) assert.ok(p.notes[i].t >= p.notes[i - 1].t - 0.03);
    assert.ok(p.notes.every(n => n.t + n.dur <= p.duration));
  }
});

test('the right hand sings: a melody that moves mostly by step, never leaping more than an octave', () => {
  for (const mood of MOOD_NAMES) for (const seed of SEEDS) {
    const melody = composePiece(seed, mood).notes.filter(n => n.hand === 'right');
    assert.ok(melody.length >= 8, `${mood} ${seed}: only ${melody.length} melody notes`);
    const leaps = melody.slice(1).map((n, i) => Math.abs(n.midi - melody[i].midi));
    assert.ok(Math.max(...leaps) <= 12, `${mood} ${seed}: a leap of ${Math.max(...leaps)}`);
    const steps = leaps.filter(l => l <= 4).length / leaps.length;
    assert.ok(steps >= 0.5, `${mood} ${seed}: only ${(steps * 100).toFixed(0)}% of moves are steps`);
    const { melody: [lo, hi] } = MOODS[mood];
    assert.ok(melody.every(n => n.midi >= lo && n.midi <= hi), `${mood} ${seed}: the melody leaves its register`);
  }
});

test('every piece ends on its home chord', () => {
  for (const mood of MOOD_NAMES) for (const seed of SEEDS) {
    const p = composePiece(seed, mood);
    const lastStart = Math.max(...p.notes.map(n => n.t));
    const final = p.notes.filter(n => n.t > lastStart - 1.2 && n.voice === 'piano');
    const lowest = final.reduce((a, b) => (b.midi < a.midi ? b : a));
    assert.equal(lowest.midi % 12, p.root, `${mood} ${seed}: the last bass note is not home`);
    const top = final.filter(n => n.hand === 'right').pop();
    assert.equal(top.midi % 12, p.root, `${mood} ${seed}: the melody does not end home`);
  }
});

test('the Nether sounds darker than the Overworld: minor, lower and slower', () => {
  const avg = list => list.reduce((a, b) => a + b, 0) / list.length;
  const over = SEEDS.map(s => composePiece(s, 'overworld')), nether = SEEDS.map(s => composePiece(s, 'nether'));
  const minorThird = p => MODES[p.mode][2] === 3;
  assert.ok(nether.every(minorThird), 'every Nether piece is minor');
  assert.ok(over.every(p => !minorThird(p)), 'every Overworld piece is major');
  assert.ok(avg(nether.flatMap(p => p.notes.map(n => n.midi))) < avg(over.flatMap(p => p.notes.map(n => n.midi))) - 5);
  assert.ok(avg(nether.map(p => p.bpm)) < avg(over.map(p => p.bpm)));
  assert.ok(nether.every(p => p.notes.some(n => n.voice === 'pad')), 'the Nether always has its pad');
  assert.equal(composePiece(3, 'nowhere').mood, 'overworld', 'an unknown place plays Overworld music');
});
