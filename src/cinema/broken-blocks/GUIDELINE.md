# The Age of Broken Blocks: how to make an episode

Everything learned making episode 1, *Ashes of the Oath* (`broken-blocks-gemini4.html`, 11:16, 1920x1080), and what
the user expects of every episode after it. Read this first, then the guides it points to.

**Builder and critic.** This file is for the builder. Each round the builder delivers (the Theater Mode copy rebuilt,
what changed, the checks run) is reviewed by a critic working from `outputs/broken-blocks/CRITIC.md`. When the critic
names a repeating pattern, the builder writes the skill and its test first, iterates with the critic until both are
right, and only then fixes the film.

## 0. How every episode is made (the user, 2026-12-03)

Every episode of *The Age of Broken Blocks* follows this section, including episode 1's rebuild. Where an older section
below disagrees, this one wins.

### The story is written for the skills: reuse first, invent last
This is a rule for every film (`film/README.md`, "The first rule", item 3), and this series needs it most, because its
stories come from history and history names weapons, tactics and deeds that no skill makes. The user, 2026-12-08:
"when the story and annotated story are created, they must take the skills in @film/guides/ into consideration so as
to maximize the use of those skills and minimize the invention of new things that can't be covered by the existing
skills, and if new things has to be invented, document them in INVENTIONS.md and explain why they are absolutely
necessary. Prioritize re-use of skills over inventions and it is ok to change the story slightly in order to fit. For
example, if I ask the agent to create the story based on history, and the history says the soldiers fight with spears,
but we don't have spear fighting skill, we should use sword fight instead of asking to invent the scene of spear
fight."

- **The episode's story and its cut are written with the scene menu open** (the user, 2026-12-14: "use the scenes in
  the skill tests as much as possible"). `film/guides/SCENE_MENU.md` lists every scene the tests already make, grouped
  by what a story needs, each with its contact sheet (`film/references/skill-tests/menu/<TEST>.jpg`). A battle, a
  march, a court or a meal is told through the scenes there first; each clip's plan then begins with the menu pass
  (`film/guides/SKILL_CALLS.md` rule 0).
- **Read what the skills make before writing a line of the story.** The usable skills are listed in `film/README.md`,
  "Skills you can use in a movie". Each test's scenes are indexed by situation in
  `film/references/skill-tests/NOTES.md`, "Find a Reusable Scene by Movie Situation": a volley on an order, a sniper's
  shot, a cut on a shield, a finisher, a charge, a rider, a caster, a cheer, a prayer.
- **Write each beat so that a skill's test scene can stage it.** History gives the skeleton (section 1): who rules,
  who betrays whom, who wins, who dies. How a fight looks is ours to choose, so choose what a skill makes:
  - the history's spears, halberds and dagger-axes become swords, or axes fought the same way, with shields, as
    `sword-fight` makes them: a battle has only the three ways to fight, on horseback, with the bow, and with sword or
    axe and shield (`film/guides/FIGHT_SCENES.md`, "Only three ways to fight in a battle");
  - its archers draw, loose and nock as `archery` does;
  - its battles are filmed as one wide view, then single fights (`film/README.md`, general guideline 12).
- **The story may change slightly to fit.** Keep what the beat means: the stakes, the turn, who lives and dies, every
  line. Change only the detail that no skill makes: the weapon, the deed, how it is done. Episode 1's archers "string
  their bows" became "nock their arrows" on 2026-12-08, because the game's bow is always strung and `archery` nocks an
  arrow but cannot string a bow.
- **The annotated story names the skill scene and its calls for every shot.** A shot that no skill scene stages is
  rewritten until one does.
- **An invention is the last resort.** Something made by hand goes in only when no skill can make the beat, even with
  the story changed slightly, and the beat cannot be cut without losing what the story needs. Its row in the episode's
  `clips/INVENTIONS.md` says three things:
  - what was looked for in the game and in the skills;
  - why none of them fits;
  - why it is absolutely necessary.
- **A change made to fit a skill goes into `STORY.md` first,** with a dated note naming the skill it fits, then into
  `CONTINUITY.md` and the clip's plan (below, "The story stays in sync with the movie").

### Never more than 3 seconds without a meaningful sound
This is a rule for every film: `film/README.md`, general guideline 13. It was set while this series' episode 1 was
rebuilt, and it holds here as everywhere: at most 3 s of picture without a sound meaningful to the story (a line, a
laugh, a cry, the ram on the gate, a blast), across the cut between clips too.

### The story stays in sync with the movie
This is a rule for every film. It is in `film/README.md`, "From a plain story to code", under "The story is in sync
with the film, too". This series adds one step: a change to the story is followed by `CONTINUITY.md`, then the clip's
plan.

### Places far apart: each background belongs to its own place
- **The user, on clip 1 of episode 1's rebuild:** "each realm should be far away from the Hallowed Citadel and from each
  other so that the background is consistent with the realm's setup. It's not reasonable for one realm to see the
  Hallowed Citadel in the background and to see the other realms for the overview of the Hallowed Citadel."
- **What went wrong:** episode 1's world (`src/cinema/brokenSetsGemini4.js`) packed the Citadel and all five realms
  into one square 240 m across. Each realm stood about 100 m from the city walls, so Qin's close shots had the
  Citadel's towers behind Ignis, and the city's aerial showed every realm around it.
- **The rule:**
  - Places the story puts days apart (realms, cities, a distant camp) are built far apart in the world. They are farther
    from each other than the camera's far plane and the fog's end, so no lens at one place can see another.
  - Each place has its own land out to its own horizon: its ground, its far hills, its sea.
- **What may be seen from far off:** only what the story says is seen there, such as a beacon's fire on the horizon at
  night. It is drawn as that, a far light at its true bearing, never by bringing the places closer.
- **How it is checked:** the planner names each set's background, and the critic looks at it in every shot of the
  bundle. `film/scripts/check-film-scenery.mjs` reports blocks from another place in view.

### The order of work: one clip at a time, with the user between clips
1. **Write `STORY.md`.** The user reviews it and says to move on.
2. **Write `CONTINUITY.md` for the full story.** It holds:
   - the cut into clips;
   - the places with their measured marks;
   - each character's look, props and mount through the story;
   - the light per chapter;
   - how each clip joins the next.

   The cast and structure pages (`cast.html`, `structure.html`) show what it names.
3. **Clip 1:**
   - its plan (`ANNOTATED_STORY.md`, `film/guides/CREATE_ANNOTATED_STORY.md`);
   - its Theater Mode bundle;
   - one round of builder-critic on that bundle (`film/BUILDER_CRITIC.md`).

   **Then wait.** The user reviews the clip and says to move on.
4. **Clip 2:** the same, plan, bundle, one round of builder-critic. **Then wait** for the user's review. Every later
   clip follows the same pattern, one at a time.

- **No plan or build for a clip until the user has reviewed the one before it and said to move on.** A plan written
  early goes stale, because each review changes what comes next. Episode 1's clips 2-16 were planned before the user
  had seen clip 1, and the 3-second rule above came out of that first review.
- **A change from the user's review goes into `STORY.md` and `CONTINUITY.md` first,** then into the clips it touches.
- **Where the files are** (`film/README.md`, "Where files live"):
  - in git, in `src/cinema/broken-blocks/<episode>/`: `STORY.md`, `CONTINUITY.md`, and the take-over record
    `PROGRESS.md`;
  - in its `clips/` folder:
    - `clipNN/STORY.md` and `clipNN/ANNOTATED_STORY.md`;
    - the code, `clipNN.js`;
    - the shared plan, `ANNOTATED_COMMON.md`.
  - in `outputs/broken-blocks/<episode folder>/`: the bundles, `cast.html` and `structure.html`, the frames, and the
    rounds' records.

## 1. Series style and names

- **Tone and world:** an epic historical-fantasy block drama in the spirit of **Game of Thrones** and **The Lord of the
  Rings**, with sweeping court intrigue and warfare, and sharp character comedy that comes from the story.
