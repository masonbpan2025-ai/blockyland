// A line with no recorded take yet (the user, 2026-12-23: no sound until every clip is approved; film/EPISODE_ORDER.md,
// "No sound until the user asks for it"). The film plays silent with its subtitles: the line has a length and the speaker's
// mouth a made-up rhythm of syllables, so that a face still acts it. The recorded take replaces both when it exists.

/** About how long an acted line takes, from 139 takes of episodes 5-9. Pauses make single lines much longer: write `seconds` on the line. */
export function draftSeconds(en = '') {
  const words = en.split(/\s+/).filter(Boolean).length, stops = (en.match(/[.!?…]+/g) ?? []).length;
  return +(.8 + .42 * words + .15 * stops).toFixed(2);
}

/** Syllables as a recorded take has them (measured on 515 takes of episodes 2-9, 2026-12-24): some three a second, unlike in strength, the
 *  loudest at 1, and the mouth nearly shut for a good third of the line. The older rhythm below peaks at .68 and never shuts: the mouth hovers. */
export function takeRhythm(duration, n = 0) {
  const count = Math.ceil(duration * 48), any = k => { const x = Math.sin(k * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); }, out = new Array(count).fill(.02);
  for (let k = 0, at = .06; at < duration - .12; k++) { // (every sixth syllable or so a breath follows)
    const long = .19 + .12 * any(k), loud = .4 + .6 * any(k + 50) ** .8; for (let i = Math.max(0, Math.ceil(at * 48)); i < Math.min(count, (at + long) * 48); i++) out[i] = Math.max(.02, loud * Math.sin((i / 48 - at) / long * Math.PI) ** 1.5);
    at += long + (any(k + 90) < .2 ? .3 : .02); }
  const top = Math.max(...out, .1); return out.map((v, i) => +(Math.min(1, v / top) * Math.min(1, i / 48 / .05, Math.max(0, duration - i / 48) / .1)).toFixed(3));
}

/** What the voice manifest would say of the line: { duration, envelope (48 values a second, 0..1), draft: true }.
 *  like: 'take' for the rhythm of a recorded take (a story asks for it with `draftVoice: 'take'`; episodes 10-12 began with the older one). */
export function draftClip(line, n = 0, { like } = {}) {
  const duration = line.seconds ?? line.est ?? draftSeconds(line.en), count = Math.ceil(duration * 48);
  if (like === 'take') return { duration, envelope: takeRhythm(duration, n), draft: true };
  const envelope = Array.from({ length: count }, (_, i) => { const t = i / 48, edge = Math.min(1, t / .1, (duration - t) / .15); return +(Math.max(0, edge) * (.18 + .5 * Math.abs(Math.sin(t * 11 + n * 1.7)) * (.7 + .3 * Math.sin(t * 2.9 + n)))).toFixed(3); });
  return { duration, envelope, draft: true };
}
