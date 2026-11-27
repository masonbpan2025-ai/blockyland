// The Age of Broken Blocks · Episode 1 · Ashes of the Oath (Gemini 4 Hydrogen Edition)
// Adapts the Warring States Beacon Fires (烽火戏诸侯) with the Roman-styled Zhou Court,
// the five rival realms (Qin, Chu, Qi, Yan, Jin + Wei/Zhao/Han heirs), and the Sculk-Warden / Wither-Cult threat.
export const SPEAK = 'en';
export const GM_STYLE = 'voice-acting in an epic fantasy animated series made of blocks, like a grand historical drama with sharp political comedy; clear emotions and crisp comic timing.';

export const VOICES = {
  narrator: { voice: 'en-GB-RyanNeural', rate: '-6%', pitch: '-4Hz', gm: 'Charon', gmAge: 'a deep-voiced epic storyteller', persona: 'Narrator: a deep, calm, epic storyteller with a dry smile at the comic moments' },
  emperor: { voice: 'en-US-AndrewNeural', rate: '+4%', pitch: '+2Hz', gm: 'Puck', gmAge: 'a vain, spoiled young Roman-style emperor', persona: 'Emperor Aurelian: a vain, spoiled young emperor; pompous when trying to sound royal, lazy and petulant otherwise, terrified at the end' },
  consort: { voice: 'en-GB-SoniaNeural', rate: '-10%', pitch: '+0Hz', gm: 'Despina', gmAge: 'an icy, aristocratic consort', persona: 'Consort Selene: cool, unimpressed, deadpan; when she finally laughs it bursts out helplessly' },
  vesper: { voice: 'en-GB-ThomasNeural', rate: '-4%', pitch: '+5Hz', gm: 'Algieba', gmAge: 'a pale, oily court chancellor', persona: 'Lord Vesper, the Pale Chancellor: smooth, whispering, calculating schemer with a gold monocle' },
  bram: { voice: 'en-US-GuyNeural', rate: '-6%', pitch: '-8Hz', gm: 'Iapetus', gmAge: 'a grizzled Praetorian commander', persona: 'Commander Bram: honest, steady, battle-scarred legion commander; urgent and heroic' },
  pell: { voice: 'en-GB-RyanNeural', rate: '-2%', pitch: '-6Hz', gm: 'Algenib', gmAge: 'an old beacon keeper', persona: 'Old Pell: warm, gravelly beacon keeper for forty years; comically eager to light it, wise and sad at the end' },
  mordrek: { voice: 'en-GB-ThomasNeural', rate: '-4%', pitch: '-8Hz', gm: 'Rasalgethi', gmAge: 'a wronged, furious elder lord', persona: 'Lord Mordrek: cold, shaking rage as he opens the obsidian door' },
  ignis: { voice: 'en-US-DavisNeural', rate: '-6%', pitch: '-10Hz', gm: 'Alnilam', gmAge: 'a stern pillager warlord', persona: 'Warlord Ignis of the Redstone Legion: clipped, commanding, ruthless militarist' },
  vira: { voice: 'en-GB-LibbyNeural', rate: '-6%', pitch: '-2Hz', gm: 'Kore', gmAge: 'a sly witch spymaster', persona: 'Spymaster Vira of the Bog-Benders: silky, amused, unhurried, menacing when calm' },
  florin: { voice: 'en-US-ChristopherNeural', rate: '+8%', pitch: '+4Hz', gm: 'Fenrir', gmAge: 'a round, flustered merchant prince', persona: 'Lord Florin of the Gilded Maritime: loud, breathless, pompous yet flustered, grumpy when tricked' },
  aaron: { voice: 'en-US-BrianNeural', rate: '-8%', pitch: '-6Hz', gm: 'Orus', gmAge: 'a grim northern vanguard captain', persona: 'Aaron of the Frost-Iron Vigil: laconic, dry, deadpan' },
  george: { voice: 'en-GB-RyanNeural', rate: '-4%', pitch: '-2Hz', gm: 'Schedar', gmAge: 'an exasperated old regent', persona: 'Old George of Jin: proud elder regent constantly exasperated by Tusker-Khan' },
  tusker: { voice: 'en-US-DavisNeural', rate: '+0%', pitch: '-14Hz', gm: 'Zubenelgenubi', gmAge: 'a towering grunting piglin gold-lord', persona: 'Tusker-Khan of Jin: gruff, booming, loves shiny gold, stubborn' },
  vexAhl: { voice: 'en-US-GuyNeural', rate: '-12%', pitch: '-18Hz', gm: 'Enceladus', gmAge: 'an ancient sculk-warden harbinger', persona: 'Vex-Ahl, the Sculk-Warden Harbinger: slow, echoing, resonant, ominous command' },
  herald: { voice: 'en-US-AndrewNeural', rate: '+0%', pitch: '+0Hz', gm: 'Achird', gmAge: 'a formal court herald', persona: 'Citadel herald: ringing, theatrical court announcer' },
  princeIlian: { voice: 'en-GB-RyanNeural', rate: '-2%', pitch: '+3Hz', gm: 'Zephyr', gmAge: 'an earnest, resolute young emperor', persona: 'Young Emperor Ilian: dignified, earnest, young but steadfast under the weight of a broken empire' },
};

