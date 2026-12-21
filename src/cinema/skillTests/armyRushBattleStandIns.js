// Round 08 of the army-rush-battle test (the skill-parity loop, outputs/skill-tests/SKILL-PARITY-LOOP.md, rule 1, "use all five"; the user,
// 2026-12-01: "5 people can give a sense of a field full of people", his model BODY_ACTING S1, the line-up). FULL FIGURES WHERE A SHOT IS
// CLOSE TO THE FOOT: a shot of the anvil or of the raider line has five full figures across its frame, each standing in for a man of the
// battle (his copy left out for that shot: the battle's `hidden`), each with his own stance and his own idle (cineActing.lineup, as the
// body-acting test's line-up), answering what the battle has him answer at that moment (an arrow, a volley over his block: the battle's
// startle, played on a whole body: the board up and tipped to the sky (ARCHERY S4's rain), a duck, a flinch, a step back, a look up), and
// going down where he stands when an arrow is in him (cineActing.collapse), the arrow in his chest. The copies are only the soft band behind.
//   createStandIns({ battle, GY, pose }) -> { assign({ figs, ids, from, to, seed, kind, bases? }), draw(t), jobs, faces(names) }
//   kind 'hold': a line that waits (the anvil under its order, boards up, a look up at the arrows going over); 'struck': men under a volley;
//   'answer': men who answer an order, their swords going up each on his own frame (CROWD_SHOTS S3's three who lead)
//   (round 15) aim: { dir } on a 'struck' job: every board goes up over the head and is tipped up to face the volley falling from the sky (the
//   user's note of 2026-12-01: "Soldier should hold shield leveled or up to block the arrows"; ARCHERY S4), each man at his own height; a board
//   that takes a shaft knocks its man back on that frame (job.jolts). Overlapping startles are chained, each at its own strength, so a new one
//   that starts at nothing never replaces one at full strength in a frame (round 15, both critics' M2: a man in a deep duck stood up in one frame)
import * as T from 'three';
import * as A from '../cineActing.js';
import { aimBoard } from '../cineSwordFight.js';

const F = 1 / 30;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const EASED = ['armL', 'elbowL', 'wristL', 'shrugL', 'armR', 'elbowR', 'wristR', 'shrugR', 'headYaw', 'headPitch', 'headRoll', 'twist'];
/** A startle record's strength at t, by the battle's own rule (cineArmyBattle startleAt: up over `rise` frames from t0, down from `hold` to `end`). */
const strengthOf = (r, t, dt) => ease((t - r.t0) / (r.rise * dt)) * (1 - ease((t - r.hold) / Math.max(1e-6, r.end - r.hold)));

