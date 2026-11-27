// 309暗室 · 铁门大冒险: the lines (spoken in Chinese, subtitled in Chinese and English), their voices, and the timeline.
// The screenplay with its reasons is IRON_DOOR_STORY.md. Until the lines are voiced, the timeline is laid out from an
// estimate of each line's length (DRAFT: about 4.2 Chinese characters a second, the pace of a storyteller), and the
// mouths move to a made-up syllable rhythm; after narrate-claude.mjs voices them, the measured lengths replace it.
//   who: the speaker (an actor's name, which moves that actor's mouth) or null for the narrator
//   pause: seconds of action before the line (a beat, a fall, a fight)
// Acted voices (OpenAI gpt-4o-mini-tts, scripts/narrate-claude.mjs iron-door --tts=openai): each line is performed in
// Mandarin from the character's persona, the scene's mood (MOODS), the two lines before it and its own note (ACT).
// Descriptions of voices only: no imitation of any real actor. The Edge voices (voice/rate/pitch) are the free fallback.
export const SPEAK = 'zh';
export const STYLE = 'You are voice-acting in Mandarin Chinese (标准普通话) for a funny, warm animated adventure film for Chinese children aged 6 to 11, in the style of a lively Chinese cartoon dub. Speak only the given Chinese words, naturally, with big clear emotions and comic timing.';
// oa: OpenAI voice (--tts=openai); gm, gmAge: Gemini voice and who it is played as (--tts=gemini, the voices in use,
// picked by the user in the voice audition on 2026-11-15)
export const VOICES = {
  narrator: { voice: 'zh-CN-XiaoxiaoNeural', rate: '-4%', pitch: '+0Hz', oa: 'nova', gm: 'Aoede', gmAge: 'a warm storyteller', persona: '旁白 Narrator: a warm, smiling storyteller reading a bedtime adventure to children; gentle, clear, a little mysterious at the exciting parts' },
  pipilu: { voice: 'zh-CN-YunxiaNeural', rate: '+6%', pitch: '+0Hz', oa: 'verse', gm: 'Puck', gmAge: 'a ten-year-old Chinese boy', persona: 'Pipilu 皮皮鲁: a ten-year-old boy, cheeky, brave and a bit of a show-off; a high, bright, boyish voice, fast and bouncy, cracks jokes when he is nervous' },
  luxixi: { voice: 'zh-CN-XiaoyiNeural', rate: '+4%', pitch: '+12Hz', oa: 'shimmer', gm: 'Leda', gmAge: 'a ten-year-old Chinese girl', persona: 'Luxixi 鲁西西: his twin sister, ten; a clear, high girl\'s voice, clever and calm, dry little jokes, but she wails when things go wrong' },
  oldVine: { voice: 'zh-CN-YunyangNeural', rate: '-14%', pitch: '-12Hz', oa: 'ballad', gm: 'Algenib', gmAge: 'a very old, kind grandfather', persona: 'Old Vine 老藤: a very old, kind iron golem covered in vines; a slow, deep, gravelly grandfather voice with a metallic creak, gentle and a little shy, warm humour' },
  superGolem: { voice: 'zh-CN-YunyangNeural', rate: '-8%', pitch: '-8Hz', oa: 'ballad', gm: 'Algenib', gmAge: 'a very old, kind grandfather, now a mighty hero', persona: 'Old Vine transformed into the Super Iron Golem: the same kind grandfather voice, now ringing and powerful, like a hero in a cartoon' },
  guard: { voice: 'zh-CN-YunyangNeural', rate: '+8%', pitch: '-4Hz', oa: 'alloy', gm: 'Iapetus', gmAge: 'a guard robot', persona: 'a guard golem: a flat, clipped, robotic alarm voice, every word the same pitch, like a machine announcing an alert' },
  ironKing: { voice: 'zh-CN-YunjianNeural', rate: '-10%', pitch: '-14Hz', oa: 'onyx', gm: 'Alnilam', gmAge: 'a huge, deep-voiced king', persona: 'the Iron King 铁人大王: a huge iron golem king; a very deep, booming, regal voice, stern because he is afraid for his people, softens at the end' },
  diamond: { voice: 'zh-CN-YunjianNeural', rate: '-20%', pitch: '-20Hz', oa: 'sage', gm: 'Schedar', gmAge: 'an ancient, gentle giant', persona: 'the Diamond Golem 钻石傀儡: ten metres tall, ancient and wise; slow, calm, resonant, kind, like a gentle giant speaking in a vast crystal hall' },
  bull: { voice: 'zh-CN-YunjianNeural', rate: '+0%', pitch: '-6Hz', oa: 'ash', gm: 'Fenrir', gmAge: 'a big, jolly, gruff bull-headed king', persona: 'Bull Demon King 牛魔王: a big bull-headed king who loves food; a loud, gruff, booming, jolly voice, proud and dramatic, a show-off who is secretly a softie' },
  bullSuper: { voice: 'zh-CN-YunjianNeural', rate: '+0%', pitch: '-6Hz', oa: 'ash', gm: 'Fenrir', gmAge: 'a big, jolly, gruff bull-headed king, now super-powered', persona: 'Bull Demon King in his Super form: the same gruff jolly booming voice, now triumphant and thrilled with himself' },
  nappa: { voice: 'zh-CN-YunyangNeural', rate: '+0%', pitch: '-18Hz', oa: 'echo', gm: 'Orus', gmAge: 'a huge, dim, loud cartoon brute', persona: 'Nappa 拿帕: a huge, bald brute of a villain; a loud, rough, gravelly voice, laughs too much, not very bright (a cartoon villain, never scary)' },
  raditz: { voice: 'zh-CN-YunxiNeural', rate: '-4%', pitch: '-8Hz', oa: 'fable', gm: 'Algieba', gmAge: 'a vain, sneering cartoon villain', persona: 'Raditz 拉提兹: a vain long-haired villain; a cold, smooth, sneering voice, arrogant, drawls his words (a cartoon villain, never scary)' },
  passerby: { voice: 'zh-CN-YunxiNeural', rate: '+0%', pitch: '+0Hz', oa: 'alloy', gm: 'Achird', gmAge: 'a puzzled grown-up man', persona: 'a puzzled grown-up passer-by in the street, scratching his head' },
  engineer: { voice: 'zh-CN-XiaoxiaoNeural', rate: '+6%', pitch: '-6Hz', oa: 'coral', gm: 'Autonoe', gmAge: 'an excited woman engineer', persona: 'an engineer in a hard hat, amazed and excited' },
  alarm: { voice: 'zh-CN-XiaoxiaoNeural', rate: '+10%', pitch: '-10Hz', oa: 'alloy', gm: 'Kore', gmAge: 'a computer alarm system', persona: 'a computer alarm system: urgent, mechanical, loud' },
};
/** The mood of each scene, given to every line in it. */
export const MOODS = {
  room309: 'a dark, mysterious room of magic doors; hushed wonder, then a rush of excitement as the door bursts open',
  iron: 'a strange world made entirely of iron; astonished, then alarmed when a giant guard looms over two children',
  throne: 'a towering throne room; the king is stern and frightening, the children small and brave',
  alley: 'a whispered secret in a narrow alley; conspiratorial, then funny',
  tunnel: 'a dark mine tunnel lit by flashlights; spooky, then a slapstick chase, then a riddle',
  temple: 'a vast glowing diamond temple; awe, wonder and a sad old secret',
  vision: 'a story of the past told by an ancient giant; sad, then the villains gloat',
  hall: 'a feast in a red dining hall; comic, then serious news',
  gravity: 'a training room at a hundred times gravity; slapstick comedy, everyone squashed flat, then triumph',
  battle: 'a big cartoon battle; loud, heroic, funny, never frightening',
  town: 'the human world; light, funny, warm',
  hill: 'a quiet golden sunset; tender and happy',
};
/** Acting notes for the lines that carry the story or the jokes. */
export const ACT = {
  'n-doors': 'Open the story slowly and mysteriously, like the first page of a picture book; a little pause before 今天.',
  'p-serious': 'Puzzled and cheeky; the second question rises playfully.',
  'l-cant-smile': 'Thoughtful and a little sad, quiet; a pause at the dots.',
  'p-push': 'Straining with all his might, a comic grunt, then out of breath.',
  'l-together': 'Determined, counting with energy, the 三 is a shout.',
  'both-whoa': 'A long falling scream of surprise, like sliding down a slide.',
  'p-where': 'Dazed and rubbing his head, then curious.',
  'l-all-iron': 'Breathless amazement.',
  'g-alert': 'A robotic alarm: loud, flat, mechanical, each word clipped.',
  'p-brains': 'Indignant and cheeky, a comeback; slightly offended.',
  'l-trouble': 'Dry and worried, slow, a small gulp before 有麻烦了.',
  'k-who': 'Booming, deep and menacing, echoing around the hall.',
  'k-strangers': 'Angry and hurt, his voice rising; fear behind the anger.',
  'k-shut': 'A thunderous royal command.',
  'n-slam': 'Fast and tense, then a heavy pause at the crack.',
  'l-cant-home': 'Wailing, about to cry.',
  'v-shh': 'An urgent, creaky whisper.',
  'v-two-worlds': 'Low and secretive, kind, explaining something important.',
  'v-deep': 'Grave and gentle; the last question is a sincere, worried yes-or-no question that lifts at the end.',
  'p-adventurers': 'Puffed up with pride, chest out, heroic.',
  'l-lunch': 'Deadpan comic timing: a pause, then the joke, slightly hopeful.',
  'v-ingot': 'Innocent and kindly, a puzzled pause, offering it as if it is delicious; the question lifts.',
  'p-never-mind': 'Quickly, horrified, waving it away.',
  'l-ores': 'Wonder, pointing at sparkles, faster at the purple ones.',
  'p-skeletons': 'A sudden panicked shout.',
  'p-minecart': 'Stunned admiration.',
  'l-switch': 'Flustered and honest, fast, a nervous laugh in the voice.',
  'l-riddle': 'Reading carved words slowly and solemnly.',
  'p-knock': 'Confident and silly, showing off.',
  'l-protect': 'Soft, sincere and gentle; this is the heart of the film.',
  'p-advanced': 'Embarrassed, sheepish, scratching his head.',
  'd-welcome': 'Slow, vast and kind, echoing.',
  'd-secret': 'Gentle and grave; a pause before 秘密.',
  'd-long-ago': 'Warm memory, a lullaby feeling.',
  'd-strangers': 'Darker and sadder.',
  'r-more': 'Greedy and sneering.',
  'n-great': 'A big dumb laugh, then gloating.',
  'd-afraid': 'Sad and compassionate; a long pause before 只是太害怕了, almost a whisper.',
  'p-find-out': 'Fired up, a promise.',
  'd-take': 'Warm and hopeful, a blessing.',
  'v-coming': 'Quietly brave, his voice steady and kind.',
  'n-dinner': 'Amused; a comic pause before 十几个盘子.',
  'p-secret': 'Bursting with news, out of breath, talking fast; wonder in his voice at 全是铁的世界.',
  'l-diamond': 'Earnest and a little hushed, telling a sad tale she was told; a small pause after 很久以前.',
  'p-names': 'Indignant on the two names, then pleading, sincere and urgent on 请你帮帮我们.',
  'b-those-two': 'Shocked, choking on his food, roaring.',
  'b-saiyans': 'Serious and dramatic, like telling an old war story.',
  'b-plan': 'Grim, then a mischievous, dramatic turn at 看来.',
  'b-heavier': 'Proud teacher, enjoying their fear.',
  'l-finger': 'Horrified, a worried question.',
  'b-training': 'A big hearty laugh in the words.',
  'p-hand': 'Squashed flat, straining, words squeezed out one by one.',
  'l-two-times': 'Whining, pleading.',
  'b-hardship': 'Heroic, but his voice is strained because he is squashed too.',
  'p-coach': 'Cheeky and suspicious.',
  'b-warmup': 'Coughing, caught out, then a too-proud cover story.',
  'b-limits': 'A rousing battle cry.',
  'b-broke-through': 'Ecstatic, a huge triumphant laugh.',
  'p-why-not-us': 'Whiny and envious.',
  'b-homework': 'Grand at first, then a dry, teasing punchline at 有作业.',
  'l-cheer': 'Disappointed and sulky.',
  'p-lasers': 'A sudden brilliant idea, excited, then proud and determined.',
  'a-danger': 'An urgent robotic alarm.',
  'n-tin-cans': 'A loud, dumb, villainous laugh.',
  'r-multiply': 'Cold and greedy, sneering.',
  'sg-us': 'A heroic shout, deep and ringing.',
  'n-transform': 'Dumbfounded.',
  'r-impossible': 'Shocked, losing his cool.',
  'n-take-this': 'A roaring attack shout.',
  'p-distract': 'Urgent whisper-shout.',
  'l-pride': 'Sly and clever.',
  'p-full-power': 'A heroic shout, like a cartoon attack name.',
  'n-who-dares': 'Furious and confused.',
  'r-pests': 'Annoyed and snarling.',
  'p-squad': 'Proud and cheeky, like announcing a superhero team.',
  'l-two-guns': 'Smug.',
  'p-problem': 'Running and panting, worried.',
  'l-what-problem': 'Running and panting, a quick question.',
  'p-faster': 'Panicked, out of breath, comic.',
  'b-now': 'A mighty command.',
  'k-thanks': 'Humble and moved, deep and soft; a pause before 原来力量, said slowly.',
  'p-come-live': 'Warm and generous.',
  'x-what-use': 'Baffled, scratching his head.',
  'l-robots': 'Bright and clever, explaining.',
  'e-how-fast': 'Amazed.',
  'v-no-lunch': 'Matter-of-fact and gentle, a tiny comic pause before 也不需要午餐.',
  'p-envy': 'A tiny jealous whisper aside.',
  'n-helpers': 'Warm and happy, a little moved.',
  'p-smiling': 'Delighted, almost laughing, full of wonder.',
};

