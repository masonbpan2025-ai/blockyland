// The Age of Broken Blocks · Episode 2 · The First Hegemon
// Sequel to brokenStoryGemini4.js — exact returning character voices preserved.
export const SPEAK = 'en';
export const GM_STYLE = 'voice-acting in an epic fantasy animated series made of blocks, like Game of Thrones meets Lord of the Rings with sharp political drama and dry comedy; vivid emotions and crisp timing.';

export const VOICES = {
  // Exact returning Episode 1 voices
  narrator: { voice: 'en-GB-RyanNeural', rate: '-6%', pitch: '-4Hz', gm: 'Charon', gmAge: 'a deep-voiced epic storyteller', persona: 'Narrator: a calm, dry, slightly amused epic chronicler' },
  ilian:    { voice: 'en-GB-RyanNeural', rate: '-2%', pitch: '+3Hz', gm: 'Zephyr', gmAge: 'an earnest, resolute young king', persona: 'Emperor Ilian: earnest young eastern emperor trying to hold a broken realm together' },
  florin:   { voice: 'en-US-ChristopherNeural', rate: '+8%', pitch: '+4Hz', gm: 'Fenrir', gmAge: 'a grumpy, blustering merchant lord', persona: 'Lord Florin: loud, flustered harbor lord gratefully retiring to his villa with fifty chests of emeralds' },
  aaron:    { voice: 'en-US-BrianNeural', rate: '-8%', pitch: '-6Hz', gm: 'Orus', gmAge: 'a rough northern mountain-watch captain', persona: 'Aaron of Yan: laconic, frostbitten northern commander besieged in snow' },
  vira:     { voice: 'en-GB-LibbyNeural', rate: '-6%', pitch: '-2Hz', gm: 'Kore', gmAge: 'a smooth, sly swamp spymaster', persona: 'Spymaster Vira: silky, amused, calculating ruler of the southern swamps' },
  george:   { voice: 'en-GB-RyanNeural', rate: '-4%', pitch: '-2Hz', gm: 'Schedar', gmAge: 'a dry, exasperated old regent', persona: 'Old George of Jin: proud elder regent leading Jin beside Tusker-Khan' },
  tusker:   { voice: 'en-US-DavisNeural', rate: '+0%', pitch: '-14Hz', gm: 'Zubenelgenubi', gmAge: 'a massive, gruff piglin gold-lord', persona: 'Tusker-Khan of Jin: gruff, booming, impatient warlord itching to swing his axe' },
  herald:   { voice: 'en-US-AndrewNeural', rate: '+0%', pitch: '+0Hz', gm: 'Achird', gmAge: 'a ringing imperial herald', persona: 'Royal Herald: formal, ringing ceremonial herald of High Emperor Ilian' },

  // Episode 2 Qi & Rival Leads (first-letter matched)
  xander:   { voice: 'en-US-GuyNeural', rate: '+4%', pitch: '+2Hz', gm: 'Alnilam', gmAge: 'a capricious, tyrannical spoiled duke', persona: 'Duke Xander of Qi: loud, erratic, arrogant ruler who changes laws on a whim' },
  haldor:   { voice: 'en-US-AndrewNeural', rate: '+2%', pitch: '-1Hz', gm: 'Puck', gmAge: 'a bold, vain, big-hearted young duke', persona: 'Duke Haldor: theatrical, quick-tempered, proud of his three-pound gold buckle, yet generous enough to forgive an enemy' },
  galen:    { voice: 'en-GB-ThomasNeural', rate: '-5%', pitch: '-2Hz', gm: 'Rasalgethi', gmAge: 'a calm, razor-sharp scholar chancellor', persona: 'Master Galen: unhurried, deadpan strategist and economist who never blinks under a blade' },
  balin:    { voice: 'en-US-GuyNeural', rate: '-4%', pitch: '-6Hz', gm: 'Iapetus', gmAge: 'a steady, loyal bronze-armored knight', persona: 'Sir Balin: honest, grounded Qi knight and lifelong friend to both Haldor and Galen' },
  sentry:   { voice: 'en-US-EricNeural', rate: '+12%', pitch: '+6Hz', gm: 'Puck', gmAge: 'a jumpy young wall sentry', persona: 'A Yan wall sentry: young, sleepy, then panicking; funny, breathless, voice cracking' },
  chief:    { voice: 'en-US-RogerNeural', rate: '-6%', pitch: '-12Hz', gm: 'Algenib', gmAge: 'a mocking mountain raider chief', persona: 'The Rong raider chief: big, gravelly, laughing, contemptuous of the Zhou court' },
  jasper:   { voice: 'en-GB-ThomasNeural', rate: '+2%', pitch: '+4Hz', gm: 'Algieba', gmAge: 'a stiff, pompous elder prince', persona: 'Prince Jasper: haughty elder heir who expects the crown by seniority and stops for tea too soon' },
};

export const MOODS = {
  east:      'a small eastern timber hall overlooked by proud lords; quiet dignity',
  port:      'Goldport’s sunlit sandstone harbor overflowing with emeralds and sails; brisk comic exit',
  coup:      'a darkened throne hall torn by erratic decrees, midnight escape, and rapid betrayals',
  canyon:    'a dusty red-clay mountain canyon race with sudden action and dry slapstick',
  throne:    'Goldport’s grand coastal throne hall; tense vengeance turning into roaring respect',
  strategy:  'bustling salt pans, blazing iron forges, and Qi’s war-map table at the zenith of debate',
  yan:       'a howling snowy northern siege outside Frost-Iron Keep broken by thundering cavalry',
  westmarch: 'burning plains oak palisades rescued by a dawn charge and raised anew in stone',
  swamp:     'a misty cypress river crossing at Reedford; eight realms in steel halting swamp warships',
  summit:    'Suncrown Bluff’s sunlit alabaster and sandstone terrace beneath twelve snapping banners',
  feast:     'a golden midnight banquet hall; warm triumph shadowed by creeping ambition',
};

