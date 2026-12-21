// The march flash's story sounds, apart from march.js (which loads the engine) so that a clip's sound.js can import them as it does murderTimes.js.
/** Its story sounds, for a clip's sound.js: fx(at, take, len, gain, what, extra) is the clip's own cue maker, t0 the shot's start, len its length. */
export const marchSounds = (fx, t0, len) => [
  fx(t0, 'sfx-c15r10-march1', len, -9, 'Flash: Luvale\'s column marching, boots and gear', { meaningful: true }),
  fx(t0 + .1, 'sfx-c15r10-wardrums', len - .1, -14, 'Flash: Luvale\'s war drums under the march', { offset: 1.0, meaningful: true }),
  fx(t0 + .3, 'sfx-banners', len - .3, -16, 'Flash: banners snapping over the column', { meaningful: true })];
