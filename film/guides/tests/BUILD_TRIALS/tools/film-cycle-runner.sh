#!/usr/bin/env bash
# BUILD_TRIALS, section 15: the cycle runner for a whole-film build whose builder runs in the DeepSeek sandbox (it cannot
# take a page slot). The lead starts it detached, outside the sandbox:
#   bash film/guides/tests/BUILD_TRIALS/tools/film-cycle-runner.sh <tag> <page.html> <bundleDir> <outDir>
# It watches <outDir>/cycle.request (JSON; { "checks": true } adds the checks), runs film-cycle.sh, writes <outDir>/cycle.done
# (exit, start, end, the log, frames, sheets) and removes the request. It stops when <outDir>/STOP exists.
ROOT=/c/Users/pope1/.gemini/antigravity/scratch/Minecraft_in_browser
cd "$ROOT" || exit 1
export PATH="/usr/bin:/mingw64/bin:$PATH"
TAG="$1"; PAGE="$2"; BUNDLE="$3"; OUT="$4"
[ -z "$OUT" ] && { echo "usage: film-cycle-runner.sh <tag> <page> <bundle> <outDir>"; exit 2; }
mkdir -p "$OUT"; RLOG=$OUT/cycle-runner.log
say() { echo "[$(date +%H:%M:%S)] $*" >> "$RLOG"; }
say "runner for $TAG started (pid $$)"
while [ ! -f "$OUT/STOP" ]; do
  if [ -f "$OUT/cycle.request" ]; then
    mv -f "$OUT/cycle.request" "$OUT/cycle.request.running"; rm -f "$OUT/cycle.done"
    CHECKS=$(node -e "try { const r = JSON.parse(require('fs').readFileSync('$OUT/cycle.request.running', 'utf8') || '{}'); process.stdout.write(r.checks ? '--checks' : ''); } catch { process.stdout.write(''); }")
    START=$(date -u +%Y-%m-%dT%H:%M:%SZ); say "request taken: $CHECKS"
    bash film/guides/tests/BUILD_TRIALS/tools/film-cycle.sh "$TAG" "$PAGE" "$BUNDLE" "$OUT" $CHECKS; RC=$?
    END=$(date -u +%Y-%m-%dT%H:%M:%SZ)
    node -e "require('fs').writeFileSync('$OUT/cycle.done.tmp', JSON.stringify({ tag: '$TAG', exit: $RC, start: '$START', end: '$END', checks: '$CHECKS' === '--checks', log: '$OUT/cycle.log', frames: '$OUT/frames/frames30', sheets: '$OUT/frames/shots', shotList: '$OUT/frames/SHOTS.md', checksDir: '$OUT/checks', bundle: '$BUNDLE' }, null, 2)); require('fs').renameSync('$OUT/cycle.done.tmp', '$OUT/cycle.done');"
    rm -f "$OUT/cycle.request.running"; say "cycle done: exit $RC"
  fi
  sleep 5
done
say "STOP found: runner ends"
