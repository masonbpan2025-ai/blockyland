// 战国风云 · 第一集 · 烽火戏诸侯 (The Warring States, episode 1: The Beacon Fires): the lines (spoken in Chinese,
// subtitled in Chinese and English), their voices, and the timeline. The screenplay with its reasons is
// WARRING_STATES_STORY.md. Until the lines are voiced the timeline is laid out from an estimate of each line's length
// (a storyteller's pace); after narrate-claude.mjs voices them, the measured lengths replace it (same as ironStory.js).
//   who: the speaker (an actor's name, which moves that actor's mouth) or null for the narrator
//   pause: seconds of action before the line (a march, a battle, a joke's beat)
// Descriptions of voices only: no imitation of any real actor.
export const SPEAK = 'zh';
export const STYLE = 'You are voice-acting in Mandarin Chinese (标准普通话) for an epic, funny animated history film made of blocks, in the style of a big Chinese historical drama with comic moments. Speak only the given Chinese words, naturally, with clear emotions and good comic timing.';
// gm: the Gemini voice (--tts=gemini), gmAge: who it is played as; voice/rate/pitch: the free Edge fallback
export const VOICES = {
  narrator: { voice: 'zh-CN-YunjianNeural', rate: '-6%', pitch: '-4Hz', oa: 'onyx', gm: 'Charon', gmAge: 'a deep-voiced documentary storyteller', persona: '旁白 Narrator: a deep, calm, epic storyteller of history, like the narrator of a grand historical documentary; slow and weighty at the solemn parts, a dry smile in the voice at the funny parts' },
  king: { voice: 'zh-CN-YunxiNeural', rate: '+2%', pitch: '+0Hz', oa: 'ash', gm: 'Puck', gmAge: 'a vain, spoiled young king', persona: 'King You of Zhou 周幽王: a young, spoiled, vain king; grand and pompous when he wants to sound royal, whiny and lazy otherwise, giddy when he gets his way, terrified at the end (a cartoon king, never cruel on screen)' },
  baosi: { voice: 'zh-CN-XiaoyiNeural', rate: '-10%', pitch: '+0Hz', oa: 'shimmer', gm: 'Despina', gmAge: 'an elegant, aloof young lady', persona: 'Bao Si 褒姒: a famously beautiful young lady who never laughs; cool, flat, unimpressed, very few words; when she finally laughs it bursts out of her, bright and helpless' },
  guo: { voice: 'zh-CN-YunyangNeural', rate: '-4%', pitch: '+6Hz', oa: 'fable', gm: 'Algieba', gmAge: 'a sly, oily court flatterer', persona: 'Guo Shifu 虢石父: a sly, oily minister who flatters the king; a smooth, sugary, sneaky voice, rubbing his hands, greedy for gold' },
  zheng: { voice: 'zh-CN-YunyangNeural', rate: '-6%', pitch: '-8Hz', oa: 'sage', gm: 'Gacrux', gmAge: 'a loyal old duke', persona: 'Duke Huan of Zheng 郑伯友: the king\'s loyal old uncle, a brave general; steady, serious and honest, urgent when he warns, heroic at the end' },
  qi: { voice: 'zh-CN-YunxiNeural', rate: '+8%', pitch: '+4Hz', oa: 'verse', gm: 'Fenrir', gmAge: 'a round, jolly, flustered lord', persona: 'the Lord of Qi 齐侯: a round, jolly, food-loving lord who is always flustered; loud, breathless and funny, grumpy when he is tricked' },
  jin: { voice: 'zh-CN-YunjianNeural', rate: '-4%', pitch: '-10Hz', oa: 'onyx', gm: 'Alnilam', gmAge: 'a stern warrior lord', persona: 'the Lord of Jin 晋侯: a tall, stern warrior lord; deep, clipped, proud, cold anger when he is insulted' },
  qin: { voice: 'zh-CN-YunyangNeural', rate: '-8%', pitch: '-14Hz', oa: 'echo', gm: 'Orus', gmAge: 'a quiet, ambitious lord', persona: 'the Lord of Qin 秦伯: a quiet, ambitious lord from the far west; low, slow and calculating' },
  keeper: { voice: 'zh-CN-YunyangNeural', rate: '-2%', pitch: '-6Hz', oa: 'ballad', gm: 'Algenib', gmAge: 'an old beacon keeper', persona: 'Old Feng 老烽: the old keeper of the Mount Li beacon tower; a gravelly, warm old soldier\'s voice, comically eager to finally light his fire, sad and tired at the end' },
  shen: { voice: 'zh-CN-YunjianNeural', rate: '-4%', pitch: '-6Hz', oa: 'alloy', gm: 'Rasalgethi', gmAge: 'an outraged noble father', persona: 'the Marquis of Shen 申侯: the queen\'s father, an outraged, proud old noble; shaking with anger' },
  rong: { voice: 'zh-CN-YunyangNeural', rate: '+4%', pitch: '-16Hz', oa: 'echo', gm: 'Zubenelgenubi', gmAge: 'a roaring barbarian chief', persona: 'the Quanrong chief 犬戎首领: a wild, roaring warlord in wolf furs; loud, rough and greedy (a cartoon villain, never gory)' },
  herald: { voice: 'zh-CN-YunxiNeural', rate: '+0%', pitch: '+0Hz', oa: 'alloy', gm: 'Iapetus', gmAge: 'a court herald', persona: 'a court herald announcing tribute: loud, formal, ringing' },
};
/** The mood of each scene, given to every line in it. */
export const MOODS = {
  empire: 'an epic opening over a vast ancient kingdom; grand, solemn, proud',
  court: 'a grand royal court full of lords bringing tribute; majestic and formal, with a touch of comedy',
  border: 'a lonely beacon tower on a hill; quiet, warm and a little funny',
  palace: 'a lazy, luxurious palace garden; comic and decadent',
  scheme: 'a sneaky plan whispered at court; sly, then a heated argument',
  beacon: 'night on Mount Li as the beacons are lit; tense, exciting, epic',
  tents: 'lords woken in the night; frantic slapstick comedy',
  march: 'armies riding all night through the dark; urgent and heroic',
  prank: 'the lords arrive to find nothing; comic chaos, then a burst of laughter, then cold anger',
  again: 'the trick repeated; comic and tired',
  betrayal: 'a betrayal and a war council; angry, ominous',
  siege: 'a city under attack at dusk; desperate, epic, loud',
  fall: 'the end of a king at night; tragic, quiet',
  east: 'a new age dawns over a broken kingdom; solemn, ominous, grand',
};
/** Acting notes for the lines that carry the story or the jokes. */
export const ACT = {
  'n-zhou': 'Open slowly and grandly, like the first line of an epic documentary; a pause after 三千年前.',
  'h-qi': 'A herald\'s ringing announcement.',
  'qi-fish': 'Proud and jolly, then strained as he struggles with the heavy fish.',
  'k-one-heart': 'Young and grand, trying hard to sound royal.',
  'keeper-twenty': 'Proud, then a comic sigh of disappointment at 一次也没点过.',
  'n-different': 'A dry, knowing pause before 不太一样.',
  'k-tomorrow': 'Lazy, mouth full of grapes, waving it away.',
  'k-beautiful': 'Giddy and lovestruck.',
  'n-never-laughed': 'Hushed, a mysterious pause before 她从来不笑.',
  'k-thousand': 'An excited royal proclamation.',
  'n-montage': 'Lively and amused, quicker with each failure, deadpan at the end.',
  'b-not-funny': 'Completely flat and bored; a beat of silence before it.',
  'g-plan': 'Sly and sugary, leaning close, a whisper.',
  'g-light': 'Sneaky and gleeful, building to a giggle at 一定很好笑.',
  'z-no': 'Alarmed and urgent, honest anger.',
  'k-light-it': 'Spoiled and imperious; the last two words a shout.',
  'keeper-finally': 'Bursting with joy, then a long puzzled pause before 咦.',
  'qi-shoes': 'Panicked and breathless, hopping about.',
  'jin-march': 'A commanding battle shout.',
  'qi-where': 'Gasping for breath between words, completely exhausted.',
  'k-joke': 'Laughing out loud, careless and delighted.',
  'b-laugh': 'A small surprised snort that bursts into helpless, bright laughter.',
  'k-she-laughed': 'Over the moon, giddy, shouting.',
  'jin-angry': 'Cold, quiet fury, through clenched teeth.',
  'qi-done': 'Grumpy and fed up.',
  'shen-fool': 'Shaking with rage.',
  'rong-charge': 'A wild, roaring war cry.',
  'k-help': 'Panicked, his voice cracking.',
  'keeper-anyone': 'Quiet, tired and sad.',
  'qi-fooled': 'Sleepy and grumpy, rolling over in bed.',
  'z-go': 'A brave, urgent shout over the noise of battle.',
  'k-why': 'A broken whisper.',
  'jin-fist': 'Cold contempt.',
  'qin-fist': 'Low, slow and ambitious, the beginning of a plan.',
  'n-next': 'Grand and ominous, then a teasing lift at 下一集.',
};