export const ACT = {
  'il-seal':    'Quiet, wistful weight over an unanswered seal.',
  'fl-retire':  'Flustered, fast-paced, exasperated comedy before slamming the villa gate shut.',
  'xa-decree':  'Snapping, petulant, erratic tyrant bark.',
  'ba-warn':    'Urgent, low warning between trusted friends before fleeing into night.',
  'ga-flee':    'Calm, swift urgency guiding the elder prince west toward Luvale.',
  'ga-bow':     'Completely calm and unhurried, measuring a shot.',
  'ha-hit':     'Cocky brag cut violently short into a startled yelp.',
  'ha-dying':   'Theatrical fake dying whisper with a comic groan.',
  'ja-tea':     'Pompous, unbothered, savoring premature victory.',
  'ha-jam':     'Spitting out sweet berry jam, roaring with adrenaline.',
  'ha-pickle':  'Furious royal roar waving a snapped arrow and dented buckle.',
  'ba-plea':    'Urgent, dropping to one knee with deep conviction.',
  'ha-why':     'Disbelieving, hot-blooded challenge.',
  'ba-five':    'Steady, proud, counting each virtue clearly.',
  'ga-six':     'Bone-dry deadpan comic timing.',
  'ha-father':  'Bursting into huge, warm, magnanimous laughter.',
  'ha-emperor': 'Ambitious, chest-thumping temptation leaning over a map.',
  'ga-bare':    'Calm, razor-sharp statecraft explanation.',
  'ha-how':     'Impatient frown pressing the strategist for an answer.',
  'ga-honor':   'Inspiring strategic clarity: calm revelation turning the tide.',
  'ha-hat':     'Delighted grin ready for battle.',
  'n-dawn':     'Hushed, wry calm before the storm: a sleepy city under fresh snow.',
  'ys-snow':    'Sleepy mumble turning slowly puzzled; comic beat on the last words.',
  'ys-raid':    'Panicked shriek, voice cracking, louder and higher each word.',
  'ys-wake':    'Breathless, frantic, face-down on the floor, words tumbling out.',
  'aa-boots':   'Groggy confusion to bellowing urgency; comic outrage at the boots.',
  'aa-arms':    'Commanding roar, barefoot and hopping on the snow; dry comic tag at the end.',
  'aa-help':    'Desperate shout across freezing ramparts under arrow fire.',
  'ch-taunt':   'Booming, laughing contempt up at the wall; savours every word.',
  'ba-vanguard':'Fierce battle cry from a galloping knight.',
  'n-foot':     'Rising, rhythmic narration that lands on the drums.',
  'ha-valley':  'Warm, generous warrior honor at the border stone.',
  'ba-charge':  'Thundering battle cry over galloping hooves.',
  'ga-reed':    'Commanding diplomat projection across the misty river.',
  'vi-scoff':   'Silky, amused, dangerous disdain.',
  'tu-axes':    'Loud grumpy growl from an impatient piglin warlord.',
  'ha-loose':   'Commanding roar down the line, the drums behind him.',
  'ha-shields': 'Fierce shout over clashing steel at the breach.',
  'vi-summon':  'Silky menace rising to a sorceress’s shriek.',
  'ga-hold':    'Steely, fast commands under fire.',
  'tu-charge':  'Delighted bellow as he finally gets to fight.',
  'vi-yield':   'Cool, calculating concession masking wounded pride.',
  'he-hegemon': 'Resonant, historic proclamation across the bluff.',
  'ha-five':    'Proud, commanding oath heard by all twelve banners.',
  'ba-buckle':  'Warm grin nudging a friend’s belt.',
  'ga-crack':   'Frail, quiet foreboding whisper in the shadows.',
};

