# Sound Effects & Battle Foley in Blockyland Films

Practical guide for composing crisp, theatrical combat foley and sound effects in `src/cinema/epicSound.js` and film soundtracks so battles feel intense and grounded—never thin, static, or like a video game.

Read alongside [`WAR_ANIMATION.md`](WAR_ANIMATION.md), [`FIGHT_SCENES.md`](FIGHT_SCENES.md), and `outputs/broken-blocks/GUIDELINE.md` §8.

---

## 1. The cardinal rule: zero synth sweeps, real acoustic layers

Every film runs `node film/scripts/check-film-sound.mjs <page>` before release. `epicSound.js` tracks `E.sweeps` automatically for three forbidden patterns:
1. **`sweep`** — any oscillator whose frequency slides >12% faster than 0.5 s (`"pew"`, `"biu"`, synth kick `"boo"`).
2. **`boom`** — lowpass/bandpass noise sliding downward below 300 Hz (`f1 < f0 * .8` over >0.3 s).
3. **`thump` / `ring`** — a short lowpass burst under 300 Hz (`<0.3 s`) or a circular membrane mode under 160 Hz ringing longer than 0.40 s (reads as a tuned video-game bass note).

How to achieve visceral cinema weight **cleanly with 0 sweeps**:
- **Steel & shields:** Bright unfiltered noise transients (`3500–6000 Hz`, 1–3 ms attack) + inharmonic `modal` steel overtones (`1600–5800 Hz`, fast decay) + scraping edge noise (`2200–3200 Hz`).
- **Arrows & projectiles:** Low-Q bandpass noise Doppler whooshes (`1100 → 2800 → 750 Hz`) layered across stereo pan `[-0.8..+0.8]`, paired with low-brightness Karplus-Strong `bowRelease` and distinct material `arrowHit` (`earth`, `wood`, `armor`, `flesh`).
- **Explosion & concussion bass (`E.explosionBass`):** Pair a heavily damped circular membrane thump (`f0 ≈ 60–75 Hz`, decay `≤ 0.28 s` so it punches without ringing) with **stationary** low-frequency air displacement noise (`f0 = f1 ≈ 110–125 Hz`, constant cutoff — never sweeping down) and high-frequency debris crackle (`1000–3000 Hz`).

---

## 2. Combat punch checklist (`epicSound.js` & film wiring)

| Moment | Audio layer | Visual partner | Typical settings |
| --- | --- | --- | --- |
| **Volley / Siege arrows** | `E.volley` + staggered close `E.arrowBy` pan sweeps + `E.arrowRain` | Rippled arrows + dust/spark hits | `volley(..., { gain: .6 })`, `arrowBy(..., { gain: .22..26 })` |
| **Weapon bind / Clash lock** | Sustained metallic edge grind (`2200–3200 Hz` bandpass scrape over `0.4–0.9 s`) + bright steel ring on lock | Vibrating `hold` bind + sparks at the blade cross | `swordClash` at lock start + scraping layer through `hold` |
| **Sword parry / Clash** | `E.swordClash` (`modal` upper steel modes `0.13+` + `4.1 kHz` spark transient + scrape) | 3D blade smear + spark burst + hit-stop | `gain: .5–.9`, `heavy: 1.4–1.9` for boss/hero duels; vary pitch/gain by tier so blows never sound identical |
| **Shield block / Shatter** | `E.shieldHit` + metallic edge `E.swordClash` (`gain: .24–.38`) + wood `arrowHit` splinters | Block recoil + wood chip debris | `breaks: true` on shatter, stronger on heavy bosses |
| **Gate breach / Boss entrance / Heavy knockback** | `E.gateBurst` / `E.explosionBass` + `warDrum` + `timpani` + turf/stone debris crunch | Directional `kickCam` shake + shockwave ring + `createTerrainScars` + physics rubble | `explosionBass(..., { gain: .6–.95, len: .35–.5 })`, camera shake `.18–.45` |
| **Surrounding melee bed** | `E.melee` (overlapping clashes, shield knocks, exertion breaths, swelling chesty `roar`) | Crowd fight silhouettes behind foreground hero | `density: 4.0–5.0`, `gain: .20–.25` during pitched last stands |