// [id, scene, who, zh, en, pause]
const SCRIPT = [
  // 1 · The fourth door
  ['n-doors', 'room309', null, '309暗室里，一共有四扇神秘的门。皮皮鲁和鲁西西已经闯过了三扇。今天，他们站在了第四扇门前。', 'In Room 309 there are four mysterious doors. Pipilu and Luxixi have been through three. Today, they stand before the fourth.'],
  ['p-iron-door', 'room309', 'pipilu', '一扇铁门……上面还画着一个铁傀儡！', 'An iron door... with an iron golem painted on it!', .7],
  ['p-serious', 'room309', 'pipilu', '奇怪，它为什么这么严肃？难道它从来不笑吗？', 'Funny. Why so serious? Doesn’t it ever smile?'],
  ['l-cant-smile', 'room309', 'luxixi', '也许它只是……不会笑。', 'Maybe it just... doesn’t know how.'],
  ['p-push', 'room309', 'pipilu', '嗯…！推不动！', 'Nnngh! It won’t budge!', 1.0],
  ['l-together', 'room309', 'luxixi', '让我来！一、二、三！', 'Let me help! One, two, three!'],
  ['both-whoa', 'room309', 'pipilu', '哇啊啊…！', 'Whoaaa!', 1.2],
  // 2 · The Iron Block World
  ['p-where', 'iron', 'pipilu', '哎哟！这是什么地方？', 'Ow! Where are we?', 2.0],
  ['l-all-iron', 'iron', 'luxixi', '皮皮鲁，你看！全是铁做的！', 'Pipilu, look! Everything’s made of iron!'],
  ['n-iron', 'iron', null, '铁房子，铁道路，铁树，铁山。连天上的云，都像一团团银色的铁块。', 'Iron houses, iron roads, iron trees, iron mountains. Even the clouds look like lumps of silver iron.', .5],
  ['g-alert', 'iron', 'guard', '警报！警报！发现两个没有铁元素的生物！', 'Alert! Alert! Two creatures without iron detected!', 1.0],
  ['p-brains', 'iron', 'pipilu', '我们只是没有铁做的身体，又不是没有铁做的脑子！', 'We just don’t have iron bodies. We still have iron brains!'],
  ['l-trouble', 'iron', 'luxixi', '我觉得……我们有麻烦了。', 'I think... we’re in trouble.', 1.0],
  // 3 · The Iron King
  ['k-who', 'throne', 'ironKing', '你们是什么人？为什么闯进铁方块世界？', 'Who are you? Why have you broken into the Iron Block World?', 2.0],
  ['l-humans', 'throne', 'luxixi', '我们是人类，只是想来看看。', 'We’re humans. We only came to look.'],
  ['k-strangers', 'throne', 'ironKing', '人类？前几天，也有两个长得像人类的家伙闯进来，差点毁了我们的家园！', 'Humans? Days ago, two strangers who looked like humans broke in and nearly destroyed our home!'],
  ['p-nothing', 'throne', 'pipilu', '可是我们什么都没做呀！', 'But we didn’t do anything!'],
  ['k-shut', 'throne', 'ironKing', '卫兵！关上铁门！', 'Guards! Shut the iron door!', 2.2],
  ['n-slam', 'iron', null, '两个人转身就跑。可是卫兵抢先一步，把铁门狠狠关上…门框变了形，门上的铁傀儡也裂成了两半。', 'They ran. But the guards got there first and slammed the door so hard that the frame buckled and the golem on it split in two.', 1.0],
  ['l-cant-home', 'iron', 'luxixi', '完了！我们回不去了！', 'Oh no! We can’t get home!', .6],
  // 8.2 s before: the guards turn on the twins, chase them down the road, the twins duck into the alley, the guards run
  // past (ironFilm.js, directIron)
  ['v-shh', 'alley', 'oldVine', '嘘！别出声！跟我来。', 'Shh! Not a sound! Follow me.', 8.2],
  ['v-two-worlds', 'alley', 'oldVine', '这扇门连着两个世界。要修好它，得找到两件宝物：钻石之心和翡翠水晶。', 'That door joins two worlds. To mend it, you need two treasures: the Diamond Heart and the Emerald Crystal.', 1.5],
  ['v-deep', 'alley', 'oldVine', '它们藏在地下最深的钻石洞穴里，由钻石傀儡守护。那里怪物很多。你们真的要去吗？', 'They’re in the deepest diamond cave, guarded by the Diamond Golem. There are many monsters. Do you really want to go?'],
  ['p-adventurers', 'alley', 'pipilu', '当然！我们可是309暗室的冒险家！', 'Of course! We’re the adventurers of Room 309!'],
  ['l-lunch', 'alley', 'luxixi', '不过……如果有免费的午餐，我们也不会拒绝。', 'But... if there’s a free lunch, we won’t say no.'],
  ['v-ingot', 'alley', 'oldVine', '午餐？……铁锭要吗？', 'Lunch? ...Iron ingot?', .6],
  ['p-never-mind', 'alley', 'pipilu', '算了算了！', 'Never mind!'],
  // 4 · Into the deep
  ['n-tunnel', 'tunnel', null, '他们顺着铁矿隧道往下走。越往下，越黑。', 'They followed an iron-mine tunnel down. The deeper they went, the darker it grew.', 1.5],
  ['l-ores', 'tunnel', 'luxixi', '红石、青金石、金矿……还有紫色的！从来没见过。', 'Redstone, lapis, gold... and purple ones! I’ve never seen those.'],
  ['p-skeletons', 'tunnel', 'pipilu', '骷髅弓箭手！', 'Skeleton archers!', 1.2],
  ['l-cover', 'tunnel', 'luxixi', '快躲开！', 'Take cover!'],
  ['p-minecart', 'tunnel', 'pipilu', '你什么时候学会控制矿车了？', 'Since when can you drive a minecart?', 3.0],
  ['l-switch', 'tunnel', 'luxixi', '我没有！我只是碰巧把开关打开了！', 'I can’t! I just happened to flip the switch!'],
  ['n-monsters', 'tunnel', null, '接着是洞穴蜘蛛、岩浆史莱姆，还有一群僵尸矿工……终于，他们来到一扇巨大的钻石石门前。', 'Then came cave spiders, magma slimes and a gang of zombie miners... until at last they reached a huge diamond door.', 1.0],
  ['l-riddle', 'tunnel', 'luxixi', '"只有真正了解力量意义的人，才能进入钻石圣殿。"', '"Only one who truly understands what power is for may enter the Diamond Temple."', .8],
  ['p-knock', 'tunnel', 'pipilu', '力量，就是能把敌人打飞！', 'Power is for knocking enemies flying!'],
  ['l-protect', 'tunnel', 'luxixi', '力量……也可以用来保护别人。', 'Power... can also protect others.', 1.6],
  ['p-advanced', 'tunnel', 'pipilu', '看来我的答案……不太高级。', 'Guess my answer wasn’t very... advanced.', 2.0],
  // 5 · The Diamond Golem's secret
  ['d-welcome', 'temple', 'diamond', '欢迎来到钻石圣殿。', 'Welcome to the Diamond Temple.', 2.5],
  ['p-guardian', 'temple', 'pipilu', '你就是守护钻石之心和翡翠水晶的人吗？', 'Are you the guardian of the Diamond Heart and the Emerald Crystal?'],
  ['d-secret', 'temple', 'diamond', '是的。不过在交给你们之前，先让你们看一个秘密。', 'I am. But before I give them to you, let me show you a secret.'],
  ['d-long-ago', 'vision', 'diamond', '很久以前，铁傀儡和村民快乐地生活在一起。白天帮他们种地、盖房子；夜里保护村庄，赶走僵尸。', 'Long ago, iron golems lived happily with the villagers. By day they farmed and built houses; by night they guarded the village from zombies.', 1.6],
  ['d-strangers', 'vision', 'diamond', '后来，来了两个强大的外来者。他们自称是人类的朋友，却偷偷吸走铁傀儡的能量。', 'Then two mighty strangers came. They called themselves friends of humans, but secretly drained the golems’ energy.'],
  ['r-more', 'vision', 'raditz', '拿帕，再多吸一点！', 'Nappa, take more!'],
  ['n-great', 'vision', 'nappa', '哈哈，拉提兹，这些铁家伙真好用！', 'Ha! Raditz, these iron things are great!'],
  ['d-afraid', 'temple', 'diamond', '铁傀儡打不过他们，只好带着村民逃进这里，关上了大门。它们并不邪恶……只是太害怕了。', 'The golems couldn’t beat them, so they fled here with the villagers and shut the door. They aren’t wicked... only frightened.', 1.2],
  ['l-no-wonder', 'temple', 'luxixi', '怪不得铁人大王不相信我们。', 'No wonder the Iron King didn’t trust us.'],
  ['p-find-out', 'temple', 'pipilu', '我们一定会查清楚的！', 'We’ll get to the bottom of this!'],
  ['d-take', 'temple', 'diamond', '拿着吧。希望你们能找到真正的答案。', 'Take them. I hope you find the true answer.', .8],
  // 6 · Bull Demon King knows
  ['n-gems', 'iron', null, '钻石之心放进左边，翡翠水晶放进右边…', 'The Diamond Heart on the left, the Emerald Crystal on the right...', 2.0],
  ['v-coming', 'iron', 'oldVine', '我跟你们去。铁傀儡的事，就是我的事。', 'I’m coming with you. The golems’ trouble is my trouble.', 2.4],
  ['n-dinner', 'hall', null, '回到309暗室，他们立刻去找牛魔王。牛魔王正在吃饭…十几个盘子。', 'Back in Room 309, they went straight to Bull Demon King. He was having dinner. A dozen plates of it.', 1.5],
  // the twins tell him the whole story in turn: the door, the Iron World, the Diamond Golem's tale, the names, the plea
  ['p-secret', 'hall', 'pipilu', '牛魔王！我们打开了309暗室的那扇铁门，走进了一个全是铁的世界——铁人世界！', 'Bull Demon King! We opened the iron door in Room 309 and walked into a world made all of iron: the Iron World!'],
  ['l-diamond', 'hall', 'luxixi', '那里的钻石傀儡告诉我们，很久以前，有两个坏人闯进了铁人世界，吸走了铁傀儡的能量。', 'A Diamond Golem there told us that long ago, two villains broke into the Iron World and drained the golems’ energy.'],
  ['p-names', 'hall', 'pipilu', '一个叫拿帕，一个叫拉提兹！牛魔王，请你帮帮我们，打败这两个坏蛋！', 'One’s called Nappa, the other Raditz! Bull Demon King, please help us beat those two villains!'],
  ['b-those-two', 'hall', 'bull', '什么？是他们两个？！', 'What? Those two?!', .8],
  ['l-know-them', 'hall', 'luxixi', '你认识他们？', 'You know them?'],
  ['b-saiyans', 'hall', 'bull', '当然！他们是邪恶的赛亚人，以前被悟空打败过。吸收铁傀儡的"铁之生命能量"，他们的战斗力就能大涨！', 'Of course! They’re wicked Saiyans. Goku beat them once. If they absorb the golems’ Iron Life Energy, their power will soar!'],
  ['b-disaster', 'hall', 'bull', '他们正在找铁方块世界的入口。要是让他们得手，后果不堪设想！', 'They’re hunting for the way into the Iron Block World. If they get in, it’ll be a disaster!'],
  ['p-help', 'hall', 'pipilu', '我们必须帮助铁傀儡！', 'We have to help the golems!'],
  ['b-plan', 'hall', 'bull', '光靠勇气，可打不过赛亚人。……看来，我得重启那个计划了！', 'Courage alone won’t beat Saiyans. ...Looks like it’s time to restart that plan!'],
  // 7 · The 100× gravity room
  ['p-hundred', 'gravity', 'pipilu', '一百倍重力是什么意思？', 'What does a hundred times gravity mean?', 3.0],
  ['b-heavier', 'gravity', 'bull', '地球上是一倍。一百倍，就是你会觉得自己重了一百倍！', 'On Earth it’s one. At a hundred, you’ll feel a hundred times heavier!'],
  ['l-finger', 'gravity', 'luxixi', '那我岂不是连一根手指都抬不起来？', 'Then I can’t even lift a finger?'],
  ['b-training', 'gravity', 'bull', '所以才叫训练！', 'That’s why it’s called training!'],
  ['n-day-one', 'gravity', null, '第一天。', 'Day one.', 1.4],
  ['p-hand', 'gravity', 'pipilu', '我……我的手……已经不属于我了！', 'My... my hand... isn’t mine anymore!', 2.2],
  ['l-two-times', 'gravity', 'luxixi', '牛魔王！我们应该先从两倍开始！', 'Bull Demon King! We should start at TWO times!'],
  ['b-hardship', 'gravity', 'bull', '哈哈！真正的强者，不怕困难！', 'Ha! The truly strong fear no hardship!'],
  ['p-coach', 'gravity', 'pipilu', '你不是教练吗？你怎么也跪着？', 'Aren’t you the coach? Why are you kneeling too?'],
  ['b-warmup', 'gravity', 'bull', '咳咳……我这是在示范正确的热身姿势！', 'Ahem... I’m demonstrating the correct warm-up pose!'],
  ['n-month', 'gravity', null, '一个月后。', 'One month later.', 1.4],
  ['b-limits', 'gravity', 'bull', '现在，突破你们的极限！', 'Now: break your limits!'],
  ['n-super-golem', 'gravity', null, '老藤全身发出耀眼的金光…超级铁傀儡！', 'Old Vine blazed with golden light: the Super Iron Golem!', 1.6],
  ['b-broke-through', 'gravity', 'bullSuper', '哈哈哈！我终于突破了！', 'Hahaha! I’ve broken through at last!', 1.6],
  ['p-why-not-us', 'gravity', 'pipilu', '为什么我们不能变身？', 'Why can’t WE transform?', .8],
  ['b-homework', 'gravity', 'bullSuper', '老藤有铁之生命能量，我有一千年的修炼。你们俩嘛……有作业。', 'Old Vine has Iron Life Energy. I have a thousand years of training. You two... have homework.'],
  ['l-cheer', 'gravity', 'luxixi', '那我们岂不是只能负责加油？', 'So all we get to do is cheer?'],
  ['p-lasers', 'gravity', 'pipilu', '等等！爸爸的神激光枪！……还有两把！我们不能变身，但可以用科技帮大家！', 'Wait! Dad’s Divine Laser Guns! ...Two of them! We can’t transform, but we can help with science!', .6],
  // 8 · The Saiyans invade
  ['a-danger', 'gravity', 'alarm', '危险！检测到两个超强能量反应！', 'Danger! Two huge power readings detected!', 1.6],
  ['n-smash', 'battle', null, '拿帕和拉提兹找到了铁方块世界，一拳打碎了城门。', 'Nappa and Raditz had found the Iron Block World, and smashed its gate with one punch.', 1.4],
  ['n-tin-cans', 'battle', 'nappa', '哈哈哈！这些铁家伙终于无处可逃了！', 'Hahaha! Nowhere left to run, tin cans!'],
  ['r-multiply', 'battle', 'raditz', '吸收了它们的能量，我们的战斗力就能翻好几倍！', 'Once we absorb their energy, our power will multiply!'],
  ['sg-us', 'battle', 'superGolem', '你们的对手是我们！', 'Your fight is with us!', 2.2],
  ['n-transform', 'battle', 'nappa', '什么？这些铁块居然也会变身？', 'What? These lumps of iron can transform?!'],
  ['r-impossible', 'battle', 'raditz', '怎么可能？它的能量提升了这么多！', 'Impossible! Its power has shot up!'],
  ['n-old-hands', 'battle', null, '可是赛亚人经验丰富。他们很快发现，老藤和牛魔王的配合还不够默契。', 'But the Saiyans were old hands, and they soon saw that Old Vine and Bull Demon King didn’t fight as a team yet.', 9.35],
  ['n-take-this', 'battle', 'nappa', '吃我一炮！', 'Take this!', .6],
  // 9 · The Divine Laser Guns
  ['p-distract', 'battle', 'pipilu', '鲁西西，得想办法分散他们的注意力！', 'Luxixi, we’ve got to distract them!', 1.6],
  ['l-pride', 'battle', 'luxixi', '他们的弱点是太骄傲了。我们就利用这一点！', 'Their weakness is pride. Let’s use it!'],
  ['p-full-power', 'battle', 'pipilu', '神激光枪，最大功率！', 'Divine Laser, full power!'],
  ['n-who-dares', 'battle', 'nappa', '什么？谁敢偷袭我？', 'What? Who dares ambush me?!', 1.2],
  ['r-pests', 'battle', 'raditz', '可恶！这两个小家伙怎么这么烦人！', 'Curses! These two little pests!', .8],
  ['p-squad', 'battle', 'pipilu', '我们可不是小家伙！我们是309暗室特别行动队！', 'We’re not little pests! We’re the Room 309 Special Squad!'],
  ['l-two-guns', 'battle', 'luxixi', '而且我们有两把枪！', 'And we’ve got two guns!'],
  ['p-problem', 'battle', 'pipilu', '我觉得这个计划有一个小问题！', 'I think this plan has one small problem!', 1.6],
  ['l-what-problem', 'battle', 'luxixi', '什么问题？', 'What problem?'],
  ['p-faster', 'battle', 'pipilu', '他们跑得比我们快！', 'They’re faster than us!'],
  ['b-now', 'battle', 'bullSuper', '老藤，就是现在！', 'Old Vine, now!', .6],
  ['n-combined', 'battle', null, '超级铁傀儡双拳合一，发出金色冲击波；超级牛魔王使出终极牛魔冲击！', 'The Super Iron Golem joined its fists in a golden shockwave, and the Super Bull Demon King unleashed his Ultimate Bull Charge!', .4],
  ['n-peace', 'battle', null, '拿帕和拉提兹被打飞到遥远的山谷，再也打不动了。铁方块世界，终于恢复了和平。', 'Nappa and Raditz were blasted into a distant valley, too beaten to fight on. Peace returned to the Iron Block World.', 2.0],
  // 10 · A new home
  ['k-thanks', 'battle', 'ironKing', '谢谢你们。是我错怪了你们。原来力量……也可以用来保护别人。', 'Thank you. I misjudged you. So power... can also protect others.', 2.0],
  ['p-come-live', 'battle', 'pipilu', '你们现在安全了。来我们的世界一起生活吧！', 'You’re safe now. Come and live in our world!'],
  ['n-crowd', 'town', null, '于是，一大群铁傀儡穿过铁门，来到了人类世界。可是，新的问题出现了。', 'So a crowd of iron golems came through the iron door into the human world. But there was a new problem.', 1.6],
  ['x-what-use', 'town', 'passerby', '这些大铁块……有什么用啊？', 'What use are these big lumps of iron?'],
  ['l-robots', 'town', 'luxixi', '其实，铁傀儡就是非常聪明的机器人！', 'Actually, iron golems are very clever robots!'],
  ['n-montage', 'town', null, '有的做饭…结果把厨房变成了小铁矿场。有的扫地…连地上的铁砖也扫走了。有的盖房子…一天就盖了十层楼。', 'Some cooked, and turned the kitchen into a little iron mine. Some swept, and swept away an iron floor tile too. Some built: ten storeys in a single day.', 1.0],
  ['e-how-fast', 'town', 'engineer', '你们怎么建得这么快？', 'How do you build so fast?', .8],
  ['v-no-lunch', 'town', 'oldVine', '因为我们不需要休息，也不需要午餐。', 'Because we don’t need rest. Or lunch.'],
  ['p-envy', 'town', 'pipilu', '（小声）这才是我最羡慕它们的地方。', '(whispering) That’s the part I envy most.'],
  ['n-teach', 'town', null, '铁傀儡还教机器人理解人的心情，帮助老人，照顾孩子。渐渐地，机器人也越来越聪明。', 'The golems taught robots to understand people’s feelings, to help the elderly and look after children. Little by little, the robots grew wiser too.', 1.2],
  ['n-helpers', 'hill', null, '铁傀儡从战斗的守卫，变成了人类最好的帮手。', 'The iron golems went from guards of war to humanity’s best helpers.', 1.6],
  ['p-smiling', 'hill', 'pipilu', '鲁西西，你看…它笑了！', 'Luxixi, look: it’s smiling!', 2.0],
];

