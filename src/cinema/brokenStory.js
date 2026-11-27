// The Age of Broken Blocks · Episode 1 · Ashes of the Oath (破碎方块纪元 · 第一集 · 誓言之烬): the lines (spoken in
// English, subtitled in English with Chinese below), their voices, and the timeline. The screenplay with its reasons is
// BROKEN_BLOCKS_STORY.md. A Minecraft-themed fantasy series loosely built on China's Warring States: the story of the
// beacon fires (烽火戏诸侯) and the fall of the capital, told with original characters in an invented world.
// Until the lines are voiced the timeline is laid out from an estimate of each line's length; after narrate-claude.mjs
// voices them, the measured lengths replace it (same as ironStory.js).
//   who: the speaker (an actor's name, which moves that actor's mouth) or null for the narrator
//   pause: seconds of action before the line (a march, a battle, a joke's beat)
// Descriptions of voices only: no imitation of any real actor.
export const SPEAK = 'en';
/** The first line of direction for every Gemini voice (narrate-claude.mjs --tts=gemini). */
export const GM_STYLE = 'voice-acting in an epic fantasy animated series made of blocks, like a big historical drama with funny moments; clear emotions and good comic timing.';
// gm: the Gemini voice (--tts=gemini), gmAge: who it is played as; voice/rate/pitch: the free Edge fallback
export const VOICES = {
  narrator: { voice: 'en-GB-RyanNeural', rate: '-6%', pitch: '-4Hz', gm: 'Charon', gmAge: 'a deep-voiced epic storyteller', persona: 'Narrator: a deep, calm, epic storyteller, like the narrator of a grand fantasy chronicle; slow and weighty at the solemn parts, a dry smile in the voice at the funny parts' },
  king: { voice: 'en-US-AndrewNeural', rate: '+4%', pitch: '+2Hz', gm: 'Puck', gmAge: 'a vain, spoiled young king', persona: 'High King Aurelian: a young, spoiled, vain king; pompous when he tries to sound royal, whiny and lazy otherwise, giddy when he gets his way, terrified at the end (a cartoon king, never cruel on screen)' },
  selene: { voice: 'en-GB-SoniaNeural', rate: '-10%', pitch: '+0Hz', gm: 'Despina', gmAge: 'an elegant, aloof young lady', persona: 'Lady Selene: a famously beautiful lady who never laughs; cool, flat, unimpressed, very few words; when she finally laughs it bursts out of her, bright and helpless' },
  glint: { voice: 'en-GB-ThomasNeural', rate: '-4%', pitch: '+6Hz', gm: 'Algieba', gmAge: 'a sly, oily royal vizier', persona: 'Vizier Glint: a sly, oily flatterer in purple with a gold monocle; a smooth, sugary, sneaky voice, rubbing his hands, greedy for emeralds' },
  bram: { voice: 'en-US-GuyNeural', rate: '-6%', pitch: '-8Hz', gm: 'Iapetus', gmAge: 'a loyal, grizzled guard commander', persona: 'Commander Bram: the captain of the Citadel guard, a grizzled veteran; steady, serious and honest, urgent when he warns, heroic at the end' },
  pell: { voice: 'en-GB-RyanNeural', rate: '-2%', pitch: '-6Hz', gm: 'Algenib', gmAge: 'an old beacon keeper', persona: 'Old Pell: the keeper of the Great Beacon for forty years; a gravelly, warm old voice, comically eager to finally light it, sad and wise at the end' },
  mordrek: { voice: 'en-GB-ThomasNeural', rate: '-4%', pitch: '-8Hz', gm: 'Rasalgethi', gmAge: 'a proud, wronged old lord', persona: 'Lord Mordrek of the Ashen March: the cast-aside queen\'s father, a proud, grim old noble in ash-grey; cold, shaking rage' },
  ignis: { voice: 'en-US-DavisNeural', rate: '-6%', pitch: '-10Hz', gm: 'Alnilam', gmAge: 'a stern, militaristic warlord', persona: 'Warlord Ignis of the Redstone Legion: a pillager warlord from the iron west; clipped, cold, commanding, every word an order; cold contempt when insulted' },
  vira: { voice: 'en-GB-LibbyNeural', rate: '-6%', pitch: '-2Hz', gm: 'Kore', gmAge: 'a sly, quiet witch spymaster', persona: 'Spymaster Vira of the Bog-Benders: a cunning swamp witch; low, silky, amused, never in a hurry, dangerous when she is calm' },
  florin: { voice: 'en-US-ChristopherNeural', rate: '+8%', pitch: '+4Hz', gm: 'Fenrir', gmAge: 'a round, jolly, flustered merchant lord', persona: 'Lord Florin of the Gilded Maritime: a round, rich, jolly merchant lord who is always flustered; loud, breathless and funny, grumpy when he is tricked' },
  aaron: { voice: 'en-US-BrianNeural', rate: '-8%', pitch: '-6Hz', gm: 'Orus', gmAge: 'a grim, laconic northern ranger', persona: 'Aaron of the Frost-Iron Vigil: a hard-bitten northern commander; very few words, dry and grim, deadpan' },
  george: { voice: 'en-GB-RyanNeural', rate: '-4%', pitch: '-2Hz', gm: 'Schedar', gmAge: 'a pompous old villager elder', persona: 'Old George of Jin: an old villager elder, proud and pompous, easily exasperated by his piglin partner' },
  tusker: { voice: 'en-US-DavisNeural', rate: '+0%', pitch: '-14Hz', gm: 'Zubenelgenubi', gmAge: 'a big, grunting piglin chieftain', persona: 'Tusker-Khan of Jin: a huge piglin chief in gold armour; gruff, grunting, simple, loves anything shiny, stubborn' },
  voidlord: { voice: 'en-US-GuyNeural', rate: '-12%', pitch: '-18Hz', gm: 'Enceladus', gmAge: 'an eerie alien invader lord', persona: 'Vex-Ahl, Herald of the End: the lord of the End-Walkers, invaders from another world; a slow, eerie, echoing, inhuman whisper that rises to a command (a cartoon villain, never gory)' },
  herald: { voice: 'en-US-AndrewNeural', rate: '+0%', pitch: '+0Hz', gm: 'Achird', gmAge: 'a royal court herald', persona: 'the Citadel herald announcing the lords: loud, formal, ringing' },
};
/** The mood of each scene, given to every line in it. */
export const MOODS = {
  oath: 'an epic opening over a vast blocky world and a grand royal court; majestic and formal, with a touch of comedy',
  beacon: 'a lonely beacon on a high peak; quiet, warm and a little funny',
  garden: 'a lazy, luxurious palace garden; comic and decadent',
  scheme: 'a sneaky plan whispered by the throne; sly, then a heated argument',
  light: 'night on the peak as the Great Beacon is lit; tense, exciting, epic',
  realms: 'five realms woken in the night by the beacon; urgent, epic, with slapstick',
  ride: 'armies riding all night through fire, swamp, sea and snow; urgent and heroic',
  prank: 'the lords arrive to find nothing; comic chaos, then a burst of laughter, then cold anger',
  again: 'the trick repeated; comic and tired',
  rift: 'a betrayal at the edge of the world, and a door to another world opening; dark, eerie, ominous',
  siege: 'a city under attack by alien invaders at dusk; desperate, epic, loud',
  fall: 'the end of a king at night on the beacon peak; tragic, quiet',
  ashes: 'a new age dawns over a broken world; solemn, ominous, grand',
};
/** Acting notes for the lines that carry the story or the jokes. */
export const ACT = {
  'n-open': 'Open slowly and grandly, like the first line of an epic chronicle.',
  'florin-gift': 'Proud and jolly, then strained and squeaky as the heavy chest drags him down.',
  'aaron-gift': 'Deadpan; a beat of silence before "It was bigger."',
  'george-ate': 'Exasperated, through his teeth.',
  'tusker-shiny': 'A guilty, muffled grunt, mouth full, like a child caught.',
  'k-oath': 'Young and grand, trying hard to sound royal.',
  'pell-forty': 'Proud, then a comic sigh at "Never lit it once."',
  'pell-shine': 'Brightening up, polishing, proud of the shine.',
  'n-young-king': 'A dry, knowing pause before "different".',
  'k-tomorrow': 'Lazy, mouth full of cake, waving it away.',
  'k-beautiful': 'Giddy and lovestruck.',
  'n-never-laughed': 'Hushed, a mysterious pause before "She never laughed."',
  'k-thousand': 'An excited royal proclamation.',
  'n-montage': 'Lively and amused, quicker with each failure, deadpan at the end.',
  's-not-funny': 'Completely flat and bored.',
  'g-plan': 'Sly and sugary, leaning close, a whisper.',
  'g-light': 'Sneaky and gleeful, building to a giggle at "Hilarious!"',
  'b-no': 'Alarmed and urgent, honest anger.',
  'k-light': 'Spoiled and imperious; the last two words a shout.',
  'pell-finally': 'Bursting with joy, then a long puzzled pause before "Wait."',
  'ignis-rally': 'A cold, commanding order.',
  'vira-rally': 'Calm and quick, almost bored, every word a command.',
  'florin-shoe': 'Panicked and breathless, hopping about.',
  'aaron-rally': 'Low and grim, against the wind.',
  'george-ride': 'A pompous battle cry.',
  'tusker-you': 'A stubborn bellow.',
  'florin-where': 'Gasping for breath between words, completely exhausted.',
  'k-joke': 'Laughing out loud, careless and delighted.',
  's-laugh': 'A small surprised snort that bursts into helpless, bright laughter.',
  'k-laughed': 'Over the moon, giddy, shouting.',
  'ignis-cold': 'Cold, quiet fury, through clenched teeth.',
  'aaron-snow': 'Flat, deadpan, exhausted.',
  'vira-remember': 'Very quiet and silky; a threat.',
  'florin-done': 'Grumpy and fed up.',
  'mordrek-oath': 'Shaking with rage, then ice cold.',
  'void-take': 'Slow, eerie and echoing, rising to a command on "Take the Citadel!"',
  'k-help': 'Panicked, his voice cracking.',
  'pell-anyone': 'Quiet, tired and sad.',
  'ignis-burn': 'Cold and final.',
  'florin-bed': 'Sleepy and grumpy, rolling over in bed.',
  'aaron-no': 'One flat word after a long silence.',
  'george-go': 'Unsure, then irritated.',
  'tusker-decide': 'A sulky grunt.',
  'vira-remembered': 'Silky and satisfied.',
  'b-go': 'A brave, urgent shout over the noise of battle.',
  'k-why': 'A broken whisper.',
  'pell-taught': 'Gentle, sad and wise.',
  'ignis-strongest': 'Low, slow and ambitious, the beginning of a plan.',
  'n-next': 'Grand and ominous, then a teasing lift at "Next time".',
};