// [id, scene, who, Chinese, English, pause]
const SCRIPT = [
  // 1 · The Son of Heaven
  ['n-zhou', 'empire', null, '三千年前，中原大地上，有一个强大的王朝——周。', 'Three thousand years ago, a mighty dynasty ruled the Central Plains: the Zhou.', 4.0],
  ['n-son', 'empire', null, '周王被称为"天子"，天下的诸侯，都要听他的号令。', 'Its king was called the Son of Heaven, and every lord in the land obeyed his command.', .6],
  ['n-tribute', 'court', null, '每年，齐、晋、秦、郑……各国的国君都来到都城镐京，向天子朝贡。', 'Every year the rulers of Qi, Jin, Qin, Zheng and many more came to the capital, Haojing, to bring tribute.', .8],
  ['h-qi', 'court', 'herald', '齐侯到——', 'The Lord of Qi!'],
  ['qi-fish', 'court', 'qi', '齐国献上东海大鱼一条！……好重！', 'Qi presents a great fish from the Eastern Sea! ...So heavy!', .4],
  ['jin-horses', 'court', 'jin', '晋国献上北方骏马十匹！', 'Jin presents ten fine horses from the north!', .3],
  ['k-one-heart', 'court', 'king', '好！天下诸侯，同心同德！', 'Good! All the lords under Heaven: one heart, one will!', .3],
  // 2 · The beacon towers
  ['n-beacons', 'border', null, '为了防备西方的犬戎，周人在山上修了一座又一座烽火台。', 'To guard against the Quanrong in the west, the Zhou built beacon towers on hill after hill.', 1.2],
  ['n-signal', 'border', null, '敌人一来，就点燃烽火，一座传一座。诸侯看见了，就会带兵赶来救援。', 'When enemies came, a fire was lit, and tower passed it to tower. Every lord who saw it would bring his army to the rescue.'],
  ['keeper-twenty', 'border', 'keeper', '我守了二十年烽火台……一次也没点过！', 'Twenty years I\'ve kept this tower... and never lit it once!', .5],
  // 3 · King You
  ['n-different', 'palace', null, '可是，新的天子周幽王，有点不太一样。', 'But the new Son of Heaven, King You, was a little different.', 1.2],
  ['n-lazy', 'palace', null, '他不爱上朝，只爱喝酒、听音乐、修宫殿。', 'He didn\'t care for holding court. He cared for wine, music and building palaces.'],
  ['z-raid', 'palace', 'zheng', '大王，犬戎又在西边抢东西了！', 'Your Majesty, the Quanrong are raiding the west again!', .3],
  ['k-tomorrow', 'palace', 'king', '嗯……明天再说。', 'Mm... tomorrow.', .4],
  ['n-baosi', 'palace', null, '有一天，有人给他送来了一位绝世美人，名叫褒姒。', 'One day, a peerless beauty was brought to him. Her name was Bao Si.', .8],
  ['k-beautiful', 'palace', 'king', '美！太美了！从今天起，你就是我最宠爱的人！', 'Beautiful! So beautiful! From today you are my favourite!', .3],
  ['n-never-laughed', 'palace', null, '可是褒姒有一个奇怪的地方——她从来不笑。', 'But Bao Si had one strange thing about her. She never laughed.', .6],
  ['k-thousand', 'palace', 'king', '谁能让她笑一笑，赏千金！', 'Whoever makes her smile gets a thousand gold!', .3],
  ['n-montage', 'palace', null, '杂技艺人来了，摔进了荷花池；乐师来了，琴弦断了；连天子自己都跳起了舞……', 'The acrobats came, and fell in the lotus pond. The musicians came, and the strings snapped. Even the king himself danced...', .5],
  ['b-not-funny', 'palace', 'baosi', '……不好笑。', '...Not funny.', 1.4],
  // 4 · The plan
  ['g-plan', 'scheme', 'guo', '大王，臣有一个妙计。', 'Your Majesty, I have a brilliant plan.', 1.0],
  ['g-light', 'scheme', 'guo', '点燃烽火，诸侯们以为敌人来了，就会慌慌张张地跑来……那场面，一定很好笑！', 'Light the beacons. The lords will think the enemy has come and rush here in a panic... what a sight that will be!'],
  ['z-no', 'scheme', 'zheng', '不可！烽火是用来救命的，怎么能拿来开玩笑？', 'No! The beacons are for saving lives. How can you play a joke with them?', .3],
  ['k-light-it', 'scheme', 'king', '我是天子，我想怎样就怎样！点火！', 'I am the Son of Heaven. I do as I please. Light the fires!', .3],
  // 5 · The beacons
  ['n-lit', 'beacon', null, '那天夜里，骊山上的烽火台，点燃了。', 'That night, the beacon on Mount Li was lit.', 1.2],
  ['keeper-finally', 'beacon', 'keeper', '终于……终于轮到我了！点火！……咦，敌人在哪儿？', 'At last... at last it\'s my turn! Fire! ...Huh? Where\'s the enemy?'],
  ['n-spread', 'beacon', null, '火光一座接一座，传遍了整个天下。', 'Fire after fire, the light spread across the whole land.', 1.0],
  ['qi-shoes', 'tents', 'qi', '烽火？敌人来了！快，快备车！我的鞋呢？', 'The beacons? The enemy\'s here! Quick, the chariots! Where are my shoes?', 1.0],
  ['jin-march', 'tents', 'jin', '全军出发，救天子！', 'All troops, march! Save the Son of Heaven!', .3],
  ['n-night-ride', 'march', null, '诸侯们带着大军，连夜赶路，跑了整整一夜。', 'The lords and their armies rode through the dark, all night long.', 3.5],
  ['n-dawn', 'march', null, '天亮的时候，他们终于赶到了骊山脚下。', 'At dawn they finally reached the foot of Mount Li.', 2.0],
  // 6 · The joke
  ['qi-where', 'prank', 'qi', '敌人……在哪儿？我们……来救驾了！', 'Where... is the enemy? We\'ve... come to save you!', 1.0],
  ['n-nobody', 'prank', null, '可是，这里一个敌人也没有。只有天子和美人，在高台上喝酒。', 'But there wasn\'t a single enemy. Only the king and his beauty, drinking on the high terrace.', .6],
  ['k-joke', 'prank', 'king', '哈哈哈！没有敌人！辛苦了，大家回去吧！', 'Hahaha! There\'s no enemy! Thanks for coming, you can all go home!', .3],
  ['n-chaos', 'prank', null, '诸侯们乱成一团，你撞我，我撞你，齐侯还一头栽进了泥坑。', 'The lords fell into chaos, crashing into one another, and the Lord of Qi went head first into the mud.', .4],
  ['b-laugh', 'prank', 'baosi', '噗……哈哈哈哈！', 'Pff... hahahaha!', .9],
  ['k-she-laughed', 'prank', 'king', '她笑了！她终于笑了！赏！重重地赏！', 'She laughed! At last she laughed! Reward him! A huge reward!', .3],
  ['jin-angry', 'prank', 'jin', '拿烽火开玩笑……这还是天子吗？', 'Playing jokes with the beacons... is this a Son of Heaven?', .8],
  // 7 · Again and again
  ['n-again', 'again', null, '为了看褒姒笑，周幽王一次又一次地点起烽火。', 'To see Bao Si laugh, King You lit the beacons again, and again.', 1.0],
  ['n-fewer', 'again', null, '第二次，来的诸侯少了一半。第三次……只来了一个。', 'The second time, half as many lords came. The third time... only one.'],
  ['qi-done', 'again', 'qi', '又是开玩笑？不玩了！', 'Another joke? I\'m done!', .8],
  ['n-nobody-came', 'again', null, '后来，烽火再亮，再也没有人来了。', 'After that, when the beacons burned, nobody came at all.', .8],
  // 8 · Betrayal
  ['n-shen', 'betrayal', null, '后来，周幽王又废掉了王后和太子。王后的父亲申侯气坏了。', 'Then King You cast aside his queen and the crown prince. The queen\'s father, the Marquis of Shen, was furious.', 1.2],
  ['shen-fool', 'betrayal', 'shen', '昏君！是你先不仁，就别怪我不义！', 'Foolish king! You broke faith first. Don\'t blame me now!', .3],
  ['n-alliance', 'betrayal', null, '他联合西方的犬戎，一起杀向镐京。', 'He joined forces with the Quanrong of the west and marched on Haojing.'],
  ['rong-charge', 'betrayal', 'rong', '冲啊！镐京的宝贝，都是我们的了！', 'Charge! The treasures of Haojing are ours!', .6],
  // 9 · The siege
  ['n-walls', 'siege', null, '犬戎大军冲向城墙，箭像雨一样落下。', 'The Quanrong army stormed the walls, and arrows fell like rain.', 5.0],
  ['k-help', 'siege', 'king', '快！快点烽火！叫诸侯来救我！', 'Quick! Light the beacons! Call the lords to save me!', .8],
  ['keeper-anyone', 'siege', 'keeper', '点了……可是，还会有人来吗？', 'It\'s lit... but will anyone come?', 1.0],
  ['qi-fooled', 'siege', 'qi', '又来？哼，骗不了我第四次！', 'Again? Hmph. You won\'t fool me a fourth time!', 1.0],
  ['n-no-help', 'siege', null, '烽火烧了一整夜。这一次，一个援兵也没有来。', 'The beacons burned all night. This time, not one soldier came.', .8],
  ['z-go', 'siege', 'zheng', '大王快走！我来挡住他们！', 'Your Majesty, go! I\'ll hold them off!', 6.0],
  ['n-zheng-fell', 'siege', null, '忠心的郑伯友带着几个卫兵死守城门，最后战死在城下。', 'The loyal Duke of Zheng held the gate with a handful of guards, and fell beneath the wall.', 4.0],
  // 10 · The fall
  ['n-mount-li', 'fall', null, '周幽王逃到骊山脚下，被犬戎追上了。他点过无数次的烽火，照着他最后的路。', 'King You fled to the foot of Mount Li, and the Quanrong caught him there. The beacons he had lit so many times lit his last road.', 3.0],
  ['k-why', 'fall', 'king', '烽火……为什么没有人来……', 'The beacons... why did no one come...', .8],
  // 11 · A new age
  ['n-ruins', 'east', null, '镐京成了一片废墟。新的天子，把都城搬到了东边的洛邑。', 'Haojing lay in ruins. The new king moved the capital east, to Luoyi.', 2.6],
  ['n-trust', 'east', null, '可是，诸侯们再也不相信天子了。', 'But the lords no longer trusted the Son of Heaven.'],
  ['jin-fist', 'east', 'jin', '天子？他连自己都保护不了。', 'The Son of Heaven? He can\'t even protect himself.', .4],
  ['qin-fist', 'east', 'qin', '从今以后……谁的拳头大，谁说了算。', 'From now on... whoever has the biggest fist makes the rules.', .4],
  ['n-age', 'east', null, '一个大国争霸、群雄逐鹿的乱世，就这样开始了。', 'And so began an age of chaos, when great states fought for mastery of the land.', .8],
  ['n-next', 'east', null, '春秋战国，风云再起。下一集：霸主登场。', 'The Spring and Autumn, the Warring States: the storm begins. Next time: the first Hegemon.', .6],
];

