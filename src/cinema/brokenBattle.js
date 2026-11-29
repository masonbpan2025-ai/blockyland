// Sword-and-shield battle choreography for The Age of Broken Blocks (usable by any blocky war film): every blow is
// data { t, by, to, move, res }, and from that list, for any moment, each fighter's pose, its lunge and knockback, and
// whether it is flying, lying dead or getting up. Pure functions of time, no three.js (the film poses its actors with
// the result). Pose keys are the figure rig's (ironFigure.js): armR [pitch, roll], elbowR, legL, kneeL, crouch, lean,
// twist, headPitch, kneel, fly, lie.
//
// The craft (film/guides/FIGHT_SCENES.md, WAR_ANIMATION.md, the villager-pillager reference): a slow, readable wind-up
// (0.3-0.7 s), a strike of two or three frames, a held contact (the hit-stop) and a heavier recovery; the one struck
// sells it (a parry jars the arm, a shield block skids the body back, a wound snaps the head and staggers, a killing blow
// topples the body, a great blow launches it on a ballistic arc several metres, to land, bounce and slide).

import { mixPose } from './cineFight.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = k => k * k * (3 - 2 * k);
const out3 = k => 1 - (1 - k) ** 3;

/** A soldier's guard (film/guides/FIGHT_SCENES.md 1b, the fight reference): a wide, low, bladed stance—left shield
 *  shoulder angled forward, right weapon shoulder coiled back (turn + twist < 0), back leg long, knees bent. */
export const GUARD = { turn: -.32, twist: -.14, legL: .55, kneeL: .45, legR: -.5, kneeR: .25, lean: .16, armL: [1.25, -.35], elbowL: 1.2, armR: [.8, .25], elbowR: .95, crouch: .15 };

// Each swing (for the right hand): wind (top of the anticipation), hit (the contact), times a/s/h/r (anticipation,
// strike, hold, recovery), weight 1-3, lunge (metres forward at contact).
// Sign convention (ironFigure.js: faces -z, right is +x, +Y rotation drives right shoulder forward):
//   right-hand forehand swings wind with turn/twist < 0 (coil right, 55-75°) and uncoil to turn/twist > 0 (past square)
//   left-hand bashes and right-hand backhand sweeps mirror the sign (wind > 0, hit < 0).
// state() counter-rotates headYaw against turn + twist so the fighter's eyes stay locked on the opponent throughout.
// After contact both bodies hold the extreme pose 0.14-0.3 s (or longer on a weapon bind via b.hold) before recovering.
export const SWINGS = {
  chop: { a: .4, s: .09, h: .2, r: .26, weight: 2, lunge: .35,
    wind: { turn: -.35, twist: -.55, armR: [3.05, .15], elbowR: 1.1, lean: -.16, armL: [1, -.5], legL: .45, kneeL: .35, legR: -.55, kneeR: .2, crouch: .12 },
    hit: { turn: .22, twist: .42, armR: [.45, .2], elbowR: .05, lean: .42, legL: .7, kneeL: .6, legR: -.65, kneeR: .1, armL: [-.5, -.5], crouch: .2 } },
  slash: { a: .32, s: .08, h: .14, r: .22, weight: 1, lunge: .25,
    wind: { turn: -.45, twist: -.7, armR: [1.85, 1.15], elbowR: .6, lean: -.08, armL: [.9, -.4], legL: .45, kneeL: .35, legR: -.55, kneeR: .2, crouch: .1 },
    hit: { turn: .28, twist: .52, armR: [1.4, -.95], elbowR: .1, lean: .28, legL: .6, kneeL: .5, legR: -.55, kneeR: .15, armL: [-.4, -.6], crouch: .18 } },
  thrust: { a: .3, s: .1, h: .2, r: .2, weight: 2, lunge: .36,
    wind: { turn: -.4, twist: -.48, armR: [1.0, .35], elbowR: 1.95, lean: -.1, armL: [1.2, -.3], legL: .45, kneeL: .35, legR: -.55, kneeR: .2, crouch: .1 },
    hit: { turn: .22, twist: .35, armR: [1.58, .48], elbowR: 0, lean: .45, legL: .8, kneeL: .7, legR: -.75, kneeR: .05, armL: [-.5, -.4], crouch: .15 } },
  bash: { a: .24, s: .08, h: .14, r: .22, weight: 2, lunge: .45,
    wind: { turn: .28, twist: .45, armL: [1.1, -.6], elbowL: 1.7, lean: .05, legL: .45, kneeL: .35, legR: -.5, kneeR: .2, crouch: .1 },
    hit: { turn: -.22, twist: -.38, armL: [1.5, -.15], elbowL: .45, lean: .34, legL: .65, kneeL: .5, legR: -.5, kneeR: .15, armR: [.3, .5], crouch: .15 } },
  /** a great two-handed blow from high over the shoulder (Vex-Ahl, Haldor, Balin) */
  overhead: { a: .62, s: .1, h: .26, r: .41, weight: 3, lunge: .4,
    wind: { turn: -.15, twist: -.22, armR: [3.1, -.15], elbowR: 1.2, armL: [3.0, .25], elbowL: 1.2, lean: -.25, legL: .45, kneeL: .3, legR: -.55, kneeR: .2, crouch: .1 },
    hit: { turn: .14, twist: .2, armR: [.6, -.05], elbowR: .1, armL: [.7, .15], elbowL: .2, lean: .48, legL: .75, kneeL: .65, legR: -.6, kneeR: .1, crouch: .25 } },
  /** a backhand sweep that clears everything in front (Vex-Ahl, cavalry cleave) */
  sweep: { a: .55, s: .11, h: .24, r: .36, weight: 3, lunge: .3,
    wind: { turn: .38, twist: .72, armR: [1.5, -1.15], elbowR: .7, lean: .05, armL: [.8, .5], legL: .45, kneeL: .35, legR: -.5, kneeR: .2, crouch: .12 },
    hit: { turn: -.32, twist: -.68, armR: [1.5, 1.15], elbowR: .1, lean: .24, legL: .55, kneeL: .45, legR: -.5, kneeR: .15, armL: [-.4, -.5], crouch: .18 } },
};

