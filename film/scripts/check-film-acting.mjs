// Check the body acting of a film (film/guides/BODY_ACTING.md, src/cinema/cineActing.js auditActing): nobody named
// stands like a toy soldier, nobody in a group moves in step with a neighbour, every declared action has an
// anticipation, a fast strike and a held pose, and every declared landing bends its knees.
// A film that declares its acting exposes window.pilot.checkActing(options), which passes its cast, groups, actions and
// landings to auditActing (skilltest-body-acting.html is the example). Any other film page is still checked for what
// needs no declaration: its named cast (window.pilot.cast) standing stiff, and cast standing in the same pose.
// Reported kinds (the numbers are the reference's, outputs/references/pillager-invasion; cineActing.js auditActing):
//   still      a named actor in view with nothing moving 0.1 cm a frame for more than --still frames (8): a statue
//   sunk       a standing actor's boot or knee more than --sink m (0.05) under its ground
//   dead-hold  after an action, weapon, head and free hand all under 0.5 cm a frame for more than --dead frames (8)
//   long-hold  an action's pose standing more than --hold frames (16; the reference's blows and orders hold 10) without
//              another move; one declared hero: true, --heroHold (31)
//   unseen     an action whose weapon the lens sees under --seenMin (0.85) of its length in the hold, whose head or
//              weapon hand is out of frame, or more than --cover (0.35) of whose body is behind another figure; a
//              landing whose spread arms the lens sees under --seenMin of
//   small      an action that declares its size (order 1.0, hero 0.75, blow 0.45, leap 0.4 of the frame's height) and
//              is filmed under --sizeMin (0.8) of it; a landing whose crouch is under 0.8 of 0.5 of the frame
//   (not checked)  what the film asked the check not to look at (show: false, no size declared): printed, not counted
//   stiff      a named actor in view upright, symmetric, straight-legged, head square for over --stiff seconds (2)
//   in-step    two of a group whose strides stay locked together, or whose standing poses match, for over --together seconds (1)
//   no-wind    an action with under --wind frames (5) of anticipation, or one that is only the start of the strike
//   slow       an action whose strike takes more than --strike frames (5) at 30 fps
//   no-hold    an action whose pose is not held after the strike
//   no-squash  a landing out of a fall whose knees bend under --knee degrees (100) or whose hips stay above --hips of
//              standing (0.45): the reference's numbers. One declared blow: true (it ends in a blow into the ground):
//              --kneeBlow (70) and --hipsBlow (0.6), a floor: the reference's fold there is not measured yet
//   bent-reach  (round 04, the user's note: "the sword is straight out but the elbow is still bent") an action that
//              presents its weapon along the arm (within --reachAlong degrees, 60, of the line from shoulder to fist:
//              a point, a raise, a thrust, a blow landed) and ends with that elbow bent more than --reachBend degrees
//              (25) through its hold; a thrust (the reach grows --thrustGrow, 0.15, in the strike, the fist driven
//              along the blade; or declared thrust: true) whose forearm ends more than --thrustLine degrees (25) off
//              the blade. The reference's reaches end within 10-15 degrees of straight (shot 16 frames 1041-1056,
//              shot 22 1301-1316, shot 18 1150, shot 19 1188-1203). An action may declare reach: 'L' | 'R' | 'both'
//              (an empty hand that points, pushes or grabs) or reach: false (a guard: printed, not counted)
//   locked-elbow  a named actor in view whose elbow, bent more than --lockBent degrees (30), stays within --lockSpan
//              degrees (12) while that fist travels more than --lockTravel (1) arm's lengths about the chest inside
//              --lockFrames frames (12): an arm swung from the shoulder like a bracket. In the reference an arm that
//              travels is straight (shot 16: 1.7 arm's lengths in 6 frames) or its elbow is opening or shutting at
//              25-45 degrees a frame; a bent elbow that keeps its angle belongs to a carry, whose fist stays by the body
//   frozen-elbow  (round 05, the user: "almost all character's elbow is always bent at the same degree all time") a
//              named actor in view whose elbow stays within --frozenSpan degrees (8) for more than --frozenBent frames
//              (60) while bent over --lockBent (30), more than --frozenAny (90) at any angle, or more than --frozenRun
//              (20) while it runs. The reference: a bent carry holds 9-18 frames within 5 degrees in an action shot
//              (shot 16 frames 1030-1038, shot 12 766-784) and about 50 in the line-up (shot 7, where one arm leaves
//              what it carries for a gesture inside 2.8 s); a hanging arm drifts 3-5 degrees over 85 frames; both mace
//              arms of a runner pump 10-30 to 60-90 degrees every 8-16 frames (shots 17, 18)
//   snap       (round 05) an action in which the acting arm's elbow goes more than --snap degrees (70) in one frame, or
//              that fist travels more than --snapFist (1) arm's lengths about the chest in one frame (the reference's
//              fastest elbow: about 45 degrees a frame, shot 22; its order swings the fist 1.7 arm's lengths in 6 frames)
//   overshoot  (round 05) an action that presents its weapon along the arm, or is a reach, whose arm swings more than
//              --overshoot degrees (12) past where it is four frames after it arrives (a blade that trails in BEHIND
//              the arm is not one)
//   unseen also (round 05, the user: "the top third of the blade is above the frame ... the men behind are cut by the
//              bottom edge") for an action that declares inside: 0..1 (the share of its weapon's length that must be
//              inside the picture, the frame less its letterbox bars, through the hold) or with: [figures] (whole in the
//              picture with it, head to feet) and does not have them
//   bent-reach also (round 05) for an empty hand the film did not declare, thrown out in the strike (its reach grows
//              --thrownGrow, 0.2 of the arm) and left bent; an action whose declared tip is an empty hand is not asked
//              to show the weapon's length
//   A body pitched by `fly` is skipped only while it is in the air (round 03).
//   node film/scripts/check-film-acting.mjs skilltest-body-acting.html [--from=s] [--to=s] [--report] [--before]
// --report also prints each action's measured frames (window.pilot.actingReport, when the film has it).
// --before checks the stretches a film shows WITHOUT the skill (a before and after), which the normal run skips: the
//   film's checkActing({ before: true }). There the check must find faults, so --before exits 0 when it does and 1
//   when it finds none: that is the test that this check can see what it is for.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)