---

## 3. Dynamic Contrast ("Audio Accordion"), Narration Budget & Directional Shake

- **Carve silence around big beats (all three references):** A battle mixed at flat 100% loudness loses all punch. Drop the score and melee bed for **0.3–0.8 s** right before a massive shockwave/detonation, during a deadpan comic beat (`villager-pillager` clip 4: arrows plinking off armor, frozen trio), or immediately after a weapon shatters (`fight-reference` 11:15–11:17: quiet metallic clink of rolling shaft halves on grass), then slam the full orchestral swell back in.
- **Differentiate impact tiers & stereo space:** Never play the exact same clash sound for a light parry, a wooden shield block, and a boss knockback. Pair light parries with crisp high steel (`gain .35–.5`), heavy binds with sustained scraping grit, and finishers with `explosionBass` + turf crunch; pan passing arrows (`E.arrowBy`), whip-pans, and off-screen blows across stereo `[-0.8..+0.8]`.
- **Protect peak clashes from continuous narration:** Continuous voiceover over a 10–15 s battle forces `E.duck` to muffle the music and steel, turning the fight into documentary B-roll. Keep narration to setup and aftermath, leave **8–15 s un-narrated action peaks** (`pause`), and duck only short shouted orders/dialogue (`E.duck(line.start, line.start + dur, .60–.65)` in battles, `.5` in court).
- **Tightly couple sound & directional camera kick (`kickCam`):** Whenever a heavy clash, boss blow, armored parry, gate ram, or breach plays an `explosionBass` or heavy `swordClash`, drive a matching impulse in `kickCam` (directional recoil + `5–8%` FOV punch-in + roll) or `SHAKES` (`Math.exp(-dt * 6)` decay) on the exact same timestamp (`0.06–0.15` parry tremors, `0.25–0.45` breach/finisher jolts).

---

## 4. Fast Verification Workflow (Never wait 20 minutes per tweak)

1. Expose a time-window renderer on `window.pilot.wavRangeBase64(t0, t1)` that renders **only** the `composeWindow` slices covering `[t0, t1]` (with `PAD = 35 s` lead-in so tails and reverbs are exact) and returns `{ wav, sweeps }`.
2. Export the `.wav` + `.mp3` slice and inspect its spectrogram with `ffmpeg`:
   ```powershell
   ffmpeg -y -i clip.wav -lavfi "showspectrumpic=s=1280x512:mode=combined" clip-spec.png
   ```
   - Confirm `sweeps.length === 0` (`check-film-sound.mjs` rules pass).
   - Verify crisp vertical impact transients up to `6–8 kHz` for steel clashes, steady sub-bass transients without prolonged horizontal ringing bars below `150 Hz`, and clear air whooshes during volleys.
3. Once the targeted clip sounds great and reports `sweeps = 0`, regenerate the full comic/soundtrack or `check-film-sound.mjs <page> --wav`.


## Mixing a long soundtrack fast

The film's soundtrack is synthesised offline (an OfflineAudioContext) with every cue of the film scheduled up front.
In Chromium **every audio node connected to the output costs time for the whole length of the render, whether it is
playing or not** (measured: 2,000 node chains that never start cost 60 s of render for 20 s of audio, more than 2,000
that play 0.2 s each). Episode 2's 12-minute mix with ~50,000 nodes took 2 h 26 min in one pass.

`node film/scripts/export-soundtrack-fast.mjs <page.html> <out.wav> [--seg=30] [--tail=40] [--pages=2]` runs the
page's own mixer (`window.pilot.mixSoundtrack`) once per segment with Web Audio patched: a short context, every time
shifted, only the sources that start in the segment started (AudioBufferSourceNode has its own `start`: patch it too),
everything they do not feed disconnected; the segments are overlap-added. The same 12 minutes: about 18 minutes on one
page, less on two. The master bus's compressor makes the result differ from a one-pass mix only by how it reacts at
segment joins.
