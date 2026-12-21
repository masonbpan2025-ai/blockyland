import fs from 'node:fs';
const [f, g] = process.argv.slice(2); let s = fs.readFileSync(f, 'utf8'), t = fs.readFileSync(g, 'utf8');
const rep = (a, b, which = 's') => { const src = which === 's' ? s : t; if (!src.includes(a)) { console.log('MISSING: ' + a.slice(0, 70)); return; } if (which === 's') s = s.replace(a, b); else t = t.replace(a, b); };
rep("const BRAM = M(29.4, 76.5, NORTH), MAR_AT = M(30.55, 75.2, PI / 2 + .1), MORD_AT = M(31.3, 77.7, yawTo([31.3, 77.7], [29.4, 75.4])), IL_AT = M(32.4, 79.2, yawTo([32.4, 79.2], [29.4, 75.4]));",
  "const BRAM = M(28.4, 76.6, NORTH), MAR_AT = M(29.65, 75.4, PI / 2 + .1), MORD_AT = M(28.0, 79.8, yawTo([28.0, 79.8], [28.4, 75.8])), IL_AT = M(29.6, 80.9, yawTo([29.6, 80.9], [28.6, 76.4]));");
rep("[[30.3, 84.4], [31.0, 80.5], [MORD_AT.x - 0, 77.7]].map(p => W(...p))", "[[28.6, 86.5], [28.3, 83], [28.0, 79.8]].map(p => W(...p))");
rep("[[29.2, 83.0], [29.9, 79.5], [30.55, 75.6]].map(p => W(...p))", "[[29.4, 85.0], [29.5, 80.0], [29.65, 75.9]].map(p => W(...p))");
rep("[[31.6, 85.6], [32.0, 82.4], [32.4, 79.2]].map(p => W(...p))", "[[30.6, 87.4], [30.2, 84.2], [29.6, 80.9]].map(p => W(...p))");
rep("look: () => P(29.4, 1, 76.3) },\n    { who: 'ilian', t: S.avenue", "look: () => P(28.4, 1, 76.3) },\n    { who: 'ilian', t: S.avenue");
rep("gate: few(fixed([28.2, gy(28.2, 70) + 1.5, 70.2], [30.3, gy(30, 76.5) + .8, 76.5], 42, .04, S.gate)", "gate: few(fixed([28.8, gy(28.8, 66.5) + 1.7, 66.5], [29.0, gy(29, 77) + .9, 77], 40, .04, S.gate)");
rep("dawn: fixed([-72.4, 46.6, -85.2], [-81.5, 48.6, -81.5], 40, .04, S.dawn),", "dawn: fixed([-72.4, 47.3, -85.2], [-81.5, 46.9, -81.5], 40, .04, S.dawn),");
rep("back: few(fixed([24.5, RY + 1.7, 92], [29.6, RY + 8, 76], 40, .03, S.back), [() => headOf(ilian), () => headOf(mordrek)]),", "back: sharpOn(pushIn(() => ({ pos: P(47, RY + 1.6, 91), look: headOf(ilian).add(V(-4, 3.2, -1)), fov: 40 }), { from: S.back, rate: .03 }), ilian, 4),");
rep("exposure: 1.3,", "exposure: 1.12,", 't');
rep("pillar.userData.update(t, .93 * Math.max(0, 1 - sink * 1.9));", "const thin = Math.max(0, 1 - sink * 1.7); pillar.visible = thin > .03; pillar.scale.set(thin, 1, thin); pillar.userData.update(t, .93 * thin);", 't');
fs.writeFileSync(f, s); fs.writeFileSync(g, t);