/** How the struck one reacts (pose at the contact, how far it is pushed back, how it ends). */
export const REACTS = {
  parry: { pose: { turn: -.25, twist: -.15, armR: [2.25, -.55], elbowR: .55, lean: -.08, legL: .6, kneeL: .5, legR: -.55, kneeR: .2, crouch: .14 }, push: .15 },
  block: { pose: { turn: -.4, twist: -.12, armL: [1.65, -.05], elbowL: 1.45, lean: -.12, legL: .6, kneeL: .5, legR: -.6, kneeR: .18, crouch: .22, headPitch: .12 }, push: .45 },
  shatter: { pose: { turn: .35, twist: .35, armL: [1.7, -.6], elbowL: .6, lean: -.32, legL: .4, kneeL: .35, legR: -.55, kneeR: .25, crouch: .18, headPitch: -.2 }, push: .9 },
  shrug: { pose: { lean: -.04, headPitch: -.05 }, push: .04 },
  hit: { pose: { turn: .3, twist: .45, lean: -.38, headPitch: -.45, headYaw: .35, armL: [.7, -.9], armR: [.7, .8], elbowR: .3, legL: .35, kneeL: .3, legR: -.45, kneeR: .2 }, push: .55 }, // the head snaps back, arms fly wide
  kill: { pose: { turn: .35, twist: .5, lean: -.5, headPitch: -.45, headYaw: .4, armL: [.9, -.9], armR: [.7, .9], legL: .3, kneeL: .25, legR: -.4, kneeR: .2 }, push: .45 },
  launch: { pose: { turn: .4, lean: -.6, headPitch: -.5, armL: [2.4, -.9], armR: [2.4, .9], legL: .7, kneeL: .5, legR: -.3, kneeR: .3 }, push: 0 },
  /** out of the way of a cut (film/guides/SWORD_FIGHT.md R7): ducked under it and a step back, the sword kept low, begun
   *  by the strike's first frame (state() starts it 0.22 s before the contact, as a parry is) */
  dodge: { pose: { turn: -.3, twist: -.2, lean: .3, crouch: .34, headPitch: .25, armR: [.7, .45], elbowR: 1.1, armL: [1.1, -.5], elbowL: 1.0, legL: .35, kneeL: .75, legR: -.75, kneeR: .5 }, push: .4 },
};

/** The fall time of a launch of d metres (a flat, fast arc: about 0.5-0.75 s). */
export const flightTime = (d, h = 1.4) => Math.sqrt(2 * h / 9.8) * 2 * (.55 + .02 * d);

