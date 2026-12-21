# The Drums (战鼓) · the drumming skill test · ANNOTATED STORY

The plan written from `STORY.md` (same folder): what happens in time order, and for every shot the camera, who is in
focus and what each of them does, the calls that stage it, and what must be seen on its frames. It is kept in sync
with the code: the cut list and the beats are `src/cinema/skillTests/drummingStory.js`, the performance and the lenses
`drummingMoves.js`, the people `drummingCast.js`, the set, faces, light and sound `drummingFilm.js`.

- Written 2026-12-09 with the code (round 01). The numbers are the code's.
- Scratch tool (node, no browser): `study.mjs` in this folder plays the same moves on box figures, prints the check
  and the timing spreads, and draws strips of any shot (`node film/scripts/acting-strip.mjs
  film/guides/tests/DRUMMING/study.mjs s05 --out=<dir>`).

## 1. Decisions

| Decision | Why |
| --- | --- |
| The people and the place are the test's own (a host in teal, Oswin, Hetta, Dunn, Rook, the warden Aldous) | the brief: never a film's own characters or sets |
| No model scene, no reference frames | no drum shot in `film/references/` or `outputs/references/`; the standard is `DRUMMING.md`'s numbers ("Where the numbers come from") |
| One strike list a drummer drives his arms and his drum's sound | the skill's one rule (`DRUMMING.md` section 0) |
| The great drum is level, not leaning | the lens in front must see the mallet on the skin; a leaning drum is in the unit tests |
| The skins are at the hips (0.86 of a figure's height unit; the great drum 1.02 m) | the wrist's limit (`DRUMMING.md` limit 2) |
| The before/after is Hetta on her own drum with her own sticks | one figure, one lens, two performances: only the drumming differs |
| The cloth is `makeDrumCover` (hand-made, stiff panels) | the game has no cloth, cover or drape; `DRUMMING.md` limit 6 |

## 2. Globals

- 30 fps, 1332 frames, 44.4 s. Ground `GY = 3`. Everyone faces -Z (the lens side); +X is a drummer's right hand and
  the screen's left when the row is filmed from the front.
- **The line** (z = 0): drums at x = 4.2 (Oswin), 2.4 (Hetta), -2.4 (Dunn), -4.2 (Rook); the great drum at (0, 0),
  covered until 32.2 s; Aldous behind it. Each drummer's mark is found by `standAt` (never typed).
- **The host**: three blocks of 4 x 7 (84 copies of two surfaced soldiers, sword and board) at z = 5.4-5.9 and behind,
  standing (`cineCrowdShots.standing`); swords up from 38.2 s, each in his own time. Soft in the close shots and
  softer than the corps in the front wides (`fewSharp`, `behind: 3.6`); in the two shots along the row (8, 11) the
  five are 6-9 m deep, and the lens that holds them all holds the host as well.
- **The set**: a field, worn earth round the drums, the camp behind (six wool tents, three banners on poles), trees at
  the edges, hills. Morning sun in front of the corps and to its right, 38 degrees up. Look: `natural`, one for the
  whole film.
- **Beats** (`BEATS`): one beat at 120 from 0.5 s to 11.25 s through the solo (accent every 8th stroke), the before
  and the after (the cuts at 3.0, 4.5, 6.5, 9.0 and 11.5 s fall on strikes); march 90 from 11.5; doubled 180 from
  16.167 to 20.33; three rolls at 150 (first 20.9-22.95, second 23.9-25.95, third 26.9-29.2), power 1.15-1.25,
  1.0-0.85, 0.85-0.55, tired 0, 0.5, 1; the warden alone at 34.9, 35.8, 36.7; then 75 a minute from 37.3, the corps
  two strokes to each of his.
- **Sound**: each drum its own pitch (1.22, 1.30, 1.16, 1.26; the great drum 0.72 with a sub-bass thump) and pan (by
  its x); wind; the host's murmur under act II; the warden's shout on the order; breath after the third drum; the
  cloth's swish and fall; the mallet off the skin; his effort on each blow; the host's roar under the answer.

## 3. The shots

`f0` is a shot's first frame. "Few" is who the lens keeps sharp (at most five). In the close shots of a drummer (1, 4,
5, 9, 12, 14, 15) the drum's skin is among the few: with the heads alone the lens opened to f/0.22 and a stick on its
skin, a metre nearer than the face, was 10 px soft. With the skin (2.5 px soft at most) the host behind is 8-12 px soft.