// [id, scene, who, English, Chinese, pause]
const SCRIPT = [
  // 1 · The Hallowed Crown
  ['n-open', 'oath', null, 'Before the age of broken blocks, the whole world answered to one crown: the Hallowed Citadel.', '在方块破碎的纪元之前，整个世界只听命于一顶王冠——圣辉城。', 4.0],
  ['n-five-a', 'oath', null, 'Around it stood five great realms. The Redstone Legion of the iron west. The Bog-Benders of the river swamps.', '王冠之下，有五大王国：西方钢铁高原的红石军团；南方河沼的沼泽术士；', 1.0],
  ['n-five-b', 'oath', null, 'The Merchant Lords of the golden coast. The Frost-Iron Vigil of the frozen north. And Jin, the Grand Citadel, where villager and piglin stood side by side.', '东方金色海岸的商人领主；北方冰封群山的霜铁守望；还有晋——巨石要塞，村民与猪灵在那里并肩而立。', .6],
  ['n-oath', 'oath', null, 'Once a year, their lords came to the Citadel to swear the Beacon Oath.', '每年，五国之主都会来到圣辉城，立下烽火之誓。', 1.0],
  ['h-ignis', 'oath', 'herald', 'Warlord Ignis of the Redstone Legion!', '红石军团，战争领主伊格尼斯到——', .3],
  ['ignis-gift', 'oath', 'ignis', 'The Legion brings a crossbow that fires five bolts at once.', '军团献上连弩一把，一发五箭。', .4],
  ['h-vira', 'oath', 'herald', 'Spymaster Vira of the Bog-Benders!', '沼泽术士，密探首领维拉到——', .3],
  ['vira-gift', 'oath', 'vira', 'A potion of... friendship. Drink it, Majesty.', '献上一瓶……友谊药水。陛下，请喝。', .4],
  ['h-florin', 'oath', 'herald', 'Lord Florin of the Gilded Maritime!', '金色海疆，弗罗林领主到——', .8],
  ['florin-gift', 'oath', 'florin', 'A chest of gold, Majesty! The finest... oof... the heaviest...', '陛下，献上黄金一箱！最好的……哎哟……最重的……', .4],
  ['aaron-gift', 'oath', 'aaron', 'The Vigil brings ice from the top of the world. ...It was bigger.', '守望献上世界之巅的寒冰。……本来更大的。', .6],
  ['george-gift', 'oath', 'george', 'Jin brings a crown of pure gold, forged in our finest smithies...', '晋献上一顶纯金王冠，出自我们最好的熔炉……', .4],
  ['george-ate', 'oath', 'george', 'Tusker. Did you eat the tribute again?', '獠牙汗，你是不是又把贡品吃了？', .5],
  ['tusker-shiny', 'oath', 'tusker', '...It was shiny.', '……它亮闪闪的嘛。', .4],
  ['k-oath', 'oath', 'king', 'Five banners, one oath! When the beacon burns, you ride to me!', '五面旗帜，一个誓言！烽火一燃，你们就要来救我！', .5],
  // 2 · The Great Beacon
  ['n-beacons', 'beacon', null, 'On the peak above the Citadel stood the Great Beacon. From it, a chain of beacon towers ran to every realm.', '圣辉城上方的山巅，矗立着大烽火台。从那里，一座座烽火塔一直连到每一个王国。', 1.2],
  ['n-signal', 'beacon', null, 'If its light ever rose into the sky, every lord who saw it was sworn to come.', '只要它的光柱升上天空，看见的领主都必须赶来。'],
  ['pell-forty', 'beacon', 'pell', 'Forty years I\'ve polished this beacon. Forty years! Never lit it once.', '我擦这座烽火台擦了四十年。四十年！一次也没点过。', .5],
  ['pell-shine', 'beacon', 'pell', '...Lovely shine on it, though.', '……不过擦得可真亮。', .6],
  // 3 · The lady who never laughed
  ['n-young-king', 'garden', null, 'But the old king died, and his son, Aurelian, was... different.', '可是老国王去世了，他的儿子奥瑞利安……有点不一样。', 1.2],
  ['n-lazy', 'garden', null, 'He did not care for councils. He cared for feasts, fireworks, and a bigger throne.', '他不爱议事，只爱宴会、烟花，还有一张更大的王座。'],
  ['bram-warn', 'garden', 'bram', 'Majesty, raiders on the western border. Strange ones. Tall and dark, with purple eyes.', '陛下，西部边境出现了袭击者。很奇怪——又高又黑，眼睛是紫色的。', .3],
  ['k-tomorrow', 'garden', 'king', 'Mm. Tomorrow.', '嗯……明天再说。', .4],
  ['n-selene', 'garden', null, 'Then one day, the most beautiful lady in the land came to court. Her name was Selene.', '有一天，一位举世无双的美人来到宫廷，她叫塞琳娜。', .8],
  ['k-beautiful', 'garden', 'king', 'Beautiful! From today, you sit beside me!', '太美了！从今天起，你就坐在我身边！', .3],
  ['n-never-laughed', 'garden', null, 'But Selene had one strange thing about her. She never laughed.', '可是塞琳娜有一个奇怪的地方——她从来不笑。', .6],
  ['k-thousand', 'garden', 'king', 'A thousand emeralds to whoever makes her laugh!', '谁能让她笑，赏一千颗绿宝石！', .3],
  ['n-montage', 'garden', null, 'The jester came, and fell into the fountain. A slime bounced, and squashed the jester. Even the king himself danced...', '小丑来了，掉进了喷泉；史莱姆跳起来，压扁了小丑；连国王自己都跳起了舞……', .5],
  ['s-not-funny', 'garden', 'selene', '...Not funny.', '……不好笑。', 1.4],
  // 4 · The plan
  ['g-plan', 'scheme', 'glint', 'Majesty... I have a dazzling idea.', '陛下……臣有一个绝妙的主意。', 1.0],
  ['g-light', 'scheme', 'glint', 'Light the Great Beacon. All five lords will come galloping in a panic... in their nightclothes, probably. Hilarious!', '点燃大烽火台。五位领主会慌慌张张地跑来……说不定还穿着睡衣呢。太好笑了！'],
  ['b-no', 'scheme', 'bram', 'No! The beacon is a promise. Break it once, and it stays broken!', '不行！烽火是誓言。破一次，就再也补不回来了！', .3],
  ['k-light', 'scheme', 'king', 'I am the High King. My beacon, my rules. Light it!', '我是至高之王。我的烽火，我说了算。点火！', .3],
  // 5 · The beacon joke
  ['n-lit', 'light', null, 'That night, a messenger climbed to the Great Beacon.', '那天夜里，一名信使登上了大烽火台。', 1.2],
  ['pell-finally', 'light', 'pell', 'Light it? Really? At last! At LAST! ...Wait. Where\'s the enemy?', '点火？真的？终于！终于轮到我了！……等等，敌人在哪儿？'],
  ['n-spread', 'light', null, 'Beam after beam, the light leapt from tower to tower, across the whole world.', '一道接一道，光柱从一座塔跳到另一座塔，传遍了整个世界。', 1.0],
  ['ignis-rally', 'realms', 'ignis', 'The Citadel calls. Legion, march!', '圣辉城在召唤。军团，出发！', 1.0],
  ['vira-rally', 'realms', 'vira', 'The beacon. Boats. Frogs. Potions. Go.', '烽火。备船，备蛙，备药水。走。', .6],
  ['florin-shoe', 'realms', 'florin', 'Enemies! My ship! My sword! Where is my other shoe?!', '有敌人！我的船！我的剑！我另一只鞋呢？！', .6],
  ['aaron-rally', 'realms', 'aaron', 'Wolves. We ride through the storm.', '备狼。我们冒着风雪出发。', .6],
  ['george-ride', 'realms', 'george', 'Jin rides! Tusker, follow me!', '晋国出征！獠牙汗，跟我来！', .6],
  ['tusker-you', 'realms', 'tusker', 'No! YOU follow ME!', '不！你跟我来！', .2],
  ['n-ride', 'ride', null, 'All night they rode: through fire and swamp, over sea and snow.', '他们奔驰了整整一夜：穿过火焰与沼泽，越过大海与冰雪。', 3.0],
  ['n-dawn', 'ride', null, 'At dawn, five armies reached the gates of the Hallowed Citadel.', '天亮时，五路大军赶到了圣辉城门下。', 2.0],
  ['florin-where', 'prank', 'florin', 'Where... is the enemy? We\'ve come... to save you!', '敌人……在哪儿？我们……来救驾了！', 1.0],
  ['n-nobody', 'prank', null, 'But there was no enemy. Only the king and Selene, sipping cocoa on the gate tower.', '可是根本没有敌人。只有国王和塞琳娜，在城楼上喝着热可可。', .6],
  ['k-joke', 'prank', 'king', 'Hahaha! Surprise! There\'s no enemy! Thanks for coming, everyone!', '哈哈哈！惊喜！根本没有敌人！谢谢大家赶来！', .3],
  ['n-chaos', 'prank', null, 'The armies fell into chaos. Wolves chased the piglins, a ravager trod on a frog, and Lord Florin fell head first into the moat.', '大军乱成一团：狼追着猪灵跑，劫掠兽踩到了大青蛙，弗罗林领主一头栽进了护城河。', .4],
  ['s-laugh', 'prank', 'selene', 'Pff... hahahaha!', '噗……哈哈哈哈！', .9],
  ['k-laughed', 'prank', 'king', 'She laughed! She LAUGHED! Glint, a thousand emeralds for you!', '她笑了！她真的笑了！格林特，赏你一千颗绿宝石！', .3],
  ['ignis-cold', 'prank', 'ignis', 'He lit the beacon... for a laugh.', '他点燃烽火……就为了博她一笑。', .8],
  ['aaron-snow', 'prank', 'aaron', 'Nine days through snow. For a joke.', '九天风雪。就为了一个玩笑。', .4],
  ['vira-remember', 'prank', 'vira', 'I will remember this.', '我会记住的。', .4],
  // 6 · Again, and again
  ['n-again', 'again', null, 'To see Selene laugh, the king lit the beacon again. And again.', '为了看塞琳娜笑，国王一次又一次地点燃烽火。', 1.0],
  ['n-fewer', 'again', null, 'The second time, half the lords came. The third time... only one.', '第二次，只来了一半的领主。第三次……只来了一个。'],
  ['florin-done', 'again', 'florin', 'Another joke? That\'s it. I\'m done!', '又是玩笑？够了。我不玩了！', .8],
  ['n-nobody-came', 'again', null, 'After that, when the beacon burned, nobody came at all.', '从那以后，烽火再亮，再也没有人来了。', .8],
  // 7 · The door at the edge of the world
  ['n-queen', 'rift', null, 'Then the king cast aside his queen, Maren, to crown Selene instead. Maren\'s father, Lord Mordrek of the Ashen March, swore revenge.', '后来，国王废黜了王后玛伦，改立塞琳娜。玛伦的父亲——灰烬边境的莫德雷克领主，发誓复仇。', 1.2],
  ['mordrek-oath', 'rift', 'mordrek', 'You broke your oath to the realms. Now I break mine to you.', '你背弃了对诸国的誓言。现在，我也背弃对你的誓言。', .3],
  ['n-door', 'rift', null, 'At the edge of the world, he opened a door that should never be opened.', '在世界的尽头，他打开了一扇永远不该打开的门。', .8],
  ['n-endwalkers', 'rift', null, 'Out of the void came the End-Walkers: invaders from another world.', '虚空之中，走出了末影行者——来自另一个世界的入侵者。', 1.2],
  ['void-take', 'rift', 'voidlord', 'This world... is ours now. Take the Citadel!', '这个世界……现在归我们了。拿下圣辉城！', .4],
  // 8 · The siege
  ['n-walls', 'siege', null, 'The End-Walkers fell upon the walls, blinking from shadow to shadow.', '末影行者扑向城墙，在阴影之间瞬移闪现。', 5.0],
  ['k-help', 'siege', 'king', 'Light the beacon! Call the lords! Save me!', '快点烽火！叫领主们来！救我！', .8],
  ['pell-anyone', 'siege', 'pell', 'It\'s lit, Majesty... but will anyone come?', '点了，陛下……可是，还会有人来吗？', 1.0],
  ['ignis-burn', 'realms2', 'ignis', 'Another joke. Let it burn.', '又是玩笑。让它烧吧。', 1.0],
  ['florin-bed', 'realms2', 'florin', 'Hmph. You won\'t fool me a fourth time.', '哼，骗不了我第四次。', .8],
  ['aaron-no', 'realms2', 'aaron', '...No.', '……不去。', 1.0],
  ['george-go', 'realms2', 'george', 'Should we ride?', '我们要出兵吗？', .6],
  ['tusker-decide', 'realms2', 'tusker', 'You decide. You always decide.', '你决定。反正总是你决定。', .3],
  ['vira-remembered', 'realms2', 'vira', 'I remembered.', '我记着呢。', .8],
  ['n-no-help', 'siege', null, 'The beacon burned all night. This time, not one banner came.', '烽火烧了一整夜。这一次，一面旗帜也没有来。', .8],
  ['b-go', 'siege', 'bram', 'Majesty, run! I\'ll hold the gate!', '陛下快走！我来守住城门！', 6.0],
  ['n-bram-fell', 'siege', null, 'Loyal Commander Bram held the gate with a handful of guards, and fell beneath the wall.', '忠诚的布拉姆统领带着几名卫兵死守城门，最终倒在了城墙下。', 4.0],
  // 9 · The fall
  ['n-peak', 'fall', null, 'The king fled up to the Great Beacon. Its light, the light he had played with, showed the invaders the way.', '国王逃上了大烽火台。那道被他拿来开玩笑的光，为入侵者指明了方向。', 3.0],
  ['k-why', 'fall', 'king', 'The beacon is lit... why did no one come?', '烽火点着了……为什么没有人来？', .8],
  ['pell-taught', 'fall', 'pell', 'Because you taught them not to, Majesty.', '因为是您教会了他们，不要来，陛下。', .6],
  // 10 · Ashes of the Oath
  ['n-ruins', 'ashes', null, 'The Hallowed Citadel fell, and burned. The crown lay in the ashes.', '圣辉城陷落了，燃起了大火。王冠躺在灰烬里。', 2.6],
  ['n-trust', 'ashes', null, 'The End-Walkers took what they wanted and vanished into the void. But the oath was ash, and the five realms would never trust a crown again.', '末影行者抢走了想要的一切，消失在虚空之中。可是誓言已成灰烬，五国再也不会相信任何王冠。'],
  ['ignis-strongest', 'ashes', 'ignis', 'No more oaths. From now on, the strongest makes the rules.', '誓言已死。从今以后，谁最强，谁说了算。', .4],
  ['n-jin-split', 'ashes', null, 'And even in Jin, the great banner began to tear.', '就连晋国，那面巨大的旗帜，也开始撕裂了。', .6],
  ['n-age', 'ashes', null, 'And so began the Age of Broken Blocks.', '破碎方块的纪元，就这样开始了。', .8],
  ['n-next', 'ashes', null, 'Next time: The First Hegemon.', '下一集：第一霸主。', .6],
];