/**
 * A battle's blows. blows: { t (contact), by, to, move, res, hold (optional bind hold seconds, e.g. 0.5-0.9 for a
 * weapon lock), kb (launch metres), h (launch height), side (-1..1 sideways share of a launch), rise (time to get up
 * after a launch), stay (true: a kill that stays on the ground; else dead bodies stay unless `vanish` gives seconds
 * until they dissolve) }.
 * opts.swings (opt-in; the default is SWINGS above, as every film has it): another table of the same swings, or
 * blow => swing for a table per fighter. cineSwordFight.fitSwings(fig, SWINGS) gives one whose blows land on a
 * straight arm with the blade on the forearm's line (film/guides/SWORD_FIGHT.md).
 */
export function createBattle(blows, { swings = SWINGS } = {}) {
  const B = [...blows].sort((a, b) => a.t - b.t), swingOf = typeof swings === 'function' ? b => swings(b) ?? SWINGS[b.move] : b => swings[b.move] ?? SWINGS[b.move];
  for (const b of B) {
    const m = swingOf(b); if (!m) throw new Error('no swing ' + b.move);
    if (!REACTS[b.res]) throw new Error('no reaction ' + b.res);
  }
  /** Everything about one fighter at time t (pushes count from `since`: the start of the fighter's current stand). */
  function state(name, t, since = -Infinity) {
    let pose = { ...GUARD }, lunge = 0, push = 0, active = null, reacting = null, smear = null, binding = false;
    let fate = null; // { kind: 'dead'|'flying'|'down'|'rising', t0, ... }
    let headSnap = 0; // how much a hit reaction overrides head-lock (0..1)
    for (const b of B) {
      const m = swingOf(b), h = b.hold ?? m.h, u = t - b.t;
      const isBind = h >= .35 && (b.res === 'parry' || b.res === 'block');
      if (b.by === name && u > -(m.a + m.s) && u < h + m.r) {
        // anticipation (ease into the wind-up), strike (fast), hold (or bind), recovery
        let p;
        if (u < -m.s) p = mixPose(pose, m.wind, smooth(clamp((u + m.a + m.s) / m.a)));
        else if (u < 0) p = mixPose(m.wind, m.hit, out3(clamp((u + m.s) / m.s)));
        else if (u < h) p = { ...m.hit };
        else p = mixPose(m.hit, GUARD, smooth(clamp((u - h) / m.r)));
        pose = p; active = b;
        lunge = m.lunge * (u < -m.s ? -.25 * smooth(clamp((u + m.a + m.s) / m.a)) : u < h ? lerp(-.25, 1, out3(clamp((u + m.s) / m.s))) : 1 - smooth(clamp((u - h) / m.r)));
        if (isBind && u >= 0 && u < h) {
          binding = true;
          lunge += .025 * Math.sin(t * 89 + b.t);
          pose.twist = (pose.twist ?? 0) + .04 * Math.sin(t * 73 + b.t);
        }
        if (u >= -m.s && u <= .04) smear = { move: b.move, k: clamp((u + m.s) / (m.s + .04)), weight: m.weight, t0: b.t - m.s, t1: b.t + .04 };
      }
      if (b.to === name) {
        const R = REACTS[b.res];
        if (u >= 0 && b.t >= since) push += R.push * out3(clamp(u / (.2 + R.push * .3)));
        if (b.res === 'kill' && u >= 0) fate = { kind: 'dead', t0: b.t, u, by: b.by, blow: b };
        if (b.res === 'launch' && u >= 0) {
          const T = flightTime(b.kb ?? 3, b.h ?? 1.4);
          const rise = b.rise != null ? b.rise : Infinity;
          if (u < T) fate = { kind: 'flying', t0: b.t, u, k: u / T, T, blow: b };
          else if (u < rise) fate = { kind: 'down', t0: b.t, u, T, blow: b };
          else if (u < rise + 1.1) fate = { kind: 'rising', t0: b.t, u, T, k: (u - rise) / 1.1, blow: b };
          else fate = null;
        }
        if (fate && fate.kind !== 'rising' && fate.kind !== 'flying') continue;
        const holdEnd = isBind ? h : .12, reactEnd = holdEnd + .38;
        if (u > -.22 && u < reactEnd && b.res !== 'launch') {
          // the reaction rises just before contact (a parry or a block meets the blow) and settles after
          const k = u < 0 ? smooth(clamp((u + .22) / .22)) * (b.res === 'parry' || b.res === 'block' || b.res === 'shatter' || b.res === 'dodge' ? 1 : .2)
            : u < holdEnd ? 1 : 1 - smooth(clamp((u - holdEnd) / .38));
          pose = mixPose(pose, R.pose, k);
          reacting = b;
          if (b.res === 'hit' || b.res === 'kill' || b.res === 'shatter') headSnap = Math.max(headSnap, k);
          if (isBind && u >= 0 && u < h) {
            binding = true;
            pose.twist = (pose.twist ?? 0) - .04 * Math.sin(t * 73 + b.t);
          }
        }
      }
    }
    // Keep the head locked on the opponent through hip turn + torso coil/uncoil (FIGHT_SCENES.md 1b)
    if (!fate || fate.kind === 'rising') {
      const bodyYaw = (pose.turn ?? 0) + (pose.twist ?? 0);
      const lock = clamp(-bodyYaw, -1.15, 1.15);
      pose.headYaw = lerp(lock, pose.headYaw ?? lock, headSnap);
    }
    // a launch: knockback is the arc, not the push
    let launched = null;
    for (const b of B) if (b.to === name && b.res === 'launch' && t >= b.t) launched = b;
    return { pose, lunge, push, active, reacting, smear, binding, fate, launched };
  }
  /** Where a launch carries a body: [back metres, side metres, height] at u seconds after the blow (then a slide). */
  function launchOffset(b, u) {
    const d = b.kb ?? 3, T = flightTime(d, b.h ?? 1.4), side = b.side ?? 0, slide = .55;
    if (u <= T) {
      const k = u / T, h = b.h ?? 1.4;
      return [d * k, d * side * k, 4 * h * k * (1 - k) + .15 * (1 - k)];
    }
    const s = out3(clamp((u - T) / .45));
    return [d + slide * s, (d + slide * s) * side, Math.max(0, .18 * Math.sin(clamp((u - T) / .3) * Math.PI))]; // one small bounce
  }
  /** The pose for a body that is flying, down, dead or getting up (null when it is fighting). fall: the topple time. */
  function fatePose(f, { fall = .45, crumple = false } = {}) {
    if (!f) return null;
    if (f.kind === 'flying') return { ...REACTS.launch.pose, fly: -lerp(.25, 1.45, f.k), headPitch: -.6, airborne: true };
    if (f.kind === 'down') return { crouch: 0, kneel: 0, lean: 0, twist: 0, turn: 0, headYaw: 0, lie: 'back', armL: [.5, -.6], armR: [.6, .7], legL: .25, legR: -.1, kneeL: .3, skid: f.u < f.T + .5 };
    if (f.kind === 'rising') {
      const k = f.k;
      if (k < .45) return { turn: 0, twist: 0, headYaw: 0, fly: -lerp(Math.PI / 2, .7, smooth(k / .45)), kneel: smooth(k / .45), armL: [1.2, -.4], armR: [.9, .3], headPitch: .2 };
      return { turn: -.2 * smooth((k - .45) / .55), kneel: 1 - smooth((k - .45) / .55), lean: lerp(.5, .14, smooth((k - .45) / .55)), armL: [1.25, -.35], elbowL: 1.2, armR: [.8, .25], elbowR: .95 };
    }
    if (f.kind === 'dead') {
      const k = clamp((f.u - .12) / fall);
      // a tall body (an End-Walker) folds to its knees and dissolves instead of falling its full length
      if (crumple) return { ...REACTS.kill.pose, crouch: 0, kneel: smooth(k), lean: .55 * smooth(k), headPitch: .45 * smooth(k), armL: [.5, -.5], armR: [.5, .5] };
      if (k < 1) return { ...REACTS.kill.pose, fly: -smooth(k) * Math.PI / 2, kneel: .35 * Math.sin(k * Math.PI) };
      return { crouch: 0, kneel: 0, lean: 0, twist: 0, turn: 0, headYaw: 0, lie: 'back', armL: [.3, -.9], armR: [.4, .8], legL: .2, legR: -.15, kneeL: .2, headPitch: -.2 };
    }
    return null;
  }
  /** Every contact as an impact: { t, by, to, move, res, weight } (for sparks, shake, hit-stop and sound). */
  const impacts = B.map(b => ({ ...b, weight: swingOf(b).weight + (b.res === 'launch' || b.res === 'shatter' ? 1 : 0) }));
  return { blows: B, state, launchOffset, fatePose, impacts };
}