// [id, scene, who, English, Chinese, pause]
const SCRIPT = [
  // I · Empty Seals & Florin’s Retirement
  ['n-east', 'east', null, 'East of the ashes, young Emperor Ilian ruled from a timber hall smaller than a granary. When his imperial messengers rode out, the realms did not even break stride.', '洛邑东迁之后，年少的周天子守着一座比粮仓大不了多少的小殿。天子信使策马而出，诸侯却连脚步都懒得停下。', 1.4],
  ['il-seal', 'east', 'ilian', 'Another imperial decree unanswered... Does anyone still remember the oath?', '又一道天子诏书石沉大海……天下可还有一国守着旧誓？', .4],
  ['fl-retire', 'port', 'florin', 'Fake midnight beacons? Pig-rides in pyjamas?! No thank you! Let Duke Xander keep Goldport’s crown—I am retiring to my villa with fifty chests of emeralds forever!', '半夜戏弄人的假烽火？穿睡衣骑猪狂奔？！免谈！临淄的王冠留给齐襄公吧——本领主带着五十箱绿宝石永远归隐养老去！', .6],

  // II · The Mad Duke, Exile & The Double Coup
  ['n-xander', 'coup', null, 'With Florin retired, erratic Duke Xander plunged Goldport into terror—rewarding knights at sunrise and hauling them to the chopping block by noon.', '弗罗林退隐之后，喜怒无常的齐襄公把临淄搅得人心惶惶——清晨刚赏金封爵，午后便借故下狱斩首。', .8],
  ['xa-decree', 'coup', 'xander', 'Cousin Wylan—your stipend is cut in half! Frontier captains—no relief for you this winter! Now get out!', '公孙无知——你的俸禄削半！边防军官——今冬休想换防回家！全都退下！', .4],
  ['ba-warn', 'coup', 'balin', 'Rewards without rule, promises broken before dark. When a lord scorns his own knights, rebellion is already at the gate. Come, Haldor—we flee south to Jura tonight!', '赏罚无度、失信于臣。君上轻慢臣民，大乱将起矣！小白，快随我南逃莒国避祸！', .4],
  ['ga-flee', 'coup', 'galen', 'And while the palace sleeps, Prince Jasper rides west with me to Luvale. If Qi burns, both princes must live.', '趁夜深宫暗，公子纠也由我管仲护送西奔鲁国。齐乱将作，两位公子皆需留得性命。', .4],
  ['n-coup', 'coup', null, 'Both loyalists saw true. Bitter Lord Wylan joined angry garrison captains to strike Xander down in his palace—only for furious nobles to cut Wylan down months later, leaving Qi with no ruler at all.', '鲍叔牙与管仲所料分毫不差。怀恨的公孙无知联合边将刺杀齐襄公篡位——可仅数月，众叛亲离的公孙无知又被齐国贵族乱刃斩杀，临淄就此陷入无君空位。', .6],

  // III · The Arrow & the Golden Buckle
  ['n-race', 'canyon', null, 'With Qi’s throne empty, Luvale marched an army behind Prince Jasper—while Haldor and Sir Balin spurred hard from Jura to reach Goldport first.', '齐国无君，鲁国立刻出兵护送公子纠夺位；而公子小白与鲍叔牙也从莒国日夜狂飙，抢先冲向临淄！', .8],
  ['ga-bow', 'canyon', 'galen', 'Prince Jasper, if Haldor enters Goldport first, our march ends tonight. Hold still—let me borrow a bow.', '公子纠，若让小白先入城门，今夜大局便定。且停步——借弓一用。', .4],
  ['ha-hit', 'canyon', 'haldor', 'Haha! Eat dust, cousin! Nobody catches the fastest rider in—URK!', '哈哈！吃土吧兄长！天下没人追得上我……呃啊！', 2.8],
  ['n-buckle', 'canyon', null, 'Only nobody noticed Haldor’s absurdly oversized, three-pound solid-gold belt buckle.', '可谁也没料到，小白腰上系着重达三斤的纯金大带钩。', .3],
  ['ha-dying', 'canyon', 'haldor', 'Tell... Jura... I’m leaving... my boots... blaaagh...', '告诉莒国……我的战靴……谁也不给……呃啊……', .3],
  ['ja-tea', 'canyon', 'jasper', 'Dead as a dried cod! Steep the tea, Galen—why sprint to an empty seat that is already ours?', '死得像条咸鱼干！管仲，扎营煮茶吧——君位已是囊中之物，急什么？', .3],
  ['ha-jam', 'canyon', 'haldor', 'Ptooey! Berry jam! Ride, Balin, RIDE!', '呸！甜莓果酱！鲍叔，飙马——冲回临淄！', .3],

  // IV · The Buckle Grudge & "Father Galen"
  ['n-throne', 'throne', null, 'Crowned Duke Haldor smashed Luvale’s escort at the border—and dragged Master Galen before his gilded dais in iron chains.', '继位成为齐桓公的小白击退鲁军——将俘获的管仲戴上铁链，押至金殿阶前。', 4.0],
  ['ha-pickle', 'throne', 'haldor', 'Fetch a cauldron of sea brine! You shot straight for my heart, scholar—give me one reason I shouldn’t pickle you alive tonight!', '抬海盐锅来！书生，你那一箭险些要了寡人的命——给我一个今晚不把你下锅腌成咸菜的理由！', .4],
  ['ba-plea', 'throne', 'balin', 'Stay your hand, my lord! If you only wish to guard Goldport, I am enough. If you mean to command all realms under heaven, you need Master Galen!', '君上万万不可！若只求守住临淄，臣一人足矣；可若想号令天下诸侯，非管仲不可！', .4],
  ['ha-why', 'throne', 'haldor', 'He shot ME, Balin! Why are you begging for your enemy?!', '他射的是寡人，鲍叔！你替一个刺客求什么情？！', .3],
  ['ba-five', 'throne', 'balin', 'He has been my closest friend for twenty years. He served his prince faithfully—and he beats me in five ways: treasuries, towns, armies, allies, and bearing shame without breaking!', '他是臣二十年的挚友！各为其主、忠于旧君——论聚财、抚民、治军、结盟、忍辱负重，臣五事皆不如管仲！', .3],
  ['ga-six', 'throne', 'galen', 'Six, actually. If we count archery—though your buckle cheated.', '其实是六点。如果算上箭法的话——虽然您那块金带钩有点犯规。', .3],
  ['ha-father', 'throne', 'haldor', 'Hahaha! Smash the chains! From today you are my Prime Minister—my Father Galen!', '哈哈哈！砸开铁链！从今往后，你不是囚徒——你是寡人的国相，齐国的仲父！', .4],

  // V · Salt, Iron & "Honor the Emperor"
  ['n-salt', 'strategy', null, 'Under Master Galen, Qi cut farm taxes in half, turned coastal salt and mountain iron into crown monopolies, and drilled every village as citizen-soldiers. Soon Goldport overflowed with gold and steel.', '在管仲主持下，齐国减半田税，官山海、设盐铁官营，并寓兵于农、乡野练阵。不久，临淄仓廪充实、甲兵强盛。', 1.0],
  ['ha-emperor', 'strategy', 'haldor', 'Gold chests stacked to the ceiling, ten thousand trained shields... Father Galen, why bow to weak Emperor Ilian in his wooden shack? Why don’t WE claim the Imperial Crown?!', '黄金堆到房梁，精兵上万……仲父，洛邑周天子守着破木殿，我们何不直接自己称王称帝，号令天下？！', .4],
  ['ga-bare', 'strategy', 'galen', 'Because a bare crown breeds knives, my lord. Emperor Ilian has no armies—yet every proud lord in Jin, Qin, and Chu still reveres his title. Seize the Emperor’s name, and every realm unites out of fear to crush us!', '因为孤悬的帝冠只会招来四方刀剑，君上。周天子虽弱，天下共主的名分仍在——强行夺位，晋、秦、楚必然畏惧联手先灭齐国！', .4],
  ['ha-how', 'strategy', 'haldor', 'Then what good are ten thousand shields if we can’t lead the realms?', '那空有万面铁盾，又如何号令天下诸侯？', .3],
  ['ga-honor', 'strategy', 'galen', 'Honor the Emperor, and Repel the Raiders. Uphold Ilian’s royal authority in name—then ride to rescue any realm torn by invaders. When the lords owe us their walls and trust our banner, you lead them as Hegemon without firing a single jealous war!', '尊王攘夷。名义上尊奉周天子、维护周室权威——实则率军替中原诸侯抵御外敌。当诸侯感念救命之恩、信服齐旗之时，您便是天子承认的天下霸主！', .4],
  ['ha-hat', 'strategy', 'haldor', 'Hah! Ilian keeps the heavy hat, and we swing the shield! Let’s find an invader!', '哈哈！周天子留着沉重冕冠，咱们来挥动大盾！走，找外敌立威去！', .3],

  // VI · Fire on Two Frontiers: Yan & Westmarch
  ['n-dawn', 'yan', null, 'Winter dawn at Yan. Fresh snow on the walls, one sentry on his rounds—and the whole city still asleep.', '燕国的冬日清晨。城头积着新雪，一名哨兵正在巡城——全城仍在酣睡。', .8],
  ['ys-snow', 'yan', 'sentry', 'Snow… snow… more snow. Hm. Since when does snow run?', '雪……雪……还是雪。嗯？雪什么时候会跑了？', 2.2],
  ['ys-raid', 'yan', 'sentry', 'Raiders! Mountain Raiders—hundreds of them! General! GENERAL!', '山戎！山戎来了——好几百个！将军！将军——！', .5],
  ['ys-wake', 'yan', 'sentry', 'General, wake up! The mountain is coming down on us—with axes!', '将军，快醒醒！整座山都压过来了——还拿着斧头！', 2.8],
  ['aa-boots', 'yan', 'aaron', 'Wha—raiders? Before breakfast?! My helmet—my bow—where are my boots?! No time—sound the horn!', '什……山戎？早饭都没吃！我的头盔——我的弓——我的靴子呢？！来不及了——吹号！', 1.6],
  ['aa-arms', 'yan', 'aaron', 'Every man to the wall! Crossbows up, swords to the ladders—and somebody find my boots!', '全军上城！弩手就位，刀手守云梯——还有，谁去把我的靴子找来！', 2.6],
  ['aa-help', 'yan', 'aaron', 'Mountain Raiders are battering the north gate! East-Hollow sent a prayer scroll—is anyone marching?!', '山戎正在猛攻北门！周室只寄来一道空口祈福——到底还有没有人发兵救援？！', 3.0],
  ['ch-taunt', 'yan', 'chief', 'Marching? Ha! Nobody listens to your Emperor anymore, little captain. Let him beg every realm under heaven—not one will come!', '发兵？哈！如今谁还听你们天子的话，小将军？就让他去求遍天下诸侯——没有一个会来！', 3.4],
  ['aa-wall', 'yan', 'aaron', 'The east wall is breaking! Swords to the ladders—and hold that gate!', '东墙要破了！刀手守住云梯口——死守城门！', 2.0],
  ['n-march', 'yan', null, 'North marched the Hegemon’s host—war drums from dawn to dusk, and two thousand Wuzhong horsemen riding at its flanks.', '霸主大军浩荡北上——战鼓从黎明擂到黄昏，无终国两千骑兵护卫两翼。', 2.5],
  ['n-riders', 'yan', null, 'The raider chief sent his mountain horsemen out to meet them. On the open snow, horse met horse, and bow met bow.', '山戎首领派出山地骑兵迎击。空旷的雪原上，马对马，弓对弓。', 1.0],
  ['ba-vanguard', 'yan', 'balin', 'Riders—to the wall! Hit them in the back before they climb!', '骑兵——直扑城下！趁他们还没爬上去，从背后杀过去！', 5.9], // after the duel on the snow (brokenFilmEp2.js DD0): the order at the top of the rear
  ['n-foot', 'yan', null, 'Behind the riders came the drums, and behind the drums the Qi foot—rank on rank across the snow.', '骑兵之后是鼓声，鼓声之后是齐国步卒——一排接一排，踏雪而来。', 3.2],
  ['ha-loose', 'yan', 'haldor', 'Archers—loose! When the drums double, cavalry—charge!', '弓手——放箭！鼓声一紧，骑兵——冲锋！', 0.5],
  ['ha-squads', 'yan', 'haldor', 'Squads of five! Shields together, swords up—drive through them and break them apart. Charge!', '五人一伍！盾连盾，举刀——杀穿他们，把他们冲散。冲锋！', 3.0],
  ['aa-gate', 'yan', 'aaron', 'Now! Open the gate—men of Yan, strike their flank!', '就是现在！打开城门——燕国儿郎，杀他们的侧翼！', 8.45],
  ['n-yan', 'yan', null, 'Qi answered under the Emperor’s crimson standard. On the frozen slopes of Yan, Haldor and Sir Balin shattered the raider siege and drove deep into their mountain strongholds!', '齐军高举天子红旗万里北援！风雪山谷间，齐桓公与鲍叔牙铁骑冲阵斩旗，一举击溃山戎并踏平其诸部巢穴！', 0],
  ['ha-valley', 'yan', 'haldor', 'You walked me past your frontier stone to see me off, Aaron—an ally’s foot shouldn’t keep another’s soil. Take this border valley back!', '燕君，你送寡人送过了国界石——齐国出兵只为安邦，不夺盟友一寸土地。这片燕君所到之境，割归燕国！', 6.0],
  ['n-westmarch', 'westmarch', null, 'Barely had the snow melted when the ferocious Dire Horde swept across the plains, burning Xylar and smashing Westmarch’s cities into rubble!', '冰雪未消，凶悍的狄人大军又席卷中原，攻破邢国，踏碎卫国城池！', .6],
  ['n-breach', 'westmarch', null, 'The horde smashed through Westmarch’s wall, and its people ran from the burning streets.', '狄人攻破卫国城墙，百姓从燃烧的街巷中奔逃。', .3],
  ['ba-charge', 'westmarch', 'balin', 'Charge! Raise the Hegemon’s anchor! Save Westmarch!', '杀！高举齐旗！救下卫国！', .6],
  ['ha-shields', 'westmarch', 'haldor', 'Shield wall! Swords ready! Drive them back through the breach!', '盾墙！举刀向前！把他们从缺口赶出去！', 6],
  ['n-rebuild', 'westmarch', null, 'Haldor didn’t just win the battle—he sent Qi timber, grain, and masons to rebuild Westmarch’s shattered capital. Across every court, kings whispered: Qi fights not to devour neighbors—but to save them.', '齐桓公不仅退敌——更调拨齐国木石、粮草与工匠，帮卫国迁都楚丘、与邢国重整家园。天下诸侯震动：齐国出兵，非吞并也，实乃存亡继绝！', 19.0],

  // VII · Eight Banners at Reedford: Checking Chu
  ['n-coalition', 'swamp', null, 'Now only the roaring southern powerhouse of Chu defied the northern league. Master Galen forged an unstoppable eight-realm coalition—Qi, Luvale, Jin, Westmarch, Song, and river lords—and marched straight to Reedford!', '至此，唯有南方强国楚国傲然不服。管仲亲组八国联军——齐、鲁、宋、陈、卫、郑、许、曹战旗蔽日，浩荡南下陈兵召陵！', .8],
  ['ga-reed', 'swamp', 'galen', 'Spymaster Vira! We bring eight realms under Emperor Ilian’s decree! Why has Chu withheld its sacred tribute reeds from the imperial temple?!', '楚国使者！我等奉周天子圣谕集结八国之师！试问楚国为何多年拒不向周王室进贡祭祀包茅？！', .4],
  ['vi-scoff', 'swamp', 'vira', 'Hmph. The eastern Emperor hides in a timber shed while Qi plays policeman? Tell Haldor Chu’s swamps swallow armies taller than his!', '呵。周天子龟缩木殿，倒轮到齐国替他充大管家？告诉齐桓公，楚境沼泽吞过的大军比你们多十倍！', .4],
  ['tu-axes', 'swamp', 'tusker', 'Just say the word, scholar—me and five hundred Jin axes are itching to split boats!', '管仲先生，你一句话——俺跟五百晋国战斧早就手痒想劈船了！', .3],
  ['vi-summon', 'swamp', 'vira', 'Then come and split them! Rise, children of the bog—show them the swamp’s teeth!', '那就来劈吧！沼泽的孩子们，起来——让他们尝尝泽国的獠牙！', .3],
  ['n-bogwar2', 'swamp', null, 'The marsh boiled. Giant frogs and horned ravagers bellowed from the reeds, Chu’s bog-warriors charged the bank, and the witches hurled fire and lightning into the northern ranks.', '沼泽翻腾。巨蛙与角兽在芦苇中咆哮，楚国泽兵冲上河岸，泽巫向北方军阵掷下火球与雷电。', 2],
  ['ga-hold2', 'swamp', 'galen', 'Shields locked! Archers—the witches! Swords—meet them at the bank!', '盾阵锁紧！弓手——射泽巫！刀斧手——岸边迎敌！', 6],
  ['tu-charge', 'swamp', 'tusker', 'FINALLY! Split them like firewood!', '终于！把它们当柴劈了！', .5],
  ['n-turn2', 'swamp', null, 'Eight realms held. The bog-warriors broke and fled to their boats, and the witches’ fire hissed out in the rain.', '八国军阵岿然不动。楚国泽兵溃退，争相登船逃命，泽巫的火焰也在雨中嘶嘶熄灭。', 12],
  ['n-ironwall', 'swamp', null, 'Vira looked from her lone river fleet to eight united realms standing like an iron cliff—and knew a battle against the world could not be won.', '楚军望向对岸连绵数里的八国钢铁雄师，深知硬拼绝无胜算。', .5],
  ['vi-yield', 'swamp', 'vira', 'Clever little merchant... Fine. Chu will keep the river border and send your Emperor his precious reeds. Sign the parchment.', '好个精明的商贾……也罢。楚国愿退兵守境，并照旧向周天子进贡包茅。签盟约吧。', .3],

  // VIII · Summit of Suncrown Bluff & Feast Shadows
  ['n-bluff', 'summit', null, 'At last came the Summit of Suncrown Bluff. With thriving trade, invincible legions, loyal allies saved from ruin, and mighty Chu checked, Duke Haldor had assembled the realms nine times and restored order to the world.', '终于迎来葵丘大盟。财赋丰盈、甲兵强盛、北救燕邢卫、南遏强楚——齐桓公“九合诸侯，一匡天下”，霸业登顶！', 1.0],
  ['he-hegemon', 'summit', 'herald', 'By decree of High Emperor Ilian: Duke Haldor of Qi is awarded the Imperial Sacred Sacrifice—and named First Hegemon of the Realms!', '周天子有诏：赐齐桓公文武胙肉——加礼册封为天下霸主！', .4],
  ['ha-five', 'summit', 'haldor', 'Swear our five covenant laws: feed the hungry, guard the weak, never dam a neighbor’s river, never starve a grain road, and keep faith!', '会盟五约：赈灾恤邻、尊老怀幼、毋曲防、毋遏籴、守信立誓！', .4],
  ['ba-buckle', 'summit', 'balin', 'And to think that three-pound belt buckle started it all!', '真想不到，当初全靠那块三斤重的金带钩开了局！', .3],
  ['n-feast', 'feast', null, 'Yet atop the highest summit, victories fade into comfort. As Duke Haldor feasted longer every night, aging Master Galen caught three overly eager shadows edging closer to the throne: Chef Yorick, Chamberlain Slythe, and Envoy Kaelen.', '然而巅峰之上，安逸悄然滋生。当齐桓公渐沉盛宴，日渐衰老的管仲却在灯影角落看见三个殷勤过头的身影一步步逼近王座：易牙、竖刁与开方。', 1.0],
  ['ga-crack', 'feast', 'galen', 'A crown forged in trust shines like gold... until the wrong hands polish it.', '以信铸就的王冠耀若黄金……直到被别有用心之手擦拭。', .4],
  ['n-next', 'feast', null, 'Next time: Cracks in the Gold.', '下一集：黄金裂痕。', .6],
];

