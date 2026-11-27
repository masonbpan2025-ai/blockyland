// Skill test story for film/guides/HORSE_RIDING.md and ARCHERY.md, reproducing outputs/references/horse-archery (Mounts of Mayhem):
// Canyon Pursuit (峡谷追骑):
//   Act I   (0.0 - 7.8 s)   Ground hooves walk -> Husk canyon ambush draw/anchor/release -> 120° whip -> arrow side follow-cam -> arrow POV
//   Act II  (7.8 - 16.9 s)  Diamond-armored white horse gallop -> sand thuds & glance -> pure side gallop -> shoulder close-up -> mounted archer firing on gallop -> hooves
//   Act III (16.9 - 25.0 s) Cavalry cross-pass knock-off -> side-by-side horseback duel -> braking stop & heroic rear -> mesa sunset crane
export const HORSE_ARCHERY_STORY = {
  id: 'skilltest-horse-archery',
  title: '峡谷追骑',
  englishTitle: 'CANYON PURSUIT',
  tagline: 'Gallop · Arrow POV · Mounted Archery · Cross-Pass',
  brand: 'BLOCKYLAND PICTURES  ·  HORSE & ARCHERY SKILL TEST',
  duration: 25.0,
  fps: 24,
  posterTime: 10.65,
  noTitle: true,
  noEndCard: true,
  audioDir: null,
  lens: { fstop: 4.0 },
  lines: [],
  labels: [
    { from: 0.15, to: 3.1,  text: '一 · 沙谷伏箭 · Act I: Ambush Draw & Arrow Flight' },
    { from: 7.90, to: 11.4, text: '二 · 疾驰边射 · Act II: Full Gallop & Mounted Bow' },
    { from: 17.00, to: 20.8, text: '三 · 交锋勒马 · Act III: Cross-Pass & Rearing Halt' },
  ],
  moral: { zh: '', en: '' },
};
