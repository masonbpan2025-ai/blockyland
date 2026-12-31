// Episode 2's places for cutaways (the pocket kit, src/cinema/cinePocket.js; film/guides/SKILL_CALLS.md rule 0c), 2026-12-15.
// Every place an episode 2 clip has built, by name: the builder that raises its blocks, the clip that owns its marks, its
// light and its look, and how another clip raises it in its own world. A cutaway to one of these is a real place of the
// story, on the game's land to its own horizon, never a plane at y 200 (guideline 15; the flashes of clips/flashes/ that
// stand on a hand-made plane are invention rows that this index replaces: see `instead`).
// Pure data: no page needed to read it (tests/brokenPlaces.test.js checks that every file and builder named exists).
//
// How a clip raises a place it does not own:
//   - the war room's clips (10, 21, 22, 23, 25) pass world options to clip 10's makeSets({ places, edit, land }): episode 1's
//     places by `places` (built by its own sets, their land by LAND_PLAN), episode 2's by an `edit` that calls the place's
//     builder from sets.js and `land` (sets.js LAND_PLAN2);
//   - every other clip's makeSets() takes no options (`raise: null` below): it cannot raise another place without an edit of
//     its sets.js. Its builder can still raise this place in ANOTHER clip's world (the builder is sets.js', not the clip's);
//     only the clip's own dressing (its edits, props and light key) is lost.
export const EPISODE1_PLACES = ['eastPalace', 'qi', 'yan', 'jin', 'qin', 'chu', 'citadel', 'ash'];   // (episode 1's brokenSetsGemini4.js PLACES: raised by `places`)

/**
 * The index. Each: id; what; world: the place key (episode 2's sets.js PLACES2 or episode 1's PLACES) its marks are in;
 * build: how its blocks are made (file and call); owner: the clip whose sets.js dresses it (and its makeSets call); also: the
 * clips that show it; light: its SCENE_LIGHT key(s), as the owner defines them; floor: where a figure stands (y);
 * raise: the world options that raise it in a war-room clip (clip 10's makeSets), null when only an edit can;
 * note: what stops it being raised as it is, if anything.
 */
