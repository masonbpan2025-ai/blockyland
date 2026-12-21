# Episode 2 · Honor the Emperor, Repel the Raiders · the plan

*(2026-12-09, from the reviewed `STORY.md` (R1-R14) and `REVIEW.md`. This is the cut into clips and what each clip is
made from. It is not a clip's plan: each clip's `ANNOTATED_STORY.md` is written only when its turn comes, after the
user has seen the clip before it (`GUIDELINE.md` §0).)*

**27 clips, clip 0 to clip 26, about 15½ minutes.**
- **Lengths:** they are estimated from the lines and the action under them. Episode 1's first plans ran 35-45% short,
  so a clip that runs long is split when its plan is timed, and the count may grow by two or three.
- **One place per clip:** every clip sets up only its own scene, except clips 6 and 17. Those are short montages
  across two or three places, as episode 1's clip 21 is.

---

## 1. Where everything comes from

**From episode 1 (the series' own, already reviewed by the user):**
- **Places,** in the world's far-apart layout (`common.js` `buildWorld`, `LAND_PLAN`):
  - Qi's harbour and Florin's villa: Goldport's quay;
  - the Eastern Keep's hall: East-Hollow (clip 20's hall, with the B-59 door and throne);
  - Yan's snowy slopes and keep.
- **Cast,** as their cast pages show them:
  - Emperor Ilian, crowned (`emperorIlian`);
  - the Herald;
  - Lord Florin;
  - Lord Aaron;
  - Qi's clerks.
- **Props and sound:**
  - the scrolls;
  - the siege ram;
  - burning roofs (`burningRoofs`);
  - Qi's anchor banner;
  - the game's water and splash, as clips 1-20 now have them (B-63).
- **Voices:** the voices of every returning character (`voices.js`).

**From the game:**

| The story's | The game's |
| --- | --- |
| horses, a warhorse in gold, pack beasts | the game's horse (at `horse-riding`'s sizes) and its golden horse armour; the donkey with a chest; the llama string (trader llamas follow on a lead) |
| sweet-berry jam | sweet berries |
| the brine cauldron, the tea | the cauldron over a campfire |
| carrots, potatoes, beetroots, melons | the items; a melon bursts as the game breaks a block |
| Jasper's tea set | the decorated pot |
| Galen's chains | the chain (hand-placed: `clips/INVENTIONS.md`, P-1) |
| the war room's map | `src/maps.js`'s map of the episode's own world |
| markers, tokens, the treasury | emeralds, gold and iron ingots, chests |
| banners of every realm | the game's banners (`createBannerGeometry`); Qi's anchor as episode 1's |
| Haldor's golden sword (2026-12-12, the user: a golden sword, not a mace), helmet, armour; Bors's shield; Corin's short blade | the game's golden sword, golden helmet and armour, the shield, the copper sword |
| ladders, the armour racks | the ladder, armour stands |
| the chef | a villager |
| the Mountain Raiders | a raid: pillagers (crossbows), vindicators (axes), the raid captain under his banner (the Raider Chief) |
| mud, red clay, snow | the game's mud, the badlands' terracotta, snow and powder snow |

**The skills** (all from `film/README.md`, "Skills you can use in a movie"; scene numbers from
`film/references/skill-tests/NOTES.md`):
- **For every clip:**
  - `facial-acting` and `body-acting`: every line, look and reaction, every gesture (a point, a catch, a throw, a hand
    to the throat, shading the eyes);
  - `camera-shots`: every lens;
  - `cinematic-look`: `natural` unless a named look fits very well;
  - `character-surface`: every figure.
- **By scene:**
  - `archery`: Galen's shot (S2, `archerShot`), the volleys, the arrows in the shields;
  - `horse-riding`: the race, the fall, the mounts, the charge, the stirrups;
  - `army-rush-battle` and the crowd shots: Longspoon and the Yan raid;
  - `sword-fight`: the coup, the wall, the countercharge;
  - `magic-vfx`: its fire only, for the burning tower (no magic in this episode);
  - `block-studio-logo`: clip 0.
