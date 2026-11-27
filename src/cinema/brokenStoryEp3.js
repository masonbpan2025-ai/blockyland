// The Age of Broken Blocks · Episode 3 · Cracks in the Gold
// Sequel to brokenStoryEp2.js — returning character voices preserved identically.
export const SPEAK = 'en';
export const GM_STYLE = 'voice-acting in an epic fantasy animated series made of blocks, like Game of Thrones meets Lord of the Rings with crisp political tragedy and dark comedy; vivid emotions and sharp timing.';

export const VOICES = {
  // Returning Episode 1 & 2 voices (identical gm & pitch/rate)
  narrator: { voice: 'en-GB-RyanNeural', rate: '-6%', pitch: '-4Hz', gm: 'Charon', gmAge: 'a deep-voiced epic storyteller', persona: 'Narrator: a deep, calm, wry epic historical chronicler' },
  haldor:   { voice: 'en-US-AndrewNeural', rate: '+2%', pitch: '-1Hz', gm: 'Puck', gmAge: 'a bold, vain, big-hearted duke', persona: 'Duke Haldor: proud and booming in youth, lonely and fragile in old age' },
  galen:    { voice: 'en-GB-ThomasNeural', rate: '-5%', pitch: '-2Hz', gm: 'Rasalgethi', gmAge: 'a calm, razor-sharp dying chancellor', persona: 'Master Galen: unhurried, piercing strategist even on his deathbed' },
  balin:    { voice: 'en-US-GuyNeural', rate: '-4%', pitch: '-6Hz', gm: 'Iapetus', gmAge: 'a steady, loyal veteran knight', persona: 'Sir Balin: honest, faithful Qi knight grieving the fall of his friend' },
  vira:     { voice: 'en-GB-LibbyNeural', rate: '-6%', pitch: '-2Hz', gm: 'Kore', gmAge: 'a smooth, sly swamp spymaster', persona: 'Spymaster Vira: silky, amused, razor-sharp ruler of southern Chu' },
  george:   { voice: 'en-GB-RyanNeural', rate: '-4%', pitch: '-2Hz', gm: 'Schedar', gmAge: 'an exasperated elder regent', persona: 'Old George of Jin: proud, worried elder regent guarding Prince Caspian' },
  tusker:   { voice: 'en-US-DavisNeural', rate: '+0%', pitch: '-14Hz', gm: 'Zubenelgenubi', gmAge: 'a massive, gruff piglin gold-lord', persona: 'Tusker-Khan of Jin: booming piglin warrior loyal to Jin’s true heir' },

  // New Episode 3 cast (first-letter matched, distinct Gemini voices)
  corin:    { voice: 'en-US-BrianNeural', rate: '-2%', pitch: '-3Hz', gm: 'Orus', gmAge: 'a sharp-eyed plainsman strategist', persona: 'Corin (Cao Gui): calm, blunt, fearless citizen-strategist who reads the math of war' },
  lucian:   { voice: 'en-GB-ThomasNeural', rate: '+1%', pitch: '+3Hz', gm: 'Algieba', gmAge: 'an earnest, eager young duke', persona: 'Duke Lucian of Luvale: proud young lord who learns real statecraft from a citizen' },
  neighbor: { voice: 'en-US-AndrewNeural', rate: '+0%', pitch: '+0Hz', gm: 'Achird', gmAge: 'a cautious older villager', persona: 'Luvale Neighbor: nervous peasant warning Corin away from lords and wars' },
  slythe:   { voice: 'en-GB-ThomasNeural', rate: '-4%', pitch: '+2Hz', gm: 'Enceladus', gmAge: 'a silky, whispering chamberlain', persona: 'Chamberlain Slythe: oily, smug palace schemer barring Haldor’s chamber' },
  sorin:    { voice: 'en-US-ChristopherNeural', rate: '+6%', pitch: '+3Hz', gm: 'Algenib', gmAge: 'a pompous, etiquette-obsessed knight', persona: 'Duke Sorin of Song: boastful, spotless knight utterly blind to battlefield reality' },
  songCap:  { voice: 'en-US-GuyNeural', rate: '+3%', pitch: '-2Hz', gm: 'Alnilam', gmAge: 'a frantic, stressed vanguard captain', persona: 'Song Captain: exasperated frontline soldier begging Sorin to attack' },
  caspian:  { voice: 'en-US-ChristopherNeural', rate: '-4%', pitch: '-4Hz', gm: 'Fenrir', gmAge: 'a scarred, resolute exiled prince', persona: 'Prince Caspian (Chong’er): steely, quiet young Jin heir riding into winter exile' },
};