const estimate = en => {
  const words = en.split(/\s+/).filter(w => /\w/.test(w)).length;
  const breaks = (en.match(/[,.!?;:]|\.\.\./g) ?? []).length;
  return Math.max(1.2, words / 2.6 + breaks * .16 + .25);
};
// The cold open (outputs/broken-blocks/GUIDELINE.md, "Open in medias res"): 15 s of the episode's peak before the title
// (the episode opened on the title over the Emperor's hall: critic R3-05). Everything after it starts COLD_OPEN later:
// a time read in absolute seconds before 2026-11-25 (a review timestamp, a debug range) is read COLD_OPEN seconds later.
export const COLD_OPEN = 15.0;
const GAP = .45, SCENE_GAP = 1.4, START = 2.0 + COLD_OPEN;

let MANIFEST = null;
try {
  if (globalThis.location) {
    const r = await fetch(`${import.meta.env?.BASE_URL ?? '/'}cinema-broken-ep2/audio/manifest.json`);
    if (r.ok) MANIFEST = await r.json();
  } else if (globalThis.process?.versions?.node) {
    const { readFileSync, existsSync } = await import('node:fs');
    const p = 'public/cinema-broken-ep2/audio/manifest.json';
    if (existsSync(p)) MANIFEST = JSON.parse(readFileSync(p, 'utf8'));
  }
} catch { MANIFEST = null; }