- **Being built** (the user, 2026-12-09): `drumming`, with its Theater test. Longspoon's drum clips (13-15) wait for it and for the user's review of it.

## 2. The places

Each place is far from every other (more than 1.5 km), on the game's own terrain out to its own horizon.

| Place | From | The game's land | Clips |
| --- | --- | --- | --- |
| **Jura's road**, a red-clay gorge with an overhanging ledge | new | badlands (eroded badlands, banded terracotta), far from episode 1's Qin, which is also badlands | 0, 6 (end), 7, 8 |
| **East-Hollow**, the Emperor's timber hall | episode 1 (`eastPalace`) | plains | 1 |
| **Goldport, the quay and Florin's villa** | episode 1 (`qi`) | beach on a warm ocean | 2 |
| **Goldport, the city:** the Gilded Throne Hall, the plaza and front gate, the war room, the treasury, the parade square | new, inside episode 1's Qi place | the same land | 3, 4, 5, 6, 8 (gate), 9, 10, 17, 18, 20 (gate), 21-23, 25, 26 |
| **Luvale:** the stone war hall, the city gate, the highway out | new | plains (Lu's farmland) | 6, 11 |
| **Longspoon:** a narrow valley of mud between low clay ridges, a wide plain before it | new, at the pillager-invasion reference's scale (battles-from-history) | the game's mud floor between badlands ridges (to be measured in `CONTINUITY.md`) | 12-16 |
| **Kestrel:** a stone peace altar on an open hill | new | plains | 19, 20 |
| **Yan's Frost-Iron Keep:** the north wall and gate | episode 1 (`yan`) | snowy slopes | 24 |

Every set is laid out from its paths first, with doors and headroom to spare and seats fitted to the sitting body
(B-59). Interiors take their light from their own windows, fires and braziers.

## 3. The cast

- **Returning:**
  - Emperor Ilian (crowned);
  - the Herald;
  - Lord Florin (silk robe and house slippers: a robe change, made in the cast);
  - Lord Aaron (barefoot on the wall).
- **New, designed from history and their roles, each face its own:**
  - Haldor, with the gold buckle and the arrow hole in it;
  - Bors;
  - Galen;
  - Jasper;
  - Duke Xander;
  - Wylan;
  - Duke Lucian;
  - Corin;
  - the chef (the game's villager);
  - the two frontier captains;
  - Qi's nobles and guards;
  - the Goldport clerk and couriers;
  - Yan's sentry;
  - the Raider Chief, the game's raid captain made a cast figure whose face can act and laugh, as episode 1 made
    Vex-Ahl from the game's warden.
- **Armies,** as copies of polished cast figures:
  - Qi: swordsmen, archers, heavy cavalry in gold horse armour;
  - Luvale: shield men, archers, swordsmen;
  - Sorrel: banners and a rout only;
  - Yan's defenders;
  - the raiders.

## 4. The clips

The skill scenes named are the ones each clip starts from. Its own plan names every shot's scene and calls.

| Clip | Beats | Place | About | Lines and story sounds | Skill scenes it starts from |
| --- | --- | --- | --- | --- | --- |
| **0** | the studio logo; hooks from the episode's highlights, the buckle (P.1-P.4) at their core; the title. **Built last**, cut from the clips it copies, as episode 1's clip 0 (R15) | studio stage; the places of the shots it copies | 20 s | the logo's sound; each hook's own sounds; `ha-dying` | `block-studio-logo`; the copied clips' own shots (the speed builder's clip 0 for episode 1, B-64, is the model) |
| **1** | I.1 the Emperor's seal | East-Hollow | 25 s | `he-news`, `il-seal` | FACIAL S6 (ruler and messenger), S3 (dialogue); BODY arm gestures (a thing set down, a stamp); B-28 (2026-12-14): three flashes under `he-news` (ARM VI the toss and catch; CROWD C1/C2 the raid on a border hamlet; CROWD A2/A3 Chu's crowned ruler and host: `clip01/flash.js`); 2026-12-15 (rule 16): the four captions (`labels`: the hall, the Herald, Vira, Ilian; `chuThree` +0.3 s, `news3` -0.3 s); 2026-12-15 (parity): every shot marked (hall, dump, seal1: ARM G7; news1/news2: FACIAL S3a/S3b); no lens changed; 2026-12-15 (pocket kit): news2, seal1, seal2 level (the tilt sweep: calm dialogue); 2026-12-16 (grip sweep): the chair's arms out to 0.64-0.70 m, 0.11 m clear of him (his forearm was 28 cm in the left arm: SUNK, B-69) |
| **2** | I.2 Florin retires | Goldport quay, villa | 30 s | `cl-levy`, `fl-retire`; the door | FACIAL S3; BODY gestures (a toss, a point); CAMERA S2 (a dolly along the porters); B-28 (2026-12-14): two night flashes under `fl-retire` (CAMERA S12: the beacon on the NE tower; Florin in pajamas on his pig, HORSE S3: `clip02/flash.js`), and CAMERA S7 `travel` on the clerk's run; 2026-12-15 (rule 16): the three captions (the harbour, Florin, Xander); 2026-12-15 (parity): every shot marked; retire1 and retireB tilted 10 degrees (CAMERA S14); 2026-12-15 (pocket kit): levy1, read, retire1, retireB, retire2, toss and the pig flash level (the tilt sweep) |
| **3** | I.3 Xander's court | the Gilded Throne Hall | 35 s | `ba-whisper`, `ga-whisper`, `xa-decree`; the melon | FACIAL S5 (a court), S6; BODY (a kick, a throw); B-28 (2026-12-14): three flashes under `ba-whisper` (ARM G7 the medal at sunrise, BODY VI the headsman's lift at noon: `clip03/flash.js`; SWORD S10 the duke murdered: `flashes/murder.js`, shared with clip 10); 2026-12-15 (rule 16): the four captions (the hall, Bors, Galen, Wylan; `wylan` 2.6 s, `captains2` 3.4 s); `ba-whisper`'s subtitle 暗杀 -> 谋害 (no 杀); 2026-12-15 (parity): throne and block re-marked (BODY S15, S10); decree1, wylan2, decree2, out pushed 8% a second, wylan2 tilted 10 degrees (CAMERA S14); 2026-12-15 (pocket kit): the captains' flash on Yan's ground (yanF, 31.6 s, CAMERA S12; places.js yanKeep, clips/flashes/v2/frontier.js); the throne is clip03/throne.js (places.js goldportThrone); wylan2 level (the tilt sweep); 2026-12-16 (grip sweep): the medal's two fists side by side across it (off [0, 0, -0.34]: INTO 8 cm, B-37); the murdered duke laid as BODY_ACTING's test lays a body (lain, grounded: SUNK 19 cm, B-38; clips/flashes/murder.js, clip 10 takes it) |
| **4** | I.4 the midnight escape | Goldport plaza, night | 22.4 s | `ba-warn`, `ga-flee` | BODY (a hurried walk, a drag by the arm: S11's grab); CINEMATIC N4 (a plain night); 2026-12-14/15: B-28 `mount` (HORSE S2 `hurry`, clip 8's `quickOn` and mounting blocks: the two vault on at the parade square and gallop; 18.6-22.4); rule 15 `plot` (CAMERA S1 `watch`: Wylan and the captains on the palace terrace under "rebellion is already at the gate"); rule 16 Haldor's and Jasper's captions. 22.4 s; 2026-12-15 (parity): plot pushed 10% a second (CAMERA S1); bors1 and bors2 over the shoulder (FACIAL S3a/S3b); mount at HORSE S2 hurry's 8.2 m and 1.35 heads, the night opened up; 2026-12-15 (pocket kit): Luvale's gate flash under ga-flee (luF, 13.3 s, CAMERA S12; places.js luvaleGate, clips/flashes/v2/luvale.js) |
| **5** | I.4 the double coup | the Gilded Throne Hall | 25 s | `wy-coup`, the nobles' cry, `n-coup` | SWORD S10 (the finisher, down where he stands) ×2; BODY S16-S17 (collapse); BODY catch gesture; FACIAL (a cackle, the guards' glances); 2026-12-14/15: B-28 `nobles` is ARMY_RUSH S3 `stepOff` (besideTrack on the leading noble) with BODY II's draws one after another; 2026-12-15 (parity): wylan tilted 10 degrees, pushed 8% a second (CAMERA S14); guards: the lens goes 20 degrees round them (BODY S1); 2026-12-15 (pocket kit): wylan level (the tilt sweep); the draw swing not made: the story names a draw, not a swing, and the clip opens on the SHING with blades out (ANNOTATED_STORY); 2026-12-16 (grip sweep): Wylan laid in down2 as BODY_ACTING's test lays a body (lain, grounded on the dais: SUNK 14-25 cm, B-38) |
| **6** | I.5 the Great Race | Goldport gate; Luvale's highway; Jura's road | 30 s | the couriers' cry, `lu-escort`, `ba-ride`; drums, hooves | HORSE S4 (gaits), S3 (sizes); CROWD S10 (a column on the march, the llamas behind); CAMERA S6-S8 (the race's travel); B-28 (2026-12-14): DRUMMING S5, Luvale's drum corps at the gate, a 2 s shot `drums` before `luWide` (`clip06/drums.js`), and HORSE I `hooves` in the gorge; 31.5 s; 2026-12-15 (rule 16): the three captions (Luvale's gate, Lucian, Jura's road); 2026-12-15 (parity): esc2 is FACIAL S3b, Jasper's listener single at the walk (was the pair from the donkey's side); 2026-12-15 (pocket kit): the crown on the empty throne flash (thr, 1.4 s, CAMERA S12, the whole; places.js goldportThrone) |
| **7** | I.6-I.7 the ambush and the stage death | Jura's road | 45 s | `ga-bow`, `ha-brag`, `ha-hit`, `ba-gasp`, `ha-dying` | ARCHERY S2 / CAMERA S13 (the slow shot); ARMY_RUSH S11 (over the croup); HORSE S5 (the sliding stop: Bors reins in); BODY (wiping the mouth); FACIAL S4 (fear, then the wink); the horse's graze; 2026-12-15 (rule 15): `race` (HORSE S9 `ahead4`: the pair at the gallop in the gorge) under "if Haldor enters Goldport first" |
| **8** | I.7 the tea, and the dash; **I.8 the crowning and Dryford (B-23, 2026-12-14)** | Jura's road; Luvale's camp; Goldport gate; the Gilded Throne Hall (dawn); Dryford (the tea camp's set) | 58.6 s | `ja-tea4`, `ha-jam`, `no-crown2`, `ha-crown`, `ha-dryford2`, `ja-flee2`; the kettle, the portcullis, the crown, the knees on stone, the horns, the tables and cups | HORSE S2 (a quick vault onto the horse), S4 (the gallop by night; the gallop through the camp); FACIAL S3, S9; ARM pickUp, the crown keys (clip 10's gCrown), handOn; BODY kneel (clip 9's); CROWD S7 (fleeing, one turning wide); 2026-12-15 (rules 15-16, the audit's high row): `camp` (2.4 s, ARMY_RUSH S1 `plan`: Dryford's tea camp from high over it) before `order`, with the caption "Dryford · six days later". 58.6 s; 2026-12-15 (parity): every shot marked; the mix master -1.2 -> -3.6 dB: -13.6 -> -15.9 LUFS; 2026-12-15 (pocket kit): the empty-throne flash under ja-tea4 (thr, 14.0 s, CAMERA S12, the crown close) |
| **9** | II.1-II.2 the pickle cauldron and Father Galen (Haldor crowned from the first shot: `haldorCrowned`, B-23; B-29: the Jasper line gone, the caught archer named; B-28: two flashes of clip 7's arrow under 'You shot straight for my heart') | the Gilded Throne Hall; Jura's gorge (the flashes) | 59.7 s | `ha-pickle2` (B-29), `ba-plea`, `ga-six`, `ha-father`, `ch-soup`; the arrow's whiz and clang; the chain cut | FACIAL S6, S9 (two of different rank), S4 (contempt, joy); BODY throw gesture (the chef); ARCHERY S2 slow and hit2 (B-28, clip 7's calls); CAMERA S10, S12; BODY VI two-handed lift into SWORD IV's overhead on the chain (B-28); 2026-12-15 (rule 15): `arrest` (BODY S11's grab: Luvale's shield men march the chained Galen in at Goldport's gate, Qi's guards take his arms) under "We've caught the archer"; 2026-12-17 (stillness): Bors's kneel alive, the kit's idle over KPOSE (FROZEN 1.42 s in run, B-42) |
| **10** | III.1 the war room: "crush Luvale flat" | the war room | 55 s | `ha-lu`, `ga-no-lu`, `ha-snort` | FACIAL S3 (an argument), S6; BODY (a sweep of the arm); **2026-12-15 (the lead): the room's caption (`labels`), Luvale's column marching under "march an army" (shared flash `flashes/march.js`, clip 6's column), the rulers' flash moved to the throne hall's pocket; Jura's shelter not made (no Jura lord in the cast)**; B-28 (2026-12-14): the murder flash under `ga-no-lu` (SWORD S10, shared with clip 3: `flashes/murder.js`); **B-30 (2026-12-14)**: the helmet worn from the first frame, taken off in both hands (clip 8's crowning in reverse), `G.putDown` (ARM G7) bangs it on Luvale, `G.pickUp` (G6) and the crowning put it on again, never carried; B-28 row 4: BODY S11's straight-arm shove opens the doors; row 2: FACIAL S5's rulers in a line under "every realm sees a bully" (`clip10/lords.js`); the Jura flash (row 3) not made |
| **11** | III.2 Corin's three questions | Luvale's highway (Qi's column marching), the war hall, its window and wall; a storehouse, a temple, the street, the gate | 72.6 s (B-24) | the march (three lead it; a captain calls); captions for the palace, Lucian and Corin; `co-ask` (the host against the few on the wall), `lu-answer1` (bread and silk to the captains), `co-shake1` (the people), `lu-answer2` (the offering, the prayer), `co-shake2`, `lu-answer3` (two farmers judged), `co-nod`; the gate bar, the cheer | B-28: CROWD D1 (the march, one shot: high, the crane down to the three at its head, the call), B1, A3; ARM_ACTING G6-G7 (give, take), G4 (put down), G19 (pray), G3-G4 (the farmers' points, the ruling), G5 (the watchman's shade), G21 (cheer); FACIAL S6, S3; BODY S11 (blocking the doorway), bows; 11 of 21 shots copy a test scene; nobody vanishes (presence by the story's clock, lensCull) |
| **12** | III.3 the two hosts at Longspoon | Longspoon | 35 s | `ba-scout`, `ha-drum1`; the horses | ARMY_RUSH S1-S3 (both hosts, the orders); CROWD S1 (an army drawn up, the switch to a face); BODY S1 (each its own stance); B-28 (2026-12-14): HORSE_RIDING I `hooves` (the hoof sinking into the clay under "thick mud ahead", `mud`); B-33 (2026-12-15): the caption `Longspoon · dawn`; STORY_CONSISTENCY 15 cutaways `planks`, `rabbit` (ha-drum1) |
| **13** | III.4 the first drum: the charge into the mud, the pileup, the wall holds | Longspoon | 40 s (B-25) | the first drum, the CLACK, the pileup; the archers' captain's order and the volley; Corin's hand on Lucian's wrist | ARMY_RUSH S9-S10 (the cavalry charge), S21 (braced boards, the rider's cut); HORSE S5 (sliding stop, rear), the rider thrown over the neck; ARMY_RUSH S4-S6 (the volley from behind the boards); `drumming` (pending). B-25/B-28 (2026-12-14): ARCHERY S3 (the rank looses on its captain's order, `luCaptain0`), HORSE_RIDING S8 struck4/down4 (two close hits), HORSE_RIDING V ahead4/under4 and CAMERA_SHOTS S6 whip (the roar), BODY_ACTING S11 (Corin's grab); lines `lu-cap-loose`, `lu-reserve`; a battle clock per shot (clip13/ANNOTATED_STORY.md, round B-25) |
| **14** | III.4 the second drum: the infantry at the wall | Longspoon | 25 s | `co-hold1`, `ha-drum2`; the flatter drum, blades and arrows on the boards | ARMY_RUSH S14-S17 (single fights at the wall: sword on board); ARCHERY IV `duck` (a runner, his board up, arrows into it: shot `duck`, B-26); SWORD_FIGHT S10 = ARMY_RUSH S18 (the cut over the rim as the finisher, in slow motion, CAMERA S22: shot `rim`, B-28); ARMY_RUSH S25 (`go`, `ebb`, the foot at RUN 5.8 m/s, B-26); `drumming` (pending). 41.8 s (B-26) |
| **15** | III.5 the third drum and the countercharge | Longspoon | 68 s (B-27: could split at `wheel` 50.5 s) | `ha-drum3`, `co-drum2`; the drums, the rout | B-27/B-28 (2026-12-14): HORSE_RIDING VII groups7/first7/clash7 and the knock-offs (act VI fall6/on6), IV draw3/struck4/down4, the cut from the saddle, II start; ARCHERY (a Qi rider shot from his horse, a Qi swordsman struck where he stands); BODY_ACTING idles (the gasping three); FACIAL S2 (sees); DRUMMING S9-S11 (Corin's three lines), S8, S15; MAGIC_VFX S17 (the rising cavalry); ARMY_RUSH S7, S9; CROWD S7; HORSE S5 (Haldor's rear and wheel). Nobody hidden: `lensCull` only |
| **16** | III.6 the tracks and the banners | Longspoon | 30 s | `lu-chase`, `co-tracks`; the horn | HORSE S14 (quick dismount), S2 (vault on), the standing rider; BODY (a lookout shading his eyes); CROWD S7 (the rout seen behind); B-28 (2026-12-14): ARM G13 `throwOver` (the banner thrown at the lens), HORSE_RIDING V `under4` (hooves over a banner in the mud, `hooves`), BODY S11 by its beats (`catch`) |
| **17** | III.7 "Fluke!" and the war speedrun | the Gilded Throne Hall; Goldport gate; Chariot Hill (Luvale, B-41) | 41.1 s (B-41) | `ha-more`, `ga-ruin`, `ha-again-out2` + `ha-again-hill2` (`ha-again` cut in two at the "...", B-41); horns, the charge, the rout | FACIAL S3, S4 (fury); CAMERA S16 (`fightWhip`, the whip-pan); ARCHERY (arrows standing in his shield and cape); B-28 (2026-12-14): HORSE_RIDING III `hunted` + ARCHERY (the arrow seen coming on "Ow!", `hunt`); B-33 (2026-12-15): the caption `Sorrel · Qi's ally`; ARM G6-G7 give/take at a Goldport door (`ruin`, flashes/door.js, ga-ruin); B-41 (2026-12-16): the war speedrun restaged on the user's note: both hosts march out together under both banners, the battle at Chariot Hill in Luvale (CROWD S7 `chaseOver` on the riders' planned line, `CS.fleeing` for Sorrel's rout and Qi's fall back, CROWD S7's horse army for Luvale's riders), the whip-pans by `whipIn`, the remains trailing home through the gate |
| **18** | III.7 the treasury at night | the treasury | 25 s | `ba-wait`, `ga-wait`; the stamp | FACIAL S3 (a whispered two-shot); CINEMATIC (lamplit night, `natural`); B-28 (2026-12-14): CAMERA S12 (two 9-frame flashes, Longspoon's rout and the gallop for the gate, `clips/flashes/routs.js`) |
| **19** | IV.1 the war years and the knife at Kestrel | Luvale's fields, Goldport's treasury, Kestrel | 58.6 s (B-35) | `ha-boast`, `ga-cost`, `ha-gloat-cut` (cut of `ha-gloat`), `ke-knife`, `ha-ke` | BODY S11 (the grab of the sleeve); SWORD S2 (the blade held at guard: the copper sword); FACIAL S2 (locking in), S4 (fear); B-28 (2026-12-14): BODY S11 by its beats (the grab), CAMERA S11 `snap`; B-33 (2026-12-15): the caption `Kestrel · the peace altar · 681 BC`; the stolen field (`field`, flashes/field.js, ke-knife); B-35/B-36 (2026-12-15): the war years shown (CROWD S6 rushOne, S9, S3 standThree; CAMERA S8 inside; the treasury lens; field.js as the planting), the signing (ARM G7 putDown, clip 18's stamp; the treaty a copy of I20-1), the gloat level (S14 last), the dagger hidden until it comes up from the treaty; Luvale's host at the hill's foot and Lucian's guard of six |
| **20** | IV.2-IV.3 the double-cross, Galen's stop, the kept word | Kestrel; Goldport gate | 45 s | `ha-renege`, `ga-ke`, `ha-ke-give`, the envoys' murmur; the scabbard, the deeds | FACIAL S6; BODY (a dive behind the shield, a draw, a sheathe); HORSE S4 (the envoys riding in); CROWD S3 (a crowd that reacts); B-28 (2026-12-14): FACIAL S5 (the lords' faces: the dolly along the line, each his own reaction); B-33 (2026-12-15): the caption `Envoys of the smaller realms`; the envoys in their realms' colours |
| **21** | IV.4 "how do we lead this broken world?" | the war room | 35 s | `ha-awake`, `ga-pitch1` | FACIAL S6, S9; BODY (handing over the pointer, a point at a near thing); B-28 (2026-12-14): CAMERA S12 (the two rout flashes under "two wars burned our gold", shared with clip 18); the pocket kit (2026-12-15): CAMERA S12 flashes of Jin, Qin, Chu each on its name (CROWD A2/A3 realm hosts) with the caption, ARM G7 (the deeds slammed at Kestrel) and HORSE S4 (the envoys at the gate) under "one strip of dirt brought half the realms to our door", CROWD S3 (Chu's queen crowned before her host) on "ignore the Emperor" |
| **22** | IV.4 the blueprint | the war room | 55 s | `ga-pitch2`, `ha-ask-why`, `ga-honor` (three clacks) | FACIAL S3, S6; BODY (setting things down, three times); B-28 (2026-12-14): Galen's plan seen, DRUMMING S5 + CROWD S10 (the drill), ARM_ACTING G1 + G7 (the envoy at Luvale's gate), FACIAL S6 (Ilian's hall), CROWD S10 (the relief column), ARM_ACTING G21 (the wall cheers); 61.3 s; B-33 (2026-12-15): `emp` under "Emperor Ilian in his wooden hall", clip 1's raid (CROWD C1, clip01/flash.js) under "rescuing neighbors from raiders", `std2` under "Honor the Emperor"; rule 0b: the standard taken off the table (G6-G7), the envoy's gift from his belt (G6, G7); B-34 (2026-12-15), parity: the S1 two-shots rack (12 frames), gt/hg split in four, the set-downs a level G6/G7 medium, the raid lens travels, dril marked DRUMMING S5; follow-up: 9-frame place flashes (rule 0c) of the quay under "salt" and the treasury under "tax gold" (CAMERA S12); iron not flashed (no built place shows it) |
| **23** | IV.5 the banner raised | the war room | 30 s | `ha-climax`, `ba-end`, `ga-end`; the banners planted, the forge and drill drums | FACIAL S4 (resolve, joy); BODY S2-S3 (a fist on the map) ; B-28 (2026-12-14): CROWD S10 (the relief column on "every frontier", col) and CROWD S10 + DRUMMING S5 (the drill drums seen, dril); 39.6 s; B-33 (2026-12-15), rule 0b: the azure banner taken off the table (G6), lifted, slammed down (G7 at tempo .6, clip 10's); B-34 (2026-12-15), parity: the S1 two-shots rack, gl split, hs2 CAMERA S14, b2 rack banner to standard; follow-up: the treasury flash under "vaults" (CAMERA S12); hs2 and bo level (the tilt sweep) |
| **24** | V.1 "Since when does snow run?" | Yan's keep | 45 s | `ys-snow`, `ys-raid`, `aa-read`, `aa-help`, `ch-taunt`; the ram, the burning roof | FACIAL S1 (spotting a danger); CROWD S1 / ARMY_RUSH S19 (the raid at the wall); ARCHERY S3-S4 (fire arrows, the crossbows); episode 1's ram and `burningRoofs`; `magic-vfx` fire ; B-28 (2026-12-14): CAMERA S11 snap on the drifts (pov), CAMERA S21 follow on a fire arrow to the roof (fol, +1.2 s: 60.8 s); B-33 (2026-12-15): the captions (Yan with its Chinese, Aaron, the Raider Chief; ys-snow at 2.9); clip 1's toss (ARM_ACTING VI, clip01/flash.js) under "Nobody listens to your Emperor"; B-34 (2026-12-15), parity: the lone faces CAMERA S14, sc1b/sc3b over the sentry's shoulder racked to the hills, ar1b racked from the scroll; follow-up: Ilian in his hall under "East-Hollow" (clip 22's emp); the calm faces level (the tilt sweep); snowField exported (places.js yanSnow) |
| **25** | V.2 the courier at Goldport | the war room | 25 s | `ga-yan`; the courier's fall | BODY (a stumble and collapse onto the floor); FACIAL S6 ; B-28 (2026-12-14): the courier's stumble and knee, ARCHERY V through -> knee (dr); B-33 (2026-12-15): two flashes under ga-yan, clip 22's `emp` (FACIAL S6) and clip 1's raid (CROWD C1); B-34 (2026-12-15), parity: the S1 two-shots rack; Yan in his keep before his host (fYan, the pocket kit's realmCutaway, CROWD A2) as a 9-frame flash under "save Yan"; follow-up: the Raider Chief laughing before his host on Yan's snow under "laughing" (fChief, realmHost, CROWD A2); hr wider from gs's side |
| **26** | V.3 the host musters | the parade square | 30 s | `ha-march`, the host's roar; the drums, the swords on shields; the END card | BODY S2-S3 (the sword up, the troops' answer); CROWD S1 / S10 (a host drawn up, on the march); CAMERA S4 (`lowHero`) ; B-28 (2026-12-14): the drums march, then double on the order: DRUMMING S7 (dm) and S8 (d2) on the first doubled stroke; DRUMMING S16 (cd, up and back over the drums to the host into the card); 30 s; B-33 (2026-12-15), rule 0b: the helmet taken up in both hands and crowned (clip 10's B-30 beat); B-34 (2026-12-15), parity: gr S1 rack, hh CAMERA S14, the drummers nearer (dm, d2), cd with the drums in; follow-up: hh level (the tilt sweep) |

The likeliest to split when their plans are timed are the 45-55 s clips:
- clip 7, the ambush;
- clips 9-11, the cauldron, the war room and Corin's questions;
- clip 15, the countercharge;
- clip 20, Kestrel;
- clip 22, the blueprint.

So the episode is **about 27 clips**, up to about 30 if the long dialogue clips split.

## 5. Before the first clip

1. You approve `STORY.md` and this plan.
2. `CONTINUITY.md`:
   - the places measured on the game's land;
   - the cast with every costume change, including Haldor's gold, the mud on his armour after Longspoon, and Florin's
     robe;
   - the light per chapter;
   - each clip's join to the next.
3. The new cast on the cast page, every face varied and fitted. Then the structure page with the new places.
4. **Done before clip 13:** the `drumming` skill reviewed by the user (being built, 2026-12-09).
5. **The order of making:** clip 1 first, then on in story order by the speed process (the user, 2026-12-09); clip 0 last.