const page_ = process.argv[2];
if (!page_) throw new Error('usage: node film/scripts/check-film-acting.mjs <page.html> [--from=s] [--to=s] [--stiff=s] [--together=s] [--wind=frames] [--strike=frames] [--knee=deg] [--hips=share] [--still=frames] [--dead=frames] [--hold=frames] [--seenMin=share] [--sink=m] [--reachBend=deg] [--reachAlong=deg] [--thrustLine=deg] [--thrustGrow=share] [--lockBent=deg] [--lockSpan=deg] [--lockTravel=arms] [--lockFrames=frames] [--frozenSpan=deg] [--frozenBent=frames] [--frozenAny=frames] [--frozenRun=frames] [--snap=deg] [--snapFist=arms] [--overshoot=deg] [--thrownGrow=share] [--report] [--before]');
const arg = name => { const a = process.argv.find(a => a.startsWith(`--${name}=`)); return a ? Number(a.split('=')[1]) : undefined; };
const before = process.argv.includes('--before');
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3031, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1360, height: 960 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}export&cine=off&samples=1`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  const opts = Object.fromEntries(['from', 'to', 'stiff', 'together', 'wind', 'strike', 'knee', 'hips', 'kneeBlow', 'hipsBlow', 'still', 'dead', 'hold', 'heroHold', 'seenMin', 'sizeMin', 'cover', 'sink', 'reachBend', 'reachAlong', 'thrustLine', 'thrustGrow', 'lockBent', 'lockSpan', 'lockTravel', 'lockFrames', 'frozenSpan', 'frozenBent', 'frozenAny', 'frozenRun', 'snap', 'snapFist', 'overshoot', 'thrownGrow'].map(k => [k, arg(k)]).filter(([, v]) => v !== undefined));
  const declared = await page.evaluate(() => !!window.pilot.checkActing);
  if (before && !declared) throw new Error(`${page_} has no window.pilot.checkActing: --before needs a film that declares its before stretches`);
  if (!declared) console.log(`(${page_} declares no actions, landings or groups: checking its named cast for stiff stands and matching poses only)`);
  const foundAll = declared ? await page.evaluate(o => window.pilot.checkActing(o), { ...opts, ...(before ? { before: true } : {}) })
    : await page.evaluate(async o => {
      const P = window.pilot; if (!P.cast?.length) throw new Error('the film exposes neither window.pilot.checkActing nor window.pilot.cast');
      const A = await import('/src/cinema/cineActing.js'), rigged = P.cast.filter(a => a.chest && a.shinL);
      return A.auditActing({ render: t => P.renderFrame(t), camera: P.camera, duration: P.story.duration, fps: P.story.fps ?? 30, cast: rigged, groups: [rigged], cuts: (P.shots?.() ?? []).map(s => s.at), ...o });
    }, opts);
  const clock = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`;
  // (an entry with note: true is not a fault: it says what the film asked the check not to look at. Printed, never counted)
  const all = await Promise.resolve(foundAll), notes = all.filter(f => f.note), found = all.filter(f => !f.note);
  for (const f of found) console.log(`${clock(f.from).padStart(8)}-${clock(f.to).padEnd(8)} ${f.kind.padEnd(12)} ${f.who}: ${f.why}`);
  for (const f of notes) console.log(`   (not checked) ${f.who}: ${f.why}`);
  if (process.argv.includes('--report') && !before) {
    const rows = await page.evaluate(() => window.pilot.actingReport?.() ?? []);
    for (const r of rows) console.log(`  ${clock(r.at).padStart(8)} ${r.who.padEnd(8)} ${r.name.padEnd(28)} rise ${String(r.rise).padStart(2)} f  held at the top ${r.topHeld} f  strike ${r.strike} f  held after ${String(r.holdFrames).padStart(2)} f  drawn back ${(r.back * 100).toFixed(0)}%  top ${r.top} m/s`);
  }
  if (before) console.log(found.length ? `the check sees the faults of the before stretches: ${found.length} found (${[...new Set(found.map(f => f.kind))].join(', ')})` : 'NO SIGNAL: nothing found in the stretches made without the skill');
  else console.log(found.length ? `${found.length} acting problem(s)` : 'clean: bodies act (no stiff stand, no statue, nobody in step, no boot under the ground, every action winds up, strikes fast, holds and goes on living, is shown to the lens and ends in a move, every reach ends on a straight arm and does not whip past its mark, no arm snaps in one frame, no elbow is a bracket or keeps one angle for seconds, every landing squashes)');
  if (errors.length) console.error(errors.join('\n'));
  process.exitCode = before ? (found.length ? 0 : 1) : found.length ? 1 : 0;
} finally { await browser?.close(); await server.close(); }