export const MOODS = {
  luvale:    'a tense oak-walled eastern town preparing for siege; grounded civic debate',
  longspoon: 'a vast misty battlefield under thundering war-drums, charging cavalry, and mud tracks',
  galenBed:  'a candlelit sickroom inside Goldport turning into crisp slapstick comedy over bad soup',
  sealed:    'a bricked-up golden bedroom and rain-swept burning harbor piers; somber betrayal',
  redwater:  'a misty river ford where pompous chivalry crashes hilariously into bog warriors',
  jinSnow:   'snow-swept Copper Keep battlements at midnight; whispered poison and heroic escape',
};

export const ACT = {
  'ne-meat':   'Worried, urgent villager tugging a friend’s sleeve.',
  'co-shallow':'Blunt, decisive dismissal cutting straight to duty.',
  'lu-food':   'Boastful, smug royal certainty.',
  'co-favor':  'Dry, unimpressed shake of the head.',
  'lu-rites':  'Earnest pride defending temple honesty.',
  'co-gods':   'Sharp, clipped realism.',
  'lu-law':    'Quiet, sincere weight speaking from conscience.',
  'co-ride':   'Sudden keen fire—commanding respect and leaping aboard.',
  'ha-drum1':  'Loud, overconfident battlefield roar.',
  'lu-mallet': 'Panicked rush grabbing a drumstick.',
  'co-wait':   'Low, immovable iron calm holding the duke back.',
  'co-charge': 'Explosive battle command smashing the war drum!',
  'lu-chase':  'Excited shouting urging pursuit.',
  'co-halt':   'Instant, sharp command checking the reins.',
  'co-flags':  'Focused revelation spotting tangled ruts and drooping banners.',
  'ha-banish': 'Earnest vow beside a deathbed.',
  'ga-three':  'Frail yet piercing final truth, cold as steel.',
  'ha-stew':   'Solemn promise interrupted mid-sip by disgusted spitting comedy.',
  'sl-lock':   'Cold, gloating whisper behind bolted stone.',
  'ha-alone':  'Weak, broken whisper behind locked gold.',
  'so-wait':   'Haughty, theatrical lecture wagging a finger over etiquette.',
  'sc-mud':    'Desperate shouting pointing across the river.',
  'vi-wait':   'Baffled, delighted dark laugh turning into a ruthless order.',
  'so-draw':   'Breathless, delusional pride while limping away.',
  'ge-escape': 'Urgent, hushed warning beside breaking gate chains.',
  'ca-stag':   'Steely, unbreakable vow echoing into blizzard night.',
};

