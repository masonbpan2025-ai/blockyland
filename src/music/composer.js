// Original calm piano pieces, composed from a seed: the game's own music.
//
// The game cannot ship Minecraft's soundtrack (it is C418's and Microsoft's), so it writes pieces in the same spirit:
// a slow tempo, a left hand that rolls the chords, a sparse right hand that leaves room, a lot of reverb, and an
// ending that settles on the home note. Every piece comes from a seed, so the same seed is the same piece and a new
// seed is a new one. A player who owns Minecraft can play its real music from their own files (musicLibrary.js).
//
// Pure: no Web Audio here. A piece is a list of notes ({ t, midi, dur, vel, voice }) that musicPlayer.js plays.

/** The scales, as semitones above the home note. */
export const MODES = Object.freeze({
  major: [0, 2, 4, 5, 7, 9, 11],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  aeolian: [0, 2, 3, 5, 7, 8, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
});

/**
 * Where the music is played sets its colour. Registers are MIDI note numbers (60 is middle C).
 * The Overworld is bright and open; creative a little lighter still; the Nether low, minor and slow, under a pad;
 * the End cold and still.
 */
export const MOODS = Object.freeze({
  overworld: { modes: ['major', 'lydian', 'mixolydian'], roots: [0, 2, 3, 5, 7, 8, 10], bass: [38, 57], melody: [62, 86], bpm: [60, 74], pad: 0.25, density: 0.42 },
  creative: { modes: ['major', 'lydian'], roots: [0, 2, 4, 5, 7, 9], bass: [41, 60], melody: [65, 89], bpm: [66, 80], pad: 0.15, density: 0.5 },
  nether: { modes: ['aeolian', 'phrygian', 'dorian'], roots: [0, 1, 2, 4, 5, 7], bass: [31, 50], melody: [53, 74], bpm: [50, 60], pad: 1, density: 0.3 },
  end: { modes: ['dorian', 'aeolian'], roots: [2, 4, 9, 11], bass: [33, 52], melody: [60, 81], bpm: [52, 62], pad: 0.8, density: 0.25 },
});

/** Calm progressions, as scale-degree indexes (0 is the home chord). */
const PROGRESSIONS = {
  bright: [[0, 4, 5, 3], [0, 2, 3, 0], [5, 3, 0, 4], [0, 3, 0, 4], [3, 4, 0, 0], [0, 5, 3, 4], [0, 3, 5, 4]],
  lydian: [[0, 1, 0, 1], [0, 1, 4, 0], [0, 1, 5, 1]],
  dark: [[0, 5, 2, 6], [0, 3, 0, 4], [0, 6, 5, 6], [0, 5, 3, 4], [0, 3, 6, 0]],
};

/** A small seeded random source (mulberry32): the same seed, the same piece. */
export function seededRandom(seed) {
  let a = (Number(seed) >>> 0) || 1;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const between = (rand, [lo, hi]) => lo + rand() * (hi - lo);
const pick = (rand, list) => list[Math.floor(rand() * list.length)];

/** A scale-degree index (any integer: 7 is the home note an octave up) as a MIDI note, around a base octave. */
function degreeToMidi(degree, rootMidi, scale) {
  const octave = Math.floor(degree / 7);
  return rootMidi + 12 * octave + scale[((degree % 7) + 7) % 7];
}

/** The lowest MIDI note of a pitch class at or above `floor`. */
function lowestAtOrAbove(pitchClass, floor) {
  return floor + (((pitchClass - floor) % 12) + 12) % 12;
}

/**
 * Compose a piece.
 * @param {number} seed any integer
 * @param {'overworld'|'creative'|'nether'|'end'} moodName
 * @returns {{ seed: number, mood: string, mode: string, root: number, bpm: number, beatsPerBar: number, bars: number,
 *   duration: number, notes: { t: number, midi: number, dur: number, vel: number, voice: 'piano'|'pad', hand: 'left'|'right' }[] }}
 */
export function composePiece(seed, moodName = 'overworld') {
  const mood = MOODS[moodName] ?? MOODS.overworld;
  const rand = seededRandom(seed);
  const modeName = pick(rand, mood.modes);
  const scale = MODES[modeName];
  const rootPc = pick(rand, mood.roots);
  const bpm = Math.round(between(rand, mood.bpm));
  const beatsPerBar = rand() < 0.55 ? 3 : 4;
  const beat = 60 / bpm, bar = beat * beatsPerBar, eighth = beat / 2;
  const family = modeName === 'lydian' ? 'lydian' : ['aeolian', 'phrygian', 'dorian'].includes(modeName) ? 'dark' : 'bright';
  const progA = pick(rand, PROGRESSIONS[family]);
  let progB = pick(rand, PROGRESSIONS[family]);
  if (progB === progA) progB = PROGRESSIONS[family][(PROGRESSIONS[family].indexOf(progA) + 1) % PROGRESSIONS[family].length];
  const chordBars = rand() < 0.5 ? 1 : 2; // how long each chord lasts
  const withPad = rand() < mood.pad;

  // The home note in the bass register, and the melody's home an octave or two above it.
  const bassRoot = lowestAtOrAbove(rootPc, mood.bass[0]);
  const melodyRoot = lowestAtOrAbove(rootPc, mood.melody[0]);

  // Sections: a bare intro, A, B (the other progression, the melody higher), A again varied, a settling outro.
  const sections = [
    { name: 'intro', bars: 2 * chordBars, prog: progA, melody: false, pattern: 'roll' },
    { name: 'A', bars: 4 * chordBars * (chordBars === 1 ? 2 : 1), prog: progA, melody: true, pattern: pick(rand, ['eighths', 'roll', 'half']) },
    { name: 'B', bars: 4 * chordBars * (chordBars === 1 ? 2 : 1), prog: progB, melody: rand() < 0.8, pattern: pick(rand, ['eighths', 'half']), lift: 2 },
    { name: 'A2', bars: 4 * chordBars * (chordBars === 1 ? 2 : 1), prog: progA, melody: true, pattern: pick(rand, ['eighths', 'roll']), vary: true },
    { name: 'outro', bars: 2, prog: [0], melody: false, pattern: 'roll' },
  ];

  const notes = [];
  const human = () => (rand() - 0.5) * 0.024; // a player's hand is never exactly on the grid
  const add = (t, midi, dur, vel, voice = 'piano', hand = 'left') => {
    notes.push({ t: Math.max(0, +(t + (voice === 'piano' ? human() : 0)).toFixed(4)), midi, dur: +dur.toFixed(3), vel: +Math.min(1, Math.max(0.05, vel)).toFixed(3), voice, hand });
  };

  // A two-bar motif in scale steps, kept for the whole piece so it is recognisable: rhythm positions in eighths.
  const motifSlots = beatsPerBar * 4; // eighths in two bars
  const motif = [];
  // a phrase stays within a sixth of where it starts, as a singer's would: a step that would leave turns back
  const MOTIF_LOW = -3, MOTIF_HIGH = 4;
  const bounded = (offset, step) => (offset + step > MOTIF_HIGH || offset + step < MOTIF_LOW ? -step : step);
  // Mostly steps: a motif with too many leaps is drawn again (a few tries, all from the seed).
  for (let attempt = 0; attempt < 12; attempt++) {
    motif.length = 0;
    let motifOffset = 0;
    for (let pos = 0; pos < motifSlots;) {
      if (rand() < mood.density || pos === 0) {
        const len = pick(rand, [1, 2, 2, 3, 4]);
        const step = pos === 0 ? 0 : bounded(motifOffset, pick(rand, [-2, -1, -1, -1, 1, 1, 1, 2, 0, 0, 3, -3]));
        motifOffset += step;
        motif.push({ pos, len: Math.min(len, motifSlots - pos), step });
        pos += len;
      } else pos += 1;
    }
    const moves = motif.slice(1);
    if (motif.length >= 3 && moves.filter(m => Math.abs(m.step) <= 1).length >= moves.length * 2 / 3) break;
  }

  let t = 0, barIndex = 0;
  let lastMelodyDegree = 7 + 2; // the third, an octave above the melody's home
  let lastMelodyMidi = null;
  for (const section of sections) {
    const sectionStart = t;
    for (let b = 0; b < section.bars; b++, barIndex++) {
      const barStart = sectionStart + b * bar;
      const chordDegree = section.prog[Math.floor(b / chordBars) % section.prog.length];
      // The chord: root, third, fifth (and a ninth for colour), as scale degrees.
      const chord = [chordDegree, chordDegree + 2, chordDegree + 4];
      const bassMidi = (() => { let m = degreeToMidi(chordDegree, bassRoot, scale); while (m > mood.bass[1] - 7) m -= 12; while (m < mood.bass[0]) m += 12; return m; })();
      const fifth = bassMidi + ((degreeToMidi(chordDegree + 4, bassRoot, scale) - degreeToMidi(chordDegree, bassRoot, scale)) % 12 + 12) % 12;
      const tenth = bassMidi + 12 + ((degreeToMidi(chordDegree + 2, bassRoot, scale) - degreeToMidi(chordDegree, bassRoot, scale)) % 12 + 12) % 12;
      const ninth = bassMidi + 12 + ((degreeToMidi(chordDegree + 1, bassRoot, scale) - degreeToMidi(chordDegree, bassRoot, scale)) % 12 + 12) % 12;
      const voicing = [bassMidi, fifth, tenth, rand() < 0.3 ? ninth : fifth + 12];
      const soft = section.name === 'intro' || section.name === 'outro' ? 0.75 : 1;
      const isLastBar = section.name === 'outro' && b === section.bars - 1;

      if (isLastBar) {
        // The ending: the home chord rolled from the bottom, left to ring.
        [bassMidi, fifth, tenth].forEach((m, k) => add(barStart + k * 0.11, m, bar * 1.6, 0.42 - k * 0.05, 'piano', 'left'));
        // the melody's last note: home, in the octave nearest where the melody was
        const homes = [0, 7, 14].map(d => degreeToMidi(d, melodyRoot, scale)).filter(m => m <= mood.melody[1]);
        const home = lastMelodyMidi == null ? homes[Math.min(1, homes.length - 1)] : homes.reduce((a, b) => (Math.abs(b - lastMelodyMidi) < Math.abs(a - lastMelodyMidi) ? b : a));
        add(barStart + 0.4, home, bar * 1.6, 0.36, 'piano', 'right');
      } else if (section.pattern === 'roll') {
        voicing.slice(0, 3).forEach((m, k) => add(barStart + k * eighth * 0.9, m, bar - k * eighth * 0.9, (0.38 - k * 0.04) * soft));
      } else if (section.pattern === 'half') {
        add(barStart, bassMidi, bar * 0.55, 0.4 * soft);
        add(barStart + beat * (beatsPerBar === 3 ? 1 : 2), tenth, bar * 0.5, 0.3 * soft);
        if (beatsPerBar === 4) add(barStart + beat * 3, fifth + 12 > mood.bass[1] + 12 ? fifth : fifth + 12, beat * 1.2, 0.24 * soft);
      } else {
        // eighths: root, fifth, tenth, and back, under the whole bar
        const order = beatsPerBar === 3 ? [0, 1, 2, 3, 2, 1] : [0, 1, 2, 3, 2, 1, 2, 1];
        order.forEach((v, k) => add(barStart + k * eighth, voicing[v], eighth * 1.8, (k === 0 ? 0.4 : 0.27) * soft));
      }

      if (withPad && !isLastBar && (b % chordBars === 0)) {
        const padLen = bar * chordBars;
        for (const d of chord) {
          let m = degreeToMidi(d, bassRoot, scale) + 12;
          while (m > 67) m -= 12;
          while (m < 48) m += 12;
          add(barStart, m, padLen * 0.98, 0.16, 'pad', 'left');
        }
      }

      // The right hand: the motif, once every two bars, anchored on the chord tone nearest the last note.
      if (section.melody && b % 2 === 0 && !(section.name === 'A2' && b === section.bars - 2 && rand() < 0.5)) {
        const lift = section.lift ?? 0;
        // the phrase's shape, as degrees relative to its first note (A2 varies a few steps)
        const rel = [];
        let offset = 0;
        for (const [k, m] of motif.entries()) {
          let step = m.step;
          if (section.vary && k > 0 && rand() < 0.35) step = pick(rand, [-1, 1, 2, -2]);
          step = bounded(offset, step);
          offset += step;
          rel.push(offset);
        }
        const fits = start => rel.every(r => { const m = degreeToMidi(start + r, melodyRoot, scale); return m >= mood.melody[0] && m <= mood.melody[1]; });
        // start on a chord tone (lifted in B) where the whole phrase fits the register, nearest the last note
        const candidates = [];
        for (let oct = -2; oct <= 3; oct++) for (const c of chord) candidates.push(c + 7 * oct + lift);
        const target = lastMelodyMidi ?? degreeToMidi(lastMelodyDegree, melodyRoot, scale);
        const distance = c => Math.abs(degreeToMidi(c, melodyRoot, scale) - target);
        const fitting = candidates.filter(fits);
        const anchor = (fitting.length ? fitting : candidates).reduce((best, c) => (distance(c) < distance(best) ? c : best));
        const phrase = motif.map((m, k) => ({ ...m, degree: anchor + rel[k] }));
        phrase.forEach((p, k) => {
          const last = k === phrase.length - 1;
          const dur = (last ? Math.max(p.len, 3) : p.len) * eighth * 1.05;
          add(barStart + p.pos * eighth, degreeToMidi(p.degree, melodyRoot, scale), dur, (k === 0 ? 0.42 : 0.33) + (rand() - 0.5) * 0.08, 'piano', 'right');
        });
        lastMelodyDegree = phrase[phrase.length - 1].degree;
        lastMelodyMidi = degreeToMidi(lastMelodyDegree, melodyRoot, scale);
      }
    }
    t = sectionStart + section.bars * bar;
  }

  notes.sort((a, b) => a.t - b.t || a.midi - b.midi);
  const lastEnd = Math.max(...notes.map(n => n.t + n.dur));
  return {
    seed: Number(seed) >>> 0,
    mood: MOODS[moodName] ? moodName : 'overworld',
    mode: modeName,
    root: rootPc,
    bpm,
    beatsPerBar,
    bars: barIndex,
    // the reverb's tail is part of the piece: the next one waits for it
    duration: +(lastEnd + 3).toFixed(3),
    notes,
  };
}
