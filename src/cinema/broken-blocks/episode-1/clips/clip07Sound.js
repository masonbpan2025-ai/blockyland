// Clip 7 uses the film's recorded Foley and the picture's event marks.
const sfxModel = 'bytedance-seed/seed-audio-1-5';
export const CLIP07_SFX = {
  'sfx-c07-robe': { model: sfxModel, prompt: 'Close Foley of a hand gathering a heavy silk sleeve, two distinct fabric swishes and a leather cuff creaking, in a quiet stone courtyard.' },
  'sfx-c07-steps': { model: sfxModel, prompt: 'Foley recording of two people quietly taking several steps together in soft leather shoes on polished marble, one lighter and one heavier, in an open stone colonnade.' },
  'sfx-c07-circlet': { model: sfxModel, prompt: 'One thin silver circlet gently set down on a marble step, a single small, very clear, high metallic ring with short decay. Close-miked Foley in a quiet courtyard.' },
  'sfx-c07-gate-knock': { model: sfxModel, prompt: 'Close Foley of the two massive oak leaves of a castle gate meeting together, one solid low wooden knock cut short by an iron fitting.' },
  'sfx-c07-gate-bar': { model: sfxModel, prompt: 'Close Foley of a short heavy oak beam dropping hard into two wrought iron brackets, one sharp wood-and-iron clack.' },
  'sfx-c07-applause': { model: sfxModel, prompt: 'A dozen people give a short, restrained round of hand applause in a stone courtyard, polite, starts together, lasts two seconds, then some individual hands let off.' },
  'sfx-c07-peacock': { model: sfxModel, prompt: 'Foley close to a large bird suddenly shaking and spreading its long stiff tail feathers once, a clean dry ruffle, then two light foot taps on stone.' },
  'sfx-c07-splash': { model: sfxModel, prompt: 'Field recording: a fully clothed person falls backward into a shallow stone fountain from a step, one enormous sudden splash, spray and a few close splatters afterwards.' },
  'sfx-c07-squelch': { model: sfxModel, prompt: 'Close Foley of a thick bag of wet clay and gelatin hitting wet garden turf in one short sticky slap and little suction squelch, followed by silence. Physical Foley.' },
  'sfx-c07-sandals': { model: sfxModel, prompt: 'Close Foley of leather sandals slapping polished marble in a short fast uneven dance, alternating right and left feet with a distinct quick double tap, open stone courtyard acoustic.' },
  'sfx-c07-slip': { model: sfxModel, prompt: 'Close Foley of one leather shoe suddenly skidding sideways along wet textured stone. One scrape with a quick stop.' },
  'sfx-c07-walla': { model: sfxModel, prompt: 'A half dozen onlookers in an outdoor courtyard briefly react together with an excited low murmur after hearing a surprising announcement, several indistinct voices, a one second reaction.' },
  'sfx-c07-laugh': { model: sfxModel, prompt: 'Five grown-up guests in a stone garden laugh together as a group for three seconds, forced at first then getting louder and suddenly cutting off. Just human laughter.' },
  'sfx-c07-hinge': { model: sfxModel, prompt: 'Foley recording in a stone gateway: the iron hinges of two large oak gate leaves creak with the slow movement of the wood for about one second, close by.' },
  'sfx-c07-sandals-2': { model: sfxModel, prompt: 'Microphone at ground level in an open stone courtyard. One person in thin leather shoes scuffs and stomps his feet in a few uneven steps on smooth flagstone, a heel and a sole, short skips and little shuffles. Close realistic Foley of shoes.' },
  'sfx-c07-cheer': { model: sfxModel, prompt: 'Two guests give a short quiet wordless cheer at a court ceremony, each one a brief different pitched honest little cheer, then it trails off in an open stone courtyard.' },
};

const foley = (at, take, len, gain, what, options = {}) =>
  ({ kind: 'SFX', recipe: 'takeTone', take, at, len, gain, what, meaningful: true, ...options });
const bed = (from, to, take, gain, what, options = {}) =>
  ({ kind: 'AMBIENCE', recipe: 'takeLoopTone', take, from, to, gain, what, ...options });
const voices = (at, ids, gain, what) =>
  ({ kind: 'CROWD', recipe: 'crowd', at, ids, gain, what, meaningful: true, spread: .05, room: .18 });
const laughLayer = (at, take, len, gain, pan) => ({
  kind: 'CROWD', recipe: 'takeSplice', dir: 'audio', take, at, pieces: [[.04, .04 + len]], gain, pan, fade: .06,
});

