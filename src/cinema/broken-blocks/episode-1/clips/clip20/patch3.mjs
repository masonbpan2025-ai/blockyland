import fs from 'node:fs';
const S = 'src/cinema/broken-blocks/episode-1/clips/';
let miss = 0;
const edit = (file, pairs) => { let s = fs.readFileSync(S + file, 'utf8'); for (const [a, b] of pairs) { if (!s.includes(a)) { console.log('MISSING in ' + file + ': ' + a.slice(0, 80)); miss++; continue; } s = s.replace(a, b); } fs.writeFileSync(S + file, s); };
edit('clip20/sets.js', [
  ["floor: eastG(68, -36.5) }; // (the hall's inside: x 65-71, z -38 to -35; its door in the south wall at x 68)", "floor: 4, dais: 5, out: 4 }; // (the hall's inside, from the voxels: x 65-71 and z -38 to -35, floor y 4 (a one-block dais along the back, z -38), four blocks high; its door in the south wall, x 67-69)"],
  ["eastAt(68, HALL.floor, -37.7)", "eastAt(68.5, HALL.dais, -37.5)"],
  ["const beams = [-35.2, -36.3, -37.4].map(z => { const b = new T.Mesh(new T.BoxGeometry(7.6, .3, .3), wood); b.position.set(...eastAt(68, HALL.floor + 1.72, z));", "const beams = [[-35.0, 1.72], [-36.2, 1.72], [-37.4, 2.9]].map(([z, h]) => { const b = new T.Mesh(new T.BoxGeometry(7.0, .3, .3), wood); b.position.set(...eastAt(68.5, HALL.floor + h, z));"],
  ["[[65.4, -37.7], [70.6, -37.7], [65.4, -35.4], [70.6, -35.4]]", "[[65.5, -37.5], [71.5, -37.5], [65.5, -35.4], [71.5, -35.4]]"],
  ["  // ---- the scroll: a rolled", "  const fill = new T.PointLight(0xfff0d8, 9, 10, 1.4); fill.position.set(...eastAt(68.5, 7.2, -35.8)); scene.add(fill); // (the hall's daylight from its door and gaps)\n  // ---- the scroll: a rolled"],
  ["const banners = [['#2f5f9f', -2.2], ['#2f8f4f', 0], ['#c98f2a', 2.2], ['#b82424', 4.6]].map(([c, dx]) => { const f = flag(scene, jinAt(10.6 + dx * 1.9, jinG(10.6 + dx * 1.9, -80), -80), c, EMBLEMS.citadel, 3.4);", "const banners = [['#2f5f9f', 6.4], ['#2f8f4f', 8.9], ['#c98f2a', 11.4], ['#b82424', 14.2]].map(([c, x]) => { const f = flag(scene, jinAt(x, jinG(x, -75.6), -75.6), c, EMBLEMS.citadel, 3.4);"],
]);
edit('clip20.js', [
  ["const F = HALL.floor;", "const F = HALL.floor, DAIS = HALL.dais;"],
  ["const BEAMZ = [-35.2, -36.3, -37.4];\n", ""],
  ["[[68, -31.8], [68, -34.4], [67.1, -35.8], [66.4, -36.9]]", "[[68, -32.2], [68, -34.2], [67.4, -35.0], [67.2, -35.6]]"],
  ["const stoopAt = z => Math.max(...BEAMZ.map(zb => Math.exp(-(((z - zb) / .75) ** 2))));", "const stoopAt = z => clamp((-33.6 - z) / .9); // (the herald stoops from the door in, under the low beams)"],
  ["const HERALD_STAND = M('keep', 66.4, -36.9, EAST);", "const HERALD_STAND = M('keep', 67.2, -35.6, yawTo([67.2, -35.6], [68.5, -37.4]), F);"],
  ["  else act(herald, HERALD_STAND, t, idle.herald(t));", "  else act(herald, HERALD_STAND, t, { ...idle.herald(t), ...mixPose(REST, A.POSES.hunch, 1), crouch: .1 });"],
  ["const SEAT = M('keep', 68, -37.5, SOUTH, F);", "const SEAT = M('keep', 68.5, -37.5, SOUTH, DAIS);"],
  ["seat: F + .5,", "seat: DAIS + .5,"],
  ["(q.headPitch ?? 0) * .3, y: F });", "(q.headPitch ?? 0) * .3, y: DAIS });"],
  ["const IL_STAND = M('keep', 68, -36.4, SOUTH, F), DOOR = () => P('keep', 68, F + 1.3, -33.2);", "const IL_STAND = M('keep', 68.5, -36.85, SOUTH, F), DOOR = () => P('keep', 68, F + 1.3, -32.6);"],
  ["G.point(ilian, { side: 'R',", "G.point(ilian, { side: 'L',"],
  ["const SC1 = M('keep', 66.0, -37.1, EAST, F), SC2 = M('keep', 70.2, -36.9, WEST, F), MS1 = M('keep', 66.9, -35.7, NORTH, F), MS2 = M('keep', 69.8, -35.9, NORTH, F);", "const SC1 = M('keep', 66.4, -36.85, yawTo([66.4, -36.85], [66.8, -35.6]), F), SC2 = M('keep', 70.6, -36.85, yawTo([70.6, -36.85], [70.2, -35.6]), F), MS1 = M('keep', 66.8, -35.6, yawTo([66.8, -35.6], [66.4, -36.85]), F), MS2 = M('keep', 70.2, -35.6, yawTo([70.2, -35.6], [70.6, -36.85]), F);"],
  ["[W2('keep', 67.0, -30.4), W2('keep', 69.2, -30.5)]", "[W2('keep', 67.4, -30.2), W2('keep', 68.8, -30.2)]"],
  ["const RUN_PTS = [[66.9, -35.7, 67.7, -34.2], [69.8, -35.9, 68.4, -34.2]];", "const RUN_PTS = [[66.8, -35.6, 67.4, -33.3], [70.2, -35.6, 68.8, -33.3]], WAYP = [[67.7, -34.6], [68.5, -34.6]];"],
  ["[[RUN_PTS[i][0], RUN_PTS[i][1]], [RUN_PTS[i][2], RUN_PTS[i][3]]]", "[[RUN_PTS[i][0], RUN_PTS[i][1]], WAYP[i], [RUN_PTS[i][2], RUN_PTS[i][3]]]"],
  ["const GE = M('jin', 8.9, -76.4, SOUTH + .3), TU = M('jin', 11.6, -76.4, SOUTH - .3);", "const GE = M('jin', 8.9, -73.0, SOUTH + .3), TU = M('jin', 11.6, -73.0, SOUTH - .3);"],
  ["[M('jin', 6.6, -77.6, SOUTH), M('jin', 10.6, -77.6, SOUTH), M('jin', 14.7, -77.6, SOUTH)]", "[M('jin', 6.4, -74.3, SOUTH), M('jin', 8.9, -74.3, SOUTH), M('jin', 11.4, -74.3, SOUTH)]"],
  // lenses
  ["hall1: few(fixed('keep', [65.55, F + 1.3, -37.65], [68, F + 1.25, -34.4], 58, .04, S.hall1), [() => headOf(herald)]),", "hall1: few(fixed('keep', [65.4, F + 1.5, -37.5], [68, F + 1.5, -34.6], 58, .04, S.hall1), [() => headOf(herald)]),"],
  ["hall2: sharpOn(fixed('keep', [68.1, F + 1.35, -35.05], [68, F + 1.0, -37.5], 38, .04, S.hall2), ilian, 3.4),", "hall2: sharpOn(fixed('keep', [70.6, F + 1.6, -34.6], [68.5, DAIS + 1.0, -37.5], 38, .04, S.hall2), ilian, 3.4),"],
  ["hall3: fixed('keep', [68, F + 1.5, -33.85], [68, F + 1.0, -37.3], 64, .03, S.hall3),", "hall3: fixed('keep', [71.5, F + 1.6, -34.4], [67.6, F + 1.1, -36.8], 62, .03, S.hall3),"],
  ["summon: sharpOn(fixed('keep', [65.35, F + 1.5, -36.1], [68, F + 1.45, -36.5], 44, .04, S.summon), ilian, 3.2),", "summon: sharpOn(fixed('keep', [71.4, F + 1.5, -34.5], [68.5, F + 1.45, -36.85], 42, .04, S.summon), ilian, 3.2),"],
  ["scroll: few(fixed('keep', [68.3, F + 1.55, -35.0], [66.4, F + 1.25, -36.5], 44, .04, S.scroll),", "scroll: few(fixed('keep', [68.5, F + 1.6, -34.3], [66.6, F + 1.3, -36.2], 44, .04, S.scroll),"],
  ["ride: fixed('keep', [63.4, F + 1.7, -29.0], [68, F + 1.2, -31.8], 52, .03, S.ride),", "ride: fixed('keep', [72.4, F + 1.4, -27.6], [68.2, F + 1.0, -31.2], 48, .03, S.ride),"],
  ["chu: few(fixed('chu', [-73.4, CHU_Y + 1.7, 49.6], [-78.0, CHU_Y + 1.0, 46.0], 46, .04, S.chu), [() => headOf(vira)]),", "chu: few(fixed('chu', [-82.0, CHU_Y + 1.7, 42.2], [-78.0, CHU_Y + .9, 45.5], 52, .04, S.chu), [() => headOf(vira), () => V(FROG_AT[0], CHU_Y + .4, FROG_AT[1])]),"],
  ["jin: few(fixed('jin', [9.8, G_.jin(9.8, -72.5) + 1.5, -72.5], [10.3, G_.jin(10.3, -76.4) + 1.4, -76.4], 46, .04, S.jin),", "jin: few(fixed('jin', [10.0, 5.9, -69.4], [10.2, 6.3, -73.0], 46, .04, S.jin),"],
  ["legion: fixed('qin', [-92.8, LEG_Y + 1.5, 3.8], [-84.5, LEG_Y + 1.6, 2.6], 54, .03, S.legion),", "legion: fixed('qin', [-89.5, LEG_Y + 1.7, -1.4], [-84.5, LEG_Y + 1.1, 3.6], 56, .03, S.legion),"],
  ["banners: few(fixed('jin', [10.6, G_.jin(10.6, -71.0) + 1.5, -71.0], [10.6, G_.jin(10.6, -77.6) + 1.7, -77.6], 50, .03, S.banners),", "banners: few(fixed('jin', [9.0, 5.9, -69.6], [8.9, 6.7, -74.3], 54, .03, S.banners),"],
]);
console.log(miss ? miss + ' missing' : 'all applied');
