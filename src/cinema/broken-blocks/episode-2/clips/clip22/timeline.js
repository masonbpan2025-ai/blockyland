import { sequence } from '../../../../cineShots.js';
import * as DR from '../../../../cineDrum.js';

// Clip 22 (IV.4, the blueprint, the war room), the speed process, 2026-12-11. The same room, table and people as clip 21's last frame (the markers where they landed, the pins huddled, the helmet on its side, the pointer in Galen's right hand).
// The real takes set the length: ga-pitch2 19.91 s, ha-ask-why 10.53 s, ga-honor 27.69 s, so the clip runs 61.3 s.
// Round B-28 (2026-12-14, the user: "use the scenes in the skill tests as much as possible"; B-24 "show the relevant scene of each of the conversation"): as Galen speaks his plan is seen, each scene a test's, the
// lines and their times unchanged: under "citizen-soldiers" the drill (DRUMMING S5: four drums at a march of 90 before a block of Qi's citizen-soldiers marching on the parade square); under "befriend our
// neighbors" a Qi envoy at Luvale's gate, the wave and its answer (ARM_ACTING G1) and the gift handed over (G7); after each clack: Emperor Ilian in his wooden hall (FACIAL S6, the ruler and the wary
// counsellor), a relief column under the azure banner on Luvale's highway (CROWD S10 marchCrane, high and off the road), the rescued wall cheering, three fists raised, no two together (ARM_ACTING G21).
// PLAN (film seconds).
//   0-3.6 wide   3.6-6.6 gl1 "So we take the opposite road"   6.6-9.4 dril "...and citizen-soldiers"   9.4-11.2 wave, 11.2-13.8 gift "Second, befriend our neighbors..."   13.8-17.0 gl2
//   17.0-21.0 std: on "Honor the Emperor" (17.75) the crimson standard is set upright on the map (18.35); on "Repel the Raiders" two pins turned outward (19.55, 20.05)
//   21.0-27.0 hal1  Haldor's sharp question   27.0-31.2 hal2 "Explain the math" (leans in from 29.4)   ga-honor starts at 32.19: an emerald lands on each claim (32.21, 40.19, 46.09)
//   tbl1 31.2 (clack 1), emp 33.3 (the Emperor), hr1 35.6, tbl2 38.5 (clack 2), col 41.0 (the relief column), tbl3 44.4 (clack 3), wall 46.9 (the rescued wall), gt 49.4, hg 55.6 (the slow grin at the very end)
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const parts = [['wide', 3.6, 'war'], ['gl1', 62 / 30, 'war'], ['fSalt', .3, 'quay'], ['gl1b', 19 / 30, 'war'], ['dril', 2.8, 'drill'], ['wave', 1.8, 'gate'], ['gift', 2.6, 'gate'], ['gl2', 3.2, 'war'], ['std', 4.0, 'war'], ['hal1', 1.4, 'war'], ['emp', 2.4, 'hall'],
  ['hal1b', 2.4, 'war'], ['raid', 1.2, 'raid'], ['hal2', 2.8, 'war'], ['tbl1', 2.1, 'war'], ['std2', 2.3, 'war'], ['hr1', 2.9, 'war'], ['tbl2', 2.5, 'war'], ['col', 3.4, 'march'], ['tbl3', 2.2, 'war'], ['fTre', .3, 'treasury'], ['wall', 2.5, 'wall'], ['gt', 3.1, 'war'], ['gh', 3.1, 'war'], ['gt2', 2.6, 'war'], ['hg', 3.1, 'war']];