export const MOODS = {
  oath: 'an epic opening over a vast blocky empire and a grand marble court; majestic with dry comic beats',
  beacon: 'a high mountain beacon tower; quiet, warm, slightly funny',
  garden: 'a decadent palace courtyard; comic and relaxed',
  scheme: 'a whispered plot beside the throne; sly intrigue then honest anger',
  light: 'night on the beacon peak; tense, luminous, epic',
  realms: 'five realms woken in the dead of night; urgent, epic, with slapstick',
  ride: 'armies thundering through badlands, swamps, seas, and blizzards; heroic',
  prank: 'five armies arrive to find an emperor drinking cocoa; slapstick chaos then icy fury',
  again: 'the trick repeated until only one lord on a pig remains; weary comedy',
  rift: 'a dark obsidian gate opening to sculk-warden horrors; eerie, ominous',
  siege: 'crimson fire on the Citadel walls; desperate, heroic, thunderous',
  fall: 'the ruined beacon peak at night; tragic and quiet',
  ashes: 'dawn over the shattered realm; solemn, grand, foreboding',
};

export const ACT = {
  'n-open': 'Open slowly and grandly, like the first line of an epic chronicle.',
  'ignis-gift': 'Proud and clipped; a tiny dry pause before "Mostly."',
  'florin-gift': 'Grand at first, then straining and squeaky under the heavy chest.',
  'aaron-gift': 'Deadpan; a beat of silence before "It was bigger on Tuesday."',
  'george-ate': 'Exasperated, through his teeth.',
  'tusker-shiny': 'Guilty, muffled grunt, like a child caught.',
  'k-oath': 'Young and theatrical, booming out the imperial decree.',
  'pell-forty': 'Proud, then a comic sigh at "Never lit it once."',
  'pell-shine': 'Brightening up, admiring his own polish.',
  'k-tomorrow': 'Lazy, waving it away.',
  's-not-funny': 'Completely flat, icy, unimpressed.',
  'g-plan': 'Sly, smooth whisper.',
  'g-light': 'Giddy and scheming.',
  'b-no': 'Urgent, honest anger.',
  'k-light': 'Spoiled and imperious.',
  'pell-finally': 'Joyful, then puzzled.',
  'florin-shoe': 'Panicked and breathless.',
  'tusker-you': 'Stubborn bellow.',
  'florin-where': 'Gasping for breath.',
  's-laugh': 'A surprised snort bursting into helpless bright laughter.',
  'ignis-cold': 'Ice-cold fury through clenched teeth.',
  'aaron-snow': 'Flat, exhausted.',
  'vira-remember': 'Quiet, silky menace.',
  'florin-done': 'Grumpy and fed up.',
  'void-take': 'Slow, echoing, resonant command.',
  'k-help': 'Panicked, voice cracking.',
  'b-go': 'Brave shout over battle.',
  'pell-taught': 'Gentle, sad, wise.',
  'k-new-heir': 'Smug, theatrical, flaunting his new favorites in court.',
  'n-king-dies': 'Solemn, tragic, like the tolling of a great bell.',
  'n-small-palace': 'Wry contrast after the grand gold palace.',
  'ilian-summon': 'Young, earnest, trying hard to sound commanding despite a tiny hall.',
  'ignis-strongest': 'Dismissive scoff, then low ruthless ambition—the birth of a warlord.',
};

