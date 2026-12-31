// The hour's colours: one table by the sun's height, read once a frame on the CPU and given to every shader as uniforms,
// so the sky, the haze, the shade, the water and the wet ground can never disagree. All in linear light, where 1 is a
// white wall in full sun; the numbers were tuned by eye on stills, not taken from a model of the atmosphere.
const lerp = (a, b, t) => a + (b - a) * t;
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// sun height | zenith | horizon | the sky's glow round the sun | direct light | extra blue-grey fill
export const HOURS = [
  [-0.30, [.0030, .0075, .0250], [.0095, .0185, .0430], [0, 0, 0], [0, 0, 0]],
  [-0.14, [.0060, .0135, .0390], [.0230, .0300, .0560], [.018, .008, .006], [0, 0, 0]],
  [-0.05, [.0200, .0430, .1050], [.1050, .0900, .1200], [.42, .13, .045], [0, 0, 0]],
  [0.02, [.0340, .0760, .1700], [.2300, .1750, .1850], [.92, .34, .095], [.42, .13, .035]],
  [0.09, [.0420, .1080, .2450], [.3300, .2900, .2850], [.95, .46, .16], [1.16, .52, .185]],
  [0.20, [.0430, .1400, .3900], [.4100, .4700, .5400], [.62, .39, .19], [1.50, .96, .52]],
  [0.40, [.0440, .1720, .4900], [.4100, .5900, .7600], [.30, .25, .17], [1.62, 1.29, .90]],
  [0.80, [.0430, .1800, .5400], [.3900, .6100, .8300], [.20, .19, .15], [1.66, 1.42, 1.08]],
];

/** @returns the hour's light for a sun at height `h` (the y of its direction), a rain of `rain` 0-1 and a flash 0-1 */
export function hourLight(h, rain = 0, flash = 0) {
  let i = 0; while (i < HOURS.length - 2 && h > HOURS[i + 1][0]) i++;
  const a = HOURS[i], b = HOURS[i + 1], t = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0])));
  let zenith = mix3(a[1], b[1], t), horizon = mix3(a[2], b[2], t), glow = mix3(a[3], b[3], t), sun = mix3(a[4], b[4], t);
  const day = smooth(-.14, .2, h), wet = Math.max(0, Math.min(1, rain));
  // Under rain the sky closes to one grey, a little lighter at the horizon, and the sun to a glow behind it.
  const grey = lerp(.012, .245, day);
  zenith = mix3(zenith, [grey * .62, grey * .72, grey * .86], wet * .92); horizon = mix3(horizon, [grey * 1.02, grey * 1.13, grey * 1.24], wet * .92);
  glow = glow.map(v => v * (1 - wet * .93)); sun = sun.map(v => v * (1 - wet * .93) * smooth(0, .045, h)); // gone by the time the moon takes the shadows over, or the light would jump
  // By night the light with a shadow is the moon's.
  const moonUp = smooth(.02, .22, -h) * (1 - wet * .85), moon = [.058 * moonUp, .086 * moonUp, .150 * moonUp];
  if (flash > 0) { const f = [.55 * flash, .62 * flash, .80 * flash]; zenith = zenith.map((v, k) => v + f[k] * .5); horizon = horizon.map((v, k) => v + f[k] * .7); }
  // What the open sky gives a face that looks up, and one that looks at the horizon.
  // Paler than the sky itself: the eye forgives the blue of shade, and a wall must keep its own colour in it.
  const paler = (c, by) => { const l = luminance(c); return c.map(v => v + (l - v) * by); }, height = Math.max(0, Math.abs(h)), direct = h > 0 ? sun : moon, lit = [.30, .27, .20].map((v, k) => v * direct[k] * height);
  const up = paler([0, 1, 2].map(k => zenith[k] * .42 + horizon[k] * .42 + glow[k] * .05), .74), side = paler([0, 1, 2].map(k => zenith[k] * .15 + horizon[k] * .52 + glow[k] * .06), .70).map((v, k) => v * (1 - wet * .22) + lit[k] * .24);
  // A closed sky is one great lamp: the ground under it is dull, not dark.
  for (let k = 0; k < 3; k++) { up[k] *= 1 + wet * day * .75; side[k] *= 1 + wet * day * .60; }
  const night = 1 - day, fill = [.0060 * night, .0086 * night, .0150 * night];
  for (let k = 0; k < 3; k++) { up[k] += fill[k]; side[k] += fill[k]; }
  // Sunlight off the ground, into what looks down or sideways.
  const bounce = [0, 1, 2].map(k => lit[k] * .56 + up[k] * .18);
  return { zenith, horizon, glow, sun, moon, up, side, bounce, day, night, direct, wet };
}

/** Where the eye settles for the light falling round it: 1 outdoors by day, more in a dark room or at night. */
export function eyeExposure(light) { return Math.max(.92, Math.min(2.5, Math.pow(.52 / (light + .012), .30))); }
export const luminance = c => c[0] * .2126 + c[1] * .7152 + c[2] * .0722;
