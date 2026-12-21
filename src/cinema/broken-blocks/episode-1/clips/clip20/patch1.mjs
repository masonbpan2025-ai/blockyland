import fs from 'node:fs';
const f = process.argv[2]; let s = fs.readFileSync(f, 'utf8');
const rep = (a, b) => { if (!s.includes(a)) { console.log('MISSING: ' + a.slice(0, 70)); return; } s = s.replace(a, b); };
rep("const w = HR(t), z = -(AT.keep(0, 0, 0)[2]) ; const zl", "const w = HR(t); const zl");
rep(`  if (s.has('scribes') && s.has('messengers') && t >= S.scroll - .3) {
    if (t < mg1.taken) inHand(scM1, scribe1, 'R'); else inHand(scM1, msg1, 'R');
    if (t < mg2.taken) inHand(scM2, scribe2, 'L'); else inHand(scM2, msg2, 'L');
  }`, `  if (s.has('scribes')) {
    if (t < mg1.taken) inHand(scM1, scribe1, 'R'); else if (s.has('messengers')) inHand(scM1, msg1, 'R');
    if (t < mg2.taken) inHand(scM2, scribe2, 'L'); else if (s.has('messengers')) inHand(scM2, msg2, 'L');
  }`);
rep("army.draw(Camera.standing(legion, t, { y: 0 }).map(f => {\n    const own = ease(E.ORDER + .18 + .55 * ((f.key * 37) % 11) / 11, E.ORDER + .4 + .55 * ((f.key * 37) % 11) / 11, t);", "army.draw(Camera.standing(legion, t, { y: 0 }).map((f, i) => {\n    const own = ease(E.ORDER + .18 + .55 * ((i * 37) % 11) / 11, E.ORDER + .4 + .55 * ((i * 37) % 11) / 11, t);");
fs.writeFileSync(f, s);