/** Draft length of an English line: its words at a storyteller's pace, plus the time its pauses take. */
const estimate = en => { const words = en.split(/\s+/).filter(w => /\w/.test(w)).length, breaks = (en.match(/[,.!?;:]|\.\.\./g) ?? []).length; return Math.max(1.0, words / 2.6 + breaks * .16 + .25); };
const GAP = .45, SCENE_GAP = 1.6, START = 2.0;
// the measured clip lengths, once the lines are voiced (public/cinema-broken1/audio/manifest.json)
let MANIFEST = null;
try {
  if (globalThis.location) { const r = await fetch(`${import.meta.env?.BASE_URL ?? '/'}cinema-broken1/audio/manifest.json`); if (r.ok) MANIFEST = await r.json(); }
  else if (globalThis.process?.versions?.node) { const { readFileSync, existsSync } = await import('node:fs'); const p = 'public/cinema-broken1/audio/manifest.json'; if (existsSync(p)) MANIFEST = JSON.parse(readFileSync(p, 'utf8')); }
} catch { MANIFEST = null; }
export const LINES = [];
let t = START, prevScene = null;
for (const [id, scene, who, en, zh, pause = 0] of SCRIPT) {
  t += (prevScene && prevScene !== scene ? SCENE_GAP : 0) + pause;
  const est = MANIFEST?.[id]?.duration ?? +estimate(en).toFixed(2);
  LINES.push({ id, scene, who: who ?? 'narrator', face: who, zh, en, start: +t.toFixed(2), est, voiced: !!MANIFEST?.[id] });
  t += est + GAP; prevScene = scene;
}
const DURATION = Math.ceil(t + 8);