| # | Time (s) | Shot | Lens (start; move) | Few | What happens | Seen when done |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 0-3.0 | I · the drummer and her drum | three-quarter front from her right, 3.6 m off, 34 degrees; push-in | Hetta | sticks ready from f0, the first stroke at 0.5 s, then 120 a minute: right, left | both sticks in fists; tip on the skin on each sound; the knees and the trunk answer |
| 2 | 3.0-4.5 | I · the sticks on the skin | across the skin from her left, 30 degrees; push-in, arcing | the skin | six strokes: the whip, the frame on the skin, the rebound | the tip touches and leaves; the wrist cocks on the way up |
| 3 | 4.5-6.5 | I · her face | 27 degrees, from below her eye line; push-in | Hetta | the face set, a shout on the accent; the sticks come up into the frame | brows and mouth change on the accent, the head nods with the strokes |
| 4 | 6.5-9.0 | BEFORE | front, 34 degrees; push-in | Hetta | the same beat with the guide's faults: sticks about 0.2 m out of the fists, strokes 0.13 s (4 frames) behind the sound, straight arms swung from the shoulder, no rebound | a viewer names it; `study.mjs` names it (off-sound, floating-stick, no-rebound, no-whip, shoulder-swing) |
| 5 | 9.0-11.5 | AFTER | the same lens | Hetta | the same beat, played | as shot 1 |
| 6 | 11.5-14.5 | II · the corps before the host | front, 7.1 m off, 42 degrees; truck | the four, Aldous | a march at 90: four stances, strokes 8 ms apart | nobody a copy of another; the host soft behind |
| 7 | 14.5-16.17 | II · the order | low, past the covered drum, 36 degrees; push-in | Aldous | his fist goes up at 15.05 s (`G.cheer`), he shouts | fist over his head, mouth open, on the shout's sound |
| 8 | 16.17-18.5 | II · doubled, down the line | from Oswin's end, raking, 38 degrees; truck | the four, Aldous | 180 from the cut's first frame: lower strokes, the same whip | four pairs of sticks at four heights on any frame |
| 9 | 18.5-20.5 | II · two of them | Dunn and Rook, 36 degrees; push-in | Dunn, Rook | the doubled beat close | tips on skins; each his own stance and lean |
| 10 | 20.5-23.5 | III · the first drum | front, 6.3 m off, 48 degrees; truck | the four, Aldous | the roll at 150, full strokes, together (9 ms) | high sticks, upright bodies, faces set |
| 11 | 23.5-26.5 | III · the second drum | three-quarter front from Rook's end, 36 degrees; truck | the four, Aldous | flatter: lower, 35 ms apart, power 0.77 | sticks visibly lower than in 10, bodies beginning to sink; Aldous looks along the line |
| 12 | 26.5-30.0 | III · the third drum | Oswin and Hetta, 36 degrees; push-in | Oswin, Hetta | ragged: 53 ms apart (83 at most), power 0.48, strokes dropped; then they hang over the drums, heaving | pain on the faces, heads down, shoulders going up and down after the last stroke |
| 13 | 30.0-31.5 | III · the warden sees it | his face from the side he looks to (the sun's side), 25 degrees; push-in | Aldous | doubt, his eyes on Oswin and Hetta (the two just seen spent), then fury, the eyes down to the covered drum | the change is seen inside the shot |
| 14 | 31.5-34.2 | IV · the cloth off the great drum | front left, 36 degrees; push-in, arcing | Aldous | his right hand to the rim (9 frames), closed (2), torn away (6); the cloth flies on an arc 0.8 m high to (1.2, -3.0), 0.3 m clear of Hetta and her drum, and lands; his hand to the mallet on the skin, up with it | the cloth is in his fist while it moves, not ahead of it; the mallet in his fist when it leaves the skin |
| 15 | 34.2-37.3 | IV · the warden beats it | front right, 0.75 m above the skin (seen at 12 degrees: at 5 its own hoop hid it) and under his eyes, 40 degrees; push-in; shaken by each blow (`impactCam`) | Aldous, the skin | three blows from over the shoulder at 34.9, 35.8, 36.7, alone; the corps looks at him | the mallet's head on the skin on each sound; his body in each blow; the lens kicks |
| 16 | 37.3-41.3 | IV · the drums answer | front, 7.3 m off, 42 degrees; push-in, arcing | the four, Aldous | his blow on the cut; the four answer, two strokes to each of his, 10 ms apart; swords go up behind | five people playing one beat; the cloth lies in the grass in front |
| 17 | 41.3-44.4 | IV · the host | from the right, rising and pulling back; truck | the four, Aldous | the drums go on; the host's swords up, the roar | the host seen over the corps |

## 4. Faces

`faceScript` beats (in `drummingFilm.js`): each drummer's from his own strikes (`drumFace`: resolve, a shout on an
accent, strain and pain as `tiredAt` rises), looking ahead; the four look at Aldous when the cloth comes off (32.3 s,
0.12 s apart) and at his first blow (surprise), and ahead again from his third. Aldous: calm, resolve at the march,
the shout of the order, doubt at 25.1 s (at Dunn), alarm at 27.9 (at Oswin), doubt (at Hetta) then fury in shot 13,
fury through the tear, a shout on each blow, resolve in the answer, a last shout at 43.55.

## 5. The checks

- `node film/guides/tests/DRUMMING/study.mjs`: `the film: nothing to name`, and the "before" named.
- `node film/scripts/check-film-drums.mjs skilltest-drumming.html` (and `--before`): after the user approves.
- Stills: every drummer at a strike and between strikes, each hand (the round's `DELIVERY.md`).

## 6. Inventions (hand-made; nothing in the game or a skill does it)

| Thing | Where | Why it is needed |
| --- | --- | --- |
| the drum (`makeDrum`) | `cineDrum.js` | the game has no drum; a note block is not a war drum and has no skin to strike |
| the stick and the mallet (`makeDrumStick`, `makeMallet`) | `cineDrum.js` | the game's stick is a flat item sprite with no tip to land on a skin |
| the drum's cloth (`makeDrumCover`, `coverPull`) | `cineDrum.js` | the game has no cloth that lies over a thing and is pulled off; wool blocks cannot move |
| the tents and banners | `drummingFilm.js` | not invented: the game's wool and log blocks, placed |