export const PLACE_INDEX = [
  { id: 'goldportHall', what: 'Goldport\'s Gilded Throne Hall (the dais, the half-steps, the high windows; episode 1\'s throne on the dais)', world: 'goldport',
    build: ['sets.js', 'buildGoldport'], owner: ['clips/clip03/sets.js', 'makeSets()'], also: ['clip05 (by night)', 'clip09', 'clip17'], light: ['e2Hall', 'e2HallNight'], floor: 6,
    raise: { edit: 'buildGoldport (clip 10 already builds Goldport)' }, note: 'the throne and its window light are the place goldportThrone (below), raised in any clip that builds this hall' },
  { id: 'goldportThrone', what: 'The throne on the Gilded Throne Hall\'s dais (episode 1\'s throne(), clip 3\'s width and depth, facing west), the hall\'s high windows\' daylight and the two lamps before the dais; the cast\'s crown prop at rest on its cushion (clip 5\'s rest)', world: 'goldport',
    build: ['clips/clip03/throne.js', 'raiseThrone(scene, at), restingCrown(scene, at, { scale })'], owner: ['clips/clip03/sets.js', 'makeSets()'], also: ['clip05 (by night, its own braziers)', 'clip06 (the flash under cr-cry)', 'clip08 (the flash under ja-tea4; its hall from clip09 dressHall)', 'clip09 (dressHall)'], light: ['e2Hall (throne.js defines it)', 'e2HallNight'], floor: 'DAIS 8 (the dais top; the hall floor 6)',
    raise: { needs: 'goldportHall (buildGoldport in the clip\'s world edit)', call: 'raiseThrone(scene, (x, y, z) => K.placeAt(\'qi\', [x, y, z]))', crown: 'restingCrown(scene, at, { scale: a head\'s world scale })' }, note: 'the 2026-12-15 export of clip 3\'s own (its picture unchanged); the flashes are clips/flashes/v2/throneFlash.js' },
  { id: 'goldportWarRoom', what: 'Goldport\'s war room (the table, the game\'s map, the realms\' pins, the windows\' lights, the azure carpet and flags)', world: 'goldport',
    build: ['sets.js', 'buildGoldport'], owner: ['clips/clip10/sets.js', 'makeSets({ places, edit, land, gain })'], also: ['clip21', 'clip22', 'clip23', 'clip25', 'clip26'], light: ['e2War'], floor: 'clip10/sets.js F',
    raise: 'the owner: its makeSets takes world options, so every place below can be raised inside it' },
  { id: 'goldportPlaza', what: 'Goldport\'s plaza by night (the lamps, the pot)', world: 'goldport', build: ['sets.js', 'buildGoldport'], owner: ['clips/clip04/sets.js', 'makeSets()'], also: [], light: ['e2Plaza'], floor: 'clip04/sets.js F', raise: null, note: 'night: its own moon (MOON, PLAZA_NIGHT)' },
  { id: 'goldportGate', what: 'Goldport\'s front gate and the sand road west of it (WEST, x -262..-177)', world: 'goldport', build: ['sets.js', 'buildGoldport'], owner: ['clips/clip06/sets.js', 'makeSets()'], also: ['clip08 (by night)', 'clip17', 'clip20'], light: ['e2Gate'], floor: 4,
    raise: { edit: 'buildGoldport plus the sand road (clip06/sets.js makeSets\' edit: not exported, copy its loop)' }, note: 'the road\'s sand is clip 6\'s edit, inside makeSets' },
  { id: 'goldportTreasury', what: 'Goldport\'s treasury by night (the desk, the lamps)', world: 'goldport', build: ['sets.js', 'buildGoldport'], owner: ['clips/clip18/sets.js', 'makeSets()'], also: [], light: ['e2Treasury'], floor: 'clip18/sets.js F', raise: null,
    note: 'its gameLook has a night sunDirection override: a day flash in it must use the kit\'s sky() (cinePocket createPockets().sky), as clip 18\'s fix does by hand' },
  { id: 'goldportSquare', what: 'Goldport\'s parade square (the drill)', world: 'goldport', build: ['sets.js', 'buildGoldport'], owner: ['clips/clip22/sets.js', 'makeSets({ seen })'], also: ['clip23', 'clip26'], light: ['e2Drill22', 'e2Parade'], floor: 4, raise: { edit: 'buildGoldport' } },
  { id: 'quay', what: 'Qi\'s quay, Florin\'s villa, Goldport\'s palace steps (episode 1\'s Qi)', world: 'qi', build: ['episode 1 brokenSetsGemini4.js', 'buildSets places: [\'qi\']'], owner: ['clips/clip02/sets.js', 'makeSets()'], also: [], light: ['realmQi'], floor: 4,
    raise: { places: ['qi'] } },
  { id: 'luvaleGate', what: 'Luvale\'s city gate in its east wall (x -17..-16, z -3..3) and the gate square', world: 'luvale', build: ['sets.js', 'buildLuvale'], owner: ['clips/clip11/sets.js', 'makeSets()'], also: ['clip22 (the gate, the wall)'], light: ['e2GateLu', 'e2WallLu'], floor: 'clip11/sets.js F',
    raise: { edit: 'buildLuvale', land: ['luvale'] }, note: 'the gate\'s leaves and bar are clip 11\'s (INVENTIONS I11-*), made in its makeSets' },
  { id: 'luvalePalace', what: 'Luvale\'s stone war hall (x -43..-18, z -31..-13) and the Duke\'s palace rooms: the storehouse and the ancestral temple (ROOMS)', world: 'luvale', build: ['sets.js', 'buildLuvale'], owner: ['clips/clip11/sets.js', 'makeSets()'], also: [], light: ['e2HallLu', 'e2RoomLu'], floor: 'clip11/sets.js F',
    raise: { edit: 'buildLuvale', land: ['luvale'] }, note: 'the two rooms are clip 11\'s `edits(st)`, not exported: another clip gets the war hall, not the rooms' },
  { id: 'wheatStrip', what: 'the field with the wheat strip: Luvale\'s highway, its fields grass but for three rows by the road (STRIP, x 106..132, z -9..-7)', world: 'luvale', build: ['sets.js', 'buildLuvale'], owner: ['clips/clip11/sets.js', 'makeSets()'], also: ['clip08 (the same grass edit)', 'clip07'], light: ['e2MarchLu', 'e2Highway'], floor: 'clip11/sets.js F',
    raise: { edit: 'raiseField of clips/flashes/v2/field.js (buildLuvale, then the grass loop of clip11/sets.js edits(); STRIP is exported)', land: ['luvale'] },
    instead: 'clips/flashes/field.js (the farmer and the guards on a 1400 m plane at y 200): the real strip is here; clips/flashes/v2/field.js is the port (fieldScene2, FIELD_AT)' },
  { id: 'luvaleHighway', what: 'Luvale\'s highway and its verge (the gravel road, the wheat), where Luvale\'s column marches', world: 'luvale', build: ['sets.js', 'buildLuvale'], owner: ['clips/clip06/sets.js', 'makeSets()'], also: ['clip07', 'clip08', 'clip11 (the march)'], light: ['e2Highway', 'e2MarchLu'], floor: 4,
    raise: { edit: 'buildLuvale', land: ['luvale'] }, instead: 'clips/flashes/march.js (the column on a plane at y 200)' },
  { id: 'dryford', what: 'the Dryford tea camp on Luvale\'s highway verge: the game\'s campfire and cauldron at FIRE (luvale [40, 5])', world: 'luvale', build: ['sets.js', 'buildLuvale'], owner: ['clips/clip08/sets.js', 'makeSets()'], also: [], light: ['e2Highway'], floor: 'clip08/sets.js F',
    raise: { edit: 'buildLuvale, then the campfire and cauldron at FIRE (exported)', land: ['luvale'] } },
  { id: 'juraRoad', what: 'Jura\'s red-clay road and gorge, the ambush\'s shelf and bay', world: 'jura', build: ['sets.js', 'buildJura'], owner: ['clips/clip07/sets.js', 'makeSets()'], also: ['clip06', 'clip08', 'clip09'], light: ['e2Gorge', 'e2GorgeW'], floor: 4,
    raise: { edit: 'buildJura, then ambushPocket(st) (exported by clip07/sets.js)', land: ['jura'] } },
  { id: 'longspoon', what: 'Longspoon: the valley\'s neck between red-clay ridges, the mud and its pools, the mounds, the plain to the east', world: 'longspoon', build: ['sets.js', 'buildLongspoon'], owner: ['clips/clip12/sets.js', 'makeSets({ merge })'], also: ['clip13', 'clip14', 'clip15', 'clip16'], light: ['e2LsHost', 'e2LsKing', 'e2LsWall'], floor: 'clip12/sets.js F',
    raise: { edit: 'buildLongspoon', land: ['longspoon'] }, note: 'clip 12\'s dawn mist and the drums are its makeSets\' own',
    instead: 'clips/flashes/routs.js `rout` (Qi\'s rout on a plane at y 200): the real Longspoon is here' },
  { id: 'kestrel', what: 'Kestrel\'s hill, platform (top y 9) and the peace altar', world: 'kestrel', build: ['sets.js', 'buildKestrel'], owner: ['clips/clip19/sets.js', 'makeSets()'], also: ['clip20'], light: ['e2Kestrel'], floor: 10,
    raise: { edit: 'buildKestrel', land: ['kestrel'] } },
  { id: 'yanKeep', what: 'Yan\'s Frost-Iron Keep in the snow (episode 1\'s) with the watchtower as the gatehouse of Yan\'s castle (yanCastle.js, 2026-12-22), the white field before it', world: 'yan', build: ['episode 1 brokenSetsGemini4.js + sets.js', 'places: [\'yan\'] + buildWatchtower'], owner: ['clips/clip24/sets.js', 'makeSets()'], also: ['clip25 (flashes)'], light: ['e2Yan'], floor: 'clip24/sets.js F',
    raise: { places: ['yan'], edit: 'buildWatchtower' }, note: 'the white field (trees cleared, snow block) is clip 24\'s edit inside makeSets: copy it for the same look' },
  { id: 'yanSnow', what: 'the white field before Yan\'s keep where the Mountain Raiders mass (trees and snow layers cleared, the ground the game\'s snow block), clip 24\'s', world: 'yan', build: ['clips/clip24/sets.js', 'snowField (exported)'], owner: ['clips/clip24/sets.js', 'makeSets()'], also: ['clip25 (the Raider Chief\'s flash, clip25/chief.js)'], light: ['e2Yan'], floor: 4,
    raise: { places: ['yan'], edit: 'snowField of clips/clip24/sets.js (clip 22\'s makeSets takes it in `edits`)' }, note: 'the raider host is the realm-host kit\'s (cineRealmHost realmHost: the Chief as ruler, no aide, clip 24\'s two raider templates in their snow skirts; clip25/chief.js chiefCast); no REALMS row: the raiders are no realm' },
  { id: 'eastHollow', what: 'East-Hollow (episode 1\'s Eastern Keep): its hall and its yard', world: 'eastPalace', build: ['episode 1 brokenSetsGemini4.js', 'places: [\'eastPalace\']'], owner: ['clips/clip01/sets.js', 'makeSets()'], also: ['clip22 (the hall)', 'clip24 (the toss flash)', 'clip25'], light: ['e2Hall22', 'e2Toss'], floor: 4,
    raise: { places: ['eastPalace'] } },
  // ---- episode 1's realm seats: no episode 2 clip has built them; raised by `places`, their land by episode 1's LAND_PLAN (Jin savanna, Qin badlands, Chu mangrove swamp)
  { id: 'jinYard', what: 'Jin\'s keep and yard (episode 1)', world: 'jin', build: ['episode 1 brokenSetsGemini4.js', 'places: [\'jin\']'], owner: ['episode-1 clips/clip20/sets.js', 'makeSets()'], also: ['episode 2: the giants cutaway (pockets/clip21giants.js)'], light: ['realmJin'], floor: 4, raise: { places: ['jin'] } },
  { id: 'qinField', what: 'Qin\'s parade ground before its wall and gate (episode 1)', world: 'qin', build: ['episode 1 brokenSetsGemini4.js', 'places: [\'qin\']'], owner: ['episode-1 clips/clip20/sets.js', 'makeSets()'], also: ['episode 2: the giants cutaway'], light: ['realmQin'], floor: 4, raise: { places: ['qin'] } },
  { id: 'chuDeck', what: 'Chu\'s deck and dock in the bog (episode 1)', world: 'chu', build: ['episode 1 brokenSetsGemini4.js', 'places: [\'chu\']'], owner: ['episode-1 clips/clip20/sets.js', 'makeSets()'], also: ['episode 2: the giants cutaway'], light: ['realmChu'], floor: 4, raise: { places: ['chu'] } },
];

