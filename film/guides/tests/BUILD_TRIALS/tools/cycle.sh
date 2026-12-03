#!/usr/bin/env bash
# BUILD_TRIALS: one build cycle of an arm (PLAN.md sections 3 and 8), in ONE heavy.mjs hold (one page slot):
#   build     film/scripts/build-theater.mjs skilltest-trial-<arm>.html -> film/guides/tests/BUILD_TRIALS/<arm>-theater
#   load      tools/load-check.mjs: the bundle opens, every shot module's runtime errors, draw calls a shot
#   frames    film/scripts/theater-samples.mjs -> outputs/build-trials/<arm>/frames/frames30 (every frame of the reel, 30 fps)
#   checks    (--checks only) the fast checks with --nodraw on the page: motion, solids, bodies, grips --only=facing, crowdcam;
#             and the focus count (pilot.focusReport) -> outputs/build-trials/<arm>/checks/
# then, out of the hold (ffmpeg only, no page): the shot sheets (shot-sheets.mjs) and the parity sheets (make-pairs.mjs,
# parity-sheets.mjs) against each shot's model scene in outputs/references/skill-tests/.
#   bash film/guides/tests/BUILD_TRIALS/tools/cycle.sh <arm> [--checks]
# Run it detached (PowerShell Start-Process on Git's bash.exe) and read outputs/build-trials/<arm>/cycle.log: each step's
# start, end and exit. outputs/build-trials/<arm>/cycle.json sums it (the steps' seconds, the queue's).
# Exit: 0 all done; 1 the build or the load failed (no frames); 2 usage.
ROOT=/c/Users/pope1/.gemini/antigravity/scratch/Minecraft_in_browser
cd "$ROOT" || exit 1
export PATH="/usr/bin:/mingw64/bin:$PATH"
ARM="$1"; MODE="$2"
[ -z "$ARM" ] && { echo "usage: cycle.sh <arm> [--checks]"; exit 2; }
T=film/guides/tests/BUILD_TRIALS/tools
OUT=outputs/build-trials/$ARM; BUNDLE=film/guides/tests/BUILD_TRIALS/$ARM-theater; PAGE=skilltest-trial-$ARM.html
LOG=$OUT/cycle.log; STEPS=$OUT/cycle.steps.jsonl
[ -f "$PAGE" ] || { echo "no $PAGE: run tools/new-arm.mjs $ARM first"; exit 2; }
mkdir -p "$OUT/checks"
now() { date +%s; }
say() { echo "[$(date +%H:%M:%S)] $*" >> "$LOG"; }
# step <name> <command...>: logs start, end and exit; one JSON line per step for cycle.json
step() { local name=$1; shift; local a=$(now); say "$name start"; "$@" >> "$LOG" 2>&1; local rc=$?; local b=$(now); say "$name end exit $rc ($((b - a)) s)"; echo "{\"step\":\"$name\",\"start\":$a,\"end\":$b,\"exit\":$rc}" >> "$STEPS"; return $rc; }

if [ "$MODE" = "--inner" ] || [ "$MODE" = "--inner-checks" ]; then
  # ---- inside the hold
  step build node film/scripts/build-theater.mjs "$PAGE" --out="$BUNDLE" || exit 1
  if [ "$MODE" = "--inner-checks" ]; then FOCUS="--focus=$OUT/checks/focus.json"; else FOCUS=""; fi
  step load node $T/load-check.mjs "$BUNDLE" "$OUT/load.json" $FOCUS; RC=$?
  [ $RC -eq 1 ] && exit 1
  rm -rf "$OUT/frames"
  step frames node film/scripts/theater-samples.mjs "$BUNDLE" "$OUT/frames" --name="TRIAL-$ARM"
  if [ "$MODE" = "--inner-checks" ]; then
    step check-motion   bash -c "node film/scripts/check-film-motion.mjs $PAGE --nodraw > $OUT/checks/motion.txt 2>&1"
    step check-solids   bash -c "node film/scripts/check-film-solids.mjs $PAGE --nodraw > $OUT/checks/solids.txt 2>&1"
    step check-bodies   bash -c "node film/scripts/check-film-bodies.mjs $PAGE --nodraw > $OUT/checks/bodies.txt 2>&1"
    step check-grips    bash -c "node film/scripts/check-film-grips.mjs $PAGE --only=facing --nodraw > $OUT/checks/grips.txt 2>&1"
    step check-crowdcam bash -c "node film/scripts/check-film-crowdcam.mjs $PAGE --nodraw > $OUT/checks/crowdcam.txt 2>&1"
  fi
  exit 0
fi

# ---- the cycle: queue for one page slot, then the sheets
rm -f "$STEPS"; echo "" >> "$LOG"
A0=$(now); say "cycle $ARM ${MODE:-(no checks)}: queued"
INNER=--inner; [ "$MODE" = "--checks" ] && INNER=--inner-checks
BLOCKYLAND_HEAVY_OWNER="build-trials/$ARM" node film/scripts/heavy.mjs bash $T/cycle.sh "$ARM" $INNER >> "$LOG" 2>&1; HOLD=$?
say "hold exit $HOLD"
if [ $HOLD -eq 0 ]; then
  step sheets node film/scripts/shot-sheets.mjs "$OUT/frames" --title="BUILD_TRIALS $ARM: the 12-shot reel"
  step pairs node $T/make-pairs.mjs "$ARM"
  step parity node film/scripts/parity-sheets.mjs "$OUT/parity/pairs.json" --out="$OUT/parity" --title="BUILD_TRIALS $ARM against the skill tests"
fi
B0=$(now)
node -e "
const fs = require('fs'), steps = fs.readFileSync('$STEPS', 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l));
const first = steps.length ? steps[0].start : $B0, sec = n => steps.filter(s => s.step === n).reduce((a, s) => a + s.end - s.start, 0);
const out = { arm: '$ARM', checks: '$MODE' === '--checks', start: new Date($A0 * 1000).toISOString(), end: new Date($B0 * 1000).toISOString(), totalS: $B0 - $A0, queueS: first - $A0, exit: $HOLD,
  steps, seconds: { build: sec('build'), load: sec('load'), frames: sec('frames'), checks: steps.filter(s => s.step.startsWith('check-')).reduce((a, s) => a + s.end - s.start, 0), sheets: sec('sheets') + sec('pairs') + sec('parity') },
  log: '$LOG', frames: '$OUT/frames/frames30', sheets: '$OUT/frames/shots', parity: '$OUT/parity', load: '$OUT/load.json', checksDir: '$OUT/checks' };
fs.writeFileSync('$OUT/cycle.json', JSON.stringify(out, null, 2)); fs.appendFileSync('$OUT/cycles.jsonl', JSON.stringify(out) + String.fromCharCode(10)); console.log(JSON.stringify(out.seconds), 'queue', out.queueS, 's');
" >> "$LOG" 2>&1
say "cycle done ($((B0 - A0)) s)"
[ $HOLD -eq 0 ] && exit 0 || exit 1