/** A made-up voice for the draft: syllables at about 4.5 a second, so mouths move in the key frames. */
function draftEnvelope(d, seed) { const n = Math.ceil(d * 48), e = []; for (let i = 0; i < n; i++) { const s = i / 48; e.push(Math.max(0, Math.sin(s * 28.3 + seed) * .5 + .45) * Math.min(1, s * 6, (d - s) * 6)); } return e; }

export const L = id => { const l = LINES.find(x => x.id === id); if (!l) throw new Error('no line ' + id); return l.start; };
export const LEND = id => { const l = LINES.find(x => x.id === id); return l.start + (l.duration ?? l.est); };
const sceneSpan = name => { const ls = LINES.filter(l => l.scene === name); return [ls[0].start, ls.at(-1).start + ls.at(-1).est]; };

/** Chapter cards (top left), English with the Chinese after it. */
const CHAPTERS = [['n-five-a', 'I · The Hallowed Crown  一 · 圣辉王冠'], ['n-beacons', 'II · The Great Beacon  二 · 大烽火台'], ['n-young-king', 'III · The Lady Who Never Laughed  三 · 不笑的美人'],
  ['n-lit', 'IV · The Beacon Joke  四 · 烽火戏诸侯'], ['n-again', 'V · Again, and Again  五 · 一次又一次'], ['n-queen', 'VI · The Door at the Edge of the World  六 · 世界尽头的门'], ['n-ruins', 'VII · Ashes of the Oath  七 · 誓言之烬']];

