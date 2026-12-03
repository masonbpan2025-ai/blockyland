// The tactical plan of the battle of Reedford: the units, where they stand, where they go and when. Plain numbers, no
// browser (so the plan plays in node before a page is built). The film reads it for its crowd copies and for the
// places of the close shots; nothing here belongs to another film.
//
// The plan's table (ANNOTATED_STORY.md 2.5): Chu's four blocks at x -18.2, the alliance's three archer blocks at
// x 10.6-15.4 with their shield lines at 9.2, two blocks of foot on the wings, three troops of horse gathered at x 23.
// x is metres east, z metres south; G0 = 4 is the valley floor.
export const G0 = 4;
export const WEST = Math.PI / 2, EAST = -Math.PI / 2;

/** A piecewise-linear track: [[t, x, z], ...]; before the first and after the last, the end value. */
export const trackOf = keys => t => {
  if (t <= keys[0][0]) return [keys[0][1], keys[0][2]];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const a = keys[i - 1], b = keys[i], k = (t - a[0]) / Math.max(1e-9, b[0] - a[0]);
    return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  }
  return [keys.at(-1)[1], keys.at(-1)[2]];
};

const U = (id, side, kind, x, z, n, o = {}) => ({
  id, side, kind, n, anchor: [x, z], facing: side === 'chu' ? EAST : WEST,
  rows: o.rows ?? 4, cols: o.cols ?? Math.ceil(n / (o.rows ?? 4)), spacing: o.spacing ?? (kind === 'horse' ? 1.9 : 2.4),
  rowGap: o.rowGap ?? (kind === 'horse' ? 2.6 : 1.9), label: o.label ?? id, ...o,
  track: o.track ?? (() => [x, z]),
});

/** Every unit of the plan. `n` men (or horses); `track` is the middle of the unit at battle time t. */
export const UNITS = [
  U('ei1', 'chu', 'foot', -18.2, 20.56, 30, { label: 'Chu, south block', track: trackOf([[0, -22, 20.6], [.68, -22, 20.6], [1, -24.6, 27.5]]) }),
  U('ei4', 'chu', 'foot', -18.2, -23.52, 30, { label: 'Chu, north block', track: trackOf([[0, -22, -23.5], [.68, -22, -23.5], [1, -24.6, -30.5]]) }),
  U('ei2', 'chu', 'foot', -18.2, 5.48, 18, { label: 'Chu, centre south', track: trackOf([[0, -22, 5.5], [.5, -22.7, 6.3], [.68, -30.0, 14.5], [1, -40.5, 20.6]]) }),
  U('ei2r', 'chu', 'foot', -18.2, 7.2, 12, { label: 'Chu, centre south, front ranks', track: trackOf([[0, -18.2, 7.2], [.5, -18.9, 8.0], [.68, -26, 15.5], [.72, -31, 19]]) }),
  U('ei3', 'chu', 'foot', -18.2, -8.44, 18, { label: 'Chu, centre north', track: trackOf([[0, -22, -8.4], [.5, -22.7, -9.2], [.68, -30.0, -17.4], [1, -40.5, -23.5]]) }),
  U('ei3r', 'chu', 'foot', -18.2, -10.1, 12, { label: 'Chu, centre north, front ranks', track: trackOf([[0, -18.2, -10.1], [.5, -18.9, -10.9], [.68, -26, -18.4], [.72, -31, -21.8]]) }),
  U('fa1', 'alliance', 'foot', 10.6, 19.8, 16, { label: 'Alliance archers, south', weapon: 'bow', spacing: 1.6, track: trackOf([[0, 15, 20.6], [.35, 9.9, 20.6], [.5, 9.7, 20.6], [1, 9.7, 20.6]]) }),
  U('fa2', 'alliance', 'foot', 10.6, 7.8, 16, { label: 'Alliance archers, centre (the hero rank)', weapon: 'bow', spacing: 1.6, track: trackOf([[0, 15, 2.0], [.35, 9.9, 7.6], [.5, 9.7, 7.8], [1, 9.7, 7.8]]) }),
  U('fa3', 'alliance', 'foot', 10.6, -16.6, 16, { label: 'Alliance archers, north', weapon: 'bow', spacing: 1.6, track: trackOf([[0, 15, -16.6], [.35, 9.9, -16.6], [1, 9.9, -16.6]]) }),
  U('fs1', 'alliance', 'foot', 9.2, 19.8, 4, { label: 'South shield line', spacing: 2.4 }),
  U('fs3', 'alliance', 'foot', 9.2, -16.2, 4, { label: 'North shield line', spacing: 2.4 }),
  U('fi1', 'alliance', 'foot', 31, 18.2, 30, { label: 'Alliance foot, south wing', track: trackOf([[0, 36.1, 18.2], [.2, 11.2, 12.8], [.5, 4.4, 11.3], [.68, -2.6, 10.9], [.72, -6, 10.6], [1, -19.4, 10.1]]) }),
  U('fi2', 'alliance', 'foot', 31, -18.9, 30, { label: 'Alliance foot, north wing', track: trackOf([[0, 36.1, -18.9], [.2, 11.2, -14.3], [.5, 4.4, -13.1], [.68, -2.6, -13.1], [.72, -6, -13.1], [1, -19.4, -13.1]]) }),
  U('fc1', 'alliance', 'horse', 33.4, -1.5, 6, { label: 'The wedge, point troop', track: trackOf([[0, 33.4, -1.5], [.35, 22.9, -1.5], [.5, .1, -1.5], [.68, -29.9, -1.5], [.8, -43.1, -1.5], [1, -47, -3]]) }),
  U('fc2', 'alliance', 'horse', 40.0, 4.3, 6, { label: 'The wedge, right troop', track: trackOf([[0, 40.0, 4.3], [.35, 29.5, 4.3], [.5, 6.1, 4.8], [.68, -24.6, 5.5], [.8, -37.8, 9.0], [1, -42, 9.5]]) }),
  U('fc3', 'alliance', 'horse', 40.0, -7.3, 6, { label: 'The wedge, left troop', track: trackOf([[0, 40.0, -7.3], [.35, 29.5, -7.3], [.5, 6.1, -7.8], [.68, -24.6, -8.4], [.8, -37.8, -11.9], [1, -42, -12.5]]) }),
];