export function createStandIns({ battle, GY = 3, pose }) {
  const jobs = [];
  /**
   * Five (or n) full figures in one shot: figs[i] stands in for the battle's man ids[i] from `from` to `to`. Returns the job (its hidden list:
   * push it to the battle's `hidden`; its faces: [{ who: fig, t, emotion, look? }] for a faceScript).
   */
  // (round 09, marks: [{ x, z }] where each stands for the shot instead of his man's own place (the five on ONE depth band across the lens, each within a step of his
  //  man's place: BODY_ACTING S1's line-up, Gemini's section 4); fallDir: the way a struck man goes down (away from the lens, Opus M1))
  // (round 10: adds, [i] -> t -> a pose added over man i's stance and idle (a look up, a turn of the head to a neighbour); a hold with adds has no common look up; a mark's yaw turns him)
  // (2026-12-16, the skill tests' own contacts: spread, m: men who follow the battle (no marks) keep their own moves, each set aside across the rank, so
  //  no two of them stand nearer than that (their order and their middle kept): in a rank of the battle's spacing (1.3 m with its jitter of 0.3) a board
  //  and a raised sword went 15-22 cm into the next man's head and chest, the scout's INTO. A man's reach, blade and board clear the next man by 0.1 m)
  function assign({ figs, ids, from, to, seed = 1, kind = 'hold', bases = null, order = null, arrows = [], volleyAt = null, marks = null, fallDir = null, adds = null, aim = null, spread = 0 }) {
    const n = Math.min(figs.length, ids.length), men = ids.slice(0, n).map(id => battle.byId(id));
    let offsets = null;
    if (spread > 0 && !marks && n > 1) { const t_ = (from + to) / 2, W = men.map(m => battle.state(m.idx, t_)), yaw = W[0].yaw ?? 0, r = [Math.cos(yaw), -Math.sin(yaw)];
      const cx = W.reduce((a, w) => a + w.x, 0) / n, cz = W.reduce((a, w) => a + w.z, 0) / n, o = W.map((w, i) => ({ i, s: (w.x - cx) * r[0] + (w.z - cz) * r[1] })), S = [...o].sort((a, b) => a.s - b.s);
      const s0 = S.map(x => x.s); for (let k = 1; k < S.length; k++) S[k].s = Math.max(S[k].s, S[k - 1].s + spread);
      const shift = (s0.reduce((a, b) => a + b, 0) - S.reduce((a, x) => a + x.s, 0)) / n; for (const x of S) x.s += shift;   // (their middle where it was)
      offsets = []; for (const x of S) { const d = x.s - s0[S.indexOf(x)]; offsets[x.i] = { x: r[0] * d, z: r[1] * d }; } }
    const P = figs.map(f => A.posesFor(f));
    // (round 15: every startle each man answers in the shot, by its start, so overlapping ones are chained in qAt)
    const dt = 1 / (battle.fps ?? 30), startles = men.map(m => { const seen = new Map(); for (let t = from - 2; t < to + F; t += F) { const r = battle.state(m.idx, t).startle; if (r && !seen.has(r.t0)) seen.set(r.t0, r); } return [...seen.values()].sort((a, b) => a.t0 - b.t0); });
    // (round 15, the user's point 3: the board over the head and tipped up to face the arrows coming down: aimBoard on a raised arm, each man his own height)
    let aimed = null;
    // (checks-final: a line that holds ('hold') may raise its boards the same way, over the head and tipped up, so the faces read under the rims (aim.only: which men))
    if (aim?.dir && ((kind === 'struck' && volleyAt !== null) || kind === 'hold')) { const d = new T.Vector3(...aim.dir).normalize(), nw = d.clone().negate().add(new T.Vector3(0, aim.tip ?? .45, 0)).normalize();
      const AHEAD = p => A.blendPose(p.shieldBrace, p.shieldHigh, .5), HIGH = aim.mix === 'high' ? [p => A.blendPose(p.crouchReady, p.shieldHigh, .75), p => p.shieldHigh, p => A.blendPose(p.shieldHigh, p.shieldCrush, .5), p => A.blendPose(p.ready, p.shieldHigh, .85), p => A.blendPose(p.heroStand, p.shieldHigh, .8)]
        : [p => A.blendPose(p.crouchReady, p.shieldHigh, .75), p => A.addPose(AHEAD(p), { hips: [0, -.06, 0] }), p => A.blendPose(p.shieldHigh, p.shieldCrush, .5), AHEAD, p => A.blendPose(p.heroStand, p.shieldHigh, .8)];   // ('alt': every other board ahead at the head's height and tipped up, the face beside its rim; the rest over the head)
      aimed = figs.slice(0, n).map((f, i) => { const yaw = marks?.[i]?.yaw ?? battle.state(men[i].idx, volleyAt ?? from).yaw ?? 0, rt = [Math.cos(yaw), 0, -Math.sin(yaw)], fw = [-Math.sin(yaw), 0, -Math.cos(yaw)];
        const normal = [nw.x * rt[0] + nw.z * rt[2], nw.y, nw.x * fw[0] + nw.z * fw[2]];
        try { return aimBoard(f, A.addPose(kind === 'hold' ? P[i].shieldHigh : HIGH[(i + seed) % HIGH.length](P[i]), { headPitch: .12, twist: aim.twist ?? 0, headYaw: aim.head ?? 0 }), { side: 'L', normal, up: [0, 1, 0] }); } catch (e) { console.warn('stand-in board aim:', e.message); return A.addPose(P[i].shieldHigh, {}); } }); }
    // each his own stance (bases), two idle kinds and his own rhythm: cineActing.lineup, as the line-up of the body-acting test
    const B0 = bases ?? [
      p => A.blendPose(p.ready, p.shieldBrace, .55), p => p.shieldBrace, p => A.blendPose(p.heroStand, p.shieldBrace, .35), p => A.blendPose(p.crouchReady, p.shieldBrace, .5), p => A.blendPose(p.restStand, p.shieldBrace, .45),
    ];
    const IDLES = A.lineup(n, seed, { bases: figs.slice(0, n).map((f, i) => B0[i % B0.length](P[i])), kinds: [['shiftFoot', 'glance'], ['hitch', 'chinUp'], ['adjust', 'lookDown'], ['glance', 'heft'], ['chinUp', 'shiftFoot']], arms: [[.4, .8], [.5, .4], [.6, .7], [.3, .6], [.5, .5]], carry: figs.slice(0, n).map(() => ({ L: 'board', R: 'rest' })) });
    const job = { figs: figs.slice(0, n), men, from, to, kind, IDLES, P, seed, volleyAt, marks, offsets, adds, startles, aimed, aimOnly: aim?.only ?? null, jolts: men.map(() => []), falls: [], arrows: [], faces: [], hidden: men.map(m => ({ id: m.id, from, to })) };
    // a man an arrow is in: he goes down where he stands, folded over it or on his knees (cineActing.collapse), from the frame it arrives
    for (const a of arrows) { const k = men.findIndex(m => m.id === a.who); if (k < 0 || !(a.hitAt >= from && a.hitAt < to + 1)) continue;
      const s = battle.state(men[k].idx, a.hitAt - F), fig = figs[k], kinds = ['knees', 'fold', 'side'],   /* (the first: on his knees where he stands; folded forward he fell into the lens, b2) */ dir = fallDir ?? [a.to[0] - a.from[0], a.to[2] - a.from[2]], mk = marks?.[k] ?? s;
      job.falls[k] = { at: a.hitAt, arrow: a, fall: null, make: from0 => A.collapse(fig, { at: a.hitAt, kind: kinds[(seed + k) % kinds.length], from: from0, mark: { x: mk.x, z: mk.z, yaw: mk.yaw ?? s.yaw ?? 0, y: GY }, dir, ground: GY }) };   // (round 14: a mark's own facing, when the shot turns its man)
      job.faces.push({ who: fig, t: a.hitAt + F, emotion: 'pain', blink: false }, { t: a.hitAt + .9, who: fig, emotion: 'pain' }); }
    // (order: answer at these times, each his own frame: CROWD_SHOTS S3; the sword up straight over the head, held, down again)
    if (kind === 'answer' && order) job.acts = figs.slice(0, n).map((f, i) => { const p = P[i], t = order[i % order.length];
      const up = { ...p.commandRaise, ...A.reach(f, p.commandRaise, { side: 'R', toward: [.1 + .06 * i, 1, .14], extend: 1, blade: 'arm' }) };
      return A.act(f, { base: IDLES[i], beats: [{ name: 'the answer', at: t, wind: A.blendPose(p.ready, p.shieldBrace, .4), hit: up, anticipation: 5 + (i % 3), top: 1, strike: 3, hold: 10 + 3 * i, settle: 12, then: IDLES[i](t + 1), show: false }] }); });
    // (round 11, Opus m2: under a volley nobody is calm: 'resolve' read as a smile on the anvil's middle man (11.2); each his own face, the startles below follow)
    const HOLD_FACES = ['fury', 'alarm', 'fury', 'fear', 'alarm'], STRUCK_FACES = ['alarm', 'fury', 'fear', 'alarm', 'fury'];
    for (const [i, f] of job.figs.entries()) job.faces.push({ who: f, t: from - 1 / 30,   /* (checks-final, check-film-faces SMALL: set on the cut it was judged as a change) */ emotion: kind === 'answer' ? 'fury' : kind === 'hold' ? HOLD_FACES[i % 5] : kind === 'struck' ? STRUCK_FACES[i % 5] : 'resolve', snap: true, look: null });
    // (each answers the battle's startle with its face too, from the frame his body answers: fear, a start, a snarl, set jaw; FACIAL_ACTING's names)
    const FACE_OF = { fear: 'fear', shock: 'alarm', angry: 'fury', grim: 'resolve' };
    for (const [i, m] of men.entries()) { let was = null; for (let t = from; t < to; t += F) { const st = battle.state(m.idx, t).startle, on = st && st.k > .08 ? st.face : null; if (on && on !== was && !(job.falls[i] && t >= job.falls[i].at)) job.faces.push({ who: figs[i], t, emotion: FACE_OF[on] ?? 'alarm', blink: false, ...(kind === 'struck' ? { snap: true } : {}) /* (checks-final, check-film-faces HIDDEN: a man under the volley jolts into his answer at once; turned to his board, the change was made where the lens could not see it) */ }); was = on ?? was; } }
    jobs.push(job); return job;
  }
  /** The pose a startle asks of a whole body at its strength k (the battle's answer to an arrow or a volley: STARTLE_BODIES), over a base. */
  function startled(p, base, st, yaw) {
    const k = st.k, rel = wrap(Math.atan2(-st.dir[0], -st.dir[1]) - yaw), toward = clamp(rel, -1, 1) * .8;
    if (st.body === 'board') return A.addPose(A.blendPose(base, p.shieldHigh, clamp(k * 1.2)), { headPitch: .3 * k, lean: .08 * k, hips: [0, -.05 * k, 0] });
    if (st.body === 'dodge') return A.addPose(A.blendPose(base, p.crouchReady, k), { lean: .3 * k, roll: -.25 * Math.sign(rel || 1) * k, headYaw: .3 * toward * k });
    if (st.body === 'flinch') return A.addPose(A.blendPose(base, p.shieldBrace, .6 * k), { lean: -.2 * k, headYaw: -.5 * Math.sign(rel || 1) * k, headPitch: .15 * k });
    if (st.body === 'back') return A.addPose(base, { lean: -.24 * k, headYaw: .5 * toward * k, headPitch: .2 * k });
    return A.addPose(base, { headYaw: toward * k, headPitch: .35 * k });
  }
  function draw(t) {
    for (const j of jobs) {
      const on = t >= j.from && t < j.to;
      for (const [i, f] of j.figs.entries()) {
        if (!on) { if (f.userData.standIn === j) { f.visible = false; f.userData.standIn = null; } continue; }
        f.visible = true; f.userData.standIn = j;
        const m = j.men[i], s = battle.state(m.idx, Math.min(t, j.falls[i]?.at ?? t)), yaw = j.marks?.[i]?.yaw ?? s.yaw ?? 0, fl = j.falls[i];
        if (fl && t >= fl.at) { if (!fl.fall) { fl.q0 = qAt(j, i, fl.at - F, s, yaw); fl.fall = fl.make(fl.q0); } const q = fl.fall(t), { x, z, yaw: y2, ...rest } = q;
          // (round 15: his arms and head go from where they were over 5 frames as his body goes down on the hit frame: with the board over his head, the collapse's
          //  first frame took the board arm 0.7 m down and the head round in one frame, a pop at 13.533-13.567)
          const u = (t - fl.at) / (5 * F); if (u < 1 && fl.q0) { const k = ease(u); for (const key of EASED) { const a = fl.q0[key], b = rest[key]; if (a === undefined || b === undefined) continue; rest[key] = Array.isArray(b) ? b.map((x_, n) => (a[n] ?? 0) + (x_ - (a[n] ?? 0)) * k) : a + (b - a) * k; } }
          pose(f, { x, z, yaw: y2, phase: 0, stride: 0 }, t, rest); continue; }
        const mk = j.marks?.[i] ?? (j.offsets?.[i] ? { x: s.x + j.offsets[i].x, z: s.z + j.offsets[i].z } : s), q = qAt(j, i, t, s, yaw), r = A.resolve(f, { x: mk.x, z: mk.z, yaw, y: GY }, q);
        pose(f, { x: r.x, z: r.z, yaw: r.yaw, phase: s.phase ?? 0, stride: !j.marks && (s.speed ?? 0) > .6 ? (s.stride ?? 0) : 0 }, t, r.q);
      }
    }
  }
  /** His pose at t: his stance and idle, an answer to an order, or the battle's startle on him. */
  function qAt(j, i, t, s, yaw) {
    let q = j.acts ? j.acts[i](t) : j.IDLES[i](t);
    if (j.adds?.[i]) q = A.addPose(q, j.adds[i](t));
    if (j.kind === 'hold' && !j.adds) q = A.addPose(q, { headPitch: .32 * smooth(j.from + .2 + .17 * i, j.from + .5 + .17 * i, t) * (1 - smooth(j.to - .5 + .05 * i, j.to - .1, t)) });   // (the arrows going over: each looks up on his own beat)
    // (ARCHERY S4's rain: as the volley comes down every board goes up and is tipped to the sky, each man on his own beat, his eyes up under its rim)
    let held = null, kHeld = 0;   // (round 15: the board arm as aimed, kept through any startle below: a duck or a flinch does not drop the board from over his head)
    if (j.kind === 'struck' && j.volleyAt !== null) { const k = smooth(j.volleyAt - .95 + .07 * i, j.volleyAt - .6 + .07 * i, t);
      if (k > 0 && j.aimed?.[i]) { q = A.addPose(A.blendPose(q, j.aimed[i], k), { lean: .025 * Math.sin(t * 2.3 + i * 1.7) * k, headYaw: .1 * Math.sin(t * 1.15 + i * 2.1) * k, hips: [0, -.03 * k, 0] }); held = q; kHeld = k; }   // (round 15: up over the head and tipped to the arrows, breathing under it)
      else if (k > 0) q = A.addPose(A.blendPose(q, j.P[i].shieldHigh, (i % 2 ? .3 : .55 + .08 * (i % 3)) * k), { headPitch: (i % 2 ? .3 : .2) * k, hips: [0, -.04 * k, 0] }); }   // (round 10, Opus m3, Gemini B2: every other man's board lower, his eyes up over its rim at the sky (ARCHERY S4's peek): every face had been behind its board)   // (b4: at 0.85 every face was behind its board from the side)
    if (j.kind === 'hold' && j.aimed?.[i] && (!j.aimOnly || j.aimOnly.includes(i))) { const k = smooth(j.from - .25, j.from + .2, t), a = j.aimed[i], out = { ...q };
      for (const key of ['armL', 'elbowL', 'wristL', 'shrugL']) { const b = a[key], c = q[key]; if (b === undefined) continue; out[key] = Array.isArray(b) ? b.map((x_, n_) => (c?.[n_] ?? 0) + (x_ - (c?.[n_] ?? 0)) * k) : (c ?? 0) + (b - (c ?? 0)) * k; } q = out; held = q; kHeld = k; }
    // (round 15: a shaft into his board knocks him back on its frame and he comes forward under it again: ARCHERY S4's stagger)
    for (const th of j.jolts?.[i] ?? []) { const u = t - th; if (u < 0 || u > .6) continue; const e = Math.exp(-u * 7); q = A.addPose(q, { lean: -.09 * e, headPitch: -.1 * e, hips: [0, -.03 * e, 0] }); }
    if (s.startle) { const recs = j.startles?.[i];
      if (recs?.length) { const dt = 1 / (battle.fps ?? 30); for (const r of recs) { if (!(t >= r.t0 && t < r.end)) continue; const k = strengthOf(r, t, dt); if (k > .01) q = startled(j.P[i], q, { ...r, k }, yaw); } }   // (round 15: chained, each at its own strength)
      else if (s.startle.k > .01) q = startled(j.P[i], q, s.startle, yaw); }
    // (checks-final, check-film-acting: a man under his board stood a statue 10-24 frames (a held duck replaces his breath): every man under a volley breathes over
    //  whatever he answers with, his chest, head and hips each at their own rate)
    if (j.kind === 'struck' && j.volleyAt !== null) { const k = smooth(j.volleyAt - 1.2, j.volleyAt - .8, t); if (k > 0) q = A.addPose(q, { lean: .035 * k * Math.sin(t * 3.1 + 1.7 * i), headYaw: .09 * k * Math.sin(t * 1.9 + 2.1 * i), headPitch: .04 * k * Math.sin(t * 2.6 + i), hips: [0, .012 * k * Math.sin(t * 2.7 + i), 0] }); }
    if (held && q !== held) { const out = { ...q }; for (const key of ['armL', 'elbowL', 'wristL', 'shrugL']) { const a = q[key], b = held[key]; if (b === undefined) continue; out[key] = Array.isArray(b) ? b.map((x, n) => (a?.[n] ?? 0) + (x - (a?.[n] ?? 0)) * kHeld) : (a ?? 0) + (b - (a ?? 0)) * kHeld; } q = out; }
    return q;
  }
  return { assign, draw, jobs, figures: () => [...new Set(jobs.flatMap(j => j.figs))] };
}
