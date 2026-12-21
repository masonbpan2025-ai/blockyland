import fs from 'node:fs';
const f = process.argv[2]; let s = fs.readFileSync(f, 'utf8');
const rep = (a, b) => { if (!s.includes(a)) { console.log('MISSING: ' + a.slice(0, 70)); return; } s = s.replace(a, b); };
rep("const ROAD = Camera.pathOf([[44.5, -17.6], [52, -19], [64, -20.4], [76, -21], [88, -21], [100, -21]].map(p => W(...p)));", "const ROAD = Camera.pathOf([[29.6, 44], [29.6, 76], [30.2, 82], [36, 87], [52, 89], [80, 89], [100, 89]].map(p => W(...p)));");
rep("const RY = GR(60, -20), TR0 = S.column - 1.0, TR1 = END + .8, S0 = 22, VEL = 2.0;", "const RY = GR(29.6, 60), TR0 = S.column - 1.0, TR1 = END + .8, S0 = 26, VEL = 2.0;");
rep("makeHost('qinCrossbow', [20.8, 22.5], 91), makeHost('jinWarden', [37.4, 22.5], 92)", "makeHost('qinCrossbow', [23.8, 20.0], 91), makeHost('jinWarden', [36.2, 20.0], 92)");
rep("look: () => P(70, 4, -20) },\n    { who: 'mordrek', t: S.column, emotion: 'resolve', amount: .5, look: () => P(70, 4, -20) },\n    { who: 'maren', t: S.column, emotion: 'grief', amount: .6, look: () => P(70, 4, -20) },\n    { who: 'ilian', t: E.LOOK - .3, emotion: 'grief', amount: .6, look: () => P(70, 4, -20) },\n    { who: 'ilian', t: E.LOOK, emotion: 'grief', amount: .8, look: () => P(30, 12, 20) },", "look: () => P(30, 4, 92) },\n    { who: 'mordrek', t: S.column, emotion: 'resolve', amount: .5, look: () => P(30, 4, 92) },\n    { who: 'maren', t: S.column, emotion: 'grief', amount: .6, look: () => P(30, 4, 92) },\n    { who: 'ilian', t: E.LOOK - .3, emotion: 'grief', amount: .6, look: () => P(30, 4, 92) },\n    { who: 'ilian', t: E.LOOK, emotion: 'grief', amount: .8, look: () => P(29.6, 14, 30) },");
rep("look: () => P(100, 4, -21) },", "look: () => P(70, 4, 89) },");
// lenses
rep("dawn: fixed([-75.8, 46.9, -84.6], [-81.5, 47.6, -81.5], 40, .04, S.dawn),", "dawn: fixed([-72.4, 46.6, -85.2], [-81.5, 48.6, -81.5], 40, .04, S.dawn),");
rep("avenue: fixed([30.6, gy(30.6, 56) + 1.9, 56], [29.6, gy(29.6, 79) + 2.2, 79], 36, .05, S.avenue),", "avenue: fixed([29.5, gy(29.5, 58) + 1.8, 58], [29.5, gy(29.5, 78) + 1.6, 78], 38, .05, S.avenue),");
rep("gate: few(fixed([26.6, gy(26.6, 80) + 1.9, 80.4], [30.2, gy(30, 76) + .9, 76], 44, .04, S.gate), [() => headOf(maren), () => headOf(bram)]),", "gate: few(fixed([28.2, gy(28.2, 70) + 1.5, 70.2], [30.3, gy(30, 76.5) + .8, 76.5], 42, .04, S.gate), [() => headOf(maren), () => headOf(bram)]),");
rep("hosts: fixed([12.8, gy(13, 27) + 1.9, 27], [29, gy(29, 9) + 1.6, 9], 42, .04, S.hosts),", "hosts: fixed([29.4, gy(29.4, 40) + 1.9, 40], [29.2, gy(29, 9) + 1.5, 9], 44, .04, S.hosts),");
rep("column: few(fixed([39, gy(39, 6) + 14, 6], [60, RY + 1.4, -19.5], 44, .04, S.column), [() => headOf(ilian), () => headOf(mordrek)]),", "column: few(fixed([36.4, RY + 6.5, 55], [29.8, RY + 1.2, 67], 44, .04, S.column), [() => headOf(ilian), () => headOf(mordrek)]),");
rep("return { pos: h.clone().add(V(4.4, -.3, -1.9)), look: h.clone().add(V(0, -.05, 0)), fov: 34 };", "return { pos: h.clone().add(V(-2.1, -.3, 4.8)), look: h.clone().add(V(0, -.2, 0)), fov: 38 };");
rep("back: few(fixed([96, RY + 1.6, -12.5], [44, RY + 7, 0], 38, .03, S.back), [() => headOf(ilian), () => headOf(mordrek)]),", "back: few(fixed([24.5, RY + 1.7, 92], [29.6, RY + 8, 76], 40, .03, S.back), [() => headOf(ilian), () => headOf(mordrek)]),");
fs.writeFileSync(f, s);
