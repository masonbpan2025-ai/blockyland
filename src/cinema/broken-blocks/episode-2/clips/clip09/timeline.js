import { sequence } from '../../../../cineShots.js';

// Clip 9 (II.1-II.2, the pickle cauldron and Father Galen), the speed process, 2026-12-10: the shots, the times of what happens, the lines.
// PLAN (film seconds; the one table the clip is built from). The Gilded Throne Hall at night (clip 5's set and braziers); a cauldron of sea brine bubbles over a fire in the nave.
//   0-5.4     wide: Galen is hauled in in chains between two guards to the cauldron; the chef tosses in the vegetables; Haldor polishes the dent in his buckle on the throne
//   5.4-8.4   chef: carrot, potato, beetroot, one by one (the third on the wide); 8.4-12.4 the buckle polished, Galen winces
//   12.5-25.64 ha-pickle2 (13.14 s, B-29): Haldor roars; the wide of the nave; he taps the dent
//   26.8-39.0 ba-plea (12.22 s): Bors drops to one knee at the dais's foot; 39.4-44.97 ga-six (5.57 s): Galen, deadpan
//   45-46.8   Haldor's eye twitches; 46.9-57.05 ha-father (10.15 s): the laugh, the leap down the steps, the cut that parts the chain on "Smash the chains!" (50.4), then "Prime Minister Galen!"
//   57.2-59.8 ch-soup (2.6 s): the chef, ladle in hand, disappointed
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { hp: 13.14, bp: 12.223, bf: 18.099, bg: 10.713, gs: 5.57, hf: 10.15, cs: 2.6 };            // public/cinema-broken-e2/audio/manifest.json
const parts = [['wide', 5.4], ['chef', 3.0], ['buckle', 2.2], ['wince', 1.8],
  ['pickle', 2.8], ['arrest', 1.5], ['pickle2', 1.6],   // (rule 15, 2026-12-15: `arrest`, 1.5 s from pickle and pickle2, under "We've caught the archer" (15.29-16.5): Luvale's shield men march the chained Galen in at Goldport's gate, Qi's guards take his arms (clip09/arrest.js); the flashes keep their times)
  ['loose7', .5], ['hit7', .5], ['pickle3', 6.7],   // (B-29: the new take's 'You shot' is 1.7 s sooner and its tail 1.1 s longer: pickle 5.2 -> 3.5, pickle3 5.6 -> 6.7; the flashes stay on 'You shot straight for my heart')
    // (B-28: two flashes of clip 7's arrow under "You shot straight for my heart", 19.93-22.43 in the take: clip09/arrow.js)
  ['plea', 6.0], ['plea2', 6.6],
  // (B-48, 2026-12-18, the user: "add the explanation of the 5 ways ... flash shots": ba-five2 (18.1 s) is cut on its words: each way's flash begins on its number's last word; the count shots (Bors, kneeling, one finger up
  //  a way) are the numbers themselves; the take's quiet runs are at 2.4, 6.07, 8.7, 12.2 s in it; then ba-genius (10.71 s): he rises and stands, then the close-ups)
  ['cnt1', .8], ['way1', 1.6], ['cnt2', 1.1], ['way2', 2.57], ['cnt3', .83], ['way3', 1.8], ['cnt4', .9], ['way4', 2.6], ['cnt5', 1.0], ['way5', 2.25], ['way5b', 2.8],
  ['stand', 3.4], ['gcu', 3.1], ['ghal', 3.4], ['gkeep', 1.0],
  ['six', 5.8], ['twitch', 1.9],
  ['laugh', 1.9], ['run', 1.5], ['cutin', 1.3], ['cut', 1.8], ['pm', 3.9], ['soup', 3.0]];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'keep', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  TOSS: [.3, 2.6, 4.9],     // the chef's three cycles begin (pick up, toss): each lets go 1.53 s in; the thing is in the brine 0.37 s later
  WALK: 0.2,                // Galen is led in (to his mark by 4.6)
  HP: S.pickle + .1,        // ha-pickle2 starts (to +13.14)
  TAP: S.pickle3 + .3,      // Haldor taps the dent ("give me one reason")
  BF: S.cnt1,               // ba-five2 starts (to +18.1; B-48)
  BG: S.stand,              // ba-genius starts (to +10.71)
  BP: S.plea + .2,          // ba-plea starts (to +12.22); Bors is on his knee by BP
  GS: S.six + .2,           // ga-six starts (to +5.57)
  WAYS: { stamp: S.way2 + .45 + 15 / FPS },   // (the seal comes down: putDown's `down` mark, frame 15, from its start at way2 + .1)
  BTAKE: [0, 2.4, 6.07, 8.7, 12.2],   // (in ba-five2: where each way's number begins)
  TW: S.twitch + .1,        // the eye twitches
  HF: S.laugh + .1,         // ha-father starts (to +10.15)
  LEAP: S.laugh + .9,       // he is up and over the throne's arm (a leap of .6 s to the dais's front)
  ARR: S.laugh + 2.35,      // he is at Galen, the run done
  DRAW: S.run + .45,        // Haldor's hand goes to the sword (the draw: INVENTIONS I5-1's, as clip 5)
  CUT: S.cutin + .35,     // the blade meets the chain
  CS: S.soup + .2,          // ch-soup starts (to +2.6)
};
export const LINES = [
  // (B-29, 2026-12-14, the user: 'remove the Jasper dead line, and change the later line to we caught the ambush archer': a new take, ha-pickle2 (13.14 s); 'You shot' at 5.73 in it)
  { id: 'ha-pickle2', who: 'haldor', face: 'haldor', start: E.HP, en: "Boil the sea brine! We've caught the archer from the ambush. You shot straight for my heart, scholar—give me one reason I shouldn't pickle you alive tonight!", zh: '抬海盐锅来！埋伏放冷箭的射手，总算抓到了。书生，你那一箭险些要了寡人的命——给我一个今晚不把你下锅腌成咸菜的理由！',
    parts: [{ at: 0, en: "Boil the sea brine! We've caught the archer from the ambush.", zh: '抬海盐锅来！埋伏放冷箭的射手，总算抓到了。' }, { at: 5.7, en: "You shot straight for my heart, scholar—give me one reason I shouldn't pickle you alive tonight!", zh: '书生，你那一箭险些要了寡人的命——给我一个今晚不把你下锅腌成咸菜的理由！' }] },
  { id: 'ba-plea', who: 'bors', face: 'bors', start: E.BP, en: "Stay your hand, my lord! If you only want to guard Goldport, I'm enough. If you mean to command all realms under heaven, you need Master Galen—he beats me in five ways!", zh: '君上万万不可！若只求守住临淄，臣一人足矣；可若想号令天下诸侯，非管仲不可——论治国安邦，臣五事皆不如他！',
    parts: [{ at: 0, en: "Stay your hand, my lord! If you only want to guard Goldport, I'm enough.", zh: '君上万万不可！若只求守住临淄，臣一人足矣；' }, { at: 5.6, en: 'If you mean to command all realms under heaven, you need Master Galen—he beats me in five ways!', zh: '可若想号令天下诸侯，非管仲不可——论治国安邦，臣五事皆不如他！' }] },
  { id: 'ba-five2', who: 'bors', face: 'bors', start: E.BF, en: 'One: he is kind to the common folk. Two: he runs a state and never loses the reins. Three: the people take him at his word. Four: he writes laws that every realm will copy. Five: give him the war drum at the camp gate, and every soldier fights twice as brave!', zh: '其一，宽厚爱民；其二，治国不失权柄；其三，言而有信，百姓归心；其四，所定礼法，四方效仿；其五，执鼓立于军门，三军将士个个奋勇！',
    parts: [{ at: 0, en: 'One: he is kind to the common folk.', zh: '其一，宽厚爱民；' }, { at: 2.4, en: 'Two: he runs a state and never loses the reins.', zh: '其二，治国不失权柄；' }, { at: 6.07, en: 'Three: the people take him at his word.', zh: '其三，言而有信，百姓归心；' },
      { at: 8.7, en: 'Four: he writes laws that every realm will copy.', zh: '其四，所定礼法，四方效仿；' }, { at: 12.2, en: 'Five: give him the war drum at the camp gate, and every soldier fights twice as brave!', zh: '其五，执鼓立于军门，三军将士个个奋勇！' }] },
  { id: 'ba-genius', who: 'bors', face: 'bors', start: E.BG, en: "He is a genius, my lord—Qi won't see his like again in a hundred years. Pickle him, and you pickle your own crown. Keep him!", zh: '君上，此人乃天下奇才——齐国百年难再遇一个！腌了他，就是腌了您自己的王冠。留下他！',
    parts: [{ at: 0, en: 'He is a genius, my lord—Qi won\'t see his like again in a hundred years.', zh: '君上，此人乃天下奇才——齐国百年难再遇一个！' }, { at: 6.4, en: 'Pickle him, and you pickle your own crown. Keep him!', zh: '腌了他，就是腌了您自己的王冠。留下他！' }] },
  { id: 'ga-six', who: 'galen', face: 'galen', start: E.GS, en: 'Six, actually. If we count archery—though your buckle cheated.', zh: '其实是六点。如果算上箭法的话——虽然您那块金带钩有点犯规。' },
  { id: 'ha-father', who: 'haldor', face: 'haldor', start: E.HF, en: 'Hahaha! Smash the chains! From today you are my Prime Minister—Prime Minister Galen! Now sharpen the swords!', zh: '哈哈哈！砸开铁链！从今往后，你是寡人的国相！来人——磨刀！',
    parts: [{ at: 0, en: 'Hahaha! Smash the chains!', zh: '哈哈哈！砸开铁链！' }, { at: 3.6, en: 'From today you are my Prime Minister—Prime Minister Galen! Now sharpen the swords!', zh: '从今往后，你是寡人的国相！来人——磨刀！' }] },
  { id: 'ch-soup', who: 'chef', face: 'chef', start: E.CS, en: "Wait... so we're not having soup?", zh: '等等……那咱们今晚是不喝汤了吗？' },
];