// [id, scene, who, English, Chinese, pause]
const SCRIPT = [
  // I · The Hallowed Crown
  ['n-open', 'oath', null, 'Before the age of broken blocks, one imperial laurel ruled from a palace of marble and gold: the Hallowed Citadel.', '在方块破碎的纪元之前，一顶帝国桂冠统御着大理石与黄金铸就的宫殿——镐京。', .6],
  ['n-five', 'oath', null, 'Around it stood five great realms.', '王冠之下，屹立着五大王国。', .6],
  // the realms, one by one, after the cold open and the title (the cold open carries the tension; this is the map)
  ['n-five-qin', 'oath', null, 'In the volcanic west, Warlord Ignis and his Redstone Legion.', '西方火山峡谷，是秦国——秦襄公和他的红石军团。', .25],
  ['n-five-chu', 'oath', null, 'In the misty southern marshes, Spymaster Vira and her Bog-Benders.', '南方迷雾沼泽，是楚国——密探首领维拉和她的沼泽术士。', .25],
  ['n-five-qi', 'oath', null, 'On the gilded coast, the Merchant Lords of Qi.', '东方金色海岸，是齐国的商贾领主。', .25],
  ['n-five-yan', 'oath', null, 'On the frozen peaks, the Frost-Iron Vigil.', '北方冰封雪峰，是燕国的霜铁守望。', .25],
  ['n-five-jin', 'oath', null, 'And in the north, the stout citadel of Jin, where villager and piglin stood beneath one banner.', '还有北境巨垒晋国——村民与猪灵共立一面战旗之下。', .25],
  ['n-oath', 'oath', null, 'Each year, the five lords climbed the marble avenue to swear the Beacon Oath.', '每年，五国领主都会踏上大理石大道，立下烽火之誓。', .3],
  ['h-ignis', 'oath', 'herald', 'Warlord Ignis of the Redstone Legion!', '秦国，秦襄公到——', .3],
  ['ignis-gift', 'oath', 'ignis', 'A five-bolt Redstone Crossbow, Majesty. Fireproof. ...Mostly.', '陛下，五连发红石重弩。防火的。……大部分时候。', .4],
  ['h-vira', 'oath', 'herald', 'Spymaster Vira of the Bog-Benders!', '楚国密探首领，维拉到——', .3],
  ['vira-gift', 'oath', 'vira', 'A potion of eternal friendship. My assassin insists you try it.', '一瓶永恒友谊药水。我的刺客强烈建议陛下尝一口。', .4],
  ['h-florin', 'oath', 'herald', 'Lord Florin of the Gilded Maritime!', '齐国，弗罗林领主到——', .6],
  ['florin-gift', 'oath', 'florin', 'Pure coastal gold, Majesty! The finest—oof—my lumbar!', '陛下，纯正海岸黄金！最好的——哎哟——我的老腰！', .4],
  ['aaron-gift', 'oath', 'aaron', 'Ice from the northern summit. ...It was bigger on Tuesday.', '来自北境之巅的寒冰。……星期二的时候还挺大块的。', .6],
  ['george-gift', 'oath', 'george', 'Jin brings a crown of pure gold, forged by our finest smiths—', '晋国献上一顶由我们最好的铁匠锻造的纯金王冠——', .4],
  ['george-ate', 'oath', 'george', 'Tusker. Did you eat the tribute again?!', '獠牙汗！你是不是又把贡品吃了？！', .4],
  ['tusker-shiny', 'oath', 'tusker', '...It was shiny.', '……它亮闪闪的嘛。', .4],
  ['k-oath', 'oath', 'emperor', 'Five banners, one oath! When the Great Beacon burns, you ride to me!', '五面旗帜，一个誓言！大烽火台一燃，你们就要赶来护驾！', .5],

  // II · The Great Beacon
  ['n-beacons', 'beacon', null, 'High above the Citadel stood the Great Beacon, linked by stone towers to every realm.', '镐京城外的骊山之巅，矗立着大烽火台，一座座石塔将它与各国诸侯相连。', 1.2],
  ['pell-forty', 'beacon', 'pell', 'Forty years I\'ve polished this beacon. Forty years! Never lit it once.', '我擦这座烽火台擦了四十年。四十年！一次也没点过。', .5],
  ['pell-shine', 'beacon', 'pell', '...Lovely shine on it, though.', '……不过擦得可真亮。', .6],

  // III · The Lady Who Never Laughed
  ['n-young-king', 'garden', null, 'Then the old emperor passed, and young Aurelian took the laurel. He preferred feasts and toga dances to war.', '后来老王驾崩，年轻的周幽王戴上了桂冠。比起治国，他更爱宴会和长袍舞。', 1.2],
  ['bram-warn', 'garden', 'bram', 'Majesty, horned shadow-raiders on the northern wastes! Glowing blue ribs!', '陛下，北方荒原出现了长角的暗影袭击者！胸口还发着蓝光！', .3],
  ['k-tomorrow', 'garden', 'emperor', 'Mm. Put them on Thursday\'s schedule.', '嗯……排到星期四的日程里吧。', .4],
  ['n-selene', 'garden', null, 'Soon, the cold and stately Consort Selene entered the court. She never laughed.', '不久，冷艳高贵的褒姒来到宫廷。她从未笑过一次。', .8],
  ['n-cast-aside', 'garden', null, 'To win her heart, Aurelian cast out his lawful Queen Maren and disinherited their son, Crown Prince Ilian.', '为了讨好她，幽王竟废黜了申后，又废掉了亲生的太子宜臼。', .6],
  ['k-new-heir', 'garden', 'emperor', 'Selene is Empress now! And our young son Valen shall wear the laurel!', '从今以后，褒姒便是王后！我与她的儿子伯服才是新太子！', .4],
  ['k-thousand', 'garden', 'emperor', 'Still nothing? Fine! A thousand emeralds to whoever makes her laugh!', '还不笑？行！谁能逗她一笑，赏一千颗绿宝石！', .3],
  ['n-montage', 'garden', null, 'The jester tumbled into the fountain. A slime squashed the jester flat. Even the Emperor danced...', '小丑栽进了喷泉；史莱姆把小丑压成了饼；连皇帝自己都跳起了舞……', .5],
  ['s-not-funny', 'garden', 'consort', '...Not funny.', '……不好笑。', 1.2],

  // IV · The Pale Chancellor's Scheme
  ['g-plan', 'scheme', 'vesper', 'Majesty... I have a deliciously theatrical idea.', '陛下……臣有一个极富戏剧性的妙计。', 1.0],
  ['g-light', 'scheme', 'vesper', 'Light the Great Beacon. Five mighty warlords sprinting here in their nightshirts—now THAT is comedy.', '点燃大烽火台。五位威风凛凛的领主穿着睡衣一路狂奔而来——这才是喜剧啊。'],
  ['b-no', 'scheme', 'bram', 'No! The beacon is a sacred oath. Break it once, and it stays broken!', '不行！烽火是神圣的誓言。破一次，就再也补不回来了！', .3],
  ['k-light', 'scheme', 'emperor', 'I am the High Emperor! My beacon, my rules. Light it!', '我是天子！我的烽火，我说了算。点火！', .3],

  // V · The False Flame
  ['n-lit', 'light', null, 'That night, an imperial messenger climbed to the mountain peak.', '那天夜里，一名帝国信使登上了雪山之巅。', 1.0],
  ['pell-finally', 'light', 'pell', 'Light it? Really?! At LAST! ...Wait. Where\'s the enemy?', '点火？真的吗？！终于轮到我了！……等等，敌人在哪儿？'],
  ['n-spread', 'light', null, 'Beam after beam, the false flame leapt from tower to tower across the realm.', '一道接一道，虚假的烽火光柱从高塔传遍了天下。', 1.0],
  ['ignis-rally', 'realms', 'ignis', 'The Citadel calls. Redstone Legion, march!', '镐京在召唤。秦军，出征！', .8],
  ['vira-rally', 'realms', 'vira', 'The beacon. Boats, frogs, daggers. Move.', '烽火亮了。备船，备蛙，拿好匕首。出发。', .5],
  ['florin-shoe', 'realms', 'florin', 'Invasion! My fleet! My ledger! WHERE IS MY OTHER SHOE?!', '敌袭！我的舰队！我的账本！我另一只鞋呢？！', .5],
  ['aaron-rally', 'realms', 'aaron', 'Dire-wolves. Ride through the storm.', '雪狼骑队。迎着暴风雪出发。', .5],
  ['george-ride', 'realms', 'george', 'Jin rides! Tusker, follow me!', '晋国出征！獠牙汗，跟我来！', .5],
  ['tusker-you', 'realms', 'tusker', 'No! YOU follow ME!', '不！你跟我来！', .2],
  ['n-ride', 'ride', null, 'All night five armies thundered across lava, swamp, sea, and blizzard.', '五路大军冒着熔岩、沼泽、怒海与暴雪，狂奔了一整夜。', 2.8],
  ['n-dawn', 'ride', null, 'At dawn, they reached the gates of the Hallowed Citadel—', '黎明时分，他们终于赶到了镐京城下——', 1.8],
  ['florin-where', 'prank', 'florin', 'Where... is the enemy?! We came... to save you!', '敌人在……哪儿？！我们……来救驾了！', .8],
  ['n-nobody', 'prank', null, 'There was no enemy. Only Aurelian and Selene, sipping cocoa on the gatehouse.', '根本没有敌人。只有幽王和褒姒，在城楼上悠闲地喝着热可可。', .6],
  ['k-joke', 'prank', 'emperor', 'Hahaha! Surprise! Thanks for the morning cardio, everyone!', '哈哈哈！惊喜！谢谢大家早晨来跑操！', .3],
  ['n-chaos', 'prank', null, 'Pandemonium broke loose. Wolves chased piglins, a ravager flattened a frog, and Lord Florin tumbled headfirst into the moat!', '城门前彻底乱成一锅粥：雪狼追着猪灵满场跑，劫掠兽一脚踩扁了大青蛙，弗罗林领主一头栽进了护城河！', .4],
  ['s-laugh', 'prank', 'consort', 'Pff... hahahaha!', '噗……哈哈哈哈！', .8],
  ['k-laughed', 'prank', 'emperor', 'She laughed! Chancellor Vesper, pay the thousand emeralds!', '她笑了！虢石父，把那一千颗绿宝石拿来！', .3],
  ['ignis-cold', 'prank', 'ignis', 'He lit the war beacon... for a joke.', '他点燃战火……就为了博她一笑。', .7],
  ['aaron-snow', 'prank', 'aaron', 'Nine days through snow. For a laugh.', '九天风雪。就为了一个笑话。', .4],
  ['vira-remember', 'prank', 'vira', 'I will remember this.', '这笔账，我记下了。', .4],

  // VI · Again, and Again
  ['n-again', 'again', null, 'To hear Selene laugh again, Aurelian lit the beacon a second time, and a third.', '为了再听褒姒笑一声，幽王第二次、第三次点燃了烽火。', 1.0],
  ['n-fewer', 'again', null, 'The second time, half the lords came. The third time... only Florin, riding a pig.', '第二次，只来了一半领主。第三次……只有弗罗林骑着一头小猪赶来。'],
  ['florin-done', 'again', 'florin', 'Another prank?! That\'s it—I\'m going back to bed!', '又是恶作剧？！受够了——我回去睡觉了！', .6],
  ['n-nobody-came', 'again', null, 'After that, when the beacon burned, nobody came at all.', '从那以后，烽火再亮，再也没有人来了。', .8],

  // VII · The Revenge & The Fall
  ['n-queen', 'rift', null, 'Outraged by his daughter\'s disgrace, Queen Maren\'s father Lord Mordrek swore vengeance at the world\'s edge.', '因爱女受辱、外孙被废，申后之父申侯在世界尽头立下复仇之誓。', 1.0],
  ['mordrek-oath', 'rift', 'mordrek', 'You dishonored my house and stole my grandson\'s crown. Now let the dark take yours!', '你羞辱我族、夺我外孙王储之位。现在，让黑暗来收走你的王冠吧！', .3],
  ['n-door', 'rift', null, 'Allying with the outer Shadow Raiders, he unlocked the Obsidian Door—awakening Vex-Ahl\'s host!', '他联合关外犬戎，打开了黑曜石之门——唤醒了犬戎王的大军！', 1.0],
  ['void-take', 'rift', 'vexAhl', 'The surface crowns have grown soft. Take the Citadel!', '地表的王冠已经腐朽。踏平镐京！', .4],
  ['n-walls', 'siege', null, 'Vex-Ahl\'s shadow horde fell upon the walls as Praetorian arrows filled the burning sky.', '犬戎大军扑上城墙，王城禁军的箭雨划破了燃烧的夜空。', 10.0],
  ['k-help', 'siege', 'emperor', 'Light the Great Beacon! Call the five realms! Save me!', '快点大烽火台！叫诸侯来！救我！', 3.0],
  ['pell-anyone', 'siege', 'pell', 'It\'s lit, Majesty... but will anyone come?', '点了，陛下……可是，还会有人来吗？', .8],
  ['ignis-burn', 'realms2', 'ignis', 'Another joke. Let it burn.', '又是玩笑。让它烧吧。', .8],
  ['florin-bed', 'realms2', 'florin', 'Fool me three times... goodnight.', '骗了我三次……晚安吧您。', .7],
  ['aaron-no', 'realms2', 'aaron', '...No.', '……不去。', .8],
  ['george-go', 'realms2', 'george', 'Should Jin ride?', '晋国要出兵吗？', .5],
  ['tusker-decide', 'realms2', 'tusker', 'You decide. You ALWAYS decide.', '你决定。反正总是你决定。', .3],
  ['vira-remembered', 'realms2', 'vira', 'I remembered.', '我可一直记着呢。', .7],
  ['n-no-help', 'siege', null, 'The beacon burned all night. Not a single banner answered.', '烽火烧了一整夜，却没有一面旗帜前来回应。', .8],
  ['b-go', 'siege', 'bram', 'Majesty, run! I\'ll hold the gate!', '陛下快走！我来死守城门！', 9.0],
  ['n-bram-fell', 'siege', null, 'Commander Bram held the shattered gate alone against Vex-Ahl, and fell beneath the arch.', '布拉姆统领独自在碎裂的城门下迎战犬戎王，最终壮烈倒下。', 12.0],
  ['n-peak', 'fall', null, 'Aurelian fled with young Valen to the Great Beacon—whose flame guided Vex-Ahl straight to them.', '幽王带着伯服逃上骊山烽火台——而正是那道光柱，为犬戎王指明了方向。', 2.5],
  ['k-why', 'fall', 'emperor', 'The beacon is lit... why did no one come?', '烽火明明点着了……为什么没有人来？', .6],
  ['pell-taught', 'fall', 'pell', 'Because you taught them not to, Majesty.', '因为是您亲手教会他们，不要来的，陛下。', .5],
  ['n-king-dies', 'fall', null, 'At midnight, Vex-Ahl struck down both Emperor Aurelian and his young heir Valen.', '午夜时分，犬戎王一剑斩落，幽王与伯服双双殒命骊山。', 1.2],

  // VIII · Move East & Ashes of the Oath
  ['n-ruins', 'ashes', null, 'The grand Hallowed Citadel lay in ruins, its marble halls blackened by fire.', '昔日辉煌的镐京化作一片焦土，大理石殿堂惨遭焚毁。', 1.6],
  ['n-ilian-crowned', 'ashes', null, 'Amid the wreckage, Mordrek and the lords of Qin and Jin crowned Maren\'s displaced son, Prince Ilian, as Emperor.', '废墟之上，申侯与秦襄公、晋文侯拥立昔日的废太子宜臼即位，是为周平王。', .8],
  ['n-move-east', 'ashes', null, 'Too close to the raiders in a ruined capital, the young Emperor moved his court far to the east—', '旧都残破且紧邻犬戎，年轻的平王只得放弃镐京，东迁洛邑——', .6],
  ['n-small-palace', 'ashes', null, 'Trading a palace of marble and gold for a cramped timber hall barely worthy of a village mayor.', '告别了大理石与黄金筑就的宏伟皇宫，换来的只是一座简陋局促的木石小殿。', .8],
  ['ilian-summon', 'ashes', 'princeIlian', 'Send the imperial seal! Summon the realms to the new capital!', '传天子诏书！命诸侯前来东都朝见！', .4],
  ['n-no-listen', 'ashes', null, 'The scrolls went out—and not one lord obeyed. Every realm kept its own gold, its own army, and its own law.', '诏书传遍天下——却再无一国听令。各诸侯独揽兵权与财赋，再也不将天子放在眼里。', .8],
  ['ignis-strongest', 'ashes', 'ignis', 'A wooden crown has no teeth. From now on, the strongest makes the rules.', '木头王冠咬不动人。从今以后，谁最强，谁说了算。', .4],
  ['n-age', 'ashes', null, 'And so began the Age of Broken Blocks—when every realm fought to become the First Hegemon.', '破碎方块的春秋时代就此开启——诸侯争霸，谁才是第一霸主？', .7],
];

