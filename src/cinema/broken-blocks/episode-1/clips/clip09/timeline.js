import { sequence } from '../../../../cineShots.js';

export const FPS = 30;
export const E = { CLIMB: .72, KNOCK: 5.85, PELL: 6.50, OPEN_SEAL: 6.85,
  WAIT: 11.20, SHRUG: 13.40, PASS_TORCH: 14.03, IGNITE: 15.20, ALARM: 24.38,
  RALLY: 25.36, SNORT: 27.12, ROAR: 29.57, END: 30.87 };
const line = (id, start, en, zh, face) => ({ id, start, en, zh, face });
export const LINES = [
  line('n-lit', E.CLIMB, 'That night, an imperial messenger climbed to the mountain peak.', '那天夜里，一名帝国信使登上了雪山之巅。'),
  line('pell-finally', E.PELL, "Light it? Really?! At LAST! ...Wait. Where's the enemy?", '点火？真的吗？！终于轮到我了！……等等，敌人在哪儿？', 'pell'),
  line('n-spread', E.IGNITE, 'Beam after beam, the false flame leapt from tower to tower across the realm.', '一道接一道，虚假的烽火光柱从高塔传遍了天下。'),
  line('ignis-rally', E.RALLY, 'The Citadel calls. Redstone Legion, march!', '镐京在召唤。秦军，出征！', 'ignis'),
];
const cuts = [
  ['climb', 0], ['door', 176], ['seal', 203], ['pell', 238], ['emptyRoad', 328],
  ['shrug', 359], ['torch', 423], ['fire', 456], ['pillar', 504], ['relays', 555], ['chain', 613],
  ['warRoom', 695], ['alarm', 729], ['legion', 760], ['ravagers', 805], ['rally', 847], ['roar', 885],
];
export const FRAMES = 926;
E.END = FRAMES / FPS;
export const SHOTS = sequence(0, cuts.map(([name, at], i) => ({
  name, scene: i >= 11 ? 'qin' : 'peak', frames: (cuts[i + 1]?.[1] ?? FRAMES) - at,
})), { fps: FPS });
