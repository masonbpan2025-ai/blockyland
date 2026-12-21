import fs from 'node:fs';
const [f, g] = process.argv.slice(2); let s = fs.readFileSync(f, 'utf8'), t = fs.readFileSync(g, 'utf8');
const rep = (a, b, which = 's') => { const src = which === 's' ? s : t; if (!src.includes(a)) { console.log('MISSING: ' + a.slice(0, 70)); return; } if (which === 's') s = s.replace(a, b); else t = t.replace(a, b); };
rep("sunDirection: () => new T.Vector3(...DAWN.sun).normalize()", "sunDirection: () => new T.Vector3(.82, -.14, .2).normalize()", 't'); // (the game's sun is a flat gold square: below the horizon, it is not in the picture; the light's own sun is DAWN.sun)
rep("K.applyLight(stage, DAWN, key);", "K.applyLight(stage, { ...DAWN, exposure: site === 'summit' ? 1.12 : 1.4 }, key);", 't');
rep("'#2a2423', EMBLEMS.citadel", "'#4a2d28', EMBLEMS.citadel", 't');
// the survivors face the lens' side a little; the crowning's lens from the north-east; Ilian's head up
rep("const SURV = [[24.6, 14.6], [27.3, 15.5], [30.4, 14.8], [32.9, 15.4], [36.1, 14.2]].map(([x, z]) => M(x, z, NORTH));", "const SURV = [[24.6, 14.6], [27.3, 15.5], [30.4, 14.8], [32.9, 15.4], [36.1, 14.2]].map(([x, z]) => M(x, z, yawTo([x, z], [34.5, 9.8])));");
rep("headPitch: -.3 + .12 * ease(DOWN_T, DOWN_T + .6, t)", "headPitch: -.1 - .14 * ease(DOWN_T, DOWN_T + .6, t)");
rep("avenue: fixed([29.5, gy(29.5, 58) + 1.8, 58], [29.5, gy(29.5, 78) + 1.6, 78], 38, .05, S.avenue),", "avenue: fixed([29.5, gy(29.5, 61) + 1.8, 61], [29.5, gy(29.5, 78) + 1.6, 78], 42, .05, S.avenue),");
rep("gate: few(fixed([30.8, gy(30.8, 68) + 2.8, 68], [28.9, gy(29, 76.6) + .7, 76.6], 38, .04, S.gate), [() => headOf(maren), () => headOf(bram)]),", "gate: few(fixed([30.7, gy(30.7, 71.0) + 2.0, 71.0], [28.9, gy(29, 76.0) + .35, 76.0], 46, .04, S.gate), [() => headOf(maren), () => headOf(bram)]),");
rep("hosts: fixed([29.4, gy(29.4, 40) + 1.9, 40], [29.2, gy(29, 9) + 1.5, 9], 44, .04, S.hosts),", "hosts: fixed([29.4, gy(29.4, 32) + 2.4, 32], [29.2, gy(29, 13) + 1.5, 13], 52, .04, S.hosts),");
rep("ignis: faceCam(ignis, 'ignis', S.ignis + .8, { size: 1.9, side: 'front', height: 'chest' }, S.ignis, 2.8, .04),", "ignis: faceCam(ignis, 'ignis', S.ignis + .8, { size: 3.3, side: 'front', height: 'chest' }, S.ignis, 3.6, .04),");
rep("maren: faceCam(maren, 'maren', S.maren + .8, { size: 1.9, side: 'front', height: 'chest' }, S.maren, 2.6, .04),", "maren: faceCam(maren, 'maren', S.maren + .8, { size: 2.7, side: 'front', height: 'chest' }, S.maren, 3.2, .04),");
rep("laurel: twoSharp(fixed([33.6, gy(33.6, 13.2) + 1.7, 13.2], [29.9, gy(29.9, 8.5) + 1.45, 8.5], 40, .04, S.laurel), mordrek, ilian),", "laurel: twoSharp(fixed([34.0, gy(34, 3.4) + 1.7, 3.4], [29.9, gy(29.9, 8.5) + 1.4, 8.5], 38, .04, S.laurel), mordrek, ilian),");
rep("cheer: few(fixed([29.2, gy(29.2, 19.8) + 1.0, 19.8], [30.0, gy(30, 14.6) + 2.2, 14.6], 52, .03, S.cheer), survivors),", "cheer: few(fixed([38.4, gy(38.4, 9.4) + 1.5, 9.4], [29.2, gy(29, 14.8) + 1.8, 14.8], 46, .03, S.cheer), survivors),");
rep("column: few(fixed([36.4, RY + 6.5, 58], [29.8, RY + 1.2, 72], 44, .04, S.column)", "column: few(fixed([35.2, RY + 4.4, 62], [29.8, RY + 1.2, 71.5], 46, .04, S.column)");
rep("pos: P(43.5, RY + 1.6, 92), look: headOf(ilian).add(V(-3, 2.6, -1)), fov: 36", "pos: P(40.5, RY + 1.5, 91.5), look: headOf(ilian).add(V(-2.4, 2.2, -1)), fov: 34");
fs.writeFileSync(f, s); fs.writeFileSync(g, t);
