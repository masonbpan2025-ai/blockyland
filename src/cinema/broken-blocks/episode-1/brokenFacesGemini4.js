// The faces of The Age of Broken Blocks, episode 1 (brokenFilmGemini4.js), written from the story
// (film/guides/FACIAL_ACTING.md, section 5: faceScript). Every spoken line has the emotion the speaker wants at that
// line, whom it is said to, and the listeners' reactions on the word that causes them; the wordless story beats (the
// film's older expression keys, brokenFilmGemini4.js EX) are carried over as beats of the catalogue's emotions.
//
// A speaker's emotion keeps the mouth clean while it talks: fear, joy and pain flash teeth inside a spoken line
// (FACIAL_ACTING.md, Known limits 3), so a speaker gets resolve, doubt, speaking, smile, contempt, thinking, grief,
// shout or alarm, and the stronger feeling goes to a beat before or after the words or to the listeners.

/** The film's older expression names, as the catalogue's emotions (and how much of each). */
export const OLD_TO_NEW = {
  proud: ['smile', .6], excited: ['joy', 1], bored: ['doubt', .6], sleepy: ['groggy', 1], surprised: ['surprise', 1],
  stern: ['resolve', .7], shock: ['alarm', 1], curious: ['thinking', 1], greedy: ['smile', .8], sulk: ['doubt', 1],
  cry: ['grief', 1], sad: ['grief', .6], pained: ['pain', .7], knowing: ['contempt', .5], calm: ['calm', 1],
  worried: ['fear', .5], determined: ['resolve', 1], happy: ['smile', 1], joy: ['joy', 1], relieved: ['smile', 1],
  strain: ['resolve', 1],
};

/**
 * The lines and beats. X(id, k) is the film time k seconds after the line's start, XE(id, k) after its end; T holds the
 * film's own story times (FL_FALL, SQUASH, ...). Returns { lines: { id: { emotion, amount, to, react, after } }, beats }.
 * Names are the cast's (story.lines' who).
 */