const estimate = en => {
  const words = en.split(/\s+/).filter(w => /\w/.test(w)).length;
  const breaks = (en.match(/[,.!?;:]|\.\.\./g) ?? []).length;
  return Math.max(1.0, words / 2.6 + breaks * .16 + .25);
};
// The cold open (outputs/broken-blocks/GUIDELINE.md, "Open in medias res"): the film opens on 15 s of the siege at its
// height, picture and sound, then black, then the title and "Before the age of broken blocks...". Everything else starts
// COLD_OPEN seconds later.
export const COLD_OPEN = 15.0;
const GAP = .45, SCENE_GAP = 1.4, START = 2.0 + COLD_OPEN;

let MANIFEST = null;
try {
  if (globalThis.location) {
    const r = await fetch(`${import.meta.env?.BASE_URL ?? '/'}cinema-broken-g4/audio/manifest.json`);
    if (r.ok) MANIFEST = await r.json();
  } else if (globalThis.process?.versions?.node) {
    const { readFileSync, existsSync } = await import('node:fs');
    const p = 'public/cinema-broken-g4/audio/manifest.json';
    if (existsSync(p)) MANIFEST = JSON.parse(readFileSync(p, 'utf8'));
  }
} catch { MANIFEST = null; }

// a long line's subtitle shown part by part, when the voice reaches each part (seconds into the line, from its audio)
const PARTS = {
  'n-open': [[0, 'Before the age of broken blocks, one imperial laurel ruled', '在方块破碎的纪元之前，一顶帝国桂冠'], [6.8, 'from a palace of marble and gold: the Hallowed Citadel.', '统御着大理石与黄金铸就的宫殿——镐京。']],
  'n-young-king': [[0, 'Then the old emperor passed, and young Aurelian took the laurel.', '后来老王驾崩，年轻的周幽王戴上了桂冠。'], [6.0, 'He preferred feasts and toga dances to war.', '比起治国，他更爱宴会和长袍舞。']],
  'n-queen': [[0, "Outraged by his daughter's disgrace,", '因爱女受辱、外孙被废，'], [2.9, "Queen Maren's father Lord Mordrek swore vengeance at the world's edge.", '申后之父申侯在世界尽头立下复仇之誓。']],
  'n-ilian-crowned': [[0, 'Amid the wreckage, Mordrek and the lords of Qin and Jin', '废墟之上，申侯与秦襄公、晋文侯'], [5.3, "crowned Maren's displaced son, Prince Ilian, as Emperor.", '拥立昔日的废太子宜臼即位，是为周平王。']],
  'n-no-listen': [[0, 'The scrolls went out—and not one lord obeyed.', '诏书传遍天下——却再无一国听令。'], [5.0, 'Every realm kept its own gold, its own army, and its own law.', '各诸侯独揽兵权与财赋，再也不将天子放在眼里。']],
  'n-montage': [[0, 'The jester tumbled into the fountain.', '小丑栽进了喷泉；'], [3.3, 'A slime squashed the jester flat.', '史莱姆把小丑压成了饼；'], [6.4, 'Even the Emperor danced...', '连皇帝自己都跳起了舞……']],
  'n-chaos': [[0, 'Pandemonium broke loose.', '城门前彻底乱成一锅粥：'], [3.2, 'Wolves chased piglins, a ravager flattened a frog,', '雪狼追着猪灵满场跑，劫掠兽一脚踩扁了大青蛙，'], [8.0, 'and Lord Florin tumbled headfirst into the moat!', '弗罗林领主一头栽进了护城河！']],
};

