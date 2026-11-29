// The riding test on box riders, without a browser: the same moves and cameras as the film (src/cinema/skillTests/
// horseRidingMoves.js), on the game's horses, audited every frame (cineRide.auditRide) and drawn as strips
// (film/scripts/acting-strip.mjs film/guides/tests/HORSE_RIDING/study.mjs <study,...> --out=<dir>; studies: actI..actVIII and every shot's id).
//   node film/guides/tests/HORSE_RIDING/study.mjs [--fault=hop]     prints the cut, the releases, the contacts, the falls and the audit
import * as T from 'three';
import { pathToFileURL } from 'node:url';
import { poseFigure } from '../../../../src/cinema/ironFigure.js';
import * as R from '../../../../src/cinema/cineRide.js';
import { createMoves } from '../../../../src/cinema/skillTests/horseRidingMoves.js';
import { HORSE_RIDING_STORY as story, T as HT, CUT, HORSES as FILM_HORSES } from '../../../../src/cinema/skillTests/horseRidingStory.js';
import { boxFigure, itemWeapon, shieldBoard, armour } from '../../../scripts/acting-strip-lib.mjs';

export const GY = 3, F = 1 / 30;
const flag = k => process.argv.find(a => a.startsWith(`--${k}=`))?.split('=')[1] ?? null;
const world = new T.Group(); world.name = 'world';
const man = (name, o = {}) => { const f = boxFigure({ name, skirt: 0, ...o }); armour(f, { helmet: o.helmet ?? true }); return f; };
const sworded = f => { itemWeapon(f, 'R', 'iron_sword', { length: 1.0, depth: .06 }); return f; };
const yul = sworded(man('yul', { tall: 1.03, helmet: false })), ren = man('ren', { helmet: false });
const troopers = Array.from({ length: 8 }, (_, i) => man(`rider${i}`, { tall: [1, .97, 1.03, .99][i % 4] }));
for (const i of [6]) sworded(troopers[i]);                                                 // (the trooper who gets off in a hurry with his sword out: horseRidingFilm.js arms him too)
const southMan = (name, i, kit = true) => { const f = man(name, { torso: '#9a6a3a', tall: [1.01, .98, 1.02, 1, .99, 1.01][i % 6] }); if (kit) { sworded(f); shieldBoard(f); } return f; };
const south = { riders: Array.from({ length: 6 }, (_, i) => southMan(`south${i}`, i, i !== 1)), footmen: Array.from({ length: 6 }, (_, i) => southMan(`foot${i}`, i)) };
// the sizes: the film's table (horseRidingStory.js HORSES), or --sizes=north,big,south to try others (--sizes=1.12,1.12,1.12: round 01's horse)
const SZ = flag('sizes') ? Object.fromEntries(['north', 'big', 'south'].map((k, i) => [k, +flag('sizes').split(',')[i]])) : {}, HS = { ...FILM_HORSES, ...SZ };
export const SIZES = HS;
const COATS = HS.coats.troop, MARKS = HS.markings.troop;   // (the film's coats: horseRidingStory.js HORSES)
export const horses = { yul: R.createRideHorse({ name: 'horseYul', coat: HS.coats.yul, marking: HS.markings.yul, size: HS.big }), ren: R.createRideHorse({ name: 'horseRen', coat: HS.coats.ren, size: HS.north }), troop: troopers.map((_, i) => R.createRideHorse({ name: `horse${i}`, coat: COATS[i], marking: MARKS[i], size: HS.bigTroop.includes(i) ? HS.big : HS.north })),
  south: south.riders.map((_, i) => R.createRideHorse({ name: `southHorse${i}`, coat: HS.coats.south[i], marking: HS.markings.south[i], armour: false, size: HS.south })) };
