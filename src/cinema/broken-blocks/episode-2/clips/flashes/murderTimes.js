// The murder flash's times and sounds (B-28, 2026-12-14), apart from its picture (murder.js) so a clip's sound.js reads them without the cast: built once, shared by clips 3 and 10.
export const MURDER = { len: 1.6, contact: .45, key: 'e2Murder' };   // (film seconds: the shot, and the contact into it)
/** Its story sounds, for a clip's sound.js: fx(at, take, len, gain, what, extra) is the clip's own cue maker; at: the flash shot's start (film time). */
export const murderSounds = (fx, at) => { const T1 = at + MURDER.contact, END = at + MURDER.len; return [
  fx(T1 - .14, 'sfx-c15r3-draw-sword', .35, -12, 'The blade swung at him', { meaningful: true }),
  fx(T1, 'sfx-ls14-hack', .7, -7, 'The cut across the duke\'s chest, slowed', { rate: .7, lp: 2600, meaningful: true }),
  fx(T1 + .1, 'sfx-c16-grunt', .8, -9, 'His breath goes out of him', { rate: .8, meaningful: true }),
  fx(END - .45, 'sfx-c17-fall', .9, -8, 'He goes down where he stands', { meaningful: true }),
]; };