export const LINES = [];
let t = START, prevScene = null;
for (const [id, scene, who, en, zh, pause = 0] of SCRIPT) {
  t += (prevScene && prevScene !== scene ? SCENE_GAP : 0) + pause;
  const est = MANIFEST?.[id]?.duration ?? +estimate(en).toFixed(2);
  LINES.push({ id, scene, who: who ?? 'narrator', face: who, zh, en, start: +t.toFixed(2), est, voiced: !!MANIFEST?.[id], ...(PARTS[id] && { parts: PARTS[id].map(([at, en, zh]) => ({ at, en, zh })) }) });
  t += est + GAP;
  prevScene = scene;
}
const DURATION = Math.ceil(t + 8);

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
  ['n-five', 'I · The Hallowed Crown  一 · 天子之冠'],
  ['n-beacons', 'II · The Great Beacon  二 · 大烽火台'],
  ['n-young-king', 'III · The Consort Who Never Laughed  三 · 褒姒不笑'],
  ['g-plan', 'IV · The Pale Chancellor\'s Plan  四 · 虢石父献计'],
  ['n-lit', 'V · The False Flame  五 · 烽火戏诸侯'],
  ['n-again', 'VI · Again, and Again  六 · 一而再，再而三'],
  ['n-queen', 'VII · The Obsidian Door & The Siege  七 · 黑曜石之门与镐京之围'],
  ['n-ruins', 'VIII · Ashes of the Oath  八 · 誓言之烬'],
];