// [id, scene, who, English, Chinese, pause]
const SCRIPT = [
  // I · Meat-Eaters & The Three Tests
  ['n-longsoon-open', 'luvale', null, 'Before Duke Haldor learned the humility that crowned him Hegemon, hot blood nearly cost him everything—when three blue Qi legions marched west to punish Luvale.', '在哈尔多学会谦卑、登上霸主宝座之前，年少气盛的他曾险些栽个大跟头——那一年，三路齐国大军西征卢谷。', 1.2],
  ['ne-meat', 'luvale', 'neighbor', 'Stay home, Corin! Let the meat-eaters in silk armor plan the war—what do plain country folk know of fighting?', '科林，回家去吧！打仗自有吃大肉的老爷们去筹谋，咱们乡下人掺和什么？', .4],
  ['co-shallow', 'luvale', 'corin', 'The meat-eaters are shallow—they never see past tonight’s roast! If Duke Lucian marches blind, Luvale falls by sunset.', '吃肉的老爷们目光短浅——哪看得出三步以外的杀招！卢西安公爵若盲目出战，日落前国破城亡。', .4],
  ['lu-food', 'luvale', 'lucian', 'You ask by what right I fight mighty Qi? I share my finest cloaks and spice-bread with every officer—not keeping a scrap!', '你问我凭什么迎战齐国？美衣美食，我从不独享，全都分给左右臣僚！', .4],
  ['co-favor', 'luvale', 'corin', 'Small favors never reach ten thousand huts, my lord. Men won’t bleed for table scraps.', '小恩小惠，哪能遍及万户百姓？百姓不会为一口赏赐去拼命。', .3],
  ['lu-rites', 'luvale', 'lucian', 'Wait—I offer fat sheep and flawless jade at every temple altar! Never once cheated heaven on the weights!', '还有——我祭祀天地的牛羊玉帛向来足斤足两、从不欺瞒神明！', .3],
  ['co-gods', 'luvale', 'corin', 'Small honesty buys no miracle. Gods don’t swing broadswords for polite prayers. Try once more.', '那点小信，感动不了神明替你挥刀砍敌。再想！', .3],
  ['lu-law', 'luvale', 'lucian', 'Every lawsuit—great or small—though I cannot catch every whisper, I judge fairly with my whole heart, never bending law for silver.', '大大小小的讼案，纵然不能件件察明，也必依着本心公正裁断，绝不欺压平民！', .4],
  ['co-ride', 'luvale', 'corin', 'That is loyalty to your people! With one heart behind you, we fight one battle. Make room in your chariot—I ride beside you!', '这才叫尽心为民！凭这一条，您配与齐军一战！让个位置——臣与君同乘一车！', .5],

  // II · Three Drums at Longspoon Ford
  ['n-field', 'longspoon', null, 'On Longspoon Plain, Duke Haldor arrayed gleaming blue shields three deep—confident Qi’s war roar alone would sweep Luvale away before noon.', '长勺旷野之上，齐公哈尔多排开三叠黄金盾阵——笃信齐军一声战吼便足以踏平卢谷。', .8],
  ['ha-drum1', 'longspoon', 'haldor', 'Sound the First Drum! Crush their timber line before breakfast!', '敲第一通战鼓！午饭前碾碎这群木盾兵！', .5],
  ['lu-mallet', 'longspoon', 'lucian', 'They’re charging! Hand me the mallet—I’ll drum our men to meet them!', '齐军冲阵了！拿鼓槌来——本公要擂鼓迎击！', .3],
  ['co-wait', 'longspoon', 'corin', 'Not yet. Let them shout until their throats dry. Hold the shield wall still!', '不可！让他们喊破喉咙。全军死守盾墙，寸步莫移！', .5],
  ['n-drums23', 'longspoon', null, 'Qi hammered a Second Drum—cheering cracked and boots dragged in clay. Then a Third Drum—only panting soldiers and sagging spears answered across the dust.', '齐军擂响第二通鼓——呼声渐衰、脚步陷泥；紧接着第三通鼓响起——沙场上只剩粗重喘息与垂落枪尖！', 1.2],
  ['co-charge', 'longspoon', 'corin', 'Their breath is spent—ours hasn’t wasted a spark! Beat our First Drum! Luvale—CHARGE!', '彼气已竭，我气正盈！敲响我军第一鼓——全军突击！', 1.8],

  // III · Tangled Tracks & Drooping Banners
  ['n-break', 'longspoon', null, 'Fresh Luvale steel slammed into Qi’s breathless vanguard like thunder—shattering shields until Haldor’s proud legions broke backward in clouds of dust.', '生力卢军如雷霆压顶——盾碎旗折，傲慢的齐国精锐被一冲即溃，在烟尘中仓皇北退！', 2.4],
  ['lu-chase', 'longspoon', 'lucian', 'They’re running! Spur the horses—chase them back to Goldport!', '齐军败逃了！快抽马鞭——追杀到底！', .3],
  ['co-halt', 'longspoon', 'corin', 'Hold! Mighty Qi knows every dirty ambush. Wait until I read their tracks in the mud!', '慢着！齐国大国深不可测，谨防埋伏。等我看清他们是怎么逃的再追！', .5],
  ['co-flags', 'longspoon', 'corin', 'Tangled wheel-ruts—and every blue anchor banner drooping sideways! Real panic! Sound the pursuit horn!', '车辙凌乱交错——帅旗全部歪斜垂地！真败无疑！吹响号角，全军追击！', 1.6],
  ['n-lesson', 'longspoon', null, 'First drum surges courage; second fades; third runs dry. Even bruised Duke Haldor learned the plain strategist’s lesson—before arrogance ever met gold.', '一鼓作气，再而衰，三而竭。那一夜，受挫的哈尔多也记住了这堂沙场算术。', .8],

  // IV · Galen’s Last Warning & The Flat Stew
  ['n-years', 'galenBed', null, 'Years later, after Suncrown Bluff crowned him First Hegemon, Master Galen lay dying—while three eager smiles crept closer to the throne.', '多年之后，耀日台封霸功成，智者盖伦却油尽灯枯——而殿门外，三张笑脸正静候大权落地。', 1.0],
  ['ha-banish', 'galenBed', 'haldor', 'Speak plain, Father Galen. When heaven calls you... must I truly banish Yorick, Slythe, and Kaelen?', '仲父直说无妨。待你百年之后……寡人真要赶走约里克、斯莱斯与凯伦吗？', .4],
  ['ga-three', 'galenBed', 'galen', 'Every man loves his kin, his body, and his father. Anyone who betrays all three just to please your whim... will sell your crown before midnight.', '人皆爱其骨肉、躯体与生父。连天伦都敢踏碎来讨您一笑的人……夜半前就能把您的王位卖掉！', .4],
  ['ha-stew', 'galenBed', 'haldor', 'You have my oath, Father Galen—never again! ...Wait. Who cooked this turnip soup?! Bring Yorick back at once!', '寡人起誓永不召见！……等等，今早这锅萝卜汤是谁煮的？！立刻把约里克叫回来！', .6],

  // V · Sixty-Seven Days Behind Sealed Gold
  ['n-walled', 'sealed', null, 'The moment Haldor collapsed in old age, Yorick, Slythe, and Kaelen bolted his chamber behind brick and iron—and armed rival princes to tear Qi apart.', '齐公刚一病倒，三奸便立刻用砖石铁栓封死寝门——转眼各自拥立诸子，把金港杀成火海！', .8],
  ['sl-lock', 'sealed', 'slythe', 'Tell the captains our Duke is resting peacefully. Nobody opens a stone till our prince holds the pier!', '传话给守军：君上正在静养！谁也不准靠近半步——等咱们的公子夺下码头再说！', .4],
  ['ha-alone', 'sealed', 'haldor', 'Galen... Balin... why does nobody open the door...?', '仲父……巴林……怎么连个人影都没有了……', .6],
  ['n-sixtyseven', 'sealed', null, 'Sixty-seven days passed before anyone pried open the First Hegemon’s door. Loyal Sir Balin buried his friend in pouring rain—under torn anchor flags.', '整整六十七日后，才有人敢撬开第一霸主的寝门。忠臣巴林冒雨掩埋旧主——看着金港旌旗寸断。', .8],

  // VI · The Gentleman of Redwater
  ['n-redwater', 'redwater', null, 'With Goldport shattered, pompous Duke Sorin of Song dusted off an ancient rulebook and marched south to play Hegemon against Spymaster Vira at Redwater Ford.', '金港内乱之际，自诩古礼传人的宋公索林捧着厚重礼法书南下抢夺霸位——正撞上维拉率领的楚国水陆大军。', .8],
  ['sc-mud', 'redwater', 'songCap', 'My lord! Chu’s vanguard is waist-deep in mud right now! Blow the horn—we’ll cut them down before they touch shore!', '主公！楚军正半渡泓水、深陷泥潭！快吹号冲锋，五分钟就能全歼！', .3],
  ['so-wait', 'redwater', 'sorin', 'Hold! A true gentleman never strikes knights with wet boots! Let every bog warrior wade ashore, shake dry, and form neat shield lines first!', '住手！君子不重伤、不鼓不成列！等对岸湿了靴子的士兵全爬上岸、擦干盾牌、列齐方阵再打！', .4],

  // VII · Crushed by Etiquette
  ['vi-wait', 'redwater', 'vira', 'He... actually waited? Honestly, Commander Zorn, I almost feel guilty. Almost. Flatten the idiot!', '他……他还真干等？！说真的佐恩将军，本座都快有点于心不忍了。把那群白羽毛踩进泥里！', .5],
  ['n-crushed', 'redwater', null, 'Neatly aligned at three-to-one odds, Vira and horned Zorn slammed across Redwater like a dark wave—sending Song’s snow-white plumes spinning into the reeds.', '列齐阵势的楚军以三倍兵力如黑潮压上——转眼便把宋军白羽骑士连盾带旗卷翻在芦苇泥泞里！', 2.4],
  ['so-draw', 'redwater', 'sorin', 'An honorable draw! Not one soldier broke page twelve of the rulebook... ow, my knee!', '一场光荣的平局！咱们连礼法书第十二页都没违背……哎哟我的膝盖！', .5],

  // VIII · Prelude to Jin: The Stag in Snow
  ['n-jinprelude', 'jinSnow', null, 'While Qi bled and Song limped home, a colder poison seeped into northern Jin—where Consort Livia framed the Crown Prince inside Copper Keep.', '齐国滴血、宋公跛足之际，更阴冷的毒计渗入北方晋国——宠妃丽薇娅在铜堡构陷太子，欲夺全晋江山。', .8],
  ['ge-escape', 'jinSnow', 'george', 'Livia poisoned the heir’s roast—and her blades hunt Prince Caspian next! Smash open the north gate now!', '丽薇娅在太子胙肉里下了毒——下一把刀就要砍向凯斯宾了！快砸开北门！', .4],
  ['ca-stag', 'jinSnow', 'caspian', 'Remember these copper walls, Captain Hugh and quiet Jorah. Five winters or twenty... Jin’s stag will come home!', '记住这座铜墙，休叔叔，还有约拉。无论流亡五冬还是二十载寒雪……晋国雄鹿终将归来！', .8],
];

