import { createPockets, windowsOf, checkWindows } from '../../../../../cinePocket.js';

// Episode 2's flashes on the pocket kit (src/cinema/cinePocket.js), 2026-12-15: what a clip writes instead of its FLASH_KEY table,
// its `offAll()` before every frame and its hand-made sky fix (clip 18). Examples only: no clip imports this yet; each clip
// keeps clips/flashes/*.js until its builder switches. A flash made before the kit ({ pose(t), off(), cam, subject }) goes in as it is.
//
//   const P = clipFlashes({ shots: SHOTS, lightFn: sets.light, flashes: { fR: { flash: FL.rout, key: 'e2RoutFlash', nine: true } } });
//   directors: { war: t => { P.pk.sync(t); if (P.pose(shotAt(t).name, t)) return; ...the clip's own bodies... } }
//   director.mount({ ..., light: P.pk.light((site, t) => sets.light(site, t)) })
//   K.gameLook(stage, { sunDirection: P.pk.sky(nightSun) })    (a clip whose own sky is not the day's: clip 18's night)

/** A flash made before the kit, as a thing the kit shows and hides: off() outside its windows (its pose(t) shows it). */
export const flashThing = f => ({ show: on => { if (!on) f.off(); } });

/**
 * A clip's flashes as pockets, one a flash shot. shots: the clip's cut list ([{ name, at }], its end); lightFn: the clip's own
 * light(site, t, key, L) (it caches its last key: the flash's key on its frames, the clip's at the cut back); flashes:
 * { shotName: { flash, key, L, sun, look, nine } } (nine: a 9-frame flash, which checkWindows holds to 9 frames).
 * -> { pk, windows, problems (checkWindows'), pose(name, t) -> bool (true when the shot is a flash and it was posed), cam(name) }
 */
export function clipFlashes({ shots, lightFn, flashes, fps = 30 }) {
  const windows = windowsOf(shots, Object.fromEntries(Object.keys(flashes).map(n => [n, n]))).map(w => ({ ...w, flash: !!flashes[w.name].nine }));
  const pk = createPockets({ windows });
  for (const [name, { flash, key = null, L = null, sun = null, look = null }] of Object.entries(flashes))
    pk.add(name, { light: key ? (site, t) => lightFn(site, t, key, ...(L ? [L] : [])) : null, sun, look, things: [flashThing(flash)] });
  const problems = checkWindows(windows, [...shots.map(s => s.at), shots.end ?? shots.at(-1).at], { fps });
  if (problems.length) console.warn('clipFlashes', JSON.stringify(problems));
  return { pk, windows, problems, pose(name, t) { const f = flashes[name]?.flash; if (!f) return false; f.pose(t); return true; }, cam: name => flashes[name]?.flash.cam };
}