/** Draft length of a Chinese line: its characters at a storyteller's pace, plus the time a pause in it takes. */
const estimate = zh => { const chars = zh.replace(/[^一-鿿0-9]/g, '').length, breaks = (zh.match(/[，。！？；：……—]/g) ?? []).length; return Math.max(1.1, chars / 4.2 + breaks * .18 + .2); };
const GAP = .45, SCENE_GAP = 1.6, START = 2.0;
// the measured clip lengths, once the lines are voiced (public/cinema-war1/audio/manifest.json)
let MANIFEST = null;
try {
  if (globalThis.location) { const r = await fetch(`${import.meta.env?.BASE_URL ?? '/'}cinema-war1/audio/manifest.json`); if (r.ok) MANIFEST = await r.json(); }
  else if (globalThis.process?.versions?.node) { const { readFileSync, existsSync } = await import('node:fs'); const p = 'public/cinema-war1/audio/manifest.json'; if (existsSync(p)) MANIFEST = JSON.parse(readFileSync(p, 'utf8')); }
} catch { MANIFEST = null; }
export const LINES = [];
let t = START, prevScene = null;
for (const [id, scene, who, zh, en, pause = 0] of SCRIPT) {
  t += (prevScene && prevScene !== scene ? SCENE_GAP : 0) + pause;
  const est = MANIFEST?.[id]?.duration ?? +estimate(zh).toFixed(2);
  LINES.push({ id, scene, who: who ?? 'narrator', face: who, zh, en, start: +t.toFixed(2), est, voiced: !!MANIFEST?.[id] });
  t += est + GAP; prevScene = scene;
}
const DURATION = Math.ceil(t + 8);

