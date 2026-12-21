import { sequence } from '../../../../cineShots.js';

export const FPS = 30, FRAMES = 708;
export const E = {
  VIRA: .50, BOATS: 2.37, FROGS: 3.43, DAGGERS: 4.60, SNAP: 5.99,
  FLORIN: 6.77, BELL: 8.03, LEDGER: 9.35, SHOE: 10.47, EXIT: 11.88,
  AARON: 12.76, WOLF_MOUNT: 12.96, LEAP: 14.79, SNOW_HIT: 15.54,
  GEORGE: 16.12, HOGLIN_MOUNT: 16.30, TUSKER: 19.29, RACE: 21.29, END: FRAMES / FPS,
};
export const LINES = [
  { id: 'vira-rally', face: 'vira', start: E.VIRA, en: 'The beacon. Boats, frogs, daggers. Move.', zh: '烽火亮了。备船，备蛙，拿好匕首。出发。' },
  { id: 'florin-shoe', face: 'florin', start: E.FLORIN, en: 'Invasion! My fleet! My ledger! WHERE IS MY OTHER SHOE?!', zh: '敌袭！我的舰队！我的账本！我另一只鞋呢？！' },
  { id: 'aaron-rally', face: 'aaron', start: E.AARON, en: 'Dire-wolves. Ride through the storm.', zh: '雪狼骑队。迎着暴风雪出发。' },
  { id: 'george-ride', face: 'george', start: E.GEORGE, en: 'Jin rides! Tusker, follow me!', zh: '晋国出征！獠牙汗，跟我来！' },
  { id: 'tusker-you', face: 'tusker', start: E.TUSKER, en: 'No! YOU follow ME!', zh: '不！你跟我来！' },
];
const cuts = [
  ['mangroves', 'chu', 0], ['vira', 'chu', 19], ['boats', 'chu', 70], ['frogs', 'chu', 102], ['daggers', 'chu', 136], ['move', 'chu', 170],
  ['villa', 'qi', 199], ['harbourBell', 'qi', 244], ['ledger', 'qi', 272], ['underBed', 'qi', 313], ['runsOut', 'qi', 357],
  ['beaconSouthwest', 'yan', 375], ['mountWolves', 'yan', 389], ['snowLeap', 'yan', 429],
  ['hoglinMount', 'jin', 478], ['george', 'jin', 530], ['tusker', 'jin', 579], ['gateRace', 'jin', 645],
];
export const SHOTS = sequence(0, cuts.map(([name, scene, at], i) => ({
  name, scene, frames: (cuts[i + 1]?.[2] ?? FRAMES) - at,
})), { fps: FPS });