const allHorses = [horses.yul, horses.ren, ...horses.troop, ...horses.south];
for (const h of allHorses) h.traverse(o => { if (!o.isMesh) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) { const d = m.map?.image?.data; if (!d || m.userData.studied) continue; let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } const n = d.length / 4; m.color = new T.Color().setRGB(r / n / 255, g / n / 255, b / n / 255, T.SRGBColorSpace); m.userData.studied = true; } });
export const cast = [yul, ren, ...troopers, ...south.riders, ...south.footmen];
const pose = (fig, w, t, q = {}) => { fig.visible = true; poseFigure(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, run: w.run, y: q.y ?? GY, ...q, stride: (q.stride ?? 1) * (w.stride ?? 0) }); };
export const moves = createMoves({ yul, ren, troopers, south, horses }, { GY, pose, root: world, fault: flag('fault') });
const shotOf = t => { const i = moves.shots.findLastIndex(s => t >= s.at - 1e-6); return [moves.shots[Math.max(0, i)], moves.shots[i + 1]?.at ?? story.duration]; };
/** Pose the film at t. Returns what to draw. */
export function renderAt(t) {
  const [shot] = shotOf(t);
  for (const a of [...cast, ...allHorses]) a.visible = false; moves.hideArrows();
  moves.direct[shot.scene](t);
  for (const a of [...cast, ...allHorses]) if (a.visible) a.updateMatrixWorld(true); world.updateMatrixWorld(true);
  return [...allHorses.filter(a => a.visible), ...cast.filter(a => a.visible), world];
}
const filmCam = t => { const [shot, end] = shotOf(t); renderAt(t); return shot.cam(t, (t - shot.at) / (end - shot.at)); };
const through = (name, from, to, o = {}) => ({ name, from, to, pose: renderAt, camera: filmCam, ground: GY, w: 480, h: 270, cols: 6, ...o });
const TM = moves.times;
const shotStudy = id => { const i = CUT.findIndex(s => s.id === id); return through(id, CUT[i].at, (CUT[i + 1]?.at ?? CUT.end) - F, { step: 2 * F }); };
const acts = [...new Set(CUT.map(s => s.act))];
export const studies = [
  ...acts.map(a => { const ss = CUT.filter(s => s.act === a), i = CUT.indexOf(ss.at(-1)); return through(`act${a}`, ss[0].at, (CUT[i + 1]?.at ?? CUT.end) - F, { step: 3 * F, w: 384, h: 216 }); }),
  ...CUT.map(s => shotStudy(s.id)),
];

if (import.meta.url === pathToFileURL(process.argv[1] ?? '.').href) {
  console.log(`film ${story.duration.toFixed(2)} s, ${CUT.length} shots; horses: north ${HS.north}, big ${HS.big} (the captain, troop ${HS.bigTroop}), south ${HS.south}`);
  console.log('derived from the sizes:'); console.log(JSON.stringify(moves.sizes, null, 1).split(String.fromCharCode(10)).map(l => '  ' + l).join(String.fromCharCode(10)));
  for (const [k, h] of Object.entries({ north: horses.ren, big: horses.yul, south: horses.south[0] })) { const m = R.mountMeasure(h), P = m.seat; console.log(`  ${k} ${h.size}: saddle top ${m.back.toFixed(2)} m, pad ${(h.pad * 100).toFixed(0)} cm, hips ${(m.hips).toFixed(2)}, knee ${P.knee.map(x => x.toFixed(2))}, ankle ${P.ankle.map(x => x.toFixed(2))}, shin out ${P.shinOut} deg, knee bent ${P.kneeBend} deg; rider's head ${m.head.toFixed(2)} m; gaits ${['walk', 'trot', 'canter', 'gallop'].map(g => `${g} ${R.gaitSpeed(g, h.size).toFixed(1)} m/s, ${R.strideLength(g, h.size).toFixed(2)} m`).join('; ')}`); }
  for (const s of CUT) console.log(`  ${s.at.toFixed(3).padStart(7)}  ${s.id.padEnd(9)} ${s.name}`);
  console.log('releases and arrivals (film s):'); for (const [k, [r, h]] of Object.entries(TM.release)) console.log(`  ${k.padEnd(44)} release ${r.toFixed(3)}  arrives ${h.toFixed(3)}`);
  console.log('contacts (cm past the board\'s face, or in the body):'); for (const [k, d] of Object.entries(TM.contacts)) console.log(`  ${k.padEnd(48)} ${(d * 100).toFixed(1)}`);
  console.log('falls:'); for (const [k, f] of Object.entries(moves.falls)) console.log(`  ${k.padEnd(8)} ${f.kind.padEnd(5)} struck ${f.at.toFixed(3)}  on the ground ${f.land.toFixed(3)} (${Math.round((f.land - f.at) * 30)} frames)  still ${f.rest.toFixed(3)}  at ${f.spot.map(x => x.toFixed(1)).join(', ')}`);
  const found = await R.auditRide({ render: t => renderAt(t), mounts: moves.audit.mounts, troops: moves.audit.troops, fallen: moves.audit.fallen, groundAt: () => GY, from: 0, to: story.duration - F });
  for (const f of found) console.log(`  [${f.kind}] ${f.who} ${f.t.toFixed(2)}-${f.to.toFixed(2)} s (${f.n}): ${f.text}`);
  console.log(found.length ? `${found.length} finding(s) on ${moves.audit.mounts.length} mounts` : `clean: ${moves.audit.mounts.length} mounts, every frame`);
  process.exitCode = found.length ? 1 : 0;
}