const PARTS = {
  'n-east':      [[0, 'East of the ashes, young Emperor Ilian ruled from a timber hall smaller than a granary.', '洛邑东迁之后，年少的周天子守着一座比粮仓大不了多少的小殿。'], [5.2, 'When his imperial messengers rode out, the realms did not even break stride.', '天子信使策马而出，诸侯却连脚步都懒得停下。']],
  'n-xander':    [[0, 'With Florin retired, erratic Duke Xander plunged Goldport into terror—', '弗罗林退隐之后，喜怒无常的齐襄公把临淄搅得人心惶惶——'], [4.2, 'rewarding knights at sunrise and hauling them to the chopping block by noon.', '清晨刚赏金封爵，午后便借故下狱斩首。']],
  'n-coup':      [[0, 'Both loyalists saw true. Bitter Lord Wylan joined angry garrison captains to strike Xander down in his palace—', '鲍叔牙与管仲所料分毫不差。怀恨的公孙无知联合边将刺杀齐襄公篡位——'], [5.8, 'only for furious nobles to cut Wylan down months later, leaving Qi with no ruler at all.', '可仅数月，众叛亲离的公孙无知又被齐国贵族乱刃斩杀，临淄就此陷入无君空位。']],
  'n-race':      [[0, 'With Qi’s throne empty, Luvale marched an army behind Prince Jasper—', '齐国无君，鲁国立刻出兵护送公子纠夺位；'], [4.0, 'while Haldor and Sir Balin spurred hard from Jura to reach Goldport first.', '而公子小白与鲍叔牙也从莒国日夜狂飙，抢先冲向临淄！']],
  'ba-five':     [[0, 'He has been my closest friend for twenty years. He served his prince faithfully—', '他是臣二十年的挚友！各为其主、忠于旧君——'], [4.2, 'and he beats me in five ways: treasuries, towns, armies, allies, and bearing shame without breaking!', '论聚财、抚民、治军、结盟、忍辱负重，臣五事皆不如管仲！']],
  'n-salt':      [[0, 'Under Master Galen, Qi cut farm taxes in half and turned salt and iron into crown monopolies,', '在管仲主持下，齐国减半田税，官山海、设盐铁官营，'], [5.0, 'and drilled every village as citizen-soldiers. Soon Goldport overflowed with gold and steel.', '并寓兵于农、乡野练阵。不久，临淄仓廪充实、甲兵强盛。']],
  'ha-emperor':  [[0, 'Gold chests stacked to the ceiling, ten thousand trained shields...', '黄金堆到房梁，精兵上万……'], [3.8, 'Father Galen, why bow to weak Emperor Ilian in his wooden shack? Why don’t WE claim the Imperial Crown?!', '仲父，洛邑周天子守着破木殿，我们何不直接自己称王称帝，号令天下？！']],
  'ga-bare':     [[0, 'Because a bare crown breeds knives, my lord. Emperor Ilian has no armies—yet every lord still reveres his title.', '因为孤悬的帝冠只会招来四方刀剑，君上。周天子虽弱，天下共主的名分仍在——'], [6.4, 'Seize the Emperor’s name, and every realm unites out of fear to crush us!', '强行夺位，晋、秦、楚必然畏惧联手先灭齐国！']],
  'ga-honor':    [[0, 'Honor the Emperor, and Repel the Raiders. Uphold Ilian’s royal authority in name—then ride to rescue allies.', '尊王攘夷。名义上尊奉周天子、维护周室权威——实则率军替中原诸侯抵御外敌。'], [6.4, 'When the lords owe us their walls and trust our banner, you lead them as Hegemon without a single jealous war!', '当诸侯感念救命之恩、信服齐旗之时，您便是天子承认的天下霸主！']],
  'n-yan':       [[0, 'Qi answered under the Emperor’s crimson standard.', '齐军高举天子红旗万里北援！'], [3.2, 'On the frozen slopes of Yan, Haldor and Sir Balin shattered the raider siege and drove deep into their mountain strongholds!', '风雪山谷间，齐桓公与鲍叔牙铁骑冲阵斩旗，一举击溃山戎并踏平其诸部巢穴！']],
  'n-westmarch': [[0, 'Barely had the snow melted when the ferocious Dire Horde swept across the plains,', '冰雪未消，凶悍的狄人大军又席卷中原，'], [4.2, 'burning Xylar and smashing Westmarch’s cities into rubble!', '攻破邢国，踏碎卫国城池！']],
  'n-rebuild':   [[0, 'Haldor didn’t just win the battle—he sent Qi timber, grain, and masons to rebuild Westmarch’s shattered capital.', '齐桓公不仅退敌——更调拨齐国木石、粮草与工匠，帮卫国迁都楚丘、与邢国重整家园。'], [6.2, 'Across every court, kings whispered: Qi fights not to devour neighbors—but to save them.', '天下诸侯震动：齐国出兵，非吞并也，实乃存亡继绝！']],
  'n-coalition': [[0, 'Now only the roaring southern powerhouse of Chu defied the northern league.', '至此，唯有南方强国楚国傲然不服。'], [4.2, 'Master Galen forged an unstoppable eight-realm coalition—and marched straight to Reedford!', '管仲亲组八国联军，战旗蔽日，浩荡南下陈兵召陵！']],
  'n-bluff':     [[0, 'At last came the Summit of Suncrown Bluff. With trade thriving, allies saved, and Chu checked,', '终于迎来葵丘大盟。财赋丰盈、北救燕邢卫、南遏强楚——'], [5.5, 'Duke Haldor had assembled the realms nine times and restored order to the world.', '齐桓公“九合诸侯，一匡天下”，霸业登顶！']],
  'n-feast':     [[0, 'Yet atop the highest summit, victories fade into comfort. As Haldor feasted longer every night,', '然而巅峰之上，安逸悄然滋生。当齐桓公渐沉盛宴，'], [5.4, 'aging Master Galen caught three shadows edging closer: Chef Yorick, Chamberlain Slythe, and Envoy Kaelen.', '日渐衰老的管仲却看见三个身影一步步逼近王座：易牙、竖刁与开方。']],
};