/** Draft length of a Chinese line: its characters at a storyteller's pace, plus the time a pause in it takes. */
const estimate = zh => { const chars = zh.replace(/[^一-鿿0-9]/g, '').length, breaks = (zh.match(/[，。！？；：………]/g) ?? []).length; return Math.max(1.1, chars / 4.2 + breaks * .18 + .2); };
// the narrator starts 1.5 s in, over the title and the walk to the door (until 2026-11-16 it began at 12.2 s; the
// opening was cut by exactly 10 s, one render segment, so the rest of the film kept its frames, 10 s earlier)
const GAP = .45, SCENE_GAP = 1.6, START = 1.5;
// the measured clip lengths, once the lines are voiced (public/cinema-iron/audio/manifest.json): read over the network in
// the browser, from the disk in Node (render-film.mjs, the voicing script)
let MANIFEST = null;
try {
  if (globalThis.location) { const r = await fetch(`${import.meta.env?.BASE_URL ?? '/'}cinema-iron/audio/manifest.json`); if (r.ok) MANIFEST = await r.json(); }
  else if (globalThis.process?.versions?.node) { const { readFileSync, existsSync } = await import('node:fs'); const p = 'public/cinema-iron/audio/manifest.json'; if (existsSync(p)) MANIFEST = JSON.parse(readFileSync(p, 'utf8')); }
} catch { MANIFEST = null; }
export const LINES = [];
let t = START, prevScene = null;
for (const [id, scene, who, zh, en, pause = 0] of SCRIPT) {
  t += (prevScene && prevScene !== scene ? SCENE_GAP : 0) + pause;
  const est = MANIFEST?.[id]?.duration ?? +estimate(zh).toFixed(2);
  LINES.push({ id, scene, who: who ?? 'narrator', face: who, zh, en, start: +t.toFixed(2), est, voiced: !!MANIFEST?.[id] });
  t += est + GAP; prevScene = scene;
}
const DURATION = Math.ceil(t + 7.5);