// (B-34 parity round, 2026-12-15: gt 6.2 s and hg 5.7 s were one hold each where CAMERA S1's is 2.6 s: each is two shots now, gt/gh and gt2/hg; S.gt and the clip's length are kept)
// (B-33, 2026-12-15, the captions-dialogue audit, AUDIT.md §B ha-ask-why, STORY_CONSISTENCY rule 15: the cutaway is under the words that name it. `emp` (Ilian in his wooden hall) moves from
//  under ga-honor to under "Emperor Ilian in his wooden hall" (22.4); Haldor again (hal1b, hal1's lens) for "and spend Qi's strength"; under "neighbors from raiders" 1.2 s of clip 1's raid (`raid`:
//  CROWD C1 chaseOver, clip01/flash.js, built: the raiders overrunning a border hamlet); hal2 from 28.4 for "Explain the math". The emp's old place under "Honor the Emperor" (33.3) is std2: the Emperor's
//  crimson standard on the map, the first emerald just set by it. The clip's length is kept)
// (B-34 follow-up, 2026-12-15, the coordinator's list item 1, rule 0c's places: under "salt" (the voice 5.67-5.95) a 9-frame flash of Qi's harbour, the quay and the sea (places.js `quay`,
//  clip 2's), gl1 3.0 s now gl1 + fSalt + gl1b; under "Zero wasted tax gold" (from 46.42) a 9-frame flash of Goldport's treasury, its gold and chests (places.js `goldportTreasury`, the
//  same building), tbl3 2.5 -> 2.2 s; S.dril, S.wall and the clip's length kept, no cue moves. Iron: no built place shows it (no forge, mine or smithy is built), so it is not flashed)
export const SHOTS = sequence(0, parts.map(([name, len, scene]) => ({ name, scene, frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const TAKE = { pitch: 19.91, ask: 10.53, honor: 27.69 };     // the real takes (OpenRouter, 2026-12-11)
export const E = {
  PITCH: .6, ASK: .6 + 19.91 + .6, HON: .6 + 19.91 + .6 + 10.53 + .55,
  STD_LAND: 18.35,                         // Galen's left hand takes the standard up from the table's rim and sets it upright on the map (B-33: no longer fetched at his belt) ("Honor the Emperor" 17.75-18.6)
  FLICK1: 19.55, FLICK2: 20.05,           // the pointer's tip turns two of the small realms' pins outward ("Repel the Raiders" 18.95-20.5)
  LEAN: 29.4,                             // Haldor leans in on "Explain the math"
  E1: .6 + 19.91 + .6 + 10.53 + .55 + 0.02, E2: .6 + 19.91 + .6 + 10.53 + .55 + 8.0, E3: .6 + 19.91 + .6 + 10.53 + .55 + 13.9,     // an emerald lands on each claim of ga-honor
  GRIN: 58.6,                             // the slow grin starts (clip 23 opens on the full grin)
  // ---- B-28, the cutaways
  DRUM0: S.dril - .6, DRUM1: S.wave + .3,  // the drill's drums beat a march of 90 (DRUMMING S5); the sound comes in .25 s before the cut (a pre-lap) and stops on the cut to the gate
  WAVE: S.wave + .15, ANSWER: S.wave + .6, // Luvale's gate captain waves the envoy in; the envoy answers with a small wave as he walks (ARM_ACTING G1: armActingMoves.js:86-87, 1.0 s apart there, .45 here)
  WALK0: S.wave - 1.0, ARRIVE: S.gift + .5, // the envoy walks up the highway to the captain (a step short of him), from before the cut
  GIVE: S.gift + .75,                     // the gift held out (G7's give; the captain's take 16 frames before it is his)
  COL_MID: S.col + 1.7,                   // the relief column's first rank at local x 62 on Luvale's highway at this time, marching west at 1.5 m/s (CROWD S10's WALK)
  CHEER: S.wall + .3,                     // the three on the rescued wall: fists up at +.3, +.5, +.66 (ARM_ACTING G21: armActingMoves.js:182)
};
/** The drill's strikes, one list a drummer: the drumming test's march (drummingStory.js BEATS.march, 90 a minute), humanized with its seeds (drummingMoves.js:24, :37-38). The picture's and the sound's. */
export const drillBeat = i => DR.humanize(DR.drumBeats([{ from: E.DRUM0, to: E.DRUM1, bpm: 90 }]), { seed: [11, 23, 37, 53][i], spread: .01 });
export const LINES = [
  { id: 'ga-pitch2', who: 'galen', face: 'galen', start: E.PITCH, en: 'So we take the opposite road: first, enrich Qi from within—salt, iron, lower taxes, and citizen-soldiers. Second, befriend our neighbors and punish only corrupt tyrants. And above all, raise one unstoppable banner: Honor the Emperor, and Repel the Raiders!',
    parts: [{ at: 0, en: 'So we take the opposite road:', zh: '所以咱们反其道而行：' }, { at: 2.65, en: 'first, enrich Qi from within—salt, iron, lower taxes, and citizen-soldiers.', zh: '对内富国强兵——兴盐铁、减田税、寓兵于农；' },
      { at: 9.15, en: 'Second, befriend our neighbors and punish only corrupt tyrants.', zh: '对外亲善四邻、专伐无道。' }, { at: 13.6, en: 'And above all, raise one unstoppable banner:', zh: '而最高总纲，只有四个字：' }, { at: 17.15, en: 'Honor the Emperor, and Repel the Raiders!', zh: '尊王攘夷！' }] },
  { id: 'ha-ask-why', who: 'haldor', face: 'haldor', start: E.ASK, en: 'Honor weak Emperor Ilian in his wooden hall... and spend Qi’s strength rescuing neighbors from raiders? Explain the math, Prime Minister Galen.',
    parts: [{ at: 0, en: 'Honor weak Emperor Ilian in his wooden hall...', zh: '尊奉守着小木殿的周天子……' }, { at: 3.95, en: 'and spend Qi’s strength rescuing neighbors from raiders?', zh: '再拿齐国的力气去替邻国抵御戎狄？' }, { at: 8.3, en: 'Explain the math, Prime Minister Galen.', zh: '国相，给寡人算清这笔账。' }] },
  { id: 'ga-honor', who: 'galen', face: 'galen', start: E.HON, en: 'Honor the Emperor, and every war we fight carries royal legitimacy—no rival can call us a usurper. Repel the Raiders, and every rescued realm owes Qi its walls and its life! Zero wasted tax gold on greedy invasions! We wrap Qi’s safety and leadership inside the noblest cause under heaven—and win the realms without endless reckless wars!',
    parts: [{ at: 0, en: 'Honor the Emperor, and every war we fight carries royal legitimacy—', zh: '尊王，则齐国每一次出兵都有天下大义的名分，' }, { at: 5.2, en: 'no rival can call us a usurper.', zh: '谁也说不出半个“篡”字；' },
      { at: 8.2, en: 'Repel the Raiders, and every rescued realm owes Qi its walls and its life!', zh: '攘夷，则每一个被救的诸侯都欠齐国一条命、一座城！' }, { at: 14.2, en: 'Zero wasted tax gold on greedy invasions!', zh: '国库分文不损！' },
      { at: 18.75, en: 'We wrap Qi’s safety and leadership inside the noblest cause under heaven—', zh: '把齐国的霸业，稳稳托在天下公义之上——' }, { at: 23.9, en: 'and win the realms without endless reckless wars!', zh: '不靠胡乱征伐，便能九合诸侯、一匡天下！' }] },
];
