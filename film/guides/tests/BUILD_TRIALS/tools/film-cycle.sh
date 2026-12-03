#!/usr/bin/env bash
# BUILD_TRIALS, section 15: one build cycle of a whole film built by a pipeline, in ONE heavy.mjs hold (one page slot):
#   build   film/scripts/build-theater.mjs <page> --out=<bundle>
#   frames  film/scripts/theater-samples.mjs <bundle> <out>/frames (every frame, 30 fps)
#   checks  (--checks only) the fast checks with --nodraw: motion, solids, bodies, grips --only=facing, crowdcam -> <out>/checks
# then, out of the hold (ffmpeg only): the shot sheets (shot-sheets.mjs) -> <out>/frames/shots, <out>/frames/SHOTS.md
#   bash film/guides/tests/BUILD_TRIALS/tools/film-cycle.sh <tag> <page.html> <bundleDir> <outDir> [--checks]
# Log: <out>/cycle.log (each step's start, end, exit). Exit 0 done; 1 the build failed (no frames); 2 usage.
ROOT=/c/Users/pope1/.gemini/antigravity/scratch/Minecraft_in_browser
cd "$ROOT" || exit 1
export PATH="/usr/bin:/mingw64/bin:$PATH"
TAG="$1"; PAGE="$2"; BUNDLE="$3"; OUT="$4"; MODE="$5"
[ -z "$OUT" ] && { echo "usage: film-cycle.sh <tag> <page.html> <bundleDir> <outDir> [--checks]"; exit 2; }
[ -f "$PAGE" ] || { echo "no page $PAGE"; exit 2; }
mkdir -p "$OUT/checks"; LOG=$OUT/cycle.log
say() { echo "[$(date +%H:%M:%S)] $*" >> "$LOG"; }
step() { local name=$1; shift; local a=$(date +%s); say "$name start"; "$@" >> "$LOG" 2>&1; local rc=$?; say "$name end exit $rc ($(( $(date +%s) - a )) s)"; return $rc; }
if [ "$MODE" = "--inner" ] || [ "$MODE" = "--inner-checks" ]; then
  step build node film/scripts/build-theater.mjs "$PAGE" --out="$BUNDLE" || exit 1
  rm -rf "$OUT/frames"
  step frames node film/scripts/theater-samples.mjs "$BUNDLE" "$OUT/frames" --name="$TAG"
  if [ "$MODE" = "--inner-checks" ]; then
    for c in motion solids bodies crowdcam; do step check-$c bash -c "timeout 2400 node film/scripts/check-film-$c.mjs $PAGE --nodraw > $OUT/checks/$c.txt 2>&1"; done
    step check-grips bash -c "timeout 2400 node film/scripts/check-film-grips.mjs $PAGE --only=facing --nodraw > $OUT/checks/grips.txt 2>&1"
  fi
  exit 0
fi
INNER=--inner; [ "$MODE" = "--checks" ] && INNER=--inner-checks
export BLOCKYLAND_HEAVY_OWNER=film-builds/$TAG
S=$(date +%s); say "cycle $INNER: queued for a page slot"
node film/scripts/heavy.mjs bash film/guides/tests/BUILD_TRIALS/tools/film-cycle.sh "$TAG" "$PAGE" "$BUNDLE" "$OUT" $INNER >> "$LOG" 2>&1; RC=$?
say "hold ended exit $RC"
[ $RC -eq 0 ] && step sheets node film/scripts/shot-sheets.mjs "$OUT/frames" --title="$TAG"
say "cycle done ($(( $(date +%s) - S )) s, exit $RC)"
exit $RC
