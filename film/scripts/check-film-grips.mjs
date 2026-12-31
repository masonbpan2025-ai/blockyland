// Check that every held object is held the right way round (film/guides/RIG_ANIMATION.md, SWORD_FIGHT.md): a sword, a
// spear, a bow, a cup or a scroll in a hand must not pass through the body of the one holding it (a blade turned back
// along the forearm or into the chest is the usual fault: a +Y blade on a raised arm with no wrist turn).
// Every `step` seconds (and the middle of every shot) it renders the frame and, for each visible actor, takes every
// visible prop parented under a hand, samples its pieces and reports any point, away from the grip itself, that lies
// inside another part of the holder's body (torso, head, arms, legs).
// What is sampled (changed 2026-11-25, body-acting round 01): a plain box by its corners and centre; any other mesh (an
// item sprite from minecraftWeapons.js, a merged model) by its own vertices, because its bounding box is mostly air (a
// sword's box is as wide as its guard all the way to the point). A skinned limb or torso (ironFigure.js: one mesh on
// two bones) is tested as two boxes, one riding each bone, so a bent arm is tested where it is; before, its one box
// stayed straight along the upper arm, and a blade held across a bent forearm was reported inside an arm that was not
// there. --boxes brings the old test back (bounding-box corners against unbent boxes).
// Tightened 2026-11-25 (body-acting round 02, after the critic's review): the handle below the fist is allowed no more
// than the grip itself (0.16 m; --handle=0.3 gives the first rewrite's allowance for a long pommel), a plain box is
// sampled every 10 cm over its faces (a long box held through a limb no longer hides between its corners), each of a
// limb's two boxes reaches half the limb's thickness past the joint (the wedge on the outside of a bent elbow or knee
// is body too), and the film is sampled every 0.1 s by default (it was once a second: a strike lasts 3 frames). A
// second fist within 0.3 m of the first is holding the same hilt: the handle inside that fist is not a fault.
// The handle's allowance depends on the part (2026-11-26, body-acting round 03: the critic's rule, after it read every
// point the tightened check found on two films). The handle BELOW the fist is allowed its own length (the weapon's
// handle below the grip + 4 cm, at most --own, 0.30 m) against the FOREARM that holds it and what is worn on it (a
// bracer, a gauntlet): the butt of a hilt held in line with the arm is seated in the cuff, hidden by the limb it is
// in, and every block figure has it. Against the UPPER ARM of that arm and what is worn on it (a pauldron) the same
// stretch of handle may touch but not pass: up to --upperDeep (0.03 m) deep is let through, deeper is reported. With
// the elbow folded (a sword carried on the shoulder) the wide pixels of an item sprite's hilt lie 1.6-1.8 cm in the
// upper arm and nothing shows from any side; a handle across a bent upper arm does show. (Round 03's builder had let
// the whole arm pass at any depth; the third review, 2026-11-26, looked at the four touches from four angles and set
// this depth: outputs/skill-tests/body-acting/round-03/critic/REVIEW.md, the lead's question (a). --arm=fore reports
// any touch of the upper arm, as the forearm-only rule did.)
// Against every other part (the torso, the head, the legs, the other arm) it is allowed --handle (0.16 m)
// and no more, and anything ABOVE the fist is
// allowed only the grip (0.16 m) against any part, the holding forearm included: a blade or a haft folded back onto
// the arm that holds it is the fault this check was written for. Each finding names the part, how deep the deepest
// point is and where along the weapon it lies. A second fist closed on the weapon anywhere along it (its centre within
// 14 cm of the weapon's own line: a hand on a haft, a palm under a blade held level overhead) is a grip too, and the
// weapon inside that hand is not a fault (before: only a second fist within 0.3 m of the first, on the hilt).
//   node film/scripts/check-film-grips.mjs broken-blocks-2.html [--from=s] [--to=s] [--step=0.1] [--grip=0.16] [--handle=0.16] [--own=0.3] [--upperDeep=0.03] [--arm=fore] [--boxes]
//
// THE RIGHT WAY ROUND (added 2026-11-27, after the user paused the archery test on a champion whose axe was carried
// with its edge turned up and back at his own face: "why the axe is hold is the reverse way? ... make sure that no
// such issue in any case"; film/README.md general guideline 6). A second pass reads every frame (not every 0.1 s: a
// blow is 3 frames) and, for every held thing, asks which way round it is (src/cinema/cineHeld.js auditHeld; the rule
// is at the top of the held-things section of src/cinema/minecraftWeapons.js):
//   edge-backward   carried or held, its working side faces back up the holder's own forearm, or at his chest or face
//   back-first      in a blow, the back of the head leads;   flat-first: the flat does
//   wrong-end       the fist is on the working half of the thing
//   upside-down     a thing with a top carried top down
//   unmarked        an axe, a hoe, a scythe or a sabre (by its item's name or the key the film keeps it under) that
//                   declares no working side (prop.userData.edgeDir): it is then read from its shape and still checked
//   mismarked       it declares a side its own shape contradicts
// It needs nothing from the film's page beyond what the first pass needs; pilot.impacts() (the film's declared blows)
// is used when it is there. A crowd is read by its templates when the page lists them: window.__heldTemplates =
// [{ name, fig }] (an army copies its template's hand as it is built, so the template says how every copy holds it).
// The exit code is 1 when either pass finds something.
//   not-in-fist     no part of it is in its holder's fist (src/cinema/cineGrip.js gripGaps: its drawn geometry more than
//                   3 cm from the hand's own box); a thing placed in the world that declares its holder
//                   (userData.heldBy = { fig, hand }) is measured too. Added 2026-12-15, after the user on episode 2's clip
//                   20: "there are multiple scenes where flags are floating instead of being held in hand. this kind of
//                   issue should never happen". A small thing of the world in a fist that declares no holder is a NOTE
//                   (printed, not counted). --only=fist runs this test alone, every 0.1 s (--fistFps=10; 30 for every
//                   frame); --json=<file> writes the pass's findings and notes.
//   jumps           it jumps in the hand from one frame to the next, or there and back (src/cinema/cineJitter.js heldJitter;
//                   the scout's TWITCH is the same test). Added 2026-12-21, after the user on episode 3's clip 23: "this
//                   soldier's sword flickers and changed positions quickly". A jump the film means: pilot.heldAllow =
//                   [{ who, from, to, why }]. Not with --only=fist, which does not read every frame.
//   --only=facing | --only=through | --only=fist   one pass alone        --query=held=asbuilt   the film with every held thing as
//   its picture laid it (minecraftWeapons.js faceHeld switched off: the fault on purpose; the check must find it)
//
// THE HEAD END STAYS UP (added 2026-12-04, after the user watched clip 6's funeral: "he held his sceptre upside down which
// didn't match that in the cast.html. This kind of issue should never happen"). The two passes above never saw it: an
// upside-down sceptre passes through nothing and has no edge. A third pass reads every held thing of an UPRIGHT kind (a
// sceptre, a staff, a rod, a torch, a banner pole, a crook, a lantern pole: matched by the prop's key or name, or
// prop.userData.upright = true) in a hand, on every step (--step, 0.1 s by default; --upStep for this pass alone), and
// reports it when its head end (its local +Y; userData.headAlong = -1 for one built point down) is below its grip: the
// axis's world-up component under -0.2 (--upLimit), more than about 101 degrees from straight up. Not reported:
//   - a holder lying down (his torso's axis within 30 degrees of the horizontal) is judged against HIS up, his torso's +Y (toward his head),
//     not the world's: the thing lies with him, its head end toward his head. One whose head end points toward his feet is reported
//     (added after the review of clip 6: the Old Emperor on his bier held his sceptre gem toward his feet, which a world-up test skipped);
//   - a moment inside a window the page declares, for a swing or a story reason:
//       window.pilot.gripsAllow = [{ who: 'bram', prop: 'sceptre', from: 12.0, to: 12.6, why: 'he drops it' }]   (who and prop optional)
// Each finding names the actor, the prop, the hand, the stretch, the worst angle from straight up and the shot.
//   node film/scripts/check-film-grips.mjs broken-blocks-1-clip06.html --only=upright [--upStep=0.05] [--upLimit=-0.2]
// Every clip with a held prop runs this check before the user sees it (film/README.md, the checks table).
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';
import { clipQuery } from './clipQuery.mjs'; // --clip: set up only the stretch this check sweeps (film/BUILDER_CRITIC.md, speed-up 1)

