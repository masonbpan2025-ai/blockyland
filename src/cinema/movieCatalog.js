const base = import.meta.env?.BASE_URL ?? '/';
const repo = 'https://github.com/masonbpan2025-ai/blockyland';
const blob = (path) => `${repo}/blob/master/${path}`;
const tree = (path) => `${repo}/tree/master/${path}`;

export const BROKEN_BLOCKS_PLAYLIST = 'https://www.youtube.com/playlist?list=PLUC9m-8ponuI';

// The quality bar both single-prompt demo films were held to; each prompt ends with it.
const QUALITY = `Make it feel like a polished animated short, not a slideshow:
- Give every character a distinct neural voice, one clip per line. Questions must rise like real questions, and voices are never sped up to fit.
- Faces must act: brows, eyes and mouths that change with the drama, blinking, and lips that move with the voice.
- Characters always face where they walk, never clip through each other or the set, and use their whole body: bending, kneeling, sitting, carrying.
- Build the sets from Blockyland's own blocks and textures. Paths sit flush with the ground, and buildings suit who lives in them.
- Use real camera grammar (wide shots, singles that respect the 180° rule, close-ups on reactions) and dissolves for jumps in time.
- Write an original pentatonic score that follows the story's turns and dips under dialogue, plus sound effects for footsteps, impacts and ambience.
- Add Chinese and English subtitles, a title card and an end card with the moral.
Follow src/cinema/CINEMA_GUIDELINES.md. Render at 1280×720 and 24 fps, review every shot and fix what looks wrong, then add the film to the Blocky Studio page.`;

// Flagship long-form series: ordered chronologically (Ep. 1 -> Ep. 2 -> Ep. 3) for binge-watching.
// Every thumbnail comes directly from YouTube (docs/SHIPPING.md: no rendered media in git or dist).
export const BROKEN_BLOCKS_EPISODES = Object.freeze([
  { id: 'broken-blocks-ep1', featured: true, badge: 'START HERE · EP. 01',
    title: 'One Fake Alarm. Five Betrayed Kingdoms', english: 'The Age of Broken Blocks · Ep. 1',
    duration: 819, theme: '13:39 · Fall of the Western Zhou', youtube: 'ZPBRKZjdkoo',
    description: 'An emperor lights the realm’s sacred war beacons as a joke to make one woman laugh. Five kingdoms march to save him—and discover the truth too late. Inspired by the real 771 BC Fall of the Western Zhou, rendered 100% in JavaScript with no Blender.',
    highlights: ['100% JS + Three.js', 'Multi-realm world sets', 'Full voiced cast & score'],
    code: [
      { label: 'broken-blocks/episode-1/', href: tree('src/cinema/broken-blocks/episode-1'), note: 'Full screenplay, cast, sets, duels & clip scripts' },
      { label: 'broken-blocks/GUIDELINE.md', href: blob('src/cinema/broken-blocks/GUIDELINE.md'), note: 'How every episode is planned, built & reviewed' },
      { label: 'film/README.md', href: blob('film/README.md'), note: 'The reusable film toolkit, skills & checks' },
      { label: 'cineTheater.js', href: blob('src/cinema/cineTheater.js'), note: 'Interactive browser Theater Mode preview' },
    ] },
  { id: 'broken-blocks-ep2', badge: 'LONGEST EPISODE · EP. 02',
    title: 'One Arrow. One Forgiven Enemy', english: 'The Age of Broken Blocks · Ep. 2',
    duration: 1298, theme: '21:38 · Rise of Qi', youtube: 'aQdFwbPLRTM',
    description: 'A cocky prince survives an assassination attempt on the road to the throne—and names the archer who shot him his Prime Minister. A 21-minute block-animated epic inspired by the rise of Duke Huan of Qi, complete with cavalry, castle sets, and dramatic court scenes.',
    code: [
      { label: 'broken-blocks/episode-2/', href: tree('src/cinema/broken-blocks/episode-2'), note: 'Episode 2 screenplay, castles, armour, horses & clips' },
      { label: 'cineRide.js', href: blob('src/cinema/cineRide.js'), note: 'Horseback riding, gaits, mounting & rider motion' },
      { label: 'cineArchery.js', href: blob('src/cinema/cineArchery.js'), note: 'Bow draws, arrow flight & volley staging' },
      { label: 'cineSwordFight.js', href: blob('src/cinema/cineSwordFight.js'), note: 'Blow-by-blow sword choreography & binds' },
    ] },
  { id: 'broken-blocks-ep3', badge: 'NEWEST · EP. 03',
    title: 'Five Realms, One Dragon: The First Hegemon', english: 'The Age of Broken Blocks · Ep. 3',
    duration: 980, theme: '16:20 · Northern Frontier & Chu', youtube: 'w-RB8JdhKDA',
    description: 'Northern raiders smash through Yan’s snowy gate, Westmarch burns in the west, and southern Chu refuses tribute with a dragon at its back. Diverse biomes, large armies, and multi-front storytelling—all built on the exact same browser engine.',
    code: [
      { label: 'broken-blocks/episode-3/', href: tree('src/cinema/broken-blocks/episode-3'), note: 'Episode 3 biomes, cast, sets & multi-front clips' },
      { label: 'film/guides/SCENE_MENU.md', href: blob('film/guides/SCENE_MENU.md'), note: 'Reusable scene menu for rapid episode production' },
      { label: 'film/guides/THEATER_MODE.md', href: blob('film/guides/THEATER_MODE.md'), note: 'Reviewing full clips live before rendering' },
      { label: 'cineRig.js', href: blob('src/cinema/cineRig.js'), note: 'Bendy joints, IK limbs & squash-and-stretch rigs' },
    ] },
].map(Object.freeze));