/** A made-up voice for the draft: syllables at about 4.5 a second, so mouths move in the key frames. */
function draftEnvelope(d, seed) { const n = Math.ceil(d * 48), e = []; for (let i = 0; i < n; i++) { const s = i / 48; e.push(Math.max(0, Math.sin(s * 28.3 + seed) * .5 + .45) * Math.min(1, s * 6, (d - s) * 6)); } return e; }

export const L = id => { const l = LINES.find(x => x.id === id); if (!l) throw new Error('no line ' + id); return l.start; };
export const LEND = id => { const l = LINES.find(x => x.id === id); return l.start + (l.duration ?? l.est); };
const sceneSpan = name => { const ls = LINES.filter(l => l.scene === name); return [ls[0].start, ls.at(-1).start + ls.at(-1).est]; };

/** Chapter cards (top left), in both languages. */
const CHAPTERS = [['n-tribute', '一 · 天子  The Son of Heaven'], ['n-beacons', '二 · 烽火台  The Beacon Towers'], ['n-different', '三 · 不笑的美人  The Lady Who Never Laughed'],
  ['n-lit', '四 · 烽火戏诸侯  The Beacon Joke'], ['n-again', '五 · 狼来了  Again, and Again'], ['n-shen', '六 · 犬戎来了  The Quanrong Come'], ['n-ruins', '七 · 乱世开始  An Age of War']];