export function episodeFaces(X, XE, T) {
  const r = (who, emotion, at, o = {}) => ({ who, emotion, at, ...o });
  const lines = {
    // I · the oath: the herald rings out each name; each lord presents a gift to the emperor on his throne. Each reaction's
    // time is a frame of the shot that holds that face (clips 3-4's cuts, brokenFilmGemini4.js CUT_A: build-critic round 01)
    'h-ignis': { emotion: 'shout', amount: .7 },
    'ignis-gift': { emotion: 'resolve', amount: .8, to: 'emperor', react: [r('emperor', 'smile', 1.6), r('emperor', 'doubt', 5.7, { amount: .8 })] },
    'h-vira': { emotion: 'shout', amount: .7 },
    // (build-critic round 02, A2-15: at 0.6 the fear was a smile on screen through "Try it", and the faces check reads only beats
    // of 0.8 or more) the whole fear, a jolt 0.3 s into the shot (FACIAL_ACTING S1), his unease kept after the line (a beat below)
    'vira-gift': { emotion: 'contempt', amount: .6, to: 'emperor', react: [r('emperor', 'smile', 1.4), r('emperor', 'fear', 4.85), r('vesper', 'doubt', 4.9)] },
    'h-florin': { emotion: 'shout', amount: .7 },
    'florin-gift': { emotion: 'smile', to: 'emperor', after: 'pain', react: [r('emperor', 'joy', 1.2)] },
    'aaron-gift': { emotion: 'calm', to: 'emperor', after: 'doubt', react: [r('emperor', 'surprise', 1.1), r('emperor', 'doubt', 4.6)] },
    'george-gift': { emotion: 'smile', amount: .8, to: 'emperor', react: [r('emperor', 'smile', 2.8)] },
    // (build-critic round 02, A2-15, G04-02: resolve's hooked half-smile read as a smirk on "Did you eat the tribute again?!",
    // said "exasperated, through his teeth") fury, then doubt at Tusker's answer
    'george-ate': { emotion: 'fury', amount: .8, to: 'tusker', after: 'doubt', react: [r('tusker', 'fear', 1.4, { amount: .6 })] },
    'tusker-shiny': { emotion: 'grief', amount: .5, to: 'george', react: [r('george', 'doubt', 1.6)] },
    'k-oath': { emotion: 'shout', react: [r('ignis', 'resolve', 5.6), r('george', 'resolve', 4.3), r('aaron', 'resolve', 4.6)] },
    // II · the beacon: old Pell, proud of his polish, sorry he never lit it
    'pell-forty': { emotion: 'smile', amount: .7, after: 'smile' },
    'pell-shine': { emotion: 'smile' },
    // III · the consort who never laughed
    // (build-critic round 02, B2-05-04, the user's N-24 class: resolve read as a smirk on a warning of horned raiders)
    'bram-warn': { emotion: 'alarm', amount: .8, to: 'emperor', after: 'doubt', react: [r('emperor', 'groggy', 2.4, { amount: .7 })] },
    'k-tomorrow': { emotion: 'groggy', amount: .6, to: 'bram', react: [r('bram', 'surprise', 1.2), r('bram', 'doubt', 2.6)] },
    'k-new-heir': { emotion: 'contempt', amount: .8, to: 'maren', react: [r('maren', 'grief', 1.0), r('princeIlian', 'grief', 1.35, { amount: .7 }), r('consort', 'contempt', 2.4, { amount: .6 }), r('princeValen', 'smile', 3.6)] },
    'k-thousand': { emotion: 'shout', amount: .7, to: 'consort', react: [r('consort', 'doubt', 3.8)] },
    's-not-funny': { emotion: 'doubt', to: 'emperor', after: 'doubt', react: [r('emperor', 'alarm', .7)] },
    // IV · the chancellor's plan
    'g-plan': { emotion: 'contempt', amount: .7, to: 'emperor', after: 'smile', react: [r('emperor', 'thinking', 3.0)] },
    'g-light': { emotion: 'smile', amount: .9, to: 'emperor', react: [r('emperor', 'joy', 6.6)] },
    'b-no': { emotion: 'shout', amount: .8, to: 'emperor', after: 'resolve', react: [r('vesper', 'doubt', 2.0), r('emperor', 'contempt', 4.2, { amount: .8 })] },
    'k-light': { emotion: 'shout', to: 'bram', react: [r('bram', 'grief', 3.6, { amount: .6 }), r('vesper', 'smile', 4.8)] },
    // V · the false flame
    'pell-finally': { emotion: 'smile', after: 'thinking' },
    'ignis-rally': { emotion: 'shout' },
    'vira-rally': { emotion: 'resolve', amount: .8 },
    'florin-shoe': { emotion: 'shout', amount: .8, after: 'fear' },
    'aaron-rally': { emotion: 'resolve' },
    'george-ride': { emotion: 'shout', amount: .8, react: [r('tusker', 'contempt', 1.6, { amount: .7 })] },
    'tusker-you': { emotion: 'shout', to: 'george', react: [r('george', 'surprise', 1.0)] },
    // the prank
    // (build-critic round 02, clips 9-12, 10-06: each line's emotion read against its words) breathless alarm on "Where...
    // is the enemy?!", then bewildered indignation on "We came... to save you!" (a beat below)
    'florin-where': { emotion: 'alarm', amount: .8, to: 'emperor', after: 'doubt', react: [r('emperor', 'smile', 4.2)] },
    'k-joke': { emotion: 'smile', after: 'joy', react: [r('ignis', 'fury', 2.0), r('aaron', 'doubt', 2.3), r('george', 'alarm', 2.6), r('vira', 'contempt', 2.9)] },
    's-laugh': { emotion: 'joy', after: 'smile', react: [r('emperor', 'surprise', .5)] },
    'k-laughed': { emotion: 'smile', after: 'joy', react: [r('vesper', 'grief', 2.6, { amount: .6 }), r('consort', 'smile', 3.0)] },
    'ignis-cold': { emotion: 'resolve', to: 'emperor', after: 'fury' },
    'aaron-snow': { emotion: 'doubt', to: 'emperor', after: 'doubt' }, // (round 02, N-29's sweep: after each line the face holds what the moment holds, not the rest's mild smile)
    'vira-remember': { emotion: 'resolve', amount: .8, to: 'emperor', after: 'contempt' },
    // VI · again, and again
    // (the user's N-24, 2026-11-28: "Here Florin's facial expression should be fury or pain, but he looks kinda happy": its
    // contempt was a half-lidded smirk) fury, the mouth open on "Another prank?!", a shout on "That's it—I'm going back to
    // bed!" (a beat below), then a fed-up exhale as he turns for home
    'florin-done': { emotion: 'fury', amount: .9, to: 'emperor', after: 'doubt' },
    // VII · the door and the siege
    'mordrek-oath': { emotion: 'resolve', after: 'resolve' },
    'k-help': { emotion: 'alarm', after: 'fear' },
    'pell-anyone': { emotion: 'grief', amount: .7, after: 'grief' }, // (the user's N-29, 2026-11-28: "why this guy suddenly become happy": his face fell back to its rest's smile while the shot held on him)
    'ignis-burn': { emotion: 'contempt', after: 'contempt' },
    'florin-bed': { emotion: 'groggy', amount: .8, after: 'asleep' }, // (his head laid down on "goodnight", the eyes shut)
    'aaron-no': { emotion: 'resolve', amount: .8, after: 'resolve' }, // (round 02, 10-06: "...No." is a flat refusal, not doubt)
    'george-go': { emotion: 'doubt', amount: .7, after: 'doubt', react: [r('tusker', 'doubt', 1.2)] }, // (build-critic round 02, 13-J / G13-13: 'thinking' read as a smirk while the beacon burned; nothing held after the line)
    'tusker-decide': { emotion: 'contempt', amount: .7, to: 'george', after: 'contempt' }, // (round 02, 13-J: held after the line)
    'vira-remembered': { emotion: 'smile', amount: .6, after: 'contempt' }, // (round 02, 13-J: 2.3 s neutral after it; the cold smile turns to scorn)
    'b-go': { emotion: 'shout', to: 'emperor', after: 'resolve', react: [r('emperor', 'alarm', 1.0)] },
    // VIII · the fall and the ashes
    'k-why': { emotion: 'grief', after: 'grief' }, // (round 02, 14-B)
    'pell-taught': { emotion: 'grief', amount: .6, to: 'emperor', after: 'grief', react: [r('emperor', 'grief', 1.8)] }, // (round 02, 14-C / G14-02, the user's N-29 kind: calm 1.2 s after it as Vex-Ahl wound up)
    'ilian-summon': { emotion: 'resolve', amount: .8, after: 'resolve' }, // (round 02, G15-02)
    'ignis-strongest': { emotion: 'contempt', after: 'resolve' },
  };
  // wordless beats the older keys do not hold: a change inside a line for its own speaker, and the moments between lines
  const beats = [
    { t: X('florin-gift', 2.9), who: 'florin', emotion: 'pain', amount: .7 },           // "—oof—my lumbar!"
    { t: X('aaron-gift', 3.5), who: 'aaron', emotion: 'doubt', amount: .7 },             // "...It was bigger on Tuesday."
    // (build-critic round 02, A2-15, G04-02: George smiled while Tusker ate his crown, N-29's class) the gag on his face:
    // surprise as Tusker takes it (brokenFilmGemini4.js CROWN_GRAB = george-gift + 5.0), disbelief at his empty hand
    { t: X('george-gift', 5.1), who: 'george', emotion: 'surprise' },
    { t: X('george-gift', 6.35), who: 'george', emotion: 'doubt' },
    // (A2-15) the emperor's unease after the potion, until Florin's gift delights him
    { t: XE('vira-gift', .4), who: 'emperor', emotion: 'doubt', amount: .8 },
    { t: X('pell-forty', 4.6), who: 'pell', emotion: 'grief', amount: .5 },              // "Never lit it once."
    // (build-critic round 02, B2-05-03: the two toga dancers frowned at a feast) each dancer's face at the dance, on its own time
    { t: X('n-young-king', 5.7), who: 'courtier4', emotion: 'joy', amount: .8 },
    { t: X('n-young-king', 6.1), who: 'courtier5', emotion: 'smile', amount: .9 },
    { t: X('n-young-king', 8.4), who: 'courtier4', emotion: 'smile', amount: .9 },
    { t: X('n-young-king', 9.0), who: 'courtier5', emotion: 'joy', amount: .7 },
    { t: X('pell-finally', 3.7), who: 'pell', emotion: 'thinking' },                     // "...Wait. Where's the enemy?"
    { t: X('florin-shoe', -1.2), who: 'florin', emotion: 'groggy' },                     // asleep in his bed
    { t: X('florin-shoe', -.35), who: 'florin', emotion: 'alarm' },                      // the beacon wakes him
    { t: X('ignis-strongest', 3.4), who: 'ignis', emotion: 'resolve' },                  // "From now on, the strongest makes the rules"
    { t: X('n-ilian-crowned', 2.0), who: 'princeIlian', emotion: 'resolve' },             // he rises, crowned
    { t: X('n-small-palace', .6), who: 'princeIlian', emotion: 'doubt', amount: .8 },    // the timber hall
    { t: T.FL_FALL - .3, who: 'florin', emotion: 'fear' },                               // into the moat
    // (build-critic round 02, clips 9-12: N-24 and 10-06)
    { t: X('florin-where', 2.9), who: 'florin', emotion: 'doubt', amount: .8 },          // "We came... to save you!"
    { t: X('florin-done', 1.3), who: 'florin', emotion: 'shout', amount: .85 },          // "That's it—I'm going back to bed!"
    { t: XE('mordrek-oath', -2.7), who: 'mordrek', emotion: 'fury', amount: .8 },        // "...now let the dark take yours!"
  ];
  return { lines, beats };
}
