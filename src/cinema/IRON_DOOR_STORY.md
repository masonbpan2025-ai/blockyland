# 309暗室续集：铁门大冒险 · Room 309: The Iron Door

**For review: the script and key frames.** The film is spoken in Chinese, with Chinese subtitles above English ones.
All 111 lines are voiced in Mandarin (OpenAI, acted); with them the film runs 11:47.

The key frames are real frames of the film, rendered by the cinematic renderer: soft shadows, depth of field, ambient
occlusion, bloom, light shafts, and block surfaces with normal and metal maps. The film runs as a draft on estimated
line lengths, and the mouths move to a made-up syllable rhythm until the voices exist.
- Render the key frames: `node film/scripts/film-keyframes.mjs iron-door.html irondoor --samples=12`.
- See them beside this storyline: `story-review.html?set=irondoor` (with `npm run dev`).
- Play the film: `iron-door.html`.
- Check every shot before a render: `node film/scripts/check-film-shots.mjs iron-door.html` must say `clean`. It flags anything
  within 1.5 m of the lens covering the picture, a lens inside a block, a speaker hidden or out of the picture, and an
  actor inside a wall or floating.
- Voices: `node scripts/narrate-claude.mjs iron-door --tts=openai` (Mandarin, acted; needs `OPENAI_KEY`). Until every
  line is voiced, `render-film.mjs` refuses to render the film.

Every character is new, built for this film on a bendy rig (`ironFigure.js`, `ironCast.js`). The rig has elbows,
knees and a waist that bend, at any proportions. Nappa and Raditz follow descriptions of the originals:
- **Nappa:** bald, heavy moustache, dark armour, yellow-brown shoulder pads, white boots, a blue scouter, his tail as
  a belt.
- **Raditz:** spiky black hair to the knees with a widow's peak, dark armour, red bands on the left arm and leg, a
  green scouter.

The novel never describes the 碧水金睛兽, so it follows the folk picture: a lion head, a dragon's muzzle, jade fish
scales, deer antlers, tiger claws, an ox tail and golden eyes.

## Changes to the story, and why

The story stays as written, chapter by chapter. These changes make one event cause the next, so nothing important
happens by luck, and pay off the jokes it sets up.

| | Original story | Film | Why |
|---|---|---|---|
| 1 | The Iron King says "humans" broke in before | "Two strangers **who looked like humans**" | The Saiyans look human. This is why the golems fear every stranger, and it hints at who the villains are |
| 2 | A falling iron meteor breaks the door | The King orders the door shut. His guards slam it so hard that the frame buckles and the golem picture splits | A meteor is a coincidence. Here the golems' fear traps the children, and trust later sets them free |
| 3 | The old vine golem has no name | **老藤 Old Vine**. He goes back to Room 309 with the children, trains and becomes the **Super Iron Golem** | The story never says which golem trains with Bull Demon King. Now the golem who first trusted the children becomes the hero |
| 4 | The Diamond Golem only sees silhouettes, yet the children later tell the names to Bull Demon King | In the vision, the villains call each other by name: "拿帕，再多吸一点！" "拉提兹……" | Otherwise the children could not know the names |
| 5 | "You can't transform because you're ordinary Earthlings without Saiyan bodies" | "Old Vine has Iron Life Energy, and I've trained for a thousand years. You two... have homework." | Neither Old Vine nor Bull Demon King is a Saiyan, so the old reason did not fit. The new one is a joke for kids |
| 6 | The Saiyans notice the heroes are not yet a team | The children's distraction gives Bull Demon King the moment to call "老藤，就是现在！": they win by working together | The team problem is set up, then solved |
| 7 | Lunch joke (ch. 2), "no lunch" joke (ch. 9) | Old Vine offers the children lunch: **an iron ingot** | The ch. 9 joke "we don't need rest, or lunch" now pays off something we saw |
| 8 | "Doesn't the golem ever smile?" (ch. 1) | The last shot: Old Vine smiles for the first time. "鲁西西，你看——它笑了！" | The film's first question is answered in its last shot |
| 9 | Ending | The Iron King apologises, and repeats Luxixi's answer to the riddle: power can protect others | The film's lesson is said by the one who learned it |
| 10 | Monsters in ch. 3 | Cave spiders, magma slimes and zombie miners appear only in a 6-second montage. The arrows hit walls, and the minecart knocks skeletons over like skittles | Family-friendly, and it keeps the film moving |

## Cast and voices (Chinese)

