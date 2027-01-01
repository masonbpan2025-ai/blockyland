// Regenerates yanBattle/world.js from the hammer-and-anvil test's film (run from src/cinema: node broken-blocks/episode-3/clips/yanBattle/gen-world.mjs).
// The battle of Yan (B-07, 2026-12-18): the test's whole world (its battle, cast, crowds, set pieces, arrows, lenses, faces and directors) in one function
// that takes the episode's stage and a Group for the scene (clip 19's pattern, gen-magicWorld.mjs). Left out: the test's own stage, sky, far and near land,
// light, look rig, sound, ?plan map, compaction, warm-up and checks. Changed: the people are the episode's (yanBattle/kit.js: Haldor in his armour on the white
// warhorse in gold barding, the Raider Chief, Qi's azure-and-gold foot, archers and riders, the raiders as clip 2 makes them, with axes and dark boards), and
// two cues are the clip's (env.brandishAt: when Qi's centre answers the order; env.copy: a hook on every copy's pose, for clip 3's about-face).
import fs from 'fs';
const src = fs.readFileSync('skillTests/hammerAnvilFilm.js', 'utf8').replace(/\r\n/g, '\n').split('\n');
const find = (re, from = 0) => { const i = src.findIndex((l, k) => k >= from && re.test(l)); if (i < 0) throw new Error('nf ' + re); return i; };
const iImp = find(/^import /), iBody = find(/^const \{ person, SKIN \} = CAST_KIT;/), iNear = find(/^\/\/ -+ the near land, now the lenses/), iFew = find(/^\/\/ -+ the few in focus/), iSound = find(/^\/\/ -+ sound \(the plan's 2\.11\)/);
const fixImport = l => l.replace(/from '([^']+)'/, (m, p) => `from '${p.startsWith('./') ? '../../../../skillTests/' + p.slice(2) : p.startsWith('../../') ? '../../../../../' + p.slice(6) : p.startsWith('../') ? '../../../../' + p.slice(3) : p}'`);
const head = src.slice(iImp, iBody), imports = head.filter(l => /^import /.test(l)).map(fixImport), headCode = head.filter(l => !/^import /.test(l));
let s = [...headCode, ...src.slice(iBody, iNear), ...src.slice(iFew, iSound)].join('\n');
const rep = (x, y) => { if (!s.includes(x)) throw new Error('nf ' + x.slice(0, 90)); s = s.replace(x, y); };
const rx = (re, y) => { if (!re.test(s)) throw new Error('nf ' + re); s = s.replace(re, y); };
// ---- the set: the episode's stage and the group; the falling snow round the lens in the scene itself (it follows the camera in world coordinates)
rep("const stage = await createStage({ seed: 4417, chunks: 6, cine: true });\nconst { scene, put, fill } = stage;", "const stage = env.stage;\nconst scene = env.group, put = () => {}, fill = () => {};");
rep("Object.assign(stage, addSkyAndHorizon(stage, []), { groundAt });\nstage.clouds.visible = false; stage.groundPlane.material.color.set(0xe9ecf2);\nconst FAR = SET.buildFarLand(stage, { GY });\n", "");
rep("SNOWFALL = SET.createSnowfall(scene)", "SNOWFALL = SET.createSnowfall(env.root)");
rep("applyLook(stage, BASE);\nconst rig = createLookRig(stage, { default: 'natural' });\n", "");
// ---- the people: the episode's (kit.js)
rep("const haldor = haldorFig(); SF.surfaceFigure(haldor, { skin: LOOKS.haldor.skin });\nreplacePaintedFace(haldor, LOOKS.haldor, IF.paintedFace); haldor.userData.skin = LOOKS.haldor.skin;", "const haldor = await KIT.figure('haldorArmour', 'haldor');");
rx(/const chief = \(\(\) => \{ const was = SKIN\.pillager;[^\n]*\n/, "const chief = await KIT.figure('raiderChief', 'chief');\n");
rep("replacePaintedFace(chief, LOOKS.chief, IF.paintedFace); chief.userData.skin = LOOKS.chief.skin;\n", "");
rep("SF.pauldrons(chief, { base: '#5a4636', mid: '#6e5a46', plateC: '#8a7660', glow: null, seed: 41 });\n", "");
rx(/  const f = person\(\{ name, skin, robe: c,[\s\S]*?SF\.belt\(g, \{ colour: '#2a1c14', buckle: GOLD \}\); \} \}\);\n  SF\.surfaceFigure\(f, \{ skin, floor: !template \}\);\n  if \(acting\) \{ replacePaintedFace\(f, QI_FACE\(seed\), IF\.paintedFace\); f\.userData\.skin = QI_FACE\(seed\)\.skin; \}\n/, "  const f = await KIT.qi(name, { bow, rider, template, seed });\n");
rep("let f; try { f = mountainRaider(rider ? 5 : 2); } finally { SKIN.pillager = wasSkin; } f.name = name;", "let f; try { f = await KIT.raider(name, { rider, template, seed, left }); } finally { SKIN.pillager = wasSkin; } f.name = name;");
// (clip 4 round 02, Opus S-02: the test's close raiders have their hoods trimmed so their faces read under the boards; the episode's face stays, the trim comes back)
rep("  SF.surfaceFigure(f, { skin: '#a8845e', floor: !template });\n  if (!template) { replacePaintedFace(f, RAIDER_FACE(seed), IF.paintedFace); f.userData.skin = RAIDER_FACE(seed).skin; trimHood(f); }\n", "  if (!template) trimHood(f);\n");
rx(/  else \{ const \[hw, hh, hd\] = f\.spec\.head\.size, look = RAIDER_FACE\(seed\)[^\n]*\n/, "");
rep("rider || left ? 'iron_sword' : 'stone_sword'", "left ? 'iron_sword' : 'iron_axe'");
s = s.replace(/createMinecraftShield\((\w+)\.handL, \{ width: \.6, height: \.9, gripGap: \.125 \}\)/g, 'KIT.board($1, { width: .6, height: .9, gripGap: .125 })');
s = s.replace(/R\.createRideHorse\(/g, 'KIT.horse(');
rep("const D0 = await createDirector({ story, stage, cast: ALL_FIGS, audioDir: null });", "const D0 = await env.makeDirector(ALL_FIGS);");
// ---- the clip's cues on the copies
rep("const a0 = ST.order + 24 * F + 18 * F * h1", "const a0 = (env.brandishAt ?? (ST.order + 24 * F)) + 18 * F * h1");
rep("      return f;\n    });\n    all.push(...list); }", "      env.copy?.(f, s, u, t, row, col, h1);\n      return f;\n    });\n    all.push(...list); }");
// ---- the shots without the test's look rig (the clip lights its own)
rep("const shots = rig.shots(shotsRaw.map(({ subject, id, ...s }) => ({ ...s, look: LOOK(subject ?? (t => s.cam(t).look), id), ...(SMEARS[id] ? { smear: SMEARS[id] } : {}) })));", "const shots = shotsRaw;");
// ---- clip 3, round 02 (the two critics, 2026-12-18), for every clip of the battle:
// the episode's barded warhorse is longer than the test's horse: QF3 and QF4 stand further out along S03's band, so QF3's raised sword clears the horse's head
// (Gemini F-01); the order lens takes them in (its `also`)
rep("order: { QF1: [-3.13, -.2], QF2: [-1.5, .25], QF3: [1.55, -.25], QF4: [3.24, .15] }", "order: { QF1: [-3.13, -.2], QF2: [-1.5, .25], QF3: [2.0, -.4], QF4: [3.62, .15] }");
// S04's lens 18 degrees nearer the five's faces, so the low sun is on the faces it sees, none black under a hood (Opus F-06)
rep("frameFor(chief, { size: .62, height: 'waist', side: -48,", "frameFor(chief, { size: .62, height: 'waist', side: -30,");
// the Chief carries no board in the episode: his empty left arm hangs at rest, not cocked for a shield (Gemini F-09)
rep("const P = PF(fig), stand = A.idle(seed, { base: P.heroStand,", "const P = PF(fig), stand = A.idle(seed, { base: fig === chief ? { ...P.heroStand, armL: P.restStand.armL, elbowL: P.restStand.elbowL } : P.heroStand,");
// env.early(who): a clip's shot that shows Haldor or the Chief before the test's own shot of them has his four standing by him at their marks, in the idle they
// stand in when the test first shows them (Gemini F-07: nobody pops in at the cut)
rep("if (first) { if (t >= ST.haldorFace - 1e-6) standOn(g.f, g.m3, g.act3(t), t); continue; }", "if (first) { if (t >= ST.haldorFace - 1e-6 || env.early?.('haldor')) standOn(g.f, g.m3, g.act3(t), t); continue; }");
rep("if (own) for (const m of CHIEF_SET.men) standOn(m.f, m.mark, m.act(t), t); }", "if (own || env.early?.('chief')) for (const m of CHIEF_SET.men) standOn(m.f, m.mark, m.act(t), t); }");
// env.early('joust') (clip 4's roar, its round 02): Bors (T's QC) on his horse at the joust's start, before the hammer, from before his own shot, in the joust's own
// first pose (its paths hold their first point before they move), so a clip can show his face roaring with the hammer
rep("if (t >= ST.champOut && t < ST.hammerCharge) JOUSTED.draw(t); else JOUSTED.hide();", "if ((t >= ST.champOut || env.early?.('joust')) && t < ST.hammerCharge) JOUSTED.draw(t); else JOUSTED.hide();");
// env.haldorArm(t): a clip's own second for Haldor's sword arm (clip 4: his sword levelled at the raiders through his speech, the test's LEVEL after the order)
rep("HM.ride(st, { path: HPATH, hands: 'left', extra: H_ARM ? H_ARM(t) : {} });", "HM.ride(st, { path: HPATH, hands: 'left', extra: H_ARM ? H_ARM(env.haldorArm?.(t) ?? t) : {} });");
if (/\brig\b/.test(s.replace(/\/\/[^\n]*/g, ''))) console.warn('note: "rig" is still named in the body');
// (clip 4 round 02, Opus S-01: the archers' captain is Galen, the Prime Minister (STORY I.3), from his own card, his hands empty as his card has them: the test's
// captain piece poses him (his arm straight up on 'draw!', then down and out on the order))
rep("const CAP = footGrip(await qiSoldier('CAP', { template: false, seed: 41, acting: true })); CAP.props.shield?.removeFromParent(); CAP.props.shield = null;   // (a sword only: the plan's 2.4)",
  "const CAP = footGrip(await KIT.figure('galen', 'CAP'));   // (Galen, the archers' captain, from his card: no weapon; the captain piece poses his bare arm)");
// env.rider(entry, man, t, side): a clip's cue on a rider copy's pose (clip 4's roar: the hammer's riders answer, swords up and faces fierce, each on his own frame)
rep("expr: riderFace(s, m.id, fast, side, t), id: m.id, key: m.id }); }", "expr: riderFace(s, m.id, fast, side, t), id: m.id, key: m.id }); env.rider?.(rlist[rlist.length - 1], m, t, side); }");
// (clip 4 round 02, Gemini F-02: Qi's champion is Bors, from his card (bare-headed, his tabard), a sword in his fist as the test arms its QC)
rep("const JQ = await qiSoldier('QC', { rider: true, template: false, seed: 61, acting: true })", "const JQ = await (async () => { const f = await KIT.figure('bors', 'QC'); f.props.weapon = await createMinecraftSword(f.handR, 'iron_sword', { length: 1.0, depth: .06, hand: 'R', metalness: .26, roughness: .62 }); f.props.tip = tipOf(f.props.weapon, 1.0); return f; })()");
// (clip 4 round 02, Gemini F-06: a rider standing has his forearm up, the blade clear of his horse's barding; at the gallop as the test has it)
rep("{ armR: lerp(.9, 1.55 + .9 * hash01(id, 3), fast), elbowR: lerp(.8, .22 + .32 * hash01(id, 4), fast) }", "{ armR: lerp(.9, 1.55 + .9 * hash01(id, 3), fast), elbowR: lerp(1.5, .22 + .32 * hash01(id, 4), fast) }");
// (clip 4 round 02, Gemini F-10, F-11: a man running behind his board holds his sword low: the run's swing of the sword arm halved, so the blade stays under his chin)
rep("const runBehindBoard = (m, g, t, extra = {}) => { const rs = A.runStyle(g, { carry: 'shield', weight: 1, who: m.who }), P0 = m.P.shieldBrace;", "const runBehindBoard = (m, g, t, extra = {}) => { const rs0 = A.runStyle(g, { carry: 'shield', weight: 1, who: m.who }), rs = typeof rs0.armR === 'number' ? { ...rs0, armR: rs0.armR * .5 } : Array.isArray(rs0.armR) ? { ...rs0, armR: [rs0.armR[0] * .5, rs0.armR[1]] } : rs0, P0 = m.P.shieldBrace;");
// (clip 4 round 02, Gemini F-07: RF8 a little further from RF9, so his board is not in RF9's back)
rep("volleyLands: { RF9: [-3.2, .1], RF8: [-1.9, -.1] },", "volleyLands: { RF9: [-3.2, .1], RF8: [-1.72, -.1] },");
// (clip 5: Bors stands at the joust's start from the test's 14.30 in his own shot (`borsReady`, env.early('joust')): the champions' copies are hidden from then, so
// the copy does not stand in him; nobody sees the hammer's head between 14.30 and 15.90 in clip 4)
rep("...joustHidden(ST.champOut, ST.hammerCharge)", "...joustHidden(ST.champOut - 1.6, ST.hammerCharge)");
// (clip 5 round 02, Gemini B-01: in `hammerCharge` the riders' copies are drawn CHARGE_LEAD s ahead, and were hidden by that shifted second: QR1-QR5's copies came out of
// HIDDEN 0.2 s into the shot and stood in the full mounts (two heads on one horse). Hidden is read at the shot's own second; HIDDEN is not widened, so cavClose keeps them)
rep("function drawRiders(t) {", "function drawRiders(t, th = t) {");
rep("if (s.hidden || KO_NOW.has(m.id)) return;", "if ((th === t ? s.hidden : BATTLE.state(m.idx, th).hidden) || KO_NOW.has(m.id)) return;");
rep("drawRiders(tr);", "drawRiders(tr, t);");
// (clip 5 round 02, the critics' M-1 / B-02: `rdCharge`, the raider horse spurring at the hammer, as the test's hammerCharge piece: five of its front rank as full mounts
// (a pool of their own, RX1-RX5, so no other shot's mounts change), each galloping out of the troop toward the hammer from his own place in it, the lens
// HORSE S9 `ahead4` before them as the test's CAMS.hammerCharge, on the raiders' measure)
rep("const POOLS = { qi: [], rd: [] };", "const POOLS = { qi: [], rd: [], rdc: [] };");
rep("// HA1-HA3, the horse-archers", "for (let k = 0; k < 5; k++) POOLS.rdc.push({ rider: await raider(`RX${k + 1}`, { rider: true, template: false, seed: 10 + k }), horse: KIT.horse({ name: `RX${k + 1}'s horse`, coat: 'chestnut', size: HORSES.rdRiders.size, marking: k % 2 }), coat: 'chestnut' });\n// HA1-HA3, the horse-archers");
rep("const MOUNTED = [...POOLS.qi, ...POOLS.rd, ...HA, CH.victim];", "const MOUNTED = [...POOLS.qi, ...POOLS.rd, ...POOLS.rdc, ...HA, CH.victim];");
rep("...POOLS.rd.map((m, k) => [`RR${k + 1}`, m.rider]),", "...POOLS.rd.map((m, k) => [`RR${k + 1}`, m.rider]), ...POOLS.rdc.map((m, k) => [`RX${k + 1}`, m.rider]),");
rep("// S45 (CROWD S8)", `const RDCH = piece('rdCharge', () => { const [a, b] = shotOf('hammerCharge'), L = CHARGE_LEAD, ta = a + L, V = 10.5;
  const q = BATTLE.horseOf(BATTLE.men.find(m => m.unit === 'qiCav2' && m.row === 0).idx, ta);
  const hs = (m, t) => { try { return BATTLE.horseOf(m.idx, t); } catch { return null; } }, ms = BATTLE.men.filter(m => m.unit === 'rdCav' && m.kind === 'horse' && hs(m, ta)?.ridden && hs(m, b + L)?.ridden); if (ms.length < 5) return [];
  let cx = 0, cz = 0; for (const m of ms) { const h = BATTLE.horseOf(m.idx, ta); cx += h.x / ms.length; cz += h.z / ms.length; }
  let fx = q.x - cx, fz = q.z - cz; const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n; const rx = -fz, rz = fx;
  const at0 = m => BATTLE.horseOf(m.idx, ta), along = m => (at0(m).x - cx) * fx + (at0(m).z - cz) * fz, lat = m => (at0(m).x - cx) * rx + (at0(m).z - cz) * rz;
  const front = [...ms].sort((p, o) => along(o) - along(p)).slice(0, 5).sort((p, o) => lat(o) - lat(p)), out = [];   // (the front five; the lens's end first, the one furthest right of their way)
  for (const [k, m] of front.entries()) { const h0 = at0(m), keys = [];
    for (let t = a - 1.2; t <= b + .8 + 1e-6; t += .1) keys.push([+t.toFixed(3), h0.x + fx * V * (t - a), h0.z + fz * V * (t - a)]);
    const as = RIDERS.assign({ id: m.id, side: 'rdc', from: a, to: b, hands: 'left', keys }); if (as) { as.role = k; out.push(as); } }
  if (!out.length) return [];
  const lead = out[0], hY = RM.head;
  CAMS.rdCharge = t0 => { const s = lead.path.sample(t0), k = t0 - a; return { pos: new T.Vector3(s.x + fx * (4.0 - .35 * k) * hY + rx * .22 * hY, GY + .23 * hY, s.z + fz * (4.0 - .35 * k) * hY + rz * .22 * hY), look: new T.Vector3(s.x - rx * 1.5 * hY, GY + .48 * hY, s.z - rz * 1.5 * hY), fov: 50, roll: 0 }; };
  return out; }) ?? [];
// (clip 5 round 02, Gemini M-02 / M-04: the raiders' champion rode with his arms hanging until his board came up 26 frames before the blow: his board in his horse's
// barrel, his axe down along his leg, and both came into the frame at the cut to champsClose. He rides with his axe carried as the riders carry theirs (cutPoses'
// carry, held: no move) and his board held a little before him (four-tenths of the test's brace), and the test's guard brings it the rest of the way up)
const JR_BRACE = { armL: [1.0, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 }; let JR_CARRY = null;
function jrCarry(t) { const tc = JOUSTED.tc; if (t >= tc + F - 1e-6) return;
  if (!JR_CARRY) { try { JR_CARRY = Object.fromEntries(Object.entries(cutPoses(JR, [1, 0, 0]).carry).filter(([k]) => /R$/.test(k))); } catch (e) { JR_CARRY = {}; console.error('jrCarry', e); } }
  const g = Math.min(1, Math.max(0, (t - (tc - 26 * F)) / (7 * F))), k = .4 + .6 * g * g * (3 - 2 * g);
  const ex = { ...JR_CARRY, ...Object.fromEntries(Object.entries(JR_BRACE).map(([key, val]) => [key, Array.isArray(val) ? val.map(x => x * k) : val * k])) };
  JOUSTED.mounts.r.ride(JOUSTED.paths.r.at(t), { path: JOUSTED.paths.r, hands: 'none', extra: ex }); }
// S45 (CROWD S8)`);
rep("JOUSTED.draw(t); else JOUSTED.hide();", "{ JOUSTED.draw(t); jrCarry(t); } else JOUSTED.hide();");
// (rdCharge's own keep-out: the copies the test's keepOut would leave out of its lens (in the round 02 frames a hammer rider's copy crossed the lens at the
// shot's end, his horse's belly over half the frame); read while the clip's env.early('rdCharge') says its shot is drawn, in place of hammerCharge's)
rep("KO_NOW = KEEP.get(SHOT_NOW) ?? EMPTY;", "KO_NOW = env.early?.('rdCharge') && RDCH.length && CAMS.rdCharge ? (RD_KO ??= piece('rdCharge: keepOut', () => keepOut({ battle: BATTLE, cam: CAMS.rdCharge, from: ST.hammerCharge, to: endOf('hammerCharge'), few: RDCH.map(a => a.id), heads: t => RDCH.map(a => riderAt(a, t)), ground: GY, half: { foot: .9, horse: 1.3 }, headOf: (m, t0) => horseHead(m, m.kind === 'horse' ? t0 + CHARGE_LEAD : t0) })) ?? EMPTY) : KEEP.get(SHOT_NOW) ?? EMPTY;");
rep("const JR_BRACE = {", "let RD_KO = null; const JR_BRACE = {");
// (clip 5 round 02, m-4: Bors carries his card's board, the game's shield in Qi's colours, on his rein arm)
rep("f.props.tip = tipOf(f.props.weapon, 1.0); return f; })()", "f.props.tip = tipOf(f.props.weapon, 1.0); f.props.shield = KIT.board(f, { width: .6, height: .9, gripGap: .125 }); return f; })()");
// (clip 7, 2026-12-18: the clip's own shots among the pulled-up riders: copies the clip names are not drawn while env.keepOut gives them (its own keep-out, constant
// through its block of shots); the pull-up's riders, the bowl's geometry, Bors's horse and the riders' pool are handed out)
rep("KEEP.get(SHOT_NOW) ?? EMPTY;", "KEEP.get(SHOT_NOW) ?? EMPTY; { const kx = env.keepOut?.(t0); if (kx?.size) KO_NOW = new Set([...KO_NOW, ...kx]); }");
// (clip 6 round 02, the Opus critic's M-03: T's own fault 3, "S31 with only snow behind: if the south blocks are not in its frame at a turn of 28, use 18": the Yan
// copy's f2a lens turned 18; hammerAnvilDuels.js, which the test imports, is not touched)
// (Gemini's F-07: f2b's lens turned 12 degrees off D5, who fell and rose on its line behind D2's Qi man; F-04: f2c, T's weak overhead close lens (T's own S17
// note: "film a sweep as SWORD_FIGHT does"), is the test's low two-shot `lean` turned 20 degrees, both men whole)
rep("for (const [id, [pid, cname, turn]] of Object.entries(DUEL_SHOTS)) { let c = DU.camOf(pid, cname, turn);", "for (const [id, [pid, cname0, turn0]] of Object.entries(DUEL_SHOTS)) { const YT = { f2a: 18, f2b: -12, f2c: 20 }, turn = YT[id] ?? turn0, cname = id === 'f2c' ? 'lean' : cname0; let c = DU.camOf(pid, cname, turn);");
// (clip 6 round 02, Gemini's F-03: footMeet's men stood bolt upright with the sword through the chest, and D1's Qi man had a board the duel takes off at the cut: the
// board is shown as DU.draw shows it (the duels of footMeet carry none) and each man comes to his own duel's guard, the sword-fight kit's)
rep("const guard = left ? A.mirrorPose(A.carryArm(fig, Q.ready, 'guard')) : { ...A.carryArm(fig, Q.ready, 'guard'), ...(fig.props.shield ? boardOf(fig, 'shieldBrace') : {}) };", "const KS = P.MV.kits, guard = fig === P.q ? KS.KA2.guard : KS.KB.guard;");
rep("m.fig.visible = true; if (m.fig.props.shield) m.fig.props.shield.visible = true;", "m.fig.visible = true; if (m.fig.props.shield) m.fig.props.shield.visible = false;");
// (Gemini's F-02: Galen has no sword: his 'draw!' starts from his own hanging arm and he comes back to it, not to an unseen sword's rest; his arms keep their roots in
// his trunk (ironFigure shoulderCaps); F-02 and F-11: the five on the band spaced so his fist and the bows clear the quivers, and the band's lens 5 degrees wider so the
// last archer stays whole through its dolly)
rep("const low = { ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [.3, -.6, .5], extend: .95, blade: [.3, -.4, .85] }) };", "const low = { ...P.heroStand };");
rep("const rest = { ...P.heroStand, ...A.reach(fig, P.heroStand, { side: 'R', toward: [.35, -1, .25], extend: .97, blade: [.4, -.35, .85] }) };", "const rest = { ...P.heroStand };");
rep("const CAP = footGrip(await KIT.figure('galen', 'CAP'));", "const CAP = footGrip(await KIT.figure('galen', 'CAP')); IF.shoulderCaps?.(CAP);");
rep("archersOrder: { AR4: [2.85, -.05] },", "archersOrder: { CAP: [-3.05, -.2], AR1: [-1.5, .1], AR2: [-.05, -.1], AR3: [1.4, .05], AR4: [2.95, -.05] },");
rep("for (const [id, [pid, cname0, turn0]] of Object.entries(DUEL_SHOTS))", "if (CAMS.archersOrder) { const c0 = CAMS.archersOrder; CAMS.archersOrder = Object.assign((t, k) => { const r = c0(t, k); if (!r) return r; const a = CAP.position, b = archerFigs[archerFigs.length - 1].position, d = new T.Vector3(b.x - a.x, 0, b.z - a.z).normalize(); return { ...r, pos: r.pos.clone().addScaledVector(d, .55), look: r.look.clone().addScaledVector(d, .55), fov: (r.fov ?? 38) + 8 }; }, c0); }\n  for (const [id, [pid, cname0, turn0]] of Object.entries(DUEL_SHOTS))");

// (clip 6 round 02, Gemini's F-05: a close raider is the game's vindicator (buildClose), which has no hood to trim: trimHood is for the kit's hooded raider only)
rep("if (!template) trimHood(f);", "if (!template && !f.userData.gameMob) trimHood(f);");
// (clip 6 round 02: the close archers are the game's Qi archers now (buildClose), whose hood has no edges to trim)
rep("trimArcherHood(f); archerFigs.push(f);", "if (!f.userData.gameMob && f.props.hood) trimArcherHood(f); archerFigs.push(f);");
// (clip 7 round 02, S-08: in Yan's copy of S42 the bowled man thrown 1.1 m, so he lands and lies inside T's lens beside the horse, as the test shows him)
rep("const fall = S.knockdown(BW, { at: tb, from: [w.x, w.z], dir: hf, dist: 1.9, apex: .4, slide: .5,", "const fall = S.knockdown(BW, { at: tb, from: [w.x, w.z], dir: hf, dist: 1.1, apex: .4, slide: .3,");
// (clip 2, B-10, 2026-12-18: the night at the gate, before Qi is on the field. Two hooks no other clip passes, so clips 3-8 draw as before: a copy the env's copy
//  hook marks `skip` is not drawn (env.skipCopy), and a side's riders are not drawn while env.skipRider(side, t) says so)
rep("ARMIES[kind].draw(all); DRAWN.foot.push(...all);", "ARMIES[kind].draw(env.skipCopy ? all.filter(f => !f.skip) : all); DRAWN.foot.push(...all);");
rep("if ((th === t ? s.hidden : BATTLE.state(m.idx, th).hidden) || KO_NOW.has(m.id)) return;", "if ((th === t ? s.hidden : BATTLE.state(m.idx, th).hidden) || KO_NOW.has(m.id) || env.skipRider?.(side, t)) return;")
// (B-20, 2026-12-21, clip 3 at 0:28: "there is no army here, but at the end a bunch of army appeared". The copies a test shot leaves out are left out of ITS lens: a clip's
// own lens at the same test seconds drew the hole they left. env.testLens(t) names the test shot whose lens the clip's frame uses, null for a lens of the clip's own:
// nobody is left out of that but what the clip itself names, env.keepOut)
rep(": KEEP.get(SHOT_NOW) ?? EMPTY;", ": KEEP.get(env.testLens ? env.testLens(t0) : SHOT_NOW) ?? EMPTY;");
// (2026-12-30, the user: "a few soldiers suddenly showing up and disappear": a man's place in the list changed when a man before him came or went, so the fallen men's
// weapons and arms jumped from side to side; now each man's own number. env.keepAll (clips 4-7): nobody is left out of a shot for standing readable behind the few, or for
// lying near the lens; only those in the few's way are)
for (const [x, y] of [
  [
    "AB.copyPose(s, { i, t }), y: GY, key: s.id })), ...ROUT",
    "AB.copyPose(s, { i: s.idx ?? i, t }), y: GY, key: s.id, sway: s.idx })), ...ROUT"
  ],
  [
    "({ ...f, y: GY, expr: ['fear', 'shock', 'fear', 'pain'][i % 4] })",
    "({ ...f, y: GY, sway: BATTLE.byId(f.id)?.idx ?? i, expr: ['fear', 'shock', 'fear', 'pain'][(BATTLE.byId(f.id)?.idx ?? i) % 4] })"
  ],
  [
    "filter(s => !KO_NOW.has(s.id)).map((s, i) => {",
    "filter(s => !KO_NOW.has(s.id)).map((s, i0) => { const i = s.idx ?? i0;"
  ],
  [
    "f.y = GY; f.key = s.id;",
    "f.y = GY; f.key = s.id; f.sway = i;"
  ],
  [
    "keepOut({ battle: BATTLE, cam: CAMS[sh.id], keepBehind: o.keepBehind ?? null,",
    "keepOut({ battle: BATTLE, cam: CAMS[sh.id], keepBehind: env.keepAll && !['champsClose', 'champPass', 'volleyLands', 'peek', 'volley2Lands'].includes(sh.id) ? -Infinity : o.keepBehind ?? null,"
  ],
  [
    "< (DEAD_R[sh.id] ?? 4.5) || (dz > 0 && dz < lz - .3)); }; })()",
    "< (env.keepAll ? DEAD_NEAR : DEAD_R[sh.id] ?? 4.5) || (!env.keepAll && dz > 0 && dz < lz - .3)); }; })()"
  ],
  [
    "const DEAD_R = {",
    "const DEAD_NEAR = 1.8, DEAD_R = env.keepAll ? {} : {"
  ],
  [
    "KEEP_FLEE = keepOut({ battle: BATTLE, men,",
    "KEEP_FLEE = keepOut({ battle: BATTLE, men, keepBehind: env.keepAll ? -Infinity : null,"
  ]
]) rep(x, y);
// (a man who flees in the rout is not also a body: the battle's own clock struck 24 of them down as they ran, each a second man popping in, and the crowd, over its size, dropped others)
rep("filter(s => s.dead > .5 && !KO_NOW.has(s.id)).map((s, i) => ({ ...AB.copyPose(s, { i: s.idx", "filter(s => s.dead > .5 && !ROUT0.ids.has(s.id) && !KO_NOW.has(s.id)).map((s, i) => ({ ...AB.copyPose(s, { i: s.idx");
const out = `// GENERATED by clips/yanBattle/gen-world.mjs from src/cinema/skillTests/hammerAnvilFilm.js (the hammer-and-anvil test's world): do not edit; change the generator.
// The battle of Yan (B-07, 2026-12-18, clip 3's builder): the test's code kept as it is, in a function that takes the episode's stage, a Group for the scene and the
// episode's people (yanBattle/kit.js); the field, sky, light, sound and checks are left out.
${imports.join('\n')}
export async function createYanBattle(env) {
  const KIT = env.kit;
${s.split('\n').map(l => '  ' + l).join('\n')}
  return { directors, reset, shots, CAMS, ALL_FIGS, ALL_HORSES, CAST, ST, CUT, PT, WARP, BATTLE, PHYSICS, SUBJECT, LOOK, story, haldor, chief, HALDOR_H, QF, RF, CAP, JQ, JR, JH, RIDERS, DU, ARCHERS, GEO: { rear: () => REAR, rear2: () => REAR2, bowl: () => BOWL, cutGeo: () => CUT_GEO }, RDCH, faces, settle, D0, SUN, BASE, GY, SMEARS, ARMIES, TPL, HIDDEN, hide, FPS };
}
`;
fs.writeFileSync('broken-blocks/episode-3/clips/yanBattle/world.js', out); console.log('world.js', out.length);