export const UNIT = Object.fromEntries(UNITS.map(u => [u.id, u]));
export const simAt = (id, t) => UNIT[id].track(t);
/** Battle time of the simulator's t (the plan's T(t) = 16.47 + 40 t). */
export const SIM = t => 16.47 + 40 * t;
/** The simulator's t at a battle time (the inverse): the film's clocks hand their battle seconds to this. */
export const SIM_T = b => Math.min(1, Math.max(0, (b - 16.47) / 40));

/** The places the close shots are staged at (metres). */
export const PLACES = {
  galen: [9.6, 14.0],
  kingArcher: [12.2, 6.61],
  witch: [-9.5, 8.0],
  plantedStaff: [-10.2, 7.5],
  bolt: [12.4, -15.2],
  fire: [7.6, 19.8],
  duel: [-21.4, 2.5],
  board: [-22.5, -5.5],
  behind: [-23.74, -11.44],
  grass: [-11.4, 8.1],
  last: [-21.9, -4.8],
};

/** The hero rank's standing and kneeling files (ANNOTATED_STORY.md, act II). */
export const RANK = {
  kneeling: [[10.6, 4.24], [10.6, 6.61], [10.6, 8.98], [10.66, 11.38]],
  standing: [[12.2, 4.21], [12.2, 6.61], [12.2, 9.04], [12.2, 11.39]],
  shields: [[9.18, 4.2], [9.22, 6.6], [9.19, 9.0], [9.22, 11.4]],
};

/** The 21 bog-warriors' one place each (the plan's role table). */
export const BOG_ROLE = {
  3: 'the archer\'s man', 9: 'his neighbour', 11: 'his neighbour', 10: 'cut down in the shock', 17: 'the bracer',
  15: 'a board in the shock', 16: 'a board in the shock', 5: 'cut from the saddle', 18: 'the saddle line', 19: 'the saddle line',
  6: 'bowled over', 13: 'the bowled line', 14: 'the bowled line', 8: 'cut in the grass', 20: 'kicked in the grass',
  7: 'the duel\'s man of Chu', 1: 'the board fight\'s man of Chu', 12: 'the pair behind the board fight', 0: 'spare',
};

/** What every copy of a body of men does at battle time t, as data (the film's crowd copies read this). */
export function copyState(unit, t) {
  const [x, z] = unit.track(t), run = unit.kind === 'horse' ? .8 : .0;
  return { x, z, yaw: unit.facing, speed: unit.kind === 'horse' ? 14.5 : 0, run, phase: (x * .7 + z * .3) % (Math.PI * 2) };
}

export const planReport = () => UNITS.map(u => `${u.id.padEnd(4)} ${u.side.padEnd(8)} ${String(u.n).padStart(3)} at ${simAt(u.id, 0).map(n => n.toFixed(1)).join(', ')} -> ${simAt(u.id, 1).map(n => n.toFixed(1)).join(', ')}`);