const estimate = en => {
  const words = en.split(/\s+/).filter(w => /\w/.test(w)).length;
  const breaks = (en.match(/[,.!?;:]|\.\.\./g) ?? []).length;
  return Math.max(1.2, words / 2.6 + breaks * .16 + .25);
};
const GAP = .45, SCENE_GAP = 1.4, START = 2.0;

let MANIFEST = null;
try {
  if (globalThis.location) {
    const r = await fetch(`${import.meta.env?.BASE_URL ?? '/'}cinema-broken-ep3/audio/manifest.json`);
    if (r.ok) MANIFEST = await r.json();
  } else if (globalThis.process?.versions?.node) {
    const { readFileSync, existsSync } = await import('node:fs');
    const p = 'public/cinema-broken-ep3/audio/manifest.json';
    if (existsSync(p)) MANIFEST = JSON.parse(readFileSync(p, 'utf8'));
  }
} catch { MANIFEST = null; }

const PARTS = {
  'n-longsoon-open': [[0, 'Before Duke Haldor learned the humility that crowned him Hegemon,', '在哈尔多学会谦卑、登上霸主宝座之前，'], [3.8, 'hot blood nearly cost him everything—when three blue Qi legions marched west to punish Luvale.', '年少气盛的他曾险些栽个大跟头——三路齐国大军西征卢谷。']],
  'n-field':         [[0, 'On Longspoon Plain, Duke Haldor arrayed gleaming blue shields three deep—', '长勺旷野之上，齐公哈尔多排开三叠黄金盾阵——'], [4.2, 'confident Qi’s war roar alone would sweep Luvale away before noon.', '笃信齐军一声战吼便足以踏平卢谷。']],
  'n-drums23':       [[0, 'Qi hammered a Second Drum—cheering cracked and boots dragged in clay.', '齐军擂响第二通鼓——呼声渐衰、脚步陷泥；'], [4.4, 'Then a Third Drum—only panting soldiers and sagging spears answered across the dust.', '紧接着第三通鼓响起——只剩喘息与垂落枪尖！']],
  'n-break':         [[0, 'Fresh Luvale steel slammed into Qi’s breathless vanguard like thunder—', '生力卢军如雷霆压顶——'], [3.8, 'shattering shields until Haldor’s proud legions broke backward in clouds of dust.', '盾碎旗折，齐国精锐被一冲即溃，仓皇北退！']],
  'ga-three':        [[0, 'Every man loves his kin, his body, and his father.', '人皆爱其骨肉、躯体与生父。'], [3.8, 'Anyone who betrays all three just to please your whim... will sell your crown before midnight.', '连天伦都敢踏碎讨您一笑的人……夜半前就能把您的王位卖掉！']],
  'n-walled':        [[0, 'The moment Haldor collapsed in old age, Yorick, Slythe, and Kaelen bolted his chamber behind brick and iron—', '齐公刚一病倒，三奸便用砖石铁栓封死寝门——'], [6.0, 'and armed rival princes to tear Qi apart.', '转眼各自拥立诸子，把金港杀成火海！']],
  'n-sixtyseven':    [[0, 'Sixty-seven days passed before anyone pried open the First Hegemon’s door.', '整整六十七日后，才有人敢撬开第一霸主的寝门。'], [4.6, 'Loyal Sir Balin buried his friend in pouring rain—under torn anchor flags.', '忠臣巴林冒雨掩埋旧主——看着金港旌旗寸断。']],
  'so-wait':         [[0, 'Hold! A true gentleman never strikes knights with wet boots!', '住手！君子不重伤、不鼓不成列！'], [4.0, 'Let every bog warrior wade ashore, shake dry, and form neat shield lines first!', '等对岸湿了靴子的士兵爬上岸、擦干盾牌、列齐方阵再打！']],
  'n-crushed':       [[0, 'Neatly aligned at three-to-one odds, Vira and horned Zorn slammed across Redwater like a dark wave—', '列齐阵势的楚军以三倍兵力如黑潮压上——'], [5.4, 'sending Song’s snow-white plumes spinning into the reeds.', '转眼便把宋军白羽骑士连盾带旗卷翻在芦苇泥泞里！']],
};

