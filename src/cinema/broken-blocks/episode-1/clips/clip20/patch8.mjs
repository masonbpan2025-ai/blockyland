import fs from 'node:fs';
const S = 'src/cinema/broken-blocks/episode-1/clips/';
let miss = 0;
const edit = (file, pairs) => { let s = fs.readFileSync(S + file, 'utf8'); for (const [a, b] of pairs) { if (!s.includes(a)) { console.log('MISSING in ' + file + ': ' + a.slice(0, 80)); miss++; continue; } s = s.replace(a, b); } fs.writeFileSync(S + file, s); };
edit('clip20/sets.js', [["[[-35.0, 1.95], [-36.2, 1.95], [-37.4, 2.9]]", "[[-35.0, 1.95], [-36.2, 3.3], [-37.4, 3.3]]"]]);
edit('clip20.js', [
  ["const CAMS = {", "const faceCam = (fig, name, t0, o, from, fstop, rate = .05) => { let c = null; return (t, k) => { if (!c) { pose(name, t0); const f = frameFor(fig, { ...shotKind('closeUp'), ...o }); c = sharpOn(pushIn(() => ({ pos: f.pos.clone(), look: f.look.clone(), fov: f.fov }), { from, rate }), fig, fstop); pose(name, t); } return c(t, k); }; };\nconst CAMS = {"],
  ["hall2: sharpOn(fixed('keep', [70.6, F + 1.2, -34.6], [68.5, DAIS + 1.0, -37.5], 38, .04, S.hall2), ilian, 3.4),", "hall2: faceCam(ilian, 'hall2', S.hall2 + .5, { size: 1.0, side: 'front', height: 'chest' }, S.hall2, 3.0, .04),"],
  ["fixed('keep', [71.5, F + 1.25, -34.4], [67.6, F + 1.1, -36.8], 62, .03, S.hall3)", "fixed('keep', [68.5, F + 1.45, -34.15], [68.5, F + 1.1, -37.2], 66, .03, S.hall3)"],
  ["fixed('keep', [71.4, F + 1.35, -35.0], [68.4, F + 1.2, -36.6], 62, .04, S.summon)", "fixed('keep', [70.4, F + 1.3, -36.5], [68.2, F + 1.25, -36.5], 40, .04, S.summon)"],
  ["fixed('keep', [60.8, F + 2.0, -26.4], [67.8, F + 1.2, -31.5], 40, .03, S.ride)", "fixed('keep', [62.0, F + 5.3, -26.5], [68.0, F + .8, -31.5], 46, .03, S.ride)"],
  ["fixed('qi', [97.0, LEC_Y + 1.7, 35.6], [99.2, LEC_Y + 1.25, 31.7], 40, .04, S.gold)", "fixed('qi', [99.7, LEC_Y + 1.55, 29.2], [99.2, LEC_Y + 1.15, 32.0], 40, .04, S.gold)"],
  ["fixed('qin', [-89.5, LEG_Y + 1.7, -1.4], [-84.5, LEG_Y + 1.1, 3.6], 56, .03, S.legion)", "fixed('qin', [-91.0, LEG_Y + .45, 2.0], [-83.0, LEG_Y + 1.3, 4.4], 50, .06, S.legion)"],
  ["await createMinecraftSword(hostTpl.handR, 'iron_sword', { length: .95, depth: .06, metalness: .3, roughness: .5 });\n", ""],
  ["faceSets: EXPRESSIONS, weapon: null });", "faceSets: EXPRESSIONS, weapon: 'sword' }); // (the army kit's own swords)"],
  ["{ armR: 2.9 * own, armRy: 0, armRz: .12 * own, elbowR: 0 }", "{ brandish: own }"],
]);
console.log(miss ? miss + ' missing' : 'all applied');
