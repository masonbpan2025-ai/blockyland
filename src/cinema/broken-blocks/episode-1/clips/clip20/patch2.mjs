import fs from 'node:fs';
const f = process.argv[2]; let s = fs.readFileSync(f, 'utf8');
const hold = "G.hold(pSc1, S.hall1, 'R', CARRY); G.hold(pSc2, S.hall1, 'L', CARRY); // (the scribes stand with the scrolls ready in the carry)\n";
if (!s.includes(hold)) console.log('MISSING hold'); else s = s.replace(hold, '');
s = s.replace("const mg1 = pSc1.add(", hold.replace('S.hall1', 'S.hall1 + .1').replace('S.hall1', 'S.hall1 + .1') + "const mg1 = pSc1.add(");
fs.writeFileSync(f, s);