export const BROKEN_STORY = {
  id: 'broken-blocks-1', title: 'The Age of Broken Blocks', englishTitle: 'EPISODE 1 · ASHES OF THE OATH', tagline: '破碎方块纪元 · 第一集 · 誓言之烬',
  brand: 'BLOCKYLAND PICTURES', duration: DURATION, fps: 30, posterTime: 60,
  english: true, // subtitles: English on top, the Chinese below it (claudeDirector.js)
  lines: LINES,
  draft: !LINES.every(l => l.voiced),
  gestures: true,
  draftManifest: Object.fromEntries(LINES.map((l, i) => [l.id, MANIFEST?.[l.id] ?? { duration: l.est, envelope: draftEnvelope(l.est, i * 1.7) }])),
  labels: CHAPTERS.map(([id, text]) => ({ from: L(id) - 1.2, to: L(id) + 4.5, text })),
  moral: { en: 'Never play with the beacon. Trust, once broken, a thousand emeralds cannot buy back.', zh: '烽火不可戏。信任一旦破碎，千颗绿宝石也买不回来。' },
  lens: { fstop: 2.4 },
  cine: { shafts: { strength: 1.2 } },
  sceneSpan,
};

export const BROKEN_REVIEW_TIMES = [4, L('florin-gift') + 1, L('pell-forty') + 1, L('s-not-funny') + .3, L('n-spread') + 2, L('florin-where') + 1, L('s-laugh') + .5, L('n-walls') + 2].map(t => +t.toFixed(2));