// Single-prompt short films: each began as one written brief and includes an interactive 3D preview.
export const MOVIES = Object.freeze([
  { id: 'stump-claude', title: '守株待兔', english: 'Waiting by the Stump', duration: 127,
    description: 'One lucky rabbit. One very bad plan. A farmer waits a whole season by a stump while his neighbour’s wheat turns gold.',
    theme: 'Fable · Luck & effort', youtube: 'mk7O2zUk1_c',
    preview: `${base}stump-claude.html`, note: 'The traditional fable, fully voiced: a hard-working farmer, a neighbour and her grandson, and a season of waiting.',
    prompt: `Make a two-minute short film of the Chinese fable 守株待兔 (Waiting by the Stump) inside Blockyland, using the game's own blocks and character models.

Story: A hard-working farmer hoes his field from sunrise to sunset. His neighbour, Auntie Li, and her young grandson Hu farm the next field, and Li teases him about his straight rows. One day a rabbit races out of the woods and knocks itself out on a tree stump (keep it non-graphic). The farmer can't believe his luck: rabbit stew, and he didn't lift a finger. He decides he never needs to work again, drops his hoe in the field and sits down by the stump to wait.

Show the neighbours' disbelief ("Grandma, what is he doing?" "Waiting for rabbits." "Really?"). Then show a whole season passing as a time-lapse. Weeds swallow his field while Li's wheat turns gold, and the one rabbit that does come runs off before he can move.

At harvest, Hu asks if any more rabbits came. "Not one." Li kindly gives him seeds for spring: a field waits for you, if you work it. He walks back to the hoe he dropped and starts clearing weeds as the sun sets. End on the moral: 偶然的好运，不能代替辛勤的劳动 (a lucky chance is no substitute for honest work).

${QUALITY}` },
  { id: 'well-see-claude', title: '塞翁失马', english: 'We’ll See', duration: 178,
    description: 'Moving day. Grandpa tells the story of the frontier horse, a wagon wheel breaks, and Mei has to decide what kind of big sister she is.',
    theme: 'Fable · Change & possibility', youtube: 'D7qG6BPl-jI',
    preview: `${base}well-see-claude.html`, note: 'An old parable inside a family story: a cast of distinct voices, expressive faces, and an ending at the village workshop.',
    prompt: `Make a three-minute short film of 塞翁失马 (We'll See) inside Blockyland, using the game's own blocks and character models.

Story: It's moving day. Dad has found work beyond the mountains, and ten-year-old Mei refuses to help pack ("It's the worst thing that has ever happened"). Her excited little brother Bo can't wait to ride the wagon. Grandpa sits beside her on the porch steps: "The worst thing? Maybe. Maybe not." Then he tells the parable of the old man at the frontier.

Stage the parable as a warm sepia storybook on its own set, with a hut, a corral and the frontier wall, and play all four turns. The old man's only horse runs away. It comes back with two wild horses. His son breaks his leg riding one. When soldiers take the village's young men, the son is spared. Each time the neighbours cry "What luck!" and the old man answers "Good luck? Bad luck? We'll see."

Back home, as Dad lifts the last trunk, a wagon wheel snaps. That's bad luck for Bo, who bursts into tears, and secretly good luck for Mei. She chooses to kneel beside him and pass on Grandpa's words: "Remember the horse? Bad luck? Maybe. We'll see." The broken wheel takes Dad to the village wheelwright, who admires the wagon he built and offers him work.

That evening the family decides to stay, for now. Bo asks, "Is that good luck?" Mei glances at Grandpa: "We'll see." Grandpa winks. End on the moral: 塞翁失马，焉知非福 (the old man lost his horse; who could say it wasn't a blessing?).

${QUALITY}` },
  { id: 'volume-layers', title: '一层一层数体积', english: 'Count Volume Layer by Layer', duration: 338,
    description: 'How many buckets fill a giant glass fish ball? Mei shows Bo with blocks: count every shape layer by layer, from a staircase to a pyramid, a ball and even a heart.',
    theme: 'Math lesson · Ages 9–14', youtube: 'tuoBzEWgPTI',
    preview: `${base}volume-layers.html`, note: 'A math lesson for ages 9 to 14: the triangle, pyramid, cone and sphere formulas, each found by counting layers of blocks.',
    prompt: `Make a short film inside Blockyland, using the game's own blocks and character models, that teaches elementary and middle school students where the volume formulas come from by counting blocks layer by layer. Make it intuitive, fun and easy to follow. Title it 一层一层数体积 · Count Volume Layer by Layer.

Story: Bo has built a giant glass fish ball and asks his big sister Mei how many buckets of water it will take to fill it. Mei says they can count it layer by layer, but should start with simpler shapes.

Start flat. A staircase N blocks wide and N high has 1 + 2 + … + N blocks; a flipped copy slides in to make an N × (N+1) rectangle, so the sum is N(N+1)/2. As the blocks get smaller the staircase becomes a triangle and the extra ½N fades away, which is exactly A = ½·B·H.

Then go 3D. Build a stepped pyramid N blocks high whose layers are 2N × 2N, 2(N−1) × 2(N−1), … down to 2 × 2. Six of these fill a 2N × 2N × 2N cube, so 6·Σ(2k)² ≈ (2N)³ and Σk² ≈ ⅓N³. Be honest that the block version overlaps: show the shared seam blocks in gold, shrink the blocks to show the seams thinning to nothing, and then show the limit with smooth pyramids that fit the cube exactly, so V = ⅓·S·H. Draw the analogy with two triangles making a square.

Next the ball: a half ball is a stack of circles whose radius squared at height k is R² − k², so its volume is Σπ(R² − k²) = π(R³ − ⅓R³) = ⅔πR³ (show Archimedes' cylinder-minus-cone with the same layers), and a whole ball is ⁴⁄₃πR³. Answer Bo: about 905 buckets for a radius of 6, and fill the ball layer by layer.

Finally show that every pointy shape follows ⅓·S·H: a cone, a tetrahedron, even a heart-shaped pyramid. Explain clearly why each layer is S·(k/H)²: the sides are straight lines from the point, so a layer k steps down is k/H as wide and k/H as deep. End at sunset by the full fish ball with all the formulas.

${QUALITY}` },
].map(Object.freeze));