/** A made-up voice for the draft: syllables at about 4.5 a second, so mouths move in the key frames. */
function draftEnvelope(d, seed) { const n = Math.ceil(d * 48), e = []; for (let i = 0; i < n; i++) { const s = i / 48; e.push(Math.max(0, Math.sin(s * 28.3 + seed) * .5 + .45) * Math.min(1, s * 6, (d - s) * 6)); } return e; }

export const L = id => { const l = LINES.find(x => x.id === id); if (!l) throw new Error('no line ' + id); return l.start; };
export const LEND = id => { const l = LINES.find(x => x.id === id); return l.start + (l.duration ?? l.est); };
const sceneSpan = name => { const ls = LINES.filter(l => l.scene === name); return [ls[0].start, ls.at(-1).start + ls.at(-1).est]; };

/** Chapter cards (top left), in both languages. */
const CHAPTERS = [['n-doors', '第一章 · 第四扇门  The Fourth Door'], ['p-where', '第二章 · 铁方块世界  The Iron Block World'], ['k-who', '第三章 · 铁人大王的挑战  The Iron King'],
  ['n-tunnel', '第四章 · 地下世界的冒险  Into the Deep'], ['d-welcome', '第五章 · 钻石傀儡的秘密  The Diamond Golem’s Secret'], ['n-gems', '第六章 · 牛魔王揭开真相  Bull Demon King Knows'],
  ['p-hundred', '第七章 · 一百倍重力修炼室  The 100× Gravity Room'], ['a-danger', '第八章 · 赛亚人入侵  The Saiyans Invade'], ['p-distract', '第九章 · 神激光枪  The Divine Laser Guns'], ['k-thanks', '第十章 · 铁傀儡的新家园  A New Home']];