export const WAR_STORY = {
  id: 'warring-states-1', title: '烽火戏诸侯', englishTitle: 'THE WARRING STATES · EPISODE 1 · THE BEACON FIRES', tagline: '战国风云 · 第一集  ·  The Warring States, episode 1',
  brand: 'BLOCKYLAND PICTURES', duration: DURATION, fps: 30, posterTime: 60,
  lines: LINES,
  draft: !LINES.every(l => l.voiced),
  gestures: true,
  draftManifest: Object.fromEntries(LINES.map((l, i) => [l.id, MANIFEST?.[l.id] ?? { duration: l.est, envelope: draftEnvelope(l.est, i * 1.7) }])),
  labels: CHAPTERS.map(([id, text]) => ({ from: L(id) - 1.2, to: L(id) + 4.5, text })),
  moral: { zh: '烽火不可戏。信任一旦失去，千金也买不回来。', en: 'Never play with the beacon fires. Trust, once lost, a thousand gold cannot buy back.' },
  lens: { fstop: 2.4 },
  cine: { shafts: { strength: 1.2 } },
  sceneSpan,
};

export const WAR_REVIEW_TIMES = [4, L('qi-fish') + 1, L('keeper-twenty') + 1, L('b-not-funny') + .3, L('n-spread') + 2, L('qi-where') + 1, L('b-laugh') + .5, L('n-walls') + 2].map(t => +t.toFixed(2));