/**
 * The realms, for a cutaway of a realm's might (cineRealmHost: a ruler before his host). From the episode's records only:
 * episode 1's realm flags (episode-1 clips/common.js REALM_FLAGS), episode 2's CONTINUITY.md §1 (the cast, the colours) and
 * cast.js's colours. seat: where the host stands in the realm's own place (own coordinates of `place`) and the way the ruler
 * faces; the realm host's fitLayout moves it to the nearest clear ground if a building stands there. cast: [episode, id]
 * (episode 1's figures by episode 1's makeFigure, episode 2's by its own). flag: a REALM_FLAGS key (poleFlag), or
 * { colour, band } for a realm episode 1 has no flag for (a cloth of the realm's colour with a band, as clip 6's Luvale
 * banner, INVENTIONS I6-1). host: the soldiers copied (numbered templates where the cast has them), the props kept.
 * open: what the records do not settle.
 */
export const REALMS = {
  jin: { name: 'Jin', zh: '晋', place: 'jin', light: 'realmJin', colours: ['#5a2a7a', '#e8c040'], flag: 'jin',
    ruler: [1, 'george'], aides: [[1, 'tusker']], host: { cast: [1, 'jinWarden'], numbered: true, keep: ['axe', 'sword', 'weapon', 'shield'] },
    seat: { at: [10, -58], yaw: Math.PI }, open: 'George and Tusker are episode 1\'s lords of Jin; episode 2\'s CONTINUITY §1.1 does not list them yet' },
  qin: { name: 'Qin', zh: '秦', place: 'qin', light: 'realmQin', colours: ['#7e1a16', '#2a2a2a'], flag: 'qin',
    ruler: [1, 'ignis'], aides: [], host: { cast: [1, 'qinCrossbow'], numbered: true, keep: [], army: { weapon: 'sword' } },   // (episode 1's clip 20 legion: the crossbows put down, the army kit's swords: no crossbow is a way to fight, R1)
    seat: { at: [-84, 14], yaw: 0 }, open: 'Ignis is episode 1\'s lord of Qin; episode 2\'s CONTINUITY §1.1 does not list him yet' },
  chu: { name: 'Chu', zh: '楚', place: 'chu', light: 'realmChu', colours: ['#1a8e9c', '#2a4a3a'], flag: 'chu',
    ruler: [1, 'vira'], crowned: true, aides: [[1, 'bogAssassin', 0], [1, 'bogAssassin', 1]], host: { cast: [1, 'bogAssassin'], numbered: false, keep: ['weapon', 'sword', 'axe', 'dagger', 'knife'] },
    seat: { at: [-80, 30], yaw: Math.PI }, note: 'crowned King (episode 2 clip 1: clip01/flash.js crownOn)' },
  yan: { name: 'Yan', zh: '燕', place: 'yan', light: 'realmYan', colours: ['#9aa0a8', '#2a3a5a'], flag: 'yan',
    ruler: [2, 'aaron'], aides: [], host: { cast: [2, 'yanScout1'], numbered: false, keep: ['sword', 'weapon', 'shield'] }, seat: { at: [96, -40], yaw: Math.PI } },
  qi: { name: 'Qi', zh: '齐', place: 'goldport', light: 'e2Drill22', colours: ['#2a62c4', '#e4b838'], flag: 'qi',
    ruler: [2, 'haldorArmour'], aides: [[2, 'bors']], host: { cast: [2, 'qiSwordsman0'], numbered: false, keep: ['sword', 'weapon', 'shield'] }, seat: null, note: 'Goldport\'s own square: clip 22 owns it (SQ, DRILL)' },
  luvale: { name: 'Luvale', zh: '鲁', place: 'luvale', light: 'e2GateLu', colours: ['#1d8a88', '#ece8de'], flag: { colour: '#1d8a88', band: '#ece8de' },
    ruler: [2, 'lucian'], aides: [[2, 'corin']], host: { cast: [2, 'luShield0'], numbered: false, keep: ['sword', 'weapon', 'shield'] }, seat: null, note: 'Luvale\'s own gate square: clip 11 owns it' },
  sorrel: { name: 'Sorrel', zh: '宋', place: null, light: null, colours: ['#a8502a', '#e2d4b2'], flag: { colour: '#a8502a', band: '#e2d4b2' },
    ruler: null, aides: [], host: { cast: [2, 'sorrelSoldier0'], numbered: false, keep: ['sword', 'weapon', 'shield'] }, seat: null, open: 'no ruler and no place in the records: a host only' },
  jura: { name: 'Jura', zh: '莒', place: 'jura', light: 'e2Gorge', colours: null, flag: null, ruler: null, aides: [], host: null, seat: null, open: 'no ruler, banner or soldiers in the records: its road only' },
};