export function makeSound({ E, S_, duration }) {
  const laughBeforeReply = E.NOT_FUNNY - E.LAUGH3;
  const danceBeforeReply = E.NOT_FUNNY - E.DANCE;
  const sound = [
    bed(0, S_.empress[0], 'sfx-court-murmur', -21, 'Low court murmur continues out of clip 6', { offset: 2.3, loopAt: 4.4, loopTo: 2.3, xf: .4, lp: 1500 }),
    bed(S_.empress[0], S_.gifts[0], 'sfx-court-murmur', -24, 'Quiet court waiting for the emperor', { offset: 2.3, loopAt: 4.4, loopTo: 2.3, xf: .4, lp: 1400 }),
    bed(S_.gifts[0], duration, 'sfx-fountain', -19, 'Garden fountain, left alone for Selene’s reply', { offset: .1, loopAt: 11.5, loopTo: .5, xf: .6, lp: 7000 }),
    bed(S_.gifts[0], E.SILENCE, 'sfx-cherry-birds', -22, 'Birds in the East Garden', { offset: .1, loopAt: 11.2, loopTo: .5, xf: .6 }),
    foley(E.FIRST_MOVEMENT, 'sfx-c07-robe', .50, -3, 'Ilian tightens his grip on his sleeve', { offset: .04, hp: 260, pan: -.2, room: .10 }),
    foley(E.GUARDS_STEP, 'sfx-c07-steps', .87, -6, 'The Praetorians step aside on the stone', { offset: 1.21, hp: 180, pan: .12, meaningful: false }),
    foley(E.CIRCLET_LIFT, 'sfx-c07-robe', .46, -6, 'Maren’s cuffs slide as she takes off the circlet', { offset: 2.22, hp: 350, pan: -.13 }),
    foley(E.CIRCLET_RING, 'sfx-c07-circlet', .58, -2, 'The silver circlet rings on the marble step', { offset: .16, hp: 180, pan: -.16, room: .18 }),
    foley(E.WALK, 'sfx-c07-steps', 1.05, -6, 'Maren and Ilian take the first steps away', { offset: .025, hp: 150, pan: -.12, meaningful: false }),
    foley(E.GATE_WALK, 'sfx-c07-steps', 1.55, -4, 'Maren and Ilian’s steps pass under the gate', { offset: 3.66, hp: 150, pan: .06, room: .16, meaningful: false }),
    foley(E.LEAVES, 'sfx-c07-hinge', E.KNOCK - E.LEAVES, -6, 'The iron hinges groan as the oak doors swing', { hp: 125, room: .1 }),
    foley(E.KNOCK, 'sfx-c07-gate-knock', .57, 0, 'Both oak leaves meet with a knock', { offset: 1.56, hp: 95, room: .12 }),
    foley(E.BAR, 'sfx-c07-gate-bar', .55, -1, 'The bar drops into its iron brackets', { offset: .16, hp: 145, room: .12 }),
    foley(E.APPLAUSE, 'sfx-c07-applause', E.APPLAUSE_END - E.APPLAUSE, -1, 'Dutiful applause subsides when the emperor turns', { kind: 'CROWD', offset: .10, hp: 155, fade: .21, room: .13 }),
    foley(E.APPLAUSE + .36, 'sfx-c07-cheer', .44, -9, 'A short cheer rises above the applause', { kind: 'CROWD', hp: 220, pan: -.25, fade: .11 }),
    foley(E.PEACOCK_FAN, 'sfx-c07-peacock', .88, -3, 'The white peacock raises and shakes its fan', { offset: .12, hp: 245, pan: .25 }),
    foley(E.PEACOCK_STEPS, 'sfx-c07-peacock', .47, -6, 'The peacock takes two light steps', { offset: 1.23, hp: 550, pan: .22, meaningful: false }),
    voices(E.GASP, ['court-gasp-1', 'court-gasp-2', 'court-gasp-3'], -7, 'The courtiers gasp at the offer'),
    foley(E.MURMUR, 'sfx-c07-walla', .95, -4, 'The garden court murmurs in anticipation', { kind: 'CROWD', hp: 240, lp: 1900 }),
    foley(E.SLIP, 'sfx-c07-slip', .36, -2, 'A jester’s shoe scrapes on the fountain rim', { offset: .17, hp: 190, pan: -.13 }),
    foley(E.SPLASH, 'sfx-c07-splash', 1.05, 1, 'A great splash as the jester goes into the fountain', { offset: .02, hp: 90, pan: -.12 }),
    voices(E.LAUGH1, ['court-laugh-1', 'court-laugh-2'], -10, 'The courtiers try polite laughter at the fall'),
    foley(E.SLIME_HOP1, 'sfx-c07-squelch', .23, -8, 'The slime lands once with a little wet slap', { offset: .17, hp: 215, rate: 1.14, pan: .29, fade: .06 }),
    foley(E.SLIME_HOP2, 'sfx-c07-squelch', .29, -6, 'The second wet slap is closer to the jester', { offset: .17, hp: 175, rate: 1.05, pan: .13, fade: .07 }),
    foley(E.SQUASH, 'sfx-c07-squelch', .66, 1, 'The slime lands on the jester with a wet squelch', { offset: .17, hp: 95, pan: -.10 }),
    voices(E.LAUGH2, ['court-laugh-2', 'court-laugh-3'], -8, 'A louder burst of laughter after the slime lands'),
    foley(E.DANCE, 'sfx-c07-sandals-2', danceBeforeReply, -3, 'The emperor’s sandals slap the marble during his desperate dance', { offset: .03, hp: 150, rate: 1.10, pan: -.12 }),
    foley(E.NOT_FUNNY, 'sfx-c07-sandals-2', E.SILENCE - E.NOT_FUNNY, -14, 'A last shuffle under Selene’s reply', { offset: 2.96, hp: 150, pan: -.18, fade: .12 }),
    foley(E.LAUGH3, 'sfx-c07-laugh', laughBeforeReply, -8, 'Forced court laughter rises as the emperor tries to dance', { kind: 'CROWD', offset: 1.10, hp: 150, fade: .07, pan: .07 }),
    laughLayer(E.LAUGH3 + .09, 'court-laugh-1', laughBeforeReply - .09, -10, -.24),
    laughLayer(E.LAUGH3 + .24, 'court-laugh-2', laughBeforeReply - .24, -9, .29),
    laughLayer(E.LAUGH3 + .38, 'court-laugh-3', laughBeforeReply - .38, -8, -.34),
    laughLayer(E.NOT_FUNNY, 'court-laugh-2', .32, -19, .21),
  ];
  return {
    sound,
    mix: {
      levels: { voice: 0, story: -4, amb: -13, music: -15, master: -1.4 },
      duck: { amb: -6, music: -8 },
      ceil: -1.9,
    },
  };
}