- **The story style** (the user, 2026-12-03): "the stories should be based on true history, but should add reasonable
  imagination regarding the battle scenes to make the battles interesting, intense and historical like Lords of the
  Rings. Think of the relationship between Game of Throne and the real history. The story should also contain funny
  elements to make the story entertaining."
  - **True history is the skeleton.** Game of Thrones stands on the Wars of the Roses: two great houses at war over a
    throne, a king's marriage that loses him his allies, a prince the realm turns against. The names and the world are
    invented; the politics, the causes and the outcomes are history's.
    - Each episode does the same with its chapter of Chinese history. Who rules, who betrays whom, who wins, who dies
      and why come from the record.
    - Invention does not change who won a battle, who killed a king, or how a realm fell.
  - **A novel, not a documentary — logic flow and entertainment come first** (the user, 2026-12-29): "Remember broken-blocks is essentially a novel, not a history documentary. The point is not to be historically accurate, but to tell an interesting story with good logic flow. So [a reviewer] is supposed to look up all the related historical background and detailed description of the events in the story, figure out the correct logic flow, make sure the logic flow is presented clearly, and provide details (can be imagined details that are reasonable) that will help to make the story interesting, dramatic, funny and logically sound, and can help readers understand why and how things happen the way they are."
    - **Check history to understand *why*, not to nitpick trivia.** Do not fixate on minor factual precision (exact miles vs. *li*, verbatim wording of a classical line, whether a prop was historically a drum or a gong). Look up the background so the **causal chain** makes total sense: why did a ruler feel threatened, why did a general act now, why did an ally break a promise, why did a gamble work or backfire?
    - **Set up the background so a first-time viewer never feels lost.** Whenever a scene hinges on an earlier relationship, grudge, deal, or geographical bottleneck, plant it clearly in the story before the payoff lands.
    - **Invent reasonable, vivid details to make every beat land.** A good novel dramatizes the turning points with concrete human motives, sharp dialogue, escalating tension, memorable props, and character-driven comedy—not dry historical summaries or disconnected montages.
    - **Benchmark example (*烛之武退秦师* / Zhu Zhiwu turns back Qin):** Don't audit minor factual wording. Focus on the storytelling chain: (1) **Setup/motive:** why did Duke Mu (秦穆公) even march with Jin against Zheng? He didn't think it through—he just joined because Jin was his ally and he wanted to show Qin's presence in the east. (2) **Stakes & tension:** Duke Zheng was terrified behind the walls, and old, sidelined Zhu Zhiwu had to be persuaded before lowering himself down the wall on a rope at night. (3) **The dramatic turn:** show how his sharp, step-by-step argument lands and visibly **changes Duke Mu's attitude** from confident ally to stunned realist—turning an entire siege upside down in one tent scene.
    - **Identify the core spine — and cut detours to sharpen it.** A reviewer must first understand the episode's **key parts and central ideas**, and may actively recommend **removing** famous or charming subplots that dilute focus, blur continuity with the previous episode, or steal time from the real climax. *Example (Episode 5):* Five Sheepskins (`百里奚`) and Horse-Eaters (`食马救君`) are famous Qin stories, yet cutting them lets Episode 5 open directly in the post-Earthmound (Ep. 4b) Qin–Jin honeymoon period and devote its full runtime to the sharper core arc (`烛之武退秦师 → 殽之战 → 素服郊迎 → 焚舟济河 → 由余与女乐 → 独霸西戎`), with only a brief intro for Elder Jarek (`蹇叔`).
    - **Maintain character consistency across episodes.** Reviewers must check that returning characters keep their **established name, identity, personality, and aging arc** from earlier episodes instead of accidentally renaming or resetting them. *Example:* the easygoing **George** of Episodes 2–3 ages into **Old George (`晋献公`)** in Episode 4a — do not rename him to a brand-new name like `Osric`.
    - **Check previous episodes for style and naming consistency.** Both the **writer and the critic** must read the relevant previous episodes before writing or reviewing a new episode, verifying that recurring names, titles, tone, comedy style, visual motifs, and world rules stay consistent across the whole series.
    - **Build every episode around one clear main idea / takeaway lesson — never naive, never just cool battles** (the user, 2026-12-30): Every episode exists to prove and earn **one practical takeaway lesson** (stated at the end of the story). Everything in the episode must orbit that idea:
      - **Show the real motives, political calculations, and military strategies in detail** so the lesson feels grounded, smart, and earned — never preachy or naive. Reasonable imagined details are welcome whenever they make the story engaging and crystal clear.
      - **Omit famous stories that don't serve the main idea.** Even beloved historical anecdotes get cut if they pull focus away from the lesson.
      - *Example (Episode 3):* The ending carries the takeaway (*"Strength wins respect. Kindness wins friends. A noble cause turns them both into your shield."*). `老马识途` ("the old horse knows the way") is a famous, fun historical story, yet it is omitted because it doesn't serve that lesson. Conversely, Qi's **political calculation before facing Chu** was deliberately added to show that *"Honor the Emperor"* is smart strategy, not charity — ensuring viewers walk away with real, practical insight rather than just cool battle scenes.
  - **The battles are where imagination works hardest.** History often gives a battle one line ("the Quanrong sacked
    Haojing and killed King You at the foot of Mount Li"). The story fills it in the way The Lord of the Rings fills
    in Helm's Deep:
    - a plan and a turn;
    - a hero's stand, and a desperate moment;
    - the terrain used;
    - the armour of the age, and its weapons as the skills fight with them (swords for its spears: section 0, "The
      story is written for the skills");
    - clear stakes for people the viewer knows.
    - Battles are intense, readable and grounded. Real tactics of the period (archers on the walls, a ram at the gate, a
      flank turned) come before magic. The game's creatures and magic stand in for the history's peoples and terrors
      (the End-Walkers for the Quanrong) without turning the fight into a video game.
  - **Funny, from the characters.** Every episode has comic beats, and they come from who the characters are, as the
    court scenes of Game of Thrones do:
    - a vain emperor;
    - a flustered merchant prince;
    - a grunting piglin lord;
    - an old regent at the end of his patience.

    A joke never mocks the stakes. The comedy is lightest just before the darkest turns, so that the turn lands.
  - **All of it under the lines and the story's sounds.** Invented battle detail and comic business follow `film/README.md`, general guideline 13:
    shown under narration, dialogue, a shouted order, a cry or a battle sound that is the story's (the ram on the gate,
    a blast), never more than 3 s of picture without a meaningful sound. A battle's imagination is in what the lines
    say and what the picture shows while they and the battle's sounds are heard, not in long silent stretches.
- **Historical inspiration, bilingual naming rule (English fantasy vs. Chinese historical):** each episode follows the real events, political logic and relationships of Spring and Autumn / Warring States history (episode 2 onward: the rise of Qi and Duke Huan).
  - **In English dialogue and narration (both comic and movie):** **never** use Chinese or Pinyin names (*Bao Shuya*, *Guan Zhong*, *Shu Diao*, *Kuiqiu*). Every new character, title and place gets a distinct, memorable fantasy name consistent with episode 1 (*Aurelian, Selene, Vesper, Mordrek, Ilian, Ignis, Vira, Florin, Aaron, George, Tusker*), starting with the same letter as the historical figure: *Duke Huan → Haldor*, *Guan Zhong → Galen*, *Bao Shuya → Bors*, *Prince Jiu → Jasper*, *Yi Ya → Yorick*, *Shu Diao → Slythe*, *Kai Fang → Kaelen*, *Cao Gui → Corin*, *Duke Zhuang → Lucian*, *Duke Xiang of Song → Sorin*, *Liji → Livia*, *Chong'er → Caspian*, *Hu Yan → Hugh*, *Jie Zhitui → Jorah*.
  - **In Chinese subtitles, chapter titles, and `story.md` (both comic and rendered movie):** always use the **original historical Chinese character and place names** — **never** phonetic transliterations (never `维兰勋爵`, `智者盖伦`, `巴林爵士`, `哈尔多`, `桑德大公`, `贾斯珀`, `卢谷`, `朱拉`, `芦津`, `耀日台`, etc.). Map every historical figure and realm back to their true Chinese names:
    - *Xander → 齐襄公*, *Wylan → 公孙无知*, *Haldor → 公子小白 / 齐桓公*, *Galen → 管仲（仲父）*, *Bors → 鲍叔牙（鲍叔）*, *Jasper → 公子纠*, *Yorick / Slythe / Kaelen → 易牙 / 竖刁 / 开方*, *Emperor Ilian → 周天子*, *Aaron → 燕庄公（燕君）*.
    - *Goldport → 临淄*, *Jura → 莒国*, *Luvale → 鲁国*, *Xylar → 邢国*, *Westmarch → 卫国*, *Reedford → 召陵*, *Suncrown Bluff → 葵丘*, *East-Hollow → 洛邑*.
    - *Ep. 2 onward:* *Corin → 曹刿*, *Lucian → 鲁庄公*, *Sorrel → 宋国* (the realm; named 2026-12-09, episode 2's review). *Ep. 3 onward:* *Sorin → 宋襄公*, *Livia → 骊姬*, *Caspian → 重耳*, *Hugh → 狐偃*, *Jorah → 介子推*, *Redwater → 泓水*, *Copper Keep → 绛城*.
    - **One ruler, one name in every episode** (the user, 2026-12-30: "秦穆公 is warlord Ignis. so all 秦穆公 should be him. Similarly Spymaster Vira is 楚成王. all 楚成王 should be Vira"): *Warlord Ignis → 秦穆公* (from episode 4a on; episode 1's Chinese says 秦襄公), *Spymaster Vira → 楚成王* (episodes 1 and 3's Chinese says 维拉), each with episode 1's figure and voice. Never "Duke Magnus" or "King Cyrus". *Ep. 4a-4c:* *Envoy Zelig → 公子絷*.
    - **Episode 4 is now 4a, 4b and 4c** (the user, 2026-12-30: "old episode 4 should be deprecated"): `episode-4/` is kept only as code that other episodes import and copy. **Realm colours from 4a on:** Jin green (`#3f6e3c`) with copper, Qin crimson and black, Zephyrhold (郑; before, *Zandor*) green and gold, a brighter green than Jin's.
    - *Ep. 6 (2026-12-22):* *Vaelor → 楚庄王*, *Wren → 伍举*, *Crispin → 苏从*, *Sawyer → 孙叔敖*, *Tobin → 唐狡*, *Draven → 斗越椒*, *Freya → 樊姬*, *Yates → 养由基*, *Linden → 荀林父*, *Hurst → 先縠*, *Malcolm → 王孙满*, *Hale → 华元*; *Mangrove Keep → 郢都*, *Greenwater Dam → 芍陂*, *Highmarsh → 皋浒*, *Briarfield → 邲*.
    - *Ep. 7 (2026-12-22):* *Leander → 晋厉公*, *Merrick → 苗贲皇*, *Lorcan → 吕锜*, *Wystan → 巫臣*, *Zachary → 赵武*, *Gideon → 楚共王*, *Shaw → 叔山冉*, *Quentin → 屈建*, *Lysander → 楚灵王*, *Xenos → 向戌*, *Yancy → 晏婴（晏子）*; *Yokemarsh → 鄢陵*, *Hazel River → 淮河*. The great realms keep their own names in English: Jin, Chu, Qi, Qin, and now *Wu → 吴*, *Yue → 越*.
    - *Ep. 8 (2026-12-22):* *Sun Tzu (General Sun; the user's choice, 2026-12-23) → 孙武 / 孙子*, *Zarek → 伍子胥*, *Orin → 吴王阖闾*, *Falk → 夫概*, *Norbert → 囊瓦*, *Zeno → 楚昭王*, *Stroud → 沈尹戌*, *Conrad of Cinderfen → 蔡昭侯*, *Toby of Tarnwood → 唐成公*, *Piers → 楚平王*; *Bamboo Keep → 姑苏*, *Zenith Pass → 昭关*, *the Great Divide → 大别山*, *Birchmoor → 柏举*, *the Quickwater → 清发水*, *Yonderwood → 雍澨*, *Tarnwood → 唐国*.
    - *Ep. 9 (2026-12-22):* *Garrick → 越王勾践*, *Kai → 吴王夫差*, *Finn → 范蠡*, *Wendell → 文种*, *Basil → 伯嚭*, *Xenia → 西施*, *Berwick → 申包胥*, *Alden → 秦哀公*; *Plumford → 檇李*, *Fernmere → 夫椒*, *Mount Kelder → 会稽山*, *Yellowpool → 黄池*, *the Lowfen River → 笠泽*, *the Great Lake → 太湖*, *Quietpeak → 穹窿山*.
    - *Ep. 10 (2026-12-24):* *Johnny → 孔子 / 仲尼*, *Toby → 子路*, *Henry → 颜回*, *Zack → 宰我*, *Fletcher → 樊迟*, *Gabe → 子贡* (the user's names), *Desmond → 鲁定公*, *Jareth → 季氏*, *Lionel → 犁鉏*, *Hector → 桓魋*, *Wyatt → 汉武帝*, *Dunstan → 董仲舒*; the Han keeps its name.
    - *Ep. 11 (2026-12-24):* *Rex → 赵襄子*, *Kane → 韩康子*, *Warren → 魏桓子* (the user's names), *Zigmund → 智伯瑶*, *Morgan → 张孟谈*, *Chadwick → 絺疵*, *Yvain → 豫让*, *Chester → 晋出公*, *Wilfred → 周威烈王*; *Ironbowl → 晋阳*, *Pearlbrook → 平阳*, *Ashbridge → 安邑*; the new realms keep their names in English: *Han → 韩*, *Zhao → 赵*, *Wei → 魏*.
    - *Ep. 12 (2026-12-24):* *Sun Bin → 孙膑* (the user's choice, as Sun Tzu), *Paxton → 庞涓*, *Vale → 鬼谷子*, *Tiernan → 田忌*, *Victor → 齐威王*, *Hubert → 魏惠王*, *Shane → 太子申*, *Cuthbert → 淳于髡*, *House Thorne → 田氏*; *Dunhaven → 大梁*, *Hawkstone → 邯郸*, *Cloud Mountain → 云梦山 · 鬼谷*, *Cassia Hill → 桂陵*, *Marrow Pass → 马陵道*.
    - *Ep. 13 (2026-12-24):* *Shang Yang, Lord Shang → 商鞅 / 商君* (the user's choice), *Xanthus → 秦孝公*, *Silas → 嬴驷 / 秦惠文王*, *Jenkins → 景监*, *Quincy → 公子虔*, *Jarvis → 公孙贾*, *Corwin → 公叔痤*, *Angus → 公子卬*; *Hollowgate → 函谷关*, *Hearthbank → 河西*, *Shang → 商邑*, *Redstone Keep → 秦都, from 350 BC 咸阳*.
    - *Ep. 14 (2026-12-24):* *Su Qin → 苏秦*, *Zhang Yi → 张仪* (the user's choice), *Humphrey → 楚怀王*, *Walden → 楚威王*, *Maximus → 秦武王*, *Clement → 陈轸*, *Zebulon → 昭阳*, *Quigley → 屈匄*, *Hollis → 韩宣惠王*, *Winslow → 燕文公*; *Dunmere → 丹阳*, *Larkfield → 蓝田*, *Hartvale → 汉中*, *the land of Shang → 商於*, *East-Hollow → 洛阳* (its later name), *the Halo Jade → 和氏璧* (episode 15 too).
    - *Ep. 15 (2026-12-24):* *Master Lin → 蔺相如*, *General Lian → 廉颇* (the user's choice), *Bai Qi → 白起*, *Owen → 赵惠文王*, *Colin → 赵孝成王*, *Zoran → 秦昭襄王*, *Milton → 缪贤*, *Kendrick → 赵括*; *Moonpool → 渑池*, *Cairnfell → 长平* (episode 16 too), *the Terrace Palace → 章台宫*.
    - *Ep. 16 (2026-12-24):* *Fenwick → 范雎*, *Wulfric → 王龁*, *Felix → 冯亭*, *Percival → 平原君*, *Lady Kendrick → 赵括之母* (episode 17 too); *Skyreach → 上党*, *Heronford → 河内*, *the Damson River → 丹水*.
    - *Ep. 17 (2026-12-25; all in `episode-17/names.js`):* *Sebastian → 信陵君魏无忌*, *Hob → 侯嬴*, *Zeke → 朱亥*, *Rosalind → 如姬*, *Ansel → 魏安釐王*, *Jonas → 晋鄙*, *Marlow → 毛遂*, *Lady Percival → 平原君夫人*, *Yule → 虞卿*, *Kaspar → 楚考烈王*, *Cedric → 春申君*, *Su Qin's little brother → 苏代*; *Yewford → 邺*, *Duskford → 杜邮*.
    - *Ep. 18 (2026-12-25; all in `episode-18/names.js`):* *Ying Zheng → 嬴政* (his real name), *Leopold → 吕不韦*, *Irwin → 异人*, *Jocelyn → 赵姬*, *Wallace → 王翦*, *Bennett → 王贲* (episode 19 too), *Huxley → 桓齮*, *Lennox → 李牧*, *Simon → 司马尚*, *Quinn → 赵王迁*, *Godfrey → 郭开*, *Julian → 公子嘉*, *Prince Dan → 燕太子丹* (episode 19 too); *Wildgoose Pass → 雁门关*, *Fallowdale → 肥下*, *Foxmoor → 番吾*, *Jackdaw Pass → 井陉关*, *Dawnhold → 代郡*.
    - *Ep. 19 (2026-12-25; all in `episode-19/names.js`):* real names kept: *Jing Ke → 荆轲*, *Qu Yuan → 屈原*, *Li Si → 李斯*, *Xiang Yu → 项羽* (episodes 20-24 too); *Gareth → 高渐离*, *Walter → 秦舞阳*, *Doctor Webb → 夏无且*, *Lance → 李信*, *Miles → 蒙恬* (episode 20 too), *Yardley → 项燕*, *King Jeremy → 齐王建*, *Horace → 后胜*; *Huxley → 樊於期 / 桓齮*; *Frostgate → 蓟城*, *the Yarrow River → 易水*, *Dewfield → 督亢*, *Plover Field → 平舆*, *the Mallow River → 汨罗江*; *the Imperial Seal → 传国玉玺*.
    - *Ep. 20 (2026-12-25; all in `episode-20/names.js`):* real names kept: *Liu Bang → 刘邦* (episodes 21-25 too), and *Ying Zheng, Li Si, Xiang Yu, Jing Ke* as before; *Zadok → 赵高* (episode 19's pale man), *Prince Fabian → 扶苏*, *Prince Harvey → 胡亥*, *Master Fogg → 徐福*, *Lawrence → 张良* (episodes 21-25 too), *Shelby → 史禄*, *Megan → 孟姜女*, *Scholar Cyril → 淳于越*, *Kit → 孔鲋*, *Ludlow, Hodge → 卢生、侯生*; *Highwatch → 上郡*, *Billowsand → 博浪沙*, *Sandmoor → 沙丘*, *the Langley Terrace → 琅琊台*, *Eastmarch → 东郡*, *the Boundless Palace → 阿房宫*, *Beacon Hill → 骊山*, *the Magic Canal → 灵渠*.
    - *Ep. 21 (2026-12-25; all in `episode-21/names.js`):* real names kept: *Li Si, Xiang Yu, Liu Bang*; *Chance → 陈胜*, *Wade → 吴广*, *Zeller → 章邯*, *Weston → 王离*, *Soames → 宋义*, *Ezra → 子婴*, *Yannick → 阎乐*, *King Humphrey the Second → 楚怀王熊心*, *Simeon → 司马欣*; episodes 22-25 too: *Fergus → 范增*, *Flint → 樊哙*, *Sherman → 萧何*, *Harlan → 韩信* (not yet named on screen); *Puddlewick → 大泽乡*, *Staghold → 巨鹿*, *the Harrow River → 漳水*, *the Heartland → 关中*, *the South Pass → 武关*, *Whitehart Ridge → 灞上*, *the Summer Palace → 望夷宫*, *Pembridge → 彭城*, *Swangate → 鸿门* (episode 22's).
    - *Ep. 4a-4c (2026-12-30; the three parts of episode 4):* *Sheldon → 荀息*, *Archie → 奚齐*, *Ewan → 夷吾 / 晋惠公*, *Yuri → 太子圉 / 晋怀公*, *Chauncey → 赵衰*, *Riley → 郤芮*, *Duke Eugene → 虞公*, *Gonzalo → 宫之奇*, *Pierce → 勃鞮 / 寺人披*, *Zelig → 公子絷*, *Landry → 栾枝*, *Elder Hutton → 狐突*, *Sheffield → 僖负羁*, *Cecil → 子西*, *Winston → 宛春*, *Jensen → 叔瞻*; *Ignis* is 秦穆公 and *Vira* 楚成王 here as in episode 1; *Yewmarch → 虞*, *Gorm → 虢*, *Pinewatch → 蒲城*, *Quillon → 屈邑*, *Lorwick → 梁*, *Harrowfield → 韩原*, *Nandale → 南阳*, *Bailey Field → 被庐*.
    - *Ep. 1 (the fall of Western Zhou, 烽火戏诸侯):* *Emperor Aurelian → 周幽王（幽王）*, *Consort Selene → 褒姒*, *Lord Vesper → 虢石父*, *Queen Maren → 申后*, *Lord Mordrek → 申侯*, *Prince Ilian → 太子宜臼 / 周平王*, *Prince Valen → 伯服*, *Warlord Ignis → 秦襄公*, *Old George → 晋文侯*, *Aaron → 燕君*, *Vex-Ahl and the End-Walkers → 犬戎王, 犬戎*; *the Hallowed Citadel → 镐京*, *the Great Beacon → 骊山烽火台*, *the new capital in the east → 洛邑*; the realms by their states: *Redstone Legion → 秦*, *Bog-Benders → 楚*, *Gilded Maritime → 齐*, *Frost-Iron Vigil → 燕*, *Jin → 晋*.
    - Original Episode 1 fantasy characters without a specific Spring & Autumn personage (*Florin → 弗罗林*, *Tusker-Khan → 獠牙汗*, *Spymaster Vira → 维拉*, *Commander Bram → 布拉姆*, *Old Pell*) retain their Episode 1 Chinese names, with their realm's state name beside them (*齐国，弗罗林领主*, *楚国密探首领维拉*).
- **Continuity across episodes:** titles and arcs carry over. Emperor Ilian stays Emperor, never "King". Lord Florin's
  retirement stands.
- **Words: never "kill"** (the user, 2026-12-14, on episode 2's "Kill them ALL!": "through out the episode and for
  future stories, don't use the word kill. Replace with defeat"). No line, subtitle, caption or title says "kill"
  ("killed", "killing"), in English or Chinese (杀, 杀光, 杀了, 秒杀). Say "defeat" (击败 / 打败 / 打倒) instead; a charge
  is "Charge!" / 冲锋, 冲啊, never 杀; riding out of a gate is 冲出, never 杀出. The prose of `STORY.md` keeps to it too.
  A story's draft is searched for both before it is reviewed: `grep -n -i -E "\bkill|杀" STORY.md`.

## 2. Where things are

| What | Where |
| --- | --- |
| Episode 1's film page and code | `broken-blocks-gemini4.html`; `src/cinema/brokenFilmGemini4.js` (staging, effects, soundtrack), `brokenStoryGemini4.js` (lines), `brokenSetsGemini4.js` (sets), `brokenCastGemini4.js` (cast), `brokenBattle.js` (the battle's blows) |
| Shared engine | `src/cinema/claudeDirector.js` (shots, mount, renderFrame), `claudeStage.js` (stage, `meshWorld`), `cineGait.js` (walking), `cineBake.js` (debris), `cineWater.js` (water and splashes), `epicSound.js` (all music and sound effects) |
| Film tools and guides | `film/README.md` (index), `film/guides/*.md`, `film/scripts/check-film-*.mjs` |
| Rendering | `scripts/render-film.mjs`; output folder from `scripts/outputDirs.mjs` (`EPISODES`: add a row for each new episode) |
| Comic and staging rules | [`common/COMIC_GUIDELINES.md`](COMIC_GUIDELINES.md) |

## 3. Skills and guides to use

In Claude Code, load the skill. Any other agent reads the guide.

**The skills come first, in the story as in the code** (section 0, "The story is written for the skills"). The list
of skills a movie may use, each with its guide and its test, is `film/README.md`, "Skills you can use in a movie": use
that list, not an older one. Every story beat and every shot is staged by one of them as its test stages it, and
anything else is an invention with its row in `INVENTIONS.md`.

| When | Skill | Guide |
| --- | --- | --- |
| Archers, volleys, a single arrow, a target brought down by arrows | `archery` | `film/guides/ARCHERY.md` |
| Two figures fighting with swords (or axes fought the same way) and shields | `sword-fight` | `film/guides/SWORD_FIGHT.md` |
| Poses, orders, runs, falls, a line-up; arm gestures (a wave, a point, a cheer, a prayer) | `body-acting` | `film/guides/BODY_ACTING.md` |
| Horses and riders, a charge, a fall from the saddle | `horse-riding` | `film/guides/HORSE_RIDING.md` |
| Placing and cutting shots, battle pace, hit-stop, slow motion, a host seen large | `camera-shots` | `film/guides/CAMERA_SHOTS.md` |
| Faces, lines, reactions | `facial-acting` | `film/guides/FACIAL_ACTING.md` |
| Light and colour, by default `natural` | `cinematic-look` | `film/guides/CINEMATIC_LOOK.md` |
| Skin, cloth, armour, an army's look | `character-surface` | `film/guides/CHARACTER_SURFACE.md` |
| Writing or staging any line or scene | `story-consistency` | `film/guides/STORY_CONSISTENCY.md` |
| Re-rendering only part of a film | | `film/guides/PARTIAL_RERENDER.md` |
| General film rules | | `film/README.md` |

## 4. The quality expected

The user watches the whole film and finds what the checks miss. Every complaint becomes a new check, not just a fix.

### Open in medias res (the cold open)
A reviewer's advice, adopted for every episode: **open in medias res**: 15 seconds of peak tension (a burning gate, a
betrayal, or a hilarious clash), then the title card. **Never open with a long narrated map or faction lecture.**
Episode 1 first opened with 1:05 of aerial tour naming the five realms one by one before the story moved, and YouTube
viewers click away during a lore opening.
- **About 15 s of the episode's peak, before anything else**: the battle at its height, the betrayal as it happens, or
  the funniest clash. Four to six clips of 1.5-4 s cut hard on action, a white flash on each cut, ending in black. The
  viewer is dropped into the middle of it and must ask "how did we get here?".
- **Then the title card**, then the story from its beginning.
- **The opening is one clip, clip 0, 15-25 s in all** (the user, 2026-12-28, of episode 3's 54 s opening in two clips: "clip 1 and
  clip 0 should be connected and essentially be the same thing, and the openning should be not very long and detailed.
  Episode 2 did the right thing"). Clip 0 = the studio logo (4 s), 6-12 hooks of 0.7-2.6 s, the title card (3 s).
  - **No second opening.** No prologue, cold-open scene or trailer act after the hooks: clip 1 is the first scene of the
    story, after the title. A prologue idea becomes one or two of the hooks, or it is a scene where the story reaches it.
  - **A hook is not a scene:** one clear action or one short cry, nobody introduced, nothing explained, no captions. One
    funny or tense beat may run over two or three hooks (the gold buckle in episodes 2 and 3).
  - **Cut from the finished clips**, their own frames and sound, in the story's order, without the ending. The model is
    `episode-2/clips/clip00/` (`timeline.js`, `hooks.mjs`, `make.sh`); episode 3's clip 0 is the same.
- **It is made last** (the user, 2026-12-22): in a new episode the cold open is only a placeholder in the plan, and work
  starts with the main story's first clip. The cold open's clips are made when all the main story's clips are finished
  (`film/README.md`, "The cold open is made last").
- **Keep the introduction of the world, after the title.** The cold open moves the tension to the front; it does not
  replace the introduction. Episode 1's tour of the five realms (one line and one shot of each realm with its lord and
  people acting: Ignis drilling the Legion, Vira's frogs, Florin's mariners, Aaron's wolves, Jin's villagers and
  piglins together) was cut along with the old opening, and the user asked for it back: viewers need to meet the
  realms before the lords arrive at court. Keep each realm's beat short (one line, 4-7 s), every realm *doing*
  something on screen, never a narrated list over a still map.
- **The film's own picture and sound**, not a separate edit. Declare it in the story file and the rest follows:
  `story.coldOpen = { length, clips: [{ at, from, to, subs }] }` (episode 1: `src/cinema/brokenStoryGemini4.js`,
  `COLD_OPEN = 15`, clips built from the siege's own times so they follow any retiming). `claudeDirector.js` draws each
  clip's frames, with the subtitles of its line when `subs` is set; the film's `soundtrack()` copies each clip's
  finished sound into the opening (the voices, the steel, the music), so whatever the sound work changes there, the
  hook carries it too.
- **Take the clips where no narrator speaks**: a narrator's half-sentence in a flash-forward makes no sense. At most
  one spoken line, a short cry that makes the viewer ask "why?". Episode 1: the gate bursting (2.2 s), the hero
  archer's arrow into the horde (1.5 s), fire falling from the sky (1.6 s), the Emperor's "Light the Great Beacon!
  Call the five realms! Save me!" (4.1 s), Vex-Ahl's sweep throwing two guards (1.8 s), Bram's shield shattered and
  Bram thrown (3.2 s), black to 15 s.
- **Everything else moves later by the cold open's length**: lines, shots and sounds are timed from the lines, so
  they follow. Anything timed in absolute seconds (a debug range like `renderAudioRange(472, 558)`, review times, a
  reported timestamp) must be read `COLD_OPEN` seconds later, and a render after adding one is a full render.

### Characters
- Every body is in one piece: head on the neck, arms at the shoulders, crowds included.
- Faces act. Brows, eyes and mouths show what the line says. Mouths move with the voice.
- Each character keeps their design, costume and title from the cast sheet in every shot.
- Nobody stands still while their story is told. Characters act out what the words say.
- Every character is built the same way, soldiers included (`film/guides/CHARACTER.md`). That means a rigged figure
  whose elbows and knees bend, a painted face that acts, and clothing and armour with detail. An army is a copy of a
  realm's polished cast soldier (`createModelArmy`), never instanced boxes. Episode 1's camps had a skin-coloured
  block for a head, no face and no arms (6:07).
- What a hand holds is gripped right and never passes through the body. Staffs, spears, tridents and torches stand
  upright in the fist (`hold: 'upright'`) whatever the gesture. Episode 1: George's staff went through his chest at
  5:16. `check-film-bodies.mjs` reports it.

### Motion
- The path drives the body. A route from `cineGait.js` gives the facing, the gait and the steps. Never `lerp` x/z under
  a standing pose, and never set yaw, phase or stride by hand for a moving body.
- Nobody slides, skates, crab-walks, teleports inside a shot, or walks into someone else.
- Runs lean and cover ground. Starts and stops take a step. Riders start outside the hills, not inside them.
- Fights: a slow wind-up, a fast strike, a hit-stop, then knockback on a real ballistic arc. Arrows fly on real arcs.

### Weapons and battle intensity
- Soldiers hold forged, polished weapons, never sticks (episode 1's Praetorians held a grey slab and a brown pole):
  grip, pommel, guard, bevelled blade and point; spears with a leaf head, bands and collar; each realm its own steel.
  The shared `sword()`, `spear()` and `axe()` in `src/cinema/brokenCastGemini4.js`; `film/guides/FIGHT_SCENES.md` 7d.
- The battle feels dangerous: shake and a lens punch-in on heavy blows, strongest in the hero's last stand, nobody in a
  melee frozen in one pose (`FIGHT_SCENES.md` 7e). The sound side: section 8 and the `sound-effects` skill.

### Physics and solids
- Nothing passes through anything solid: bodies, mounts, limbs and props stay out of terrain, walls, floors and
  furniture. Use the live ground height (`G(x, z)` or `groundAt`), never a hard-coded `y: G0` on a raised floor
  (Episode 2's Ch. III floor sat at `G0 + 1`, so `y: G0` sank Galen knee-deep into sandstone).
- **Separate sitting and standing spots on thrones and benches.** Stepping out of `sit: true` at the throne's coordinates
  leaves the actor's legs inside the seat cushion; move a rising speaker at least `1.1–1.3 m` forward onto clear dais stone.
- **Give walkways dry causeways across water features.** Salt evaporation pans, moats, and canals must have explicit
  `>= 2`-block dry stone walkways beside them so `cineGait` paths never cross water tiles and make walkers appear to
  hover on water.
- Anything broken on screen stays broken until it is repaired on screen. Debris settles and stays.
- Nothing pops into view. The set holds everything the story names: a moat and a fountain have water in them.
- **Ruins stand on the ground.** When a set is broken (a burnt palace, a breached wall), work out support from the
  ground up, layer by layer: a block stays only if the block under it stays, or, as a lintel, if two of its neighbours
  in the layer stay. A test of "open on three sides" spared 2-block arms sticking out of a wall into the air in
  Episode 1's ruins (each arm block touched the wall on one side). Broad soot patches, not block-by-block noise; smoke
  as soft fading wisps, never cubes.

### Lighting, framing and visual craft (from Episode 2's comic review)
- **Tame bloom on white quartz, calcite and snow sets.** Over-bright directional light (`LOOK.coast`, `sunI: 3.8`) hitting
  pure white `QUARTZ_BLOCK` / `SNOW_BLOCK` terraces blows out ankles, altars, and steps into a white haze (caught on
  Episode 2's Suncrown Bluff altar). Keep plaza walking surfaces textured with warm sandstone/chiseled cream accents
  and moderate sun intensity (`<= 3.0`).
- **Frame what automated shot checks miss.** `check-film-shots.mjs` checks center-head clipping and ray occlusion, not
  composition:
  - **Headroom for tall headgear:** Crowns, flat caps, plumes and tall chef toques clip at the top border unless medium
    shots keep `fov >= 38` and leave ~15–20% breathing room above the hat.
  - **Three-quarter two-shots over backs of heads:** Frame dialogues so both speaker faces and signature story props
    (dented belt buckles, chains, scrolls, sacrificial platters) read cleanly, not the back of an envoy's skull.
  - **Keep background extras behind the focal plane:** Patrols and messengers crossing in front of the lens turn into
    giant blurred helmets in the corner (`n-east`); route ambient movers behind the scene center.
- **An impact flash lights the blades, it does not hide them.** Three things stacked into one white orb over Bram's
  last stand in Episode 1, and lowering one of them was not enough:
  - **The flash light's distance, more than its strength.** A point light placed *at* the contact sits centimetres from
    armour and burns it white whatever its intensity (20 still did). Stand it ~0.9 m off the contact toward the lens,
    intensity 4-6, gone in 0.12 s.
  - **2D overlay glows:** a small tinted glow (radius ≤ 60 px, alpha ≤ 0.26), never a white centre; the shockwave ring
    and the sparks carry the hit.
  - **HDR spark colours** of 4× bloom into a blob when a dozen cluster at one point; keep them under 2×.
  Look at the exact contact frame (a parry's `t`) with cinema on (`export`, not `cine=off`): bloom is where it goes
  wrong, and a frame 0.1 s off the contact hides it.
- **Rich skies, no grey blobs:** Replace bare silhouette mountains with the terraced voxel alpine range shader (`makeHillShader`)
  and populate waterfronts, courtyards, and canyon rims with crates, banners, flora, hearths, and animated water (`cineWater.js`).

### Water
- Water looks like liquid. The surface moves with small waves, light glints off it, and rings spread from where
  something broke it (`animateWater` in `cineWater.js`).
- A splash is made of water: drops thrown up that fall back in and are gone, plus a crown of spray (`createSplashes`).
  **Never** use debris chips from `cineBake.js` for water. Those bounce on the pool floor and look like falling into
  broken glass.
- Someone wading or swimming leaves a wake of rings.

### Story and picture
- Every action, object, place, order and outcome a line states is on screen while it is said.
- A list is a montage. The gap between two lines is staged when the second depends on it.
- A conversation is shown, not only heard: a line that tells of a deed, a place, a plan or a past event cuts away to a
  scene of it, as episode 2's clip 11 does (the user, 2026-12-14: "you switch to scenes that shows what the
  conversation is about and trying to convey, this is very good"; `film/guides/STORY_CONSISTENCY.md` rule 15).
- Every important person and place gets a caption with its name and role, in both languages, the first time it is on
  screen in the episode, as clip 11 names Luvale's palace, Duke Lucian and Corin (the same review: "this is very good
  and useful"; rule 16). Each episode's `CONTINUITY.md` lists who and what has been named.
- No line is told over more than 3 s of still picture. Cut often, and never leave the camera dead still.
- No more than 3 s of picture without a meaningful sound anywhere (a line, a laugh, a cry, the ram, a blast); invented
  detail fits under them or inside those 3 s (section 0; `film/README.md`, general guideline 13).
- Lines are never cut short. The last words of a realm's sentence are heard in full.

### Sound
The film's sound must sound like a historical epic, never a video game. This was the hardest thing to get right in
episode 1 (section 8 tells the story).
- **No pitched synth sound effects.** No sine, triangle, sawtooth or square wave may slide far in pitch quickly: that
  includes the "boo" of a synth kick, the "pew/biu" of a laser and a grunt that chirps down.
- **No low boom.** No burst of low noise (under about 300 Hz) under the picture: no thump under hits, falls, steps or
  big moments, and no rumble sliding downward.
- **No low drum ringing as a note,** and no horn with a sub-octave or a big scoop in pitch.
- **Impacts are made of real materials:** steel on steel (a bright hit, inharmonic ringing, a scrape), wood (a knock,
  a crack, splinters), leather and cloth, chain mail rattling, grit and stone. They are short and mid to high in pitch.
- **Voices are breath, not tones:** a grunt is husky chest noise. An army's roar is many detuned voices with broad
  formants, steady in pitch, plus breath. It never glides up and down.
- **Battle beds:** steel near and far, shields, armour clatter and the roar swelling and falling under the duels on
  screen (`E.melee`).
- **Music:** strings, horns, a wordless choir and plucked strings. Drums are mostly the stick and the hide's slap,
  light in the low end. Timpani are damped and sparing.
- **Every spoken line is voiced** (the sound check reports `87/87 lines voiced` for episode 1).

## 5. Voices: one voice per character, through OpenRouter

Every line is spoken by a neural voice, acted from the character, the scene and the line before it. Episode 1 used
**Gemini 3.8 Flash TTS through OpenRouter** (`google/gemini-3.8-flash-tts`).

### The key
- The script reads `OPEN_ROUTER_API` (or `OPENROUTER_API_KEY`) from the environment. On Windows it also reads a key
  saved in the user environment after the shell started.
- Agents never read, print or copy the key. If it's missing, ask the user to set it, for example by typing
  `! setx OPEN_ROUTER_API <key>` in their own terminal.
- Calls are billed to the user's OpenRouter account, so voice only the lines that changed (below).

### What the story file declares
Episode 1's is `src/cinema/brokenStoryGemini4.js`. The script reads these exports:

| Export | What it is | Episode 1 example |
| --- | --- | --- |
| `SPEAK` | the language spoken: `'en'`, or `'zh'` to voice the Chinese | `'en'` |
| `GM_STYLE` | the series' acting direction, given with every line | "voice-acting in an epic fantasy animated series made of blocks, like a grand historical drama with sharp political comedy; clear emotions and crisp comic timing." |
| `VOICES` | one entry per character: `gm` (the Gemini voice), `gmAge` (who is speaking, in a few words), `persona` (name and character; the name is what comes before the colon) | `bram: { gm: 'Iapetus', gmAge: 'a grizzled Praetorian commander', persona: 'Commander Bram: honest, steady, battle-scarred legion commander; urgent and heroic' }` |
| `MOODS` | the mood of each scene | |
| `ACT` | an acting note for a line, by line id | `'ignis-gift': 'Proud and clipped; a tiny dry pause before "Mostly."'` |

- Each `VOICES` entry also keeps `voice`, `rate` and `pitch`, the free Edge voice. It's the default when `--tts` isn't
  given, and is good for quick drafts.
- Episode 1's whole cast of voices, as declared in `VOICES` in `src/cinema/brokenStoryGemini4.js`. The film used the
  Gemini voice; the Edge voice is only for drafts.

  | Key | Character | Gemini voice (`gm`) | Who is speaking (`gmAge`) | Lines | Edge draft voice |
  | --- | --- | --- | --- | --- | --- |
  | `narrator` | Narrator | Charon | a deep-voiced epic storyteller | 35 | en-GB-RyanNeural |
  | `emperor` | Emperor Aurelian | Puck | a vain, spoiled young Roman-style emperor | 9 | en-US-AndrewNeural |
  | `consort` | Consort Selene | Despina | an icy, aristocratic consort | 2 | en-GB-SoniaNeural |
  | `vesper` | Lord Vesper, the Pale Chancellor | Algieba | a pale, oily court chancellor | 2 | en-GB-ThomasNeural |
  | `bram` | Commander Bram | Iapetus | a grizzled Praetorian commander | 3 | en-US-GuyNeural |
  | `pell` | Old Pell | Algenib | an old beacon keeper | 5 | en-GB-RyanNeural |
  | `mordrek` | Lord Mordrek | Rasalgethi | a wronged, furious elder lord | 1 | en-GB-ThomasNeural |
  | `ignis` | Warlord Ignis of the Redstone Legion | Alnilam | a stern pillager warlord | 5 | en-US-DavisNeural |
  | `vira` | Spymaster Vira of the Bog-Benders | Kore | a sly witch spymaster | 4 | en-GB-LibbyNeural |
  | `florin` | Lord Florin of the Gilded Maritime | Fenrir | a round, flustered merchant prince | 5 | en-US-ChristopherNeural |
  | `aaron` | Aaron of the Frost-Iron Vigil | Orus | a grim northern vanguard captain | 4 | en-US-BrianNeural |
  | `george` | Old George of Jin | Schedar | an exasperated old regent | 4 | en-GB-RyanNeural |
  | `tusker` | Tusker-Khan of Jin | Zubenelgenubi | a towering grunting piglin gold-lord | 3 | en-US-DavisNeural |
  | `vexAhl` | Vex-Ahl, the Sculk-Warden Harbinger | Enceladus | an ancient sculk-warden harbinger | 1 | en-US-GuyNeural |
  | `herald` | Citadel herald | Achird | a formal court herald | 3 | en-US-AndrewNeural |
  | `princeIlian` | Young Emperor Ilian | Zephyr | an earnest, resolute young emperor | 1 | en-GB-RyanNeural |

  That makes 87 lines in all. Each character's full `persona` (the acting description) is in the story file.

- A returning character keeps their Gemini voice, `gmAge` and persona in every episode. Ilian, now Emperor, keeps
  Zephyr; Florin keeps Fenrir.
- A new character gets a Gemini voice nobody else in the cast has. The Edge draft voices repeat (Ryan has four
  characters), so they can't tell characters apart.
- Copy returning characters' entries from episode 1's `VOICES` into the new episode's story file rather than retyping
  them.

### Running it
Add the episode to `FILMS` in `scripts/narrate-claude.mjs`: the film name maps to its story file and the audio folder
(`'broken-blocks-gemini4': ['../src/cinema/brokenStoryGemini4.js', 'public/cinema-broken-g4/audio']`). Then:

```powershell
node scripts/narrate-claude.mjs broken-blocks-gemini4 --tts=gemini                 # every line that changed
node scripts/narrate-claude.mjs broken-blocks-gemini4 --tts=gemini n-open b-go     # only these lines
```

- **What each line gets.** The instructions say the language and who is speaking (`gmAge`), followed by `GM_STYLE`,
  the persona, the scene's mood, up to two lines just before it in the same scene, and the line's `ACT` note. Stage
  directions in brackets and quotation marks are not read out.
- **Only changed lines are voiced.** Each clip is stored with a hash of its request. A line whose words and direction
  haven't changed keeps its clip, and only new or changed lines cost anything.
- **Rate limit.** New OpenRouter accounts may ask Gemini TTS about 20 times a minute, so the script spaces its calls
  3.2 s apart, three at a time, and retries on 429 and 5xx errors.
- **What it writes.** `public/cinema-broken-g4/audio/<line id>.wav` (48 kHz) and `manifest.json`. The manifest holds
  each line's trimmed duration, a lip-sync envelope at 48 Hz, and a pitch check on questions. It needs `ffmpeg` on the
  `PATH` and a Python with numpy.
- **Never commit these files:** `public/cinema-*` is outside git.
- `episode 1 - Ashes of the Oath/runners/run-voices.cmd` runs it detached, with `ffmpeg` on the `PATH`. As saved, it voices the first cut (`broken-blocks-1`); change the film name before reusing it.

### What changes when a line is re-voiced
- **The timing changes from that line on.** The film times every line from its clip's `duration` in the manifest, so
  everything after a re-voiced line moves.
  - Run the checks again, and remake the comic (with its soundtrack).
  - Re-render every piece from that line to the end, not just the line's own piece.
- **Listen to every new clip.** Check the right character, the right words (no skipped or added words), the emotion the
  scene asks for, questions rising at the end, and no clipping or cut-off endings.

### Choosing voices
- `scripts/voice-audition.mjs` voices the same lines of each main character with several models and voices through
  OpenRouter: MiniMax `speech-2.8-hd`, ElevenLabs `eleven-v4` and Gemini.
- It puts them on one page beside the current recording (`outputs/<theme>/<film>-voices/index.html`), so the user can
  listen and pick.
- So far it has a plan only for `iron-door`. For a new episode, add a `PLAN` with each main character's lines and
  candidate voices, run it, and let the user choose before the whole film is voiced.

## 6. Checks: Comic Validation (`--comic`) vs. Full Video Render

### Fast Comic-Panel Checks (Required Before Generating a Comic)
Comic generation is a **fast story-validation pass** using only a handful of still frames (typically 40–90 panels), **not** a continuous video render. **Never run multi-minute continuous timeline scans (`6,500+` frames) when generating a comic.**

Instead, pass `--comic` so checks evaluate **only the exact timestamps that actually appear in the comic panels** (`l.start + duration * 0.45` and lineless action shot midpoints), finishing in seconds:

```powershell
node film/scripts/check-film-bodies.mjs <page>.html --comic
node film/scripts/check-film-solids.mjs <page>.html --comic
node film/scripts/check-film-shots.mjs <page>.html --comic
node film/scripts/check-film-sound.mjs <page>.html --wav     # verifies 0 video-game sweeps & writes soundtrack.wav
```

### Continuous Whole-Film Checks (Required Before Full `.mp4` Render)
Once the comic is approved and before starting a hours-long video render, run the full continuous checks across the entire timeline (`clean` required):

```powershell
node film/scripts/check-film-bodies.mjs <page>.html
node film/scripts/check-film-motion.mjs <page>.html
node film/scripts/check-film-solids.mjs <page>.html
node film/scripts/check-film-shots.mjs <page>.html
node film/scripts/check-film-story.mjs <page>.html --still   # and read the line sheets (--sheets) against the words
node film/scripts/check-film-sound.mjs <page>.html --wav
```

The checks don't see everything:
- **Look at the frames.** Make stills of every scene (`scripts/probe-film.mjs`), tiled into contact sheets, and the
  comic panels, then check boots and knees on the ground, headroom, props, water and the background.
- **Listen to the soundtrack.** Cut the battle and the big moments out of `soundtrack.wav` with ffmpeg and listen.
  A spectrogram (`ffmpeg -lavfi showspectrumpic`) shows a boom as a loud block under 150 Hz. It shows a pitched synth
  sound as diagonal lines (harmonics sliding). Any diagonal line under a hit is a problem: don't dismiss it as "just a
  grunt".
- `check-film-sound` reads the `sweeps` that `epicSound.js` records as each sound is scheduled: `sweep`, `boom`,
  `thump` and `ring`. A new instrument in `epicSound.js` must record its own risky sounds the same way.
- **Fast isolated 30 s slice verification:** A full 11-minute `check-film-sound.mjs` mix takes ~24 minutes. When debugging
  a reported timestamp (like Episode 1's `8m40–9m10`), slice/render just that 30 s battle window in headless Edge first,
  scan its DFT peaks + `E.sweeps` in ~20 seconds, verify the fix mathematically, and then run the full mix.

## 7. The comic (review before rendering)

The comic is how the user reviews an episode before a render. It has one full-quality still for every line (and one
for every shot with no line), each with the speaker, the Chinese and English text and the shot check's problems. It
plays as an animatic with **the film's own soundtrack**. A render takes hours; a comic shows the problems first.

```powershell
node film/scripts/film-comic.mjs <page>.html <set>      # e.g. broken-blocks-gemini4.html broken-blocks-gemini4
```

It writes `<set>-comic/` in the episode's folder (`index.html`, `img/*.jpg`, `comic.json`, `soundtrack.mp3`). The
folder opens with a double-click, no server needed.

- **Generate the soundtrack with the comic, every time.** The user reviews the picture and the sound together, so a
  comic without its soundtrack, or with an old one, is not finished.
  - Give every episode's comic a complete chapter-by-chapter musical & foley score matching *Lord of the Rings* /
    *Game of Thrones* weight (even in draft comic stage before full TTS voicing): hooves, anvil strikes, crossbow-on-buckle
    metallic ping, smashing iron chains, blizzard wind, war horns and steady chesty battle cries—not sparse placeholder
    chords.
  - A full run mixes `soundtrack.mp3` exactly as the film mixes it. It needs `ffmpeg` on the `PATH` (set `PATH` as
    `runners/run-render-water.cmd` does).
  - `--only=<line ids>` redoes only those panels, and **keeps the old `soundtrack.mp3`**. After any change to the
    sound, the lines or their timing, run it without `--only`, or delete `soundtrack.mp3` first, so the sound is mixed
    again.
  - Also run `check-film-sound.mjs` (section 6): the comic mixes the sound but doesn't check it for video-game sounds.
    Listen to the animatic's battles and big moments before handing it over.
- **Run the `--comic` panel checks first.** Run `check-film-bodies --comic`, `check-film-solids --comic` and `check-film-shots --comic` (or let `film-comic.mjs` run its Step-1 panel checks) so only the frames appearing in the comic panels are checked — never slow 6,500-frame continuous scans. [`common/COMIC_GUIDELINES.md`](COMIC_GUIDELINES.md) is the gate.
- **Look at every panel**, not only the exit code: boots and knees on the ground, nobody inside a block, headroom for
  hats, crowns and weapons, water that looks like water, a rich background, and the right character's face for each
  line.
- Run it detached (a `.cmd` in `runners/`), as a heavy process on its own. It loads the whole film in a browser and
  mixes the whole soundtrack.

## 8. Episode 1's "boom": what happened and what fixed it

The user heard a video-game "boo" or "boom" in the battle (around 8:51–9:10) after each round of fixes. In order:

1. **Synth kick drums.** The war drum, field drum and timpani were sine tones sliding down (120 → 48 Hz), and the
   gallop was too. They were rebuilt as struck skins (`membrane`: bandpass modes of a circular drumhead, hit by a
   mallet pulse). The first sound check flagged sine and triangle sweeps only.
2. **A low ringing war drum and the `boom` rumble.** The membrane drum still rang at 58 Hz for over a second on every
   beat, with a 140 → 70 Hz rumble. `E.boom` (low noise sliding 160 → 50 Hz) sat under every knock-back blow, every
   shattered shield and the Harbinger's steps.
   - The drum became mostly stick and hide, struck half as often.
   - `boom` was taken off the blows and steps.
3. **The Harbinger's war horn.** At 9:02 it was a 65 Hz sawtooth with a 33 Hz sub-octave and a scoop up in pitch: a
   three-second "BWOOO". It now sounds an octave higher, has no sub-octave and almost no scoop, and is highpassed
   under its note.
4. **The low thump in every impact.** `thud` was a burst of low noise under every hit, fall, shield, splash and hoofbeat.
   - It became a short mid-band slap.
   - `boom` became silent.
   - The low bursts in the sword clash, bow, arrow hit, footsteps and gate collapse moved above 450 Hz.
5. **Pitched voices and whooshes (Gemini's fix, which finally made it go away).** The thumps at 0:26–0:27 of the clip
   came with a grunt: a sawtooth chirping from 1.2× to 0.8× its pitch, a pitched "biu".
   - The army's roar scooped up and down. Sword swishes were a resonant whistle sweeping 500 → 2200 Hz, and so were
     the blink and the shield break.
   - Gemini rebuilt the grunt as breath noise and made the roar steady in pitch, through broad formants and a 1200 Hz
     lowpass.
   - Swishes became low-Q pink noise with a small sweep. The scrape, shield break and blink lost their sweeps.
   - Grunts were removed from the individual blows in the film.
   - The check now flags any waveform, not only sine and triangle, sliding more than 12% within half a second.

Lessons:
- When the user names a sound, find the exact moment, look at its spectrogram, and fix **every** layer playing there:
  the drum, the foley and the voices.
- Report what the plot shows, and say plainly that you haven't listened.
- `epicSound.js` is shared by every film (*The Warring States* too). A change there changes all of them the next time
  they're mixed.

## 9. Rendering

- **One heavy process at a time.** The machine has 16 GB, and a render, a sound check and a browser probe each take
  1.5–3 GB.
- **Run long jobs detached** (a `.cmd` in `runners/`, started with `Start-Process`). Claude Code stops its own
  background shells when memory runs low, but it doesn't stop detached processes. Log to `logs/`, and watch the log.
- **Partial re-render:** `node scripts/render-film.mjs --movie=<film> --redo=<from-to,...>` redoes only the 10 s pieces
  named (300 frames each, about 7 minutes per piece) and keeps the rest.
  - To find which pieces a change touches, probe for it. Episode 1's `probes/water-seen.mjs` painted the water magenta
    and counted it: 29 of 68 pieces had water.
  - `--redo=none` re-mixes only the soundtrack into the existing picture, in about 10 minutes. Use it for sound-only
    fixes.
- The source fingerprint covers `src/cinema/*.js`. A render loads its code once at the start (hot reload is off), so
  editing files mid-render doesn't disturb it. It does mean the render carries the code from when it started, so mix
  the latest sound in afterwards with `--redo=none`.
- Never commit, push or deploy anything under `outputs/`, nor any video or audio. The Films page changes only when the
  user gives the YouTube link.

## 10. Folder layout

There is one folder per episode, and `common/` holds what every episode shares. Renders and comics find their folder
by name through `scripts/outputDirs.mjs` (`EPISODES`).

- `common/`
  - `COMIC_GUIDELINES.md`: staging and comic rules (zero clipping, the checks before a comic, panel inspection); the comic itself is section 7 here
  - `cast_designs/`, `cast-designs-gemini4-hydrogen/`: the cast's concept art
  - `cast-sheet/`: the cast sheets
  - `shoot-cast*.mjs`: the scripts that render the cast sheets
  - `drum-levels.mjs`: compares the loudness of old and new drum sounds
  - `backups/`: backups of shared engine files (`epicSound-before-*.js`, `claudeStage-before-water.js`)
- `episode 1 - Ashes of the Oath/`
  - `broken-blocks-gemini4/`: the film (`broken-blocks-gemini4.mp4`; `-v1.mp4` is the cut before the fixes), its
    `segments/`, `soundtrack.wav` and the listening clip `battle-8m40-9m10.wav`
  - `broken-blocks-gemini4-comic/`: the comic and animatic
  - `broken-blocks-gemini4-comic-by-gemini/`: Gemini's version of the comic
  - `broken-blocks-1-comic/`: the first cut's comic
  - `logs/`: check and render logs
  - `runners/`: the .cmd files that run checks, comics and renders detached (`run-sound-check.cmd`, `run-render-water.cmd`)
  - `patches/`: the edits applied while fixing the film
  - `backups/`: files from before a change (film code, voices, manifest)
  - `probes/`: test frames, issue screenshots and probe scripts (`water-seen.mjs`)
- `episode 2 - The First Hegemon/`
  - `story.md`: the bilingual (English and Chinese) story and 8-chapter screenplay draft
  - `broken-blocks-2-comic/`: its comic