export const IRON_STORY = {
  id: 'iron-door', title: '铁门大冒险', englishTitle: 'ROOM 309 · THE IRON DOOR', tagline: '309暗室续集  ·  A Room 309 adventure',
  brand: 'BLOCKYLAND PICTURES', duration: DURATION, fps: 24, posterTime: 40,
  lines: LINES,
  draft: !LINES.every(l => l.voiced), storybook: 'vision',
  gestures: true, // speakers gesture with their voices, listeners shift and turn (claudeDirector.js gestureFor)
  // the voiced lines' clips, and for any line not voiced yet its estimate and a made-up mouth rhythm
  draftManifest: Object.fromEntries(LINES.map((l, i) => [l.id, MANIFEST?.[l.id] ?? { duration: l.est, envelope: draftEnvelope(l.est, i * 1.7) }])),
  labels: CHAPTERS.map(([id, text], i) => ({ from: L(id) - 1.2, to: L(id) + 4.5, text })),
  moral: { zh: '真正的力量，是用来保护和帮助别人的。', en: 'True power is for protecting and helping others.' },
  lens: { fstop: 2.8 },
  cine: { shafts: { strength: 1.4 } },
  sceneSpan,
};

export const IRON_REVIEW_TIMES = [2.6, L('p-serious') + 1, L('both-whoa') + .6, L('n-iron') + 3, L('g-alert') + 1, L('k-strangers') + 2.5, L('l-cant-home') + .5, L('v-ingot') + .6].map(t => +t.toFixed(2));
