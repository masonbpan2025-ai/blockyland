// The trailer's edit list (clips 0 and 1; NOTES B-21, 2026-12-21; the study: film/references/trailer-alex-steve-82D9gUs6v2I.md). One list for both clips, in order; every length is in frames at 30 fps,
// and the beat is 15 frames (0.5 s), so every cut of a run lands on it. `film`: footage, frames of a finished clip's own Theater bundle, drawn once by capture.mjs ({ clip, from: the second of that clip, rate | ramp, lens | cam }).
// `lens`: the source's own camera changed as the frame is drawn (capture.mjs aim(): zoom 1 to 1.25, roll and pan and tilt in degrees, dolly, truck and lift in metres, [from, to] over the shot; ease 'out': most of the way in the first frames, then
// nearly still, the study's rule 3). `cam`: a camera of the trailer's own. `live`: clip 1's own 3D picture. `hit`: the frame of the shot on which its blow lands (clip00/score.js puts its sound there).
// A source clip was rebuilt: run capture.mjs again, look at its shots again, then deliver.sh 0 and 1.
export const FPS = 30, BEAT = 15;
const film = (id, clip, from, frames, o = {}) => ({ id, kind: 'film', clip, from, frames, ...o });
export const EDIT0 = [
  { id: 'logo', kind: 'logo', see: 'the Blocky Studio logo', act: 'logo', frames: 120 },
  { id: 'black0', kind: 'black', see: 'black', act: 'logo', frames: 12 },
  // ---- QUIET: four slow shots
  film('snow', 2, .1, 75, { see: 'the keep at Yan in the snow before dawn, the raiders’ blocks drawn up before it', act: 'quiet', size: 'wide', lens: { zoom: [1, 1.06], ease: 'lin' } }),
  film('home', 12, 39.4, 75, { see: 'the rebuilt village at Stonehill in gold light, smoke from its roofs', act: 'quiet', size: 'wide' }),
  film('beam', 11, 37.55, 60, { see: 'the Duke himself under a beam too heavy for him; he looks round at Bors, who only stands there (the one smile)', act: 'quiet', size: 'medium' }),
  film('eyes', 13, 13.0, 75, { see: 'Chu’s dragon in the river mist, its eyes lit', act: 'quiet', size: 'beast', rate: .6, cam: { on: 'W.dragon.head', pos: [-10, 2.4, 3.4], pos1: [-5.6, 1.25, 1.95], look: [0, -.4, 0], look1: [0, -.05, 0], fov: 30, ease: 'both' }, fog: { color: '#6f8088', near: [6, 4], far: [17, 16] }, tint: '#7488a0',      // (a camera of the trailer's own: nothing in clip 13 is this close; the mist is the story's)
    glow: [-.25, .25].map(x => ({ on: 'W.dragon.head', at: [x, .206, .51], r: [34, 85], a: [.35, .95], rgb: '200,70,255' })) }),
  { id: 'card1', kind: 'card', see: 'All the realms. / 天下诸侯', act: 'card', frames: 30, en: 'All the realms.', zh: '天下诸侯' },
  { id: 'black1', kind: 'black', see: 'black: a held breath', act: 'card', frames: 15 },
  // ---- THE DROP: Yan, the enemy first, then the answer
  film('chief', 2, 10.45, 30, { see: 'the raider Chief throws his axe at the night sky and roars', act: 'drop', size: 'medium' }),
  film('gate', 2, 12.75, 15, { see: 'Yan’s gate bursts inward', act: 'drop', size: 'wide', hit: 2, gain: 1.15, lens: { zoom: [1.5, 1.35], tilt: 1.5 } }),
  film('aaron', 2, 44.7, 15, { see: 'Aaron’s face in the breach', act: 'drop', size: 'face', gain: 1.1, lens: { zoom: [1, 1.14], roll: [0, -4] } }),
  film('draw', 2, 20.95, 15, { see: 'his bow comes up, drawn', act: 'drop', size: 'face', gain: 1.2 }),
  film('falls', 2, 23.55, 15, { see: 'the raiders’ champion goes down, full of arrows', act: 'drop', size: 'medium', hit: 4 }),
  film('dawn', 3, 22.12, 30, { see: 'the answer, in daylight: Haldor on his golden horse before Qi’s line, his sword goes up and his men’s after it', match: 'the sword goes up here and falls level two shots on', act: 'drop', size: 'medium' }),
  film('haldor', 3, 20.4, 15, { see: 'Haldor’s face', act: 'drop', size: 'face', lens: { zoom: [1, 1.14], roll: [0, 4] } }),
  film('level', 4, 7.85, 15, { see: 'his sword falls level: charge', act: 'drop', size: 'medium', hit: 6, samples: 14 }),
  film('charge', 5, 7.6, 15, { see: 'the hammer: Qi’s riders at the gallop', act: 'drop', size: 'wide', lens: { zoom: [1.95, 1.6], pan: [2, 0], tilt: 1.2 } }),
  film('clash', 5, 10.6, 30, { see: 'the riders meet, a man leaves his saddle', act: 'drop', size: 'close', hit: 16, samples: 14 }),
  { id: 'card2', kind: 'card', see: 'One oath. / 一盟', act: 'card', frames: 30, en: 'One oath.', zh: '一盟' },
  // ---- THE RUN: Westmarch, the dragon, Reedford; three matches on motion (an arrow, a drumstick and a sword, a staff and the lightning)
  film('pour', 9, 33.6, 15, { see: 'the Horde pours through Westmarch’s gate', act: 'run', size: 'wide', shutter: .22 }),
  film('mother', 9, 46.9, 15, { see: 'a mother’s face, her people behind her', act: 'run', size: 'face', lens: { zoom: [1, 1.12], roll: [0, 4] } }),
  film('riders', 10, 8.52, 15, { see: 'Qi’s rider in from the right, the sword up and down through the line', act: 'run', size: 'medium', hit: 12, shutter: .3 }),
  film('axe', 10, 20.05, 15, { see: 'an axe falls on a raised board', act: 'run', size: 'medium', hit: 6 }),
  film('order', 10, 14.55, 15, { see: 'Bors shouting his order', act: 'run', size: 'face' }),
  film('wings', 15, 16.05, 30, { see: 'the dragon opens its wings over Chu’s line', act: 'run', size: 'beast', rate: .9 }),
  film('vira', 16, 19.6, 15, { see: 'Vira’s arm comes down: go', act: 'run', size: 'face' }),
  film('breath', 16, 18.3, 15, { see: 'the dragon’s breath falls on the coalition', match: 'Vira’s arm falls and the breath falls', act: 'run', size: 'beast' }),
  film('loose', 7, 8.55, 15, { see: 'Aaron looses at the lens, in the dark gate at Yan', act: 'run', size: 'medium', hit: 12, samples: 16 }),
  film('lands', 14, 3.62, 15, { see: 'the glowing arrows strike the boards at Reedford', match: 'the arrow loosed at Yan lands at Reedford', act: 'run', size: 'medium', hit: 6 }),
  film('chuRun', 15, 5.1, 15, { see: 'a Chu swordsman runs into the lens', act: 'run', size: 'face' }),
  film('mallet', 17, 14.35, 15, { see: 'Galen’s mallet falls on the great drum', act: 'run', size: 'close', hit: 8 }),
  film('saddle', 19, 2.0, 15, { see: 'a sword falls from the saddle', match: 'the falling mallet becomes the falling sword', act: 'run', size: 'medium', hit: 4 }),
  film('staff', 14, 6.57, 15, { see: 'Vira’s staff goes up and flares', act: 'run', size: 'face', hit: 2 }),
  film('strike', 14, 8.1, 15, { lens: { zoom: [.6, .66] }, see: 'the lightning comes down among the archers', match: 'the staff goes up, the lightning comes down', act: 'run', size: 'wide', hit: 0 }),
  film('tossed', 16, 9.3, 15, { see: 'the hoglin throws a man', act: 'run', size: 'medium', hit: 1, lens: { zoom: 1.4, tilt: 3.5 } }),
  film('rears', 17, 20.9, 30, { see: 'Haldor’s horse rears before the dragon', act: 'run', size: 'beast', lens: { zoom: [1.05, 1.15], pan: 2.5, tilt: 1.2 } }),
  film('fear', 18, 7.95, 15, { see: 'Chu’s faces as they see the wall coming', act: 'run', size: 'face', lens: { zoom: [1.2, 1.35], pan: -2, tilt: 2 } }),
  film('crash', 18, 8.75, 15, { see: 'Luvale’s wall of shields hits', act: 'run', size: 'medium', hit: 6, lens: { zoom: 1.4, tilt: 2.5 } }),
  film('tusk', 15, 15.05, 15, { see: 'Tusker running, his axe back', act: 'run', size: 'face', samples: 14, shutter: .2 }),
  film('smash', 16, 12.3, 15, { see: 'his axe goes through a board', match: 'the axe drawn back in one shot lands in the next', act: 'run', size: 'medium', hit: 5, samples: 14, shutter: .25 }),
  film('sword', 18, 16.95, 15, { see: 'Haldor’s face behind the golden sword', act: 'run', size: 'face' }),
  film('slam', 17, 18.97, 15, { see: 'the dragon comes down out of the sky: cut on it, into silence', act: 'run', size: 'beast', hit: 10, lens: { zoom: .72, pan: -9, tilt: [4, 3] }, samples: 14, shutter: .3 }),
];
const live = (id, frames, o = {}) => ({ id, kind: 'live', frames, ...o });
export const EDIT1 = [
  // ---- THE STOP: the decree, and under its words what the peace cost
  live('envoy', 75, { see: 'the Envoy, still; wind; then “By the Emperor’s decree—”', act: 'stop', size: 'face' }),
  film('child', 10, 43.72, 30, { see: 'the mother and her child at Westmarch, slowed', act: 'stop', rate: .5, size: 'face' }),
  live('haldorF', 45, { see: 'Haldor listening: “Haldor of Qi,”', act: 'stop', size: 'face' }),
  film('buckle', 7, 24.42, 30, { see: 'the axe on his gold buckle, slowed, the sparks hanging', match: 'his face, then the blow he took', act: 'stop', rate: .3, size: 'close', hit: 9 }),
  // ---- THE CLIMAX: the bow into the sun, the swords on the shields
  live('hero', 60, { see: 'on “Leader of all Lords!” the red bow goes up into the sun', act: 'climax', size: 'hero' }),
  live('ping', 15, { see: 'the sun on the gold buckle: PING', act: 'climax', size: 'object' }),
  live('swords', 45, { see: 'swords on shields, the beat rolling round the ring', act: 'climax', size: 'medium' }),
  live('ringA', 30, { see: 'along the ring, the boards and the realms’ banners', act: 'climax', size: 'medium' }),
  live('wide', 30, { see: 'up over the pillars: the whole ring', act: 'climax', size: 'wide' }),
  // ---- THE BURST: twelve shots of six frames
  film('bHoglin', 15, 19.45, 6, { see: 'a hoglin into the lens', act: 'burst' }), film('bWall', 18, 3.36, 6, { see: 'Luvale’s faces over their shields', act: 'burst' }), film('bSplit', 9, 28.1, 6, { see: 'a raider’s axe over a board', act: 'burst' }), film('bDragon', 17, 18.15, 6, { see: 'the dragon rolls', act: 'burst' }),
  film('bChief', 3, 24.95, 6, { see: 'the Chief’s fury', act: 'burst' }), film('bKick', 6, 10.05, 6, { see: 'a man in the air', act: 'burst', lens: { zoom: 1.6, pan: 1.5 }, samples: 14 }), film('bEyes', 13, 32.2, 6, { see: 'Vira’s green eyes', act: 'burst' }), film('bRear', 7, 16.4, 6, { see: 'a golden horse rears on the snow', act: 'burst' }),
  film('bGate', 7, 2.3, 6, { see: 'eyes in the dark of Yan’s gate', act: 'burst' }), film('bLeap', 16, 11.2, 6, { see: 'Tusker in the air', act: 'burst', lens: { zoom: 1.4, tilt: 1, pan: -2 }, samples: 14 }), film('bPass', 5, 5.98, 6, { see: 'two champions pass', act: 'burst', samples: 14 }), film('bOath', 24, 40.2, 6, { see: 'the lords’ swords to the sky', act: 'burst' }),
  { id: 'black2', kind: 'black', see: 'black; a ring dying away', act: 'title', frames: 15 },
  { id: 'title', kind: 'title', see: 'the title card, today’s text, growing 4 %', act: 'title', frames: 132 },
];
/** An edit list on the clock: every shot with its first frame (start), the frame after its last (to) and its second (at). */
export const layout = edit => { let f = 0; return edit.map(s => { const o = { ...s, name: s.id, at: f / FPS, start: f, to: f + s.frames, scene: s.kind }; f += s.frames; return o; }); };
/** Everything capture.mjs draws; part: the clip whose page shows it (its frames lie in c0 or c1). */
export const FOOTAGE = [EDIT0, EDIT1].flatMap((e, part) => e.filter(s => s.kind === 'film').map(s => ({ ...s, part })));
{ const ids = [...EDIT0, ...EDIT1].map(s => s.id), twice = ids.filter((x, i) => ids.indexOf(x) !== i); if (twice.length) throw new Error('trailer.js: used twice: ' + twice.join(', ')); }