// Agent Arena films: recorded from real games played by AI-coded bots (agentArena/).
export const ARENA_FILMS = Object.freeze([
  { id: 'arena-five-bots', title: 'Five Bots', english: 'SkyWars free-for-all', duration: 568,
    theme: 'SkyWars · 5 games', youtube: 'pXiKf2fv12g',
    description: 'Claude Opus 5.5, GPT-6.1 Sol, Gemini 3.8 Flash and DeepSeek V4.1 Flash each wrote a SkyWars bot, then the bots fought five free-for-alls on five maps they had never seen, with the scripted bot as the fifth player. Gemini took the series: two wins and 15 points.',
    code: [
      { label: 'scriptedArena.mjs', href: blob('agentArena/scriptedArena.mjs'), note: 'Runs the series: coding time, practice, the games' },
      { label: 'bots/ai/skywars/', href: tree('agentArena/bots/ai/skywars'), note: 'The four bots the models wrote' },
      { label: 'playbooks/skywars.mjs', href: blob('agentArena/scriptedBot/playbooks/skywars.mjs'), note: 'The scripted bot every model started from' },
      { label: 'arenaSeriesEdits.js', href: blob('src/cinema/arenaSeriesEdits.js'), note: 'The film’s edit and commentary' },
    ] },
  { id: 'arena-five-bots-r2', title: 'Five Bots: the Rematch', english: 'SkyWars with the closing zone', duration: 434,
    theme: 'SkyWars · 5 games', youtube: '9GTnPNXu6Kg',
    description: 'The same five bots on the same five maps, now with a closing zone that squeezes every match to a finish. Gemini won again with two wins and 14 points, and the scripted bot also won two games.',
    code: [
      { label: 'closingZone.js', href: blob('src/mods/closingZone.js'), note: 'The zone that ends a timed match' },
      { label: 'bots/ai/skywars/', href: tree('agentArena/bots/ai/skywars'), note: 'The four bots the models wrote' },
      { label: 'skywars-film-edit.mjs', href: blob('scripts/skywars-film-edit.mjs'), note: 'Cuts the film from the recording' },
      { label: 'fiveBotsR2Edit.js', href: blob('src/cinema/fiveBotsR2Edit.js'), note: 'The film’s edit and commentary' },
    ] },
  { id: 'arena-bedwars-five-r2', title: 'Bed Wars Arena', english: 'Five squads, second round', duration: 919,
    theme: 'Bed Wars · 5 games', youtube: '4G7j1cVB9jQ',
    description: 'Each model’s bot plays all four players of a squad, against the other models’ squads and the scripted bot’s, in five ten-minute games. In this second round Sol, Gemini and DeepSeek refined their bots and beds take real digging time. The scripted bot won: two wins and 13 points, ahead of Sol’s 12.',
    code: [
      { label: 'bedwarsArena.mjs', href: blob('agentArena/bedwarsArena.mjs'), note: 'Runs the Bed Wars series' },
      { label: 'bedwarsRefine.mjs', href: blob('agentArena/bedwarsRefine.mjs'), note: 'The second round of coding' },
      { label: 'bots/ai/bedwars/', href: tree('agentArena/bots/ai/bedwars'), note: 'The four bots the models wrote' },
      { label: 'playbooks/bedwars.mjs', href: blob('agentArena/scriptedBot/playbooks/bedwars.mjs'), note: 'The scripted bot every model started from' },
      { label: 'bedwarsFiveR2Edit.js', href: blob('src/cinema/bedwarsFiveR2Edit.js'), note: 'The film’s edit and commentary' },
    ] },
].map(Object.freeze));