export const BROKEN_STORY_G4 = {
  id: 'broken-blocks-gemini4',
  title: 'The Age of Broken Blocks',
  englishTitle: 'EPISODE 1 · ASHES OF THE OATH',
  tagline: '破碎方块纪元 · 第一集 · 誓言之烬',
  basedOn: 'Based on real history of the Chinese Warring States period · 取材自中国战国时期的真实历史',
  brand: 'BLOCKYLAND PICTURES',
  duration: DURATION,
  fps: 30,
  posterTime: 60,
  english: true,
  lines: LINES,
  draft: !LINES.every(l => l.voiced),
  gestures: true,
  draftManifest: Object.fromEntries(LINES.map((l, i) => [l.id, MANIFEST?.[l.id] ?? { duration: l.est, envelope: draftEnvelope(l.est, i * 1.7) }])),
  // each clip: film time at, the stretch of the film it shows (from, to), subtitles of its line or none. Clips are
  // taken where no narrator speaks: the gate breaking, the Emperor's cry, Vex-Ahl's blow on Bram.
  // each clip: film time at, the stretch of the film it shows (from, to), subtitles of its line or none. In medias res:
  // the gate bursting, the hero archer's arrow into the horde, fire falling from the sky, the Emperor's cry, Vex-Ahl's
  // sweep throwing two guards, Bram's shield shattered and Bram thrown; then black and the title. No narrator speaks in
  // any of them. The siege's times are brokenFilmGemini4.js's (W0, LOOSE, BURST, MEL).
  coldOpen: (() => {
    const W0 = L('n-walls'), LOOSE0 = W0 - 4.8, LOOSE1 = W0 - 2.1, BURST = LEND('n-no-help') + .55 + 4.7, MEL = LEND('b-go') + .2;
    const parts = [
      { from: BURST - .6, to: BURST + 1.6 },
      { from: LOOSE0 - .4, to: LOOSE0 + 1.1 },
      { from: LOOSE1 + .5, to: W0 - .05 },
      { from: L('k-help') - .15, to: LEND('k-help') + .2, subs: true },
      { from: MEL + 5.6, to: MEL + 7.4 },
      { from: MEL + 7.4, to: MEL + 10.6 },
    ];
    let at = 0; const clips = parts.map(p => { const c = { at, ...p }; at += p.to - p.from; return c; });
    if (at > COLD_OPEN - .3) throw new Error(`the cold open's clips run ${at.toFixed(2)} s, more than COLD_OPEN`);
    return { length: COLD_OPEN, clips };
  })(),
  labels: CHAPTERS.map(([id, text]) => ({ from: L(id) - 1.2, to: L(id) + 4.5, text })),
  moral: { en: 'Never play with the beacon. Trust, once broken, a thousand emeralds cannot buy back.', zh: '烽火不可戏。信任一旦破碎，千颗绿宝石也买不回来。' },
  lens: { fstop: 2.4 },
  cine: { shafts: { strength: 1.2 } },
  sceneSpan,
};