// A subtitle line holds about 100 characters on screen (check-film-story: 1200 px). A longer part is cut at its
// clause marks into pieces timed by their share of the words; the Chinese is cut at its own marks in the same shares.
const MAXC = 96;
function splitText(text, n, marks) {
  if (n <= 1) return [text];
  const cuts = [];
  for (let i = 0; i < text.length - 1; i++) if (marks.includes(text[i]) && (text[i + 1] === ' ' || !/[a-z]/i.test(text[i]))) cuts.push(i + 1);
  const out = []; let from = 0;
  for (let k = 1; k < n; k++) {
    const want = text.length * k / n;
    const c = cuts.filter(c => c > from + 8).sort((x, y) => Math.abs(x - want) - Math.abs(y - want))[0] ?? (text.lastIndexOf(' ', Math.round(want)) > from ? text.lastIndexOf(' ', Math.round(want)) : Math.round(want));
    out.push(text.slice(from, c).trim()); from = c;
  }
  out.push(text.slice(from).trim());
  return out;
}
function fitParts(parts, dur) {
  const ends = parts.map((p, i) => parts[i + 1]?.[0] ?? dur);
  const out = [];
  parts.forEach(([at, en, zh], i) => {
    const n = Math.ceil(en.length / MAXC);
    if (n <= 1) { out.push([at, en, zh]); return; }
    const ens = splitText(en, n, '.,;:!?—'), zhs = splitText(zh, ens.length, '，。！？；：—'), span = ends[i] - at;
    let acc = 0;
    ens.forEach((e, k) => { out.push([+(at + span * acc / en.length).toFixed(2), e, zhs[k] ?? '']); acc += e.length + 1; });
  });
  return out.length > 1 ? out : null;
}