export const LINES = [];
let t = START, prevScene = null;
for (const [id, scene, who, en, zh, pause = 0] of SCRIPT) {
  t += (prevScene && prevScene !== scene ? SCENE_GAP : 0) + pause;
  const est = MANIFEST?.[id]?.duration ?? +estimate(en).toFixed(2);
  LINES.push({
    id, scene, who: who ?? 'narrator', face: who, zh, en,
    start: +t.toFixed(2), est, voiced: !!MANIFEST?.[id],
    ...(PARTS[id] && { parts: PARTS[id].map(([at, en2, zh2]) => ({ at, en: en2, zh: zh2 })) }),
  });
  t += est + GAP;
  prevScene = scene;
}
const DURATION = Math.ceil(t + 6);

function draftEnvelope(d, seed) {
  const n = Math.ceil(d * 48), e = [];
  for (let i = 0; i < n; i++) {
    const s = i / 48;
    e.push(Math.max(0, Math.sin(s * 28.3 + seed) * .5 + .45) * Math.min(1, s * 6, (d - s) * 6));
  }
  return e;
}

export const L = id => {
  const l = LINES.find(x => x.id === id);
  if (!l) throw new Error('no line ' + id);
  return l.start;
};
export const LEND = id => {
  const l = LINES.find(x => x.id === id);
  return l.start + (l.duration ?? l.est);
};
const sceneSpan = name => {
  const ls = LINES.filter(l => l.scene === name);
  return [ls[0].start, ls.at(-1).start + ls.at(-1).est];
};