const page_ = process.argv[2];
if (!page_) throw new Error('usage: node film/scripts/check-film-grips.mjs <page.html> [--from=s] [--to=s] [--step=s] [--grip=m]');
const arg = (name, d) => { const a = process.argv.find(a => a.startsWith(`--${name}=`)); return a ? Number(a.split('=')[1]) : d; };
const word = name => process.argv.find(a => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null, only = word('only'), query = word('query');
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3017, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1360, height: 960 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?${clipQuery()}export&cine=off&samples=1${query ? '&' + query : ''}`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.renderFrame && window.pilot?.cast, null, { timeout: 600000 }).catch(e => { console.error(errors.join('\n')); throw e; });
  const found = only === 'facing' || only === 'upright' || only === 'fist' ? [] : await page.evaluate(async ({ from, to, step, grip, handle, own, boxes, foreOnly, upperDeep }) => {
    const P = window.pilot, cast = P.cast, V = P.camera.position.constructor, M4 = P.camera.matrixWorld.constructor;
    const dur = P.story.duration, t0 = from ?? 0, t1 = to ?? dur;
    const times = new Set();
    for (let t = t0; t <= t1; t += step) times.add(+t.toFixed(2));
    for (const s of P.shots()) { const m = (s.at + s.end) / 2; if (m >= t0 && m <= t1) times.add(+m.toFixed(2)); }
    const shown = o => { for (let x = o; x; x = x.parent) if (x.visible === false) return false; return true; };
    const inv = new M4(), p = new V(), q = new V(), hits = [];
    const corners = b => { const out = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) out.push([x, y, z]); out.push([(b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2]); return out; };
    // the points of a prop's mesh: a plain box every 10 cm over its faces (and its centre), else its own vertices (up
    // to about 200 of them)
    const grid = (b, k) => {
      const n = [0, 1, 2].map(i => Math.max(1, Math.min(12, Math.ceil((['x', 'y', 'z'].map(c => b.max[c] - b.min[c])[i]) * k / .1)))), out = [];
      for (let i = 0; i <= n[0]; i++) for (let j = 0; j <= n[1]; j++) for (let l = 0; l <= n[2]; l++) {
        if (i && i < n[0] && j && j < n[1] && l && l < n[2]) continue; // (the faces only)
        out.push([b.min.x + (b.max.x - b.min.x) * i / n[0], b.min.y + (b.max.y - b.min.y) * j / n[1], b.min.z + (b.max.z - b.min.z) * l / n[2]]);
      }
      out.push([(b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2]); return out;
    };
    const pointsOf = (o, k = 1) => {
      const g = o.geometry, pos = g.attributes.position; if (boxes) return corners(g.boundingBox); if (pos.count <= 24) return grid(g.boundingBox, k);
      const pts = [], n = Math.max(1, Math.floor(pos.count / 200)); for (let i = 0; i < pos.count; i += n) pts.push([pos.getX(i), pos.getY(i), pos.getZ(i)]); return pts;
    };
    // the volumes of a body part: one box in the mesh's frame, or for a limb skinned on two bones a box on each bone
    // (bone 0 holds the geometry between the mesh's origin and the joint, bone 1 the rest)
    const volumesOf = b => {
      const bb = b.geometry.boundingBox, one = [{ m: b.matrixWorld, bone: null, min: [bb.min.x, bb.min.y, bb.min.z], max: [bb.max.x, bb.max.y, bb.max.z] }];
      if (boxes || !b.isSkinnedMesh || b.skeleton?.bones.length !== 2) return one;
      // (each box reaches half the limb's thickness past the joint: the wedge outside a bent elbow or knee)
      const jy = b.skeleton.bones[1].position.y, w2 = Math.min(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2, lo = Math.min(0, jy), hi = Math.max(0, jy);
      return b.skeleton.bones.map((bone, i) => ({ bone, m: new M4().multiplyMatrices(bone.matrixWorld, b.skeleton.boneInverses[i]).multiply(b.bindMatrix),
        min: [bb.min.x, i === 0 ? Math.max(bb.min.y, lo - (jy < 0 ? w2 : 0)) : jy < 0 ? bb.min.y : Math.max(bb.min.y, hi - w2), bb.min.z],
        max: [bb.max.x, i === 0 ? Math.min(bb.max.y, hi + (jy < 0 ? 0 : w2)) : jy < 0 ? Math.min(bb.max.y, lo + w2) : bb.max.y, bb.max.z] }));
    };
    // a readable name for the part a point is in: the nearest of the rig's bones at or above it
    const BONES = { head: 'head', chest: 'chest', torso: 'torso', hips: 'hips', armL: 'left upper arm', armR: 'right upper arm', foreL: 'left forearm', foreR: 'right forearm', handL: 'left hand', handR: 'right hand', legL: 'left thigh', legR: 'right thigh', shinL: 'left shin', shinR: 'right shin' };
    const partOf = (a, o) => { for (let x = o; x && x !== a; x = x.parent) for (const k in BONES) if (a[k] === x) return BONES[k]; return o.name || 'body'; };
    const under = (o, top) => { for (let x = o; x; x = x.parent) if (x === top) return true; return false; };
    for (const t of [...times].sort((a, b) => a - b)) {
      P.renderFrame(t);
      const shot = P.shots().findLast(s => t >= s.at)?.name;
      for (const a of cast) {
        if (!a.visible || !a.handR || !a.props) continue;
        a.updateMatrixWorld(true);
        const propRoots = new Set(Object.values(a.props).filter(o => o && o.isObject3D));
        const underProp = o => { for (let x = o; x && x !== a; x = x.parent) if (propRoots.has(x)) return true; return false; };
        // body boxes: the actor's own meshes that are not props, not the painted face, and actually shown
        const body = [];
        a.traverse(o => { if (o.isMesh && !underProp(o) && shown(o) && o !== a.face?.plane && !(o.material?.transparent)) { o.geometry.boundingBox ?? o.geometry.computeBoundingBox(); o.userData.gripVols = volumesOf(o); body.push(o); } });
        for (const [hand, side] of [[a.handR, 'right'], [a.handL, 'left']]) {
          if (!hand) continue;
          const handPos = hand.getWorldPosition(new V());
          // a second fist on the same hilt (a two-handed grip) is a grip too: the handle below the first fist may be in it
          const other = hand === a.handR ? a.handL : a.handR, otherPos = !boxes && other ? other.getWorldPosition(new V()) : null;
          // the forearm that holds it (the rig's fore bone of that side; on another rig, the hand's own parent)
          const fore = (hand === a.handR ? a.foreR : a.foreL) ?? hand.parent, upper = (hand === a.handR ? a.armR : a.armL) ?? fore?.parent, sc = a.scale?.x ?? 1;
          hand.traverse(o => {
            if (!o.isMesh || !underProp(o) || !shown(o)) return;
            o.geometry.boundingBox ?? o.geometry.computeBoundingBox();
            // the grip itself sits in the fist; the handle below it is allowed --handle and no more (a pommel 20 cm
            // under the fist that enters the holder's own forearm is through it)
            // (and, against the forearm that holds it, its own length: --own)
            const bb0 = o.geometry.boundingBox, back = Math.max(0, -bb0.min.y) * sc, gripR = boxes ? grip : Math.max(grip, Math.min(handle, back + .04)), ownR = boxes ? grip : Math.max(gripR, Math.min(own, back + .04));
            // a second fist closed on the weapon anywhere along it (a hand on a haft, a palm under a blade held level
            // overhead: its centre within 14 cm of the weapon's own line) is a grip too: the weapon in that hand is not a fault
            const root = [...propRoots].find(r => under(o, r)), ro = root.getWorldPosition(new V()), ax = root.localToWorld(new V(0, 1, 0)).sub(ro).normalize();
            const od = otherPos ? otherPos.clone().sub(ro) : null, along2 = od ? od.dot(ax) : 0, secondGrip = !!od && od.clone().addScaledVector(ax, -along2).length() < .14 && along2 > -.35 && along2 < 2.5;
            let worst = null;
            for (const c of pointsOf(o, sc)) {
              p.set(...c).applyMatrix4(o.matrixWorld);
              const near = p.distanceTo(handPos); if (near < grip) continue;
              if (otherPos && c[1] < .02 && p.distanceTo(otherPos) < grip && otherPos.distanceTo(handPos) < .3) continue;
              for (const b of body) {
                let x = b; let isHand = false; for (; x && x !== a; x = x.parent) if (x === hand) { isHand = true; break; }
                if (isHand || (secondGrip && under(b, other))) continue;
                const e = .015;
                for (const v of b.userData.gripVols) {
                  // below the fist, against the arm that holds it (the limb's own mesh, on either of its bones: with the elbow
                  // folded, a sword on the shoulder, the hilt lies by the upper arm) or a piece worn on that arm
                  const mine = !boxes && c[1] < 0 && (v.bone ? v.bone === fore : under(b, fore));
                  // the same stretch of handle against the upper arm of the holding arm and what is worn on it: a touch, not a pass
                  const mineUpper = !boxes && !foreOnly && c[1] < 0 && !mine && near < ownR && (v.bone ? v.bone === upper : under(b, upper ?? fore));
                  if (near < (c[1] < 0 ? (mine ? ownR : gripR) : grip)) continue;
                  inv.copy(v.m).invert(); q.copy(p).applyMatrix4(inv);
                  const d = Math.min(q.x - v.min[0], v.max[0] - q.x, q.y - v.min[1], v.max[1] - q.y, q.z - v.min[2], v.max[2] - q.z);
                  if (d > (mineUpper ? Math.max(e, upperDeep / sc) : e) && (!worst || d * sc > worst.deep)) worst = { deep: d * sc, along: c[1] * sc, into: partOf(a, v.bone ?? b) };
                }
              }
            }
            if (worst) {
              const prop = [...propRoots].find(r => { for (let y = o; y; y = y.parent) if (y === r) return true; return false; });
              const propName = Object.entries(a.props).find(([, v]) => v === prop)?.[0] ?? 'a held object';
              hits.push({ t, shot, who: a.name, prop: propName, hand: side, into: worst.into, deep: worst.deep, along: worst.along });
            }
          });
        }
      }
      await new Promise(r => setTimeout(r, 0));
    }
    // join one actor's same prop into stretches
    const out = [];
    for (const h of hits) {
      const last = out.findLast(o => o.who === h.who && o.prop === h.prop);
      if (last && h.t - last.to <= step + .01) { last.to = h.t; last.n++; if (!last.shots.includes(h.shot)) last.shots.push(h.shot); if (!last.parts.includes(h.into)) last.parts.push(h.into); if (h.deep > last.deep) { last.deep = h.deep; last.along = h.along; } }
      else out.push({ who: h.who, prop: h.prop, hand: h.hand, parts: [h.into], deep: h.deep, along: h.along, from: h.t, to: h.t, n: 1, shots: [h.shot] });
    }
    return out;
  }, { from: arg('from'), to: arg('to'), step: arg('step', .1), grip: arg('grip', .16), handle: arg('handle', .16), own: arg('own', .3), boxes: process.argv.includes('--boxes'), foreOnly: process.argv.includes('--arm=fore'), upperDeep: arg('upperDeep', .03) });
  const clock = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
  for (const f of found) console.log(`${clock(f.from).padStart(7)}-${clock(f.to).padEnd(7)} ${f.who}'s ${f.prop} (${f.hand} hand) passes into the ${f.parts.join(', the ')}: ${(f.deep * 100).toFixed(1)} cm deep at its deepest, ${Math.abs(f.along * 100).toFixed(0)} cm ${f.along < 0 ? 'below' : 'above'} the fist, ${f.n} sample(s)  [${f.shots.join(' / ')}]`);
  if (only !== 'facing' && only !== 'fist') console.log(found.length ? `${found.length} held object(s) through their holder` : 'clean: everything held is held clear of the body');
  // ---- the right way round: every frame, every held thing (src/cinema/cineHeld.js)
  const facing = only === 'through' || only === 'upright' ? null : await page.evaluate(async ({ from, to, fistOnly, fistFps }) => {
    const P = window.pilot, H = await import('/src/cinema/cineHeld.js'), seen = {}, notes = [];
    const shots = (P.shotList ? P.shotList() : P.shots()).map(s => ({ at: s.at, name: s.name }));
    const templates = [...(window.__heldTemplates ?? []), ...(P.heldTemplates?.() ?? [])];
    const found = await H.auditHeld({ render: t => P.renderFrame(t), cast: (Array.isArray(P.cast) ? P.cast : Object.values(P.cast ?? {})).filter(a => a?.isObject3D), duration: P.story.duration, fps: P.fps ?? P.story.fps ?? 30, from: from ?? 0, to: to ?? P.story.duration,
      shots, impacts: (P.impacts?.() ?? []).map(i => ({ t: i.t, by: i.by })), allow: P.heldAllow ?? [], templates, seen, pause: () => new Promise(r => setTimeout(r, 0)),
      scene: P.scene ?? P.debug?.stage?.scene ?? null, notes, facing: !fistOnly, ...(fistOnly ? { fps: fistFps } : {}) });
    const rec = f => ({ kind: f.kind, who: f.who, prop: f.prop, item: f.item, hand: f.hand, from: f.from, to: f.to, at: f.at ?? f.from, n: f.n, worst: f.worst, shots: f.shots, text: f.text });
    return { lines: found.map(f => ({ kind: f.kind, what: `${f.who}/${f.prop}/${f.hand}`, line: H.heldLine(f), rec: rec(f) })), notes: notes.map(n => ({ ...n, line: H.heldLine({ ...n, kind: 'note', prop: n.name, n: 1 }) })), seen, templates: templates.length };
  }, { from: arg('from'), to: arg('to'), fistOnly: only === 'fist', fistFps: arg('fistFps', 10) });
  if (facing) {
    const things = Object.entries(facing.seen);
    console.log(`held things read on every frame: ${things.length ? things.map(([k, v]) => `${k} (${v.kind ?? 'no kind'}${v.edged ? ', one working side' : ''}, ${v.frames} frames)`).join('; ') : 'none'}`);
    console.log(facing.templates ? `crowd templates read: ${facing.templates}` : '(the page lists no crowd templates in window.__heldTemplates: only the actors were read)');
    for (const f of facing.lines) console.log(f.line);
    for (const n of facing.notes) console.log(`NOTE ${n.line}`);
    const kinds = {}; for (const f of facing.lines) kinds[f.kind] = (kinds[f.kind] ?? 0) + 1;
    console.log(facing.lines.length ? `${new Set(facing.lines.map(f => f.what)).size} held thing(s) ${only === 'fist' ? 'not in the fist' : 'the wrong way round, not in the fist or jumping in the hand'}, ${facing.lines.length} finding(s) (${Object.entries(kinds).map(([k, n]) => `${n} ${k}`).join(', ')})` : only === 'fist' ? 'clean: every held thing is in its holder\'s fist' : 'clean: everything held is the right way round, in the fist and steady in it');
    const json = word('json');
    if (json) { const fs = await import('node:fs'); fs.writeFileSync(json, JSON.stringify({ page: page_, only, findings: facing.lines.map(f => f.rec), notes: facing.notes, seen: facing.seen }, null, 1)); }
  }
  // ---- the head end stays up: every held thing of an upright kind, on every step
  const up = only === 'through' || only === 'facing' || only === 'fist' ? null : await page.evaluate(async ({ from, to, step, limit }) => {
    const P = window.pilot, cast = (Array.isArray(P.cast) ? P.cast : Object.values(P.cast ?? {})).filter(a => a?.isObject3D), V = P.camera.position.constructor;
    const KINDS = /sceptre|scepter|staff|rod|torch|banner|crook|lantern/i;
    const shown = o => { for (let x = o; x; x = x.parent) if (x.visible === false) return false; return true; };
    const dur = P.story.duration, t0 = from ?? 0, t1 = to ?? dur, times = new Set();
    for (let t = t0; t <= t1 + 1e-6; t += step) times.add(+t.toFixed(3));
    for (const s of P.shots()) { const m = (s.at + s.end) / 2; if (m >= t0 && m <= t1) times.add(+m.toFixed(3)); }
    const allow = (a, key, t) => (P.gripsAllow ?? []).some(w => (!w.who || w.who === a.name) && (!w.prop || w.prop === key) && t >= w.from && t <= w.to);
    const hits = [], seen = {}, d = new V(), ax = new V();
    for (const t of [...times].sort((x, y) => x - y)) {
      P.renderFrame(t);
      const shot = P.shots().findLast(s => t >= s.at)?.name;
      for (const a of cast) {
        if (!a.visible || !a.props) continue;
        a.updateMatrixWorld(true);
        const trunk = a.torso ?? a.chest ?? a.hips; let lying = false;
        if (trunk) { ax.set(0, 1, 0).transformDirection(trunk.matrixWorld); lying = Math.abs(ax.y) < .5; }
        for (const [side, hand] of [['right', a.handR], ['left', a.handL]]) {
          if (!hand?.isObject3D) continue;
          for (const prop of hand.children) {
            if (!shown(prop)) continue;
            const key = Object.entries(a.props).find(([, v]) => v === prop)?.[0] ?? prop.name ?? '';
            if (!(KINDS.test(key) || KINDS.test(prop.name ?? '') || prop.userData?.upright === true)) continue;
            prop.updateMatrixWorld(true);
            const U = prop.userData ?? {}, local = Array.isArray(U.up) ? U.up : [0, U.headAlong === -1 ? -1 : 1, 0];
            d.set(...local).transformDirection(prop.matrixWorld);
            const id = a.name + '/' + key; seen[id] = (seen[id] ?? 0) + 1;
            const c = lying ? d.dot(ax) : d.y; // (a body lying down: against his own up, his torso's +Y)
            if (c >= limit || allow(a, key, t)) continue;
            hits.push({ t, shot, who: a.name, prop: key, hand: side, lying, deg: Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI });
          }
        }
      }
      await new Promise(r => setTimeout(r, 0));
    }
    const out = [];
    for (const h of hits) {
      const last = out.findLast(o => o.who === h.who && o.prop === h.prop);
      if (last && h.t - last.to <= step * 1.6) { last.to = h.t; last.n++; if (!last.shots.includes(h.shot)) last.shots.push(h.shot); if (h.deg > last.deg) last.deg = h.deg; }
      else out.push({ who: h.who, prop: h.prop, hand: h.hand, lying: h.lying, from: h.t, to: h.t, n: 1, deg: h.deg, shots: [h.shot] });
    }
    return { out, seen };
  }, { from: arg('from'), to: arg('to'), step: arg('upStep', arg('step', .1)), limit: arg('upLimit', -.2) });
  if (up) {
    const things = Object.entries(up.seen);
    console.log(`upright things read: ${things.length ? things.map(([k, n]) => `${k} (${n} frames)`).join('; ') : 'none'}`);
    const clk = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`;
    for (const f of up.out) console.log(`${clk(f.from).padStart(7)}-${clk(f.to).padEnd(7)} ${f.who}'s ${f.prop} (${f.hand} hand) is carried head down${f.lying ? ' (he lies down: its head end points toward his feet)' : ''}: ${f.deg.toFixed(0)} degrees from ${f.lying ? 'his head' : 'straight up'} at its worst (${f.n} step(s), in ${f.shots.join(', ')})`);
    console.log(up.out.length ? `${up.out.length} upright thing(s) carried head down` : 'clean: every upright thing is carried head up');
  }
  if (errors.length) console.error(errors.join('\n'));
  process.exitCode = found.length || facing?.lines.length || up?.out.length ? 1 : 0;
} finally { await browser?.close(); await server.close(); }