| Character | Look | Voice (Edge draft → acted OpenAI final) |
|---|---|---|
| 旁白 Narrator | | zh-CN-XiaoxiaoNeural: a warm storyteller |
| 皮皮鲁 Pipilu | A boy of about 10: blue hoodie, spiky black hair | zh-CN-YunxiaNeural (a boy's voice) |
| 鲁西西 Luxixi | His twin sister: pink hoodie, brown ponytail, pink bow | zh-CN-XiaoyiNeural, higher |
| 老藤 Old Vine | An old iron golem covered in vines, with kind amber eyes. As the Super Iron Golem: gold veins and a gold aura | zh-CN-YunyangNeural, low and slow |
| 铁人大王 Iron King | A golem twice the size: iron crown, great iron sword, blue cape | zh-CN-YunjianNeural, deep |
| 卫兵 Guard golem | Red eyes | zh-CN-YunyangNeural, flat, "robotic" |
| 钻石傀儡 Diamond Golem | A 10 m golem of diamond blocks, with a diamond heart that glows | zh-CN-YunjianNeural, very slow, with a hall echo |
| 牛魔王 Bull Demon King | Bull head, gold nose ring, black armour, red cape. As Super Bull Demon King: a gold aura and gold horns | zh-CN-YunjianNeural, booming |
| 碧水金睛兽 Jade-Water Beast | Bull Demon King's mount: a jade-green lion-beast with golden eyes. It doesn't speak, only roars | (sound effect) |
| 拿帕 Nappa | Big, bald, moustache, Saiyan armour, a red scouter | zh-CN-YunyangNeural, pitched down, a loud laugh |
| 拉提兹 Raditz | Waist-long spiky black hair, Saiyan armour, a green scouter | zh-CN-YunxiNeural, cold |
| Villagers, engineer, passer-by | | other voices |

Edge voices are free and good enough for a rough cut. For the final film, the acted voices (`--tts=openai`, which
speak Chinese) give the jokes their timing. They need `OPENAI_KEY`.

## Script

Length: about 11 minutes (11:04 as laid out, 111 lines), judged from the number of characters in the dialogue. The exact length is measured once the
lines are voiced. Chapter titles appear on screen in both languages. Each `KF` is a key frame on the review page.

### 0 · Title (0:00)
**KF 01** · Title over the door: 309暗室续集 · 铁门大冒险 / *Room 309: The Iron Door*

### 1 · 第四扇门 The Fourth Door (0:06)
| Who | 中文 | English |
|---|---|---|
| 旁白 | 309暗室里，一共有四扇神秘的门。皮皮鲁和鲁西西已经闯过了三扇。今天，他们站在了第四扇门前。 | In Room 309 there are four mysterious doors. Pipilu and Luxixi have been through three. Today, they stand before the fourth. |
| 皮皮鲁 | 一扇铁门……上面还画着一个铁傀儡！ | An iron door... with an iron golem painted on it! |
| 皮皮鲁 | 奇怪，它为什么这么严肃？难道它从来不笑吗？ | Funny. Why so serious? Doesn't it ever smile? |
| 鲁西西 | 也许它只是……不会笑。 | Maybe it just... doesn't know how. |
| 皮皮鲁 | 嗯——！推不动！ | Nnngh! It won't budge! |
| 鲁西西 | 让我来！一、二、三！ | Let me help! One, two, three! |
| 两人 | 哇啊啊——！ | Whoaaa! |

**KF 02** · The two children at the door, which has a vine-covered golem painted on it. The three doors they have
been through glow behind them. **KF 03** · Click: the door opens a crack and white light pulls them in.

### 2 · 铁方块世界 The Iron Block World (0:40)
| Who | 中文 | English |
|---|---|---|
| 皮皮鲁 | 哎哟！这是什么地方？ | Ow! Where are we? |
| 鲁西西 | 皮皮鲁，你看！全是铁做的！ | Pipilu, look! Everything's made of iron! |
| 旁白 | 铁房子，铁道路，铁树，铁山。连天上的云，都像一团团银色的铁块。 | Iron houses, iron roads, iron trees, iron mountains. Even the clouds look like lumps of silver iron. |
| 卫兵 | 警报！警报！发现两个没有铁元素的生物！ | Alert! Alert! Two creatures without iron detected! |
| 皮皮鲁 | 我们只是没有铁做的身体，又不是没有铁做的脑子！ | We just don't have iron bodies. We still have iron brains! |
| 鲁西西 | 我觉得……我们有麻烦了。 | I think... we're in trouble. |

**KF 04** · A wide shot of the iron world: an iron palace, iron trees and silver clouds, with dozens of golems at
the gate. **KF 05** · A guard golem bends low over the children with its red eyes.

### 3 · 铁人大王的挑战 The Iron King (1:15)
| Who | 中文 | English |
|---|---|---|
| 铁人大王 | 你们是什么人？为什么闯进铁方块世界？ | Who are you? Why have you broken into the Iron Block World? |
| 鲁西西 | 我们是人类，只是想来看看。 | We're humans. We only came to look. |
| 铁人大王 | 人类？前几天，也有两个长得像人类的家伙闯进来，差点毁了我们的家园！ | Humans? Days ago, two strangers who looked like humans broke in and nearly destroyed our home! |
| 皮皮鲁 | 可是我们什么都没做呀！ | But we didn't do anything! |
| 铁人大王 | 卫兵！关上铁门！ | Guards! Shut the iron door! |
| 旁白 | 两个人转身就跑。可是卫兵抢先一步，把铁门狠狠关上——门框变了形，门上的铁傀儡也裂成了两半。 | They ran. But the guards got there first and slammed the door so hard that the frame buckled and the golem on it split in two. |
| 鲁西西 | 完了！我们回不去了！ | Oh no! We can't get home! |
| 老藤 | 嘘！别出声！跟我来。 | Shh! Not a sound! Follow me. |
| 老藤 | 这扇门连着两个世界。要修好它，得找到两件宝物：钻石之心和翡翠水晶。 | That door joins two worlds. To mend it, you need two treasures: the Diamond Heart and the Emerald Crystal. |
| 老藤 | 它们藏在地下最深的钻石洞穴里，由钻石傀儡守护。那里怪物很多。你们真的要去吗？ | They're in the deepest diamond cave, guarded by the Diamond Golem. There are many monsters. Do you really want to go? |
| 皮皮鲁 | 当然！我们可是309暗室的冒险家！ | Of course! We're the adventurers of Room 309! |
| 鲁西西 | 不过……如果有免费的午餐，我们也不会拒绝。 | But... if there's a free lunch, we won't say no. |
| 老藤 | 午餐？……铁锭要吗？ | Lunch? ...Iron ingot? |
| 皮皮鲁 | 算了算了！ | Never mind! |

**KF 06** · The throne room: the Iron King rises with his great sword. **KF 07** · The slammed door: the frame is
bent and the painted golem is cracked in two. **KF 08** · An alley: Old Vine, covered in vines, holds out an iron
ingot as "lunch".

### 4 · 地下世界的冒险 Into the Deep (2:20)
| Who | 中文 | English |
|---|---|---|
| 旁白 | 他们顺着铁矿隧道往下走。越往下，越黑。 | They followed an iron-mine tunnel down. The deeper they went, the darker it grew. |
| 鲁西西 | 红石、青金石、金矿……还有紫色的！从来没见过。 | Redstone, lapis, gold... and purple ones! I've never seen those. |
| 皮皮鲁 | 骷髅弓箭手！ | Skeleton archers! |
| 鲁西西 | 快躲开！ | Take cover! |
| 皮皮鲁 | 你什么时候学会控制矿车了？ | Since when can you drive a minecart? |
| 鲁西西 | 我没有！我只是碰巧把开关打开了！ | I can't! I just happened to flip the switch! |
| 旁白 | 接着是洞穴蜘蛛、岩浆史莱姆，还有一群僵尸矿工……终于，他们来到一扇巨大的钻石石门前。 | Then came cave spiders, magma slimes and a gang of zombie miners... until at last they reached a huge diamond door. |
| 鲁西西 | "只有真正了解力量意义的人，才能进入钻石圣殿。" | "Only one who truly understands what power is for may enter the Diamond Temple." |
| 皮皮鲁 | 力量，就是能把敌人打飞！ | Power is for knocking enemies flying! |
| 鲁西西 | 力量……也可以用来保护别人。 | Power... can also protect others. |
| 皮皮鲁 | 看来我的答案……不太高级。 | Guess my answer wasn't very... advanced. |

**KF 09** · The tunnel by torchlight: the children's flashlights pick out redstone, lapis, gold and amethyst.
**KF 10** · The loaded minecart knocks the skeletons over like skittles. **KF 11** · The diamond door glows blue with
the riddle on it. Pipilu scratches his head.

### 5 · 钻石傀儡的秘密 The Diamond Golem's Secret (3:20)
| Who | 中文 | English |
|---|---|---|
| 钻石傀儡 | 欢迎来到钻石圣殿。 | Welcome to the Diamond Temple. |
| 皮皮鲁 | 你就是守护钻石之心和翡翠水晶的人吗？ | Are you the guardian of the Diamond Heart and the Emerald Crystal? |
| 钻石傀儡 | 是的。不过在交给你们之前，先让你们看一个秘密。 | I am. But before I give them to you, let me show you a secret. |
| 钻石傀儡 | 很久以前，铁傀儡和村民快乐地生活在一起。白天帮他们种地、盖房子；夜里保护村庄，赶走僵尸。 | Long ago, iron golems lived happily with the villagers. By day they farmed and built houses; by night they guarded the village from zombies. |
| 钻石傀儡 | 后来，来了两个强大的外来者。他们自称是人类的朋友，却偷偷吸走铁傀儡的能量。 | Then two mighty strangers came. They called themselves friends of humans, but secretly drained the golems' energy. |
| 拉提兹 (vision) | 拿帕，再多吸一点！ | Nappa, take more! |
| 拿帕 (vision) | 哈哈，拉提兹，这些铁家伙真好用！ | Ha! Raditz, these iron things are great! |
| 钻石傀儡 | 铁傀儡打不过他们，只好带着村民逃进这里，关上了大门。它们并不邪恶……只是太害怕了。 | The golems couldn't beat them, so they fled here with the villagers and shut the door. They aren't wicked... only frightened. |
| 鲁西西 | 怪不得铁人大王不相信我们。 | No wonder the Iron King didn't trust us. |
| 皮皮鲁 | 我们一定会查清楚的！ | We'll get to the bottom of this! |
| 钻石傀儡 | 拿着吧。希望你们能找到真正的答案。 | Take them. I hope you find the true answer. |

**KF 12** · The Diamond Temple: a 10 m diamond golem, the children tiny at its feet. **KF 13** · The blue light-screen:
golems and villagers at harvest, and two shadowy figures with scouters. **KF 14** · The golem kneels and gives them
the glowing Diamond Heart and Emerald Crystal.

### 6 · 牛魔王揭开真相 Bull Demon King Knows (4:30)
| Who | 中文 | English |
|---|---|---|
| 旁白 | 钻石之心放进左边，翡翠水晶放进右边—— | The Diamond Heart on the left, the Emerald Crystal on the right... |
| 老藤 | 我跟你们去。铁傀儡的事，就是我的事。 | I'm coming with you. The golems' trouble is my trouble. |
| 旁白 | 回到309暗室，他们立刻去找牛魔王。牛魔王正在吃饭——十几个盘子。 | Back in Room 309, they went straight to Bull Demon King. He was having dinner. A dozen plates of it. |
| 皮皮鲁 | 牛魔王！我们发现了一个大秘密！他们一个叫拿帕，一个叫拉提兹！ | Bull Demon King! We found a big secret! One's called Nappa, the other Raditz! |
| 牛魔王 | 什么？是他们两个？！ | What? Those two?! |
| 鲁西西 | 你认识他们？ | You know them? |
| 牛魔王 | 当然！他们是邪恶的赛亚人，以前被悟空打败过。吸收铁傀儡的"铁之生命能量"，他们的战斗力就能大涨！ | Of course! They're wicked Saiyans. Goku beat them once. If they absorb the golems' Iron Life Energy, their power will soar! |
| 牛魔王 | 他们正在找铁方块世界的入口。要是让他们得手，后果不堪设想！ | They're hunting for the way into the Iron Block World. If they get in, it'll be a disaster! |
| 皮皮鲁 | 我们必须帮助铁傀儡！ | We have to help the golems! |
| 牛魔王 | 光靠勇气，可打不过赛亚人。……看来，我得重启那个计划了！ | Courage alone won't beat Saiyans. ...Looks like it's time to restart that plan! |

**KF 15** · The door mended: the blue and green gems blaze in their sockets. **KF 16** · Bull Demon King at a table of
a dozen plates, his chopsticks frozen in mid-air. The Jade-Water Beast watches the food.

### 7 · 一百倍重力修炼室 The 100× Gravity Room (5:30)
| Who | 中文 | English |
|---|---|---|
| (sign) | 超级重力修炼室——最高一百倍重力！ | SUPER GRAVITY TRAINING ROOM · UP TO 100× |
| 皮皮鲁 | 一百倍重力是什么意思？ | What does a hundred times gravity mean? |
| 牛魔王 | 地球上是一倍。一百倍，就是你会觉得自己重了一百倍！ | On Earth it's one. At a hundred, you'll feel a hundred times heavier! |
| 鲁西西 | 那我岂不是连一根手指都抬不起来？ | Then I can't even lift a finger? |
| 牛魔王 | 所以才叫训练！ | That's why it's called training! |
| 旁白 | 第一天。 | Day one. |
| 皮皮鲁 | 我……我的手……已经不属于我了！ | My... my hand... isn't mine anymore! |
| 鲁西西 | 牛魔王！我们应该先从两倍开始！ | Bull Demon King! We should start at TWO times! |
| 牛魔王 | 哈哈！真正的强者，不怕困难！ | Ha! The truly strong fear no hardship! |
| 皮皮鲁 | 你不是教练吗？你怎么也跪着？ | Aren't you the coach? Why are you kneeling too? |
| 牛魔王 | 咳咳……我这是在示范正确的热身姿势！ | Ahem... I'm demonstrating the correct warm-up pose! |
| 旁白 | 一个月后。 | One month later. |
| 牛魔王 | 现在，突破你们的极限！ | Now: break your limits! |
| 旁白 | 老藤全身发出耀眼的金光——超级铁傀儡！ | Old Vine blazed with golden light: the Super Iron Golem! |
| 牛魔王 | 哈哈哈！我终于突破了！ | Hahaha! I've broken through at last! |
| 皮皮鲁 | 为什么我们不能变身？ | Why can't WE transform? |
| 牛魔王 | 老藤有铁之生命能量，我有一千年的修炼。你们俩嘛……有作业。 | Old Vine has Iron Life Energy. I have a thousand years of training. You two... have homework. |
| 鲁西西 | 那我们岂不是只能负责加油？ | So all we get to do is cheer? |
| 皮皮鲁 | 等等！爸爸的神激光枪！……还有两把！我们不能变身，但可以用科技帮大家！ | Wait! Dad's Divine Laser Guns! ...Two of them! We can't transform, but we can help with science! |

**KF 17** · Day one: everyone is flat on the floor. Bull Demon King kneels "demonstrating", and the Beast has pressed a
crater into the floor. **KF 18** · Bull Demon King, kneeling: "the correct warm-up pose". **KF 19** · The breakthrough: the Super Iron Golem's gold veins and the Super Bull Demon
King's gold aura. **KF 20** · Pipilu lifts two laser guns out of the equipment chest.

### 8 · 赛亚人入侵 The Saiyans Invade (7:00)
| Who | 中文 | English |
|---|---|---|
| 警报 | 危险！检测到两个超强能量反应！ | Danger! Two huge power readings detected! |
| 旁白 | 拿帕和拉提兹找到了铁方块世界，一拳打碎了城门。 | Nappa and Raditz had found the Iron Block World, and smashed its gate with one punch. |
| 拿帕 | 哈哈哈！这些铁家伙终于无处可逃了！ | Hahaha! Nowhere left to run, tin cans! |
| 拉提兹 | 吸收了它们的能量，我们的战斗力就能翻好几倍！ | Once we absorb their energy, our power will multiply! |
| 超级铁傀儡 & 超级牛魔王 | 你们的对手是我们！ | Your fight is with us! |
| 拿帕 | 什么？这些铁块居然也会变身？ | What? These lumps of iron can transform?! |
| 拉提兹 | 怎么可能？它的能量提升了这么多！ | Impossible! Its power has shot up! |
| 旁白 | 可是赛亚人经验丰富。他们很快发现，老藤和牛魔王的配合还不够默契。 | But the Saiyans were old hands, and they soon saw that Old Vine and Bull Demon King didn't fight as a team yet. |
| 拿帕 | 吃我一炮！ | Take this! |

**KF 21** · The smashed gate: Nappa and Raditz hover in the dust as the golems back away. The Iron King stands
alone with his sword. **KF 22** · Two gold lights land: the Super Iron Golem and the Super Bull Demon King face the
Saiyans. **KF 23** · Mid-air: Bull Demon King and Raditz trade punches, and the shockwave cracks an iron mountain.

### 9 · 神激光枪 The Divine Laser Guns (8:00)
| Who | 中文 | English |
|---|---|---|
| 皮皮鲁 | 鲁西西，得想办法分散他们的注意力！ | Luxixi, we've got to distract them! |
| 鲁西西 | 他们的弱点是太骄傲了。我们就利用这一点！ | Their weakness is pride. Let's use it! |
| 皮皮鲁 | 神激光枪，最大功率！ | Divine Laser, full power! |
| 拿帕 | 什么？谁敢偷袭我？ | What? Who dares ambush me?! |
| 拉提兹 | 可恶！这两个小家伙怎么这么烦人！ | Curses! These two little pests! |
| 皮皮鲁 | 我们可不是小家伙！我们是309暗室特别行动队！ | We're not little pests! We're the Room 309 Special Squad! |
| 鲁西西 | 而且我们有两把枪！ | And we've got two guns! |
| 皮皮鲁 | 我觉得这个计划有一个小问题！ | I think this plan has one small problem! |
| 鲁西西 | 什么问题？ | What problem? |
| 皮皮鲁 | 他们跑得比我们快！ | They're faster than us! |
| 牛魔王 | 老藤，就是现在！ | Old Vine, now! |
| 旁白 | 超级铁傀儡双拳合一，发出金色冲击波；超级牛魔王使出终极牛魔冲击！ | The Super Iron Golem joined its fists in a golden shockwave, and the Super Bull Demon King unleashed his Ultimate Bull Charge! |
| 旁白 | 拿帕和拉提兹被打飞到遥远的山谷，再也打不动了。铁方块世界，终于恢复了和平。 | Nappa and Raditz were blasted into a distant valley, too beaten to fight on. Peace returned to the Iron Block World. |

**KF 24** · Pipilu fires a blue laser into the iron ore beside Nappa, which bursts. **KF 25** · The chase: the two
children run toward the lens, and the angry Saiyans gain on them. **KF 26** · The combined attack: a golden
shockwave and a charging bull of light meet, and the two Saiyans fly off toward the far valley.

### 10 · 铁傀儡的新家园 A New Home (9:00)
| Who | 中文 | English |
|---|---|---|
| 铁人大王 | 谢谢你们。是我错怪了你们。原来力量……也可以用来保护别人。 | Thank you. I misjudged you. So power... can also protect others. |
| 皮皮鲁 | 你们现在安全了。来我们的世界一起生活吧！ | You're safe now. Come and live in our world! |
| 旁白 | 于是，一大群铁傀儡穿过铁门，来到了人类世界。可是，新的问题出现了。 | So a crowd of iron golems came through the iron door into the human world. But there was a new problem. |
| 路人 | 这些大铁块……有什么用啊？ | What use are these big lumps of iron? |
| 鲁西西 | 其实，铁傀儡就是非常聪明的机器人！ | Actually, iron golems are very clever robots! |
| 旁白 | 有的做饭——结果把厨房变成了小铁矿场。有的扫地——连地上的铁砖也扫走了。有的盖房子——一天就盖了十层楼。 | Some cooked, and turned the kitchen into a little iron mine. Some swept, and swept away an iron floor tile too. Some built: ten storeys in a single day. |
| 工程师 | 你们怎么建得这么快？ | How do you build so fast? |
| 铁傀儡 | 因为我们不需要休息，也不需要午餐。 | Because we don't need rest. Or lunch. |
| 皮皮鲁 | （小声）这才是我最羡慕它们的地方。 | (whispering) That's the part I envy most. |
| 旁白 | 铁傀儡还教机器人理解人的心情，帮助老人，照顾孩子。渐渐地，机器人也越来越聪明。 | The golems taught robots to understand people's feelings, to help the elderly and look after children. Little by little, the robots grew wiser too. |
| 旁白 | 铁傀儡从战斗的守卫，变成了人类最好的帮手。 | The iron golems went from guards of war to humanity's best helpers. |
| 皮皮鲁 | 鲁西西，你看——它笑了！ | Luxixi, look: it's smiling! |

**KF 27** · The Iron King, sword lowered, bows his head to the children. **KF 28** · and **KF 29** · The human world: a golem cooking
in an all-iron kitchen, and a ten-storey iron building finished in a day. **KF 30** · Sunset on a hill: Old Vine,
Bull Demon King, the children and the Diamond Golem. Old Vine smiles for the first time.

**End card:** 真正的力量，是用来保护和帮助别人的。/ *True power is for protecting and helping others.*

## Questions for you

1. **Length.** About 11 minutes. To get it nearer 7, I would cut the minecart, the vision's harvest scenes and the
   human-world montage to one shot each.
2. **Voices.** Free Edge voices for a first cut, or acted OpenAI voices (needs `OPENAI_KEY`, costs a few dollars)?
3. **The changes above.** Keep or undo any of them.