const CHAPTERS = [
  ['n-longsoon-open', 'I · Meat-Eaters & The Three Tests  一 · 肉食者鄙与三问定心'],
  ['n-field',         'II · Three Drums at Longspoon Ford  二 · 长勺之战：一鼓作气'],
  ['n-break',         'III · Tangled Tracks & Drooping Banners  三 · 辙乱旗靡：大败齐师'],
  ['n-years',         'IV · Galen’s Last Warning & The Flat Stew  四 · 仲父遗言与淡汤之祸'],
  ['n-walled',        'V · Sixty-Seven Days Behind Sealed Gold  五 · 高墙锁金殿与五子争位'],
  ['n-redwater',      'VI · The Gentleman of Redwater  六 · 泓水礼法：君子不鼓不成列'],
  ['vi-wait',         'VII · Crushed by Etiquette  七 · 礼法碎于泥泞'],
  ['n-jinprelude',    'VIII · Prelude to Jin: The Stag in Snow  八 · 晋宫雪夜：下集预告'],
];

export const BROKEN_STORY_EP3 = {
  id: 'broken-blocks-3',
  title: 'The Age of Broken Blocks',
  englishTitle: 'EPISODE 3 · CRACKS IN THE GOLD',
  tagline: '破碎方块纪元 · 第三集 · 黄金裂痕',
  brand: 'BLOCKYLAND PICTURES · EPISODE 3',
  duration: DURATION,
  fps: 30,
  posterTime: 108,
  english: true,
  lines: LINES,
  draft: !LINES.every(l => l.voiced),
  gestures: true,
  draftManifest: Object.fromEntries(LINES.map((l, i) => [l.id, MANIFEST?.[l.id] ?? { duration: l.est, envelope: draftEnvelope(l.est, i * 1.7) }])),
  labels: CHAPTERS.map(([id, text]) => ({ from: L(id) - 1.2, to: L(id) + 4.5, text })),
  moral: { en: 'Victory belongs not to the loudest army or the proudest rulebook, but to steady justice before battle—and discipline that outlasts flattery.', zh: '胜负不在声势浩大或死守虚礼，而在战前民心所向，以及超越金玉与谄媚的清醒克制。' },
  lens: { fstop: 2.4 },
  cine: { shafts: { strength: 1.2 } },
  sceneSpan,
};