export const LINES = [];
let t = START, prevScene = null;
for (const [id, scene, who, en, zh, pause = 0] of SCRIPT) {
  t += (prevScene && prevScene !== scene ? SCENE_GAP : 0) + pause;
  const est = MANIFEST?.[id]?.duration ?? +estimate(en).toFixed(2);
  LINES.push({
    id, scene, who: who ?? 'narrator', face: who, zh, en,
    start: +t.toFixed(2), est, voiced: !!MANIFEST?.[id],
    ...(fitParts(PARTS[id] ?? [[0, en, zh]], est) && { parts: fitParts(PARTS[id] ?? [[0, en, zh]], est).map(([at, en2, zh2]) => ({ at, en: en2, zh: zh2 })) }),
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
  ['n-east',      'I · Empty Seals & Florin’s Retirement  一 · 周室东迁与老领主归隐'],
  ['n-xander',    'II · The Mad Duke & The Double Coup  二 · 齐襄乱政与双贤扶主避祸'],
  ['n-race',      'III · The Arrow & the Golden Buckle  三 · 争位飙马与管仲射钩'],
  ['n-throne',    'IV · The Buckle Grudge & Father Galen  四 · 射钩之仇与仲父管仲'],
  ['n-salt',      'V · Salt, Iron & Honor the Emperor  五 · 官山海与尊王攘夷'],
  ['aa-help',     'VI · Fire on Two Frontiers: Yan & Westmarch  六 · 北援燕雪与救邢存卫'],
  ['n-coalition', 'VII · Eight Banners at Reedford  七 · 八国伐楚与召陵之盟'],
  ['n-bluff',     'VIII · Suncrown Bluff & Feast Shadows  八 · 葵丘会盟与盛宴暗影'],
];

export const BROKEN_STORY_EP2 = {
  id: 'broken-blocks-2',
  title: 'The Age of Broken Blocks',
  englishTitle: 'EPISODE 2 · THE FIRST HEGEMON',
  tagline: '破碎方块纪元 · 第二集 · 第一霸主',
  brand: 'BLOCKYLAND PICTURES · EPISODE 2',
  duration: DURATION,
  fps: 30,
  posterTime: 90 + COLD_OPEN,
  english: true,
  lines: LINES,
  draft: !LINES.every(l => l.voiced),
  gestures: true,
  draftManifest: Object.fromEntries(LINES.map((l, i) => [l.id, MANIFEST?.[l.id] ?? { duration: l.est, envelope: draftEnvelope(l.est, i * 1.7) }])),
  // each clip: film time at, the stretch of the film it shows (from, to), subtitles of its line or none. Taken where no
  // narrator speaks; one short cry (Balin's) with its words. The film's times are brokenFilmEp2.js's: SHOT_HIT =
  // X('ha-hit', 5.62), YI = XE('ha-squads', 2.6), WJ = XE('ba-charge', .25).
  coldOpen: (() => {
    const HIT = L('ha-hit') + 5.62, YI = LEND('ha-squads') + 2.6, WJ = LEND('ba-charge') + .25, JIN = LEND('tu-charge');
    const parts = [
      { from: HIT - .5, to: HIT + 1.0 },                                     // the arrow strikes the golden buckle
      { from: YI + 1.2, to: YI + 3.6 },                                      // Haldor leaps into the Rong chief
      { from: WJ + .1, to: WJ + 2.0 },                                       // the horse hits the breach at Westmarch
      { from: JIN + 1.0, to: JIN + 3.0 },                                    // the Jin axes go in at Reedford
      { from: L('ba-charge') - .1, to: LEND('ba-charge') + .2, subs: true }, // "Charge! Raise the Hegemon's anchor!"
    ];
    let at = 0; const clips = parts.map(p => { const c = { at, ...p }; at += p.to - p.from; return c; });
    if (at > COLD_OPEN - .3) throw new Error(`the cold open's clips run ${at.toFixed(2)} s, more than COLD_OPEN`);
    return { length: COLD_OPEN, clips };
  })(),
  labels: CHAPTERS.map(([id, text]) => ({ from: L(id) - .3, to: L(id) + 4.5, text })), // after the cut to the chapter's first shot (1.2 s before, it showed over the last scene: critic R1-43)
  moral: { en: 'Greatness comes not from seizing an empty crown by force, but from standing for order, saving allies in fire, and never forgetting who guards your gate.', zh: '霸业之成，不在强夺虚名，而在尊礼守信、救急扶危、亦莫忘谁为你守门。' },
  lens: { fstop: 2.4 },
  cine: { shafts: { strength: 1.2 } },
  sceneSpan,
};