/**
 * Derive a live combat facial expression from BAT.state() so fighters act during melee instead of holding a blank face
 * (FIGHT_SCENES.md, WAR_ANIMATION.md). Returns standard expression names supported by blockFace/paintedFace presets.
 */
export function combatExpression(st) {
  if (!st) return 'stern';
  if (st.fate?.kind === 'dead') return 'pained';
  if (st.fate?.kind === 'flying') return 'dread';
  if (st.fate?.kind === 'down') return 'pained';
  if (st.fate?.kind === 'rising') return 'strain';
  if (st.binding) return 'strain';
  if (st.reacting) {
    if (st.reacting.res === 'hit' || st.reacting.res === 'shatter' || st.reacting.res === 'kill') return 'shock';
    if (st.reacting.res === 'block' || st.reacting.res === 'parry') return 'strain';
  }
  if (st.active) return st.smear ? 'fierce' : 'angry';
  return 'stern';
}

/**
 * Audit a battle's blow table for choreography anti-patterns caught against the reference video:
 *   - metronomic turn-taking (4+ consecutive blows in one duel with uniform ~0.7-1.1 s spacing instead of bursts + breathers)
 *   - heavy finishers (launch/shatter/overhead) missing hit-stop (`stop`)
 *   - overlapping swings by the same attacker
 */
export function auditBattle(blows, { name = 'battle' } = {}) {
  const B = [...blows].sort((a, b) => a.t - b.t);
  const warnings = [];
  // Group by unordered fighter pair to check duel rhythm
  const byPair = new Map();
  const byAttacker = new Map();
  for (const b of B) {
    const by = typeof b.by === 'string' ? b.by : b.by?.name ?? '?';
    const to = typeof b.to === 'string' ? b.to : b.to?.name ?? '?';
    const pk = by < to ? `${by}<->${to}` : `${to}<->${by}`;
    if (!byPair.has(pk)) byPair.set(pk, []);
    byPair.get(pk).push(b);
    if (!byAttacker.has(by)) byAttacker.set(by, []);
    byAttacker.get(by).push(b);
    const m = SWINGS[b.move];
    if ((b.res === 'launch' || b.res === 'shatter' || m?.weight >= 3) && !b.silent && !(b.stop > 0)) {
      warnings.push(`${name}: heavy blow ${by}->${to} (${b.move}/${b.res}) at t=${b.t.toFixed(2)} has no hit-stop (stop)`);
    }
  }
  for (const [pk, list] of byPair) {
    if (list.length < 4) continue;
    const dts = [];
    for (let i = 1; i < list.length; i++) dts.push(list[i].t - list[i - 1].t);
    // Check any run of 3+ consecutive intervals (4+ blows) that are nearly identical and slow (> 0.55 s)
    for (let i = 0; i <= dts.length - 3; i++) {
      const seg = dts.slice(i, i + 3);
      const mean = seg.reduce((s, x) => s + x, 0) / seg.length;
      const spread = Math.max(...seg) - Math.min(...seg);
      if (mean > .55 && mean < 1.4 && spread <= .12) {
        warnings.push(`${name}: metronomic rhythm in ${pk} (${seg.map(d => d.toFixed(2) + 's').join(', ')}); vary bursts (0.25-0.45s) + binds/breathers`);
        break;
      }
    }
  }
  for (const [att, list] of byAttacker) {
    for (let i = 1; i < list.length; i++) {
      const prev = list[i - 1], cur = list[i], mPrev = SWINGS[prev.move], mCur = SWINGS[cur.move];
      if (!mPrev || !mCur) continue;
      const prevEnd = prev.t + (prev.hold ?? mPrev.h);
      const curStart = cur.t - mCur.s;
      if (curStart < prevEnd - .02 && !cur.silent) {
        warnings.push(`${name}: overlapping strike by ${att} at t=${cur.t.toFixed(2)} before previous hold ends at ${prevEnd.toFixed(2)}`);
      }
    }
  }
  return warnings;
}
