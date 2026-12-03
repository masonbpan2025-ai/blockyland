#!/usr/bin/env bash
# BUILD_TRIALS: the cycle runner for an arm whose agents cannot take a page slot themselves (the DeepSeek arms: their
# sandbox cannot write the slots in %TEMP%; PLAN.md section 11). The lead starts it OUTSIDE the sandbox, detached:
#   bash film/guides/tests/BUILD_TRIALS/tools/cycle-runner.sh <arm>
# It watches outputs/build-trials/<arm>/cycle.request (JSON; `{ "checks": true }` runs the cycle with --checks). On a request
# it takes it (renamed cycle.request.running, so a new request can be written meanwhile), removes any old cycle.done, runs
# tools/cycle.sh <arm>, then writes cycle.done (JSON: exit, start, end, the log, the frames, sheets, parity and checks
# folders, the request) and removes the taken request. It stops when outputs/build-trials/<arm>/STOP exists.
# Its own log: outputs/build-trials/<arm>/cycle-runner.log.
ROOT=/c/Users/pope1/.gemini/antigravity/scratch/Minecraft_in_browser
cd "$ROOT" || exit 1
export PATH="/usr/bin:/mingw64/bin:$PATH"
ARM="$1"; [ -z "$ARM" ] && { echo "usage: cycle-runner.sh <arm>"; exit 2; }
OUT=outputs/build-trials/$ARM; mkdir -p "$OUT"; RLOG=$OUT/cycle-runner.log
say() { echo "[$(date +%H:%M:%S)] $*" >> "$RLOG"; }
say "runner for $ARM started (pid $$); waiting for $OUT/cycle.request; stops on $OUT/STOP"
while [ ! -f "$OUT/STOP" ]; do
  if [ -f "$OUT/cycle.request" ]; then
    mv -f "$OUT/cycle.request" "$OUT/cycle.request.running"; rm -f "$OUT/cycle.done"
    CHECKS=$(node -e "try { const r = JSON.parse(require('fs').readFileSync('$OUT/cycle.request.running', 'utf8') || '{}'); process.stdout.write(r.checks ? '--checks' : ''); } catch { process.stdout.write(''); }")
    START=$(date -u +%Y-%m-%dT%H:%M:%SZ); say "request taken: cycle.sh $ARM $CHECKS"
    bash film/guides/tests/BUILD_TRIALS/tools/cycle.sh "$ARM" $CHECKS; RC=$?
    END=$(date -u +%Y-%m-%dT%H:%M:%SZ)
    node -e "
const fs = require('fs'); let req = null; try { req = JSON.parse(fs.readFileSync('$OUT/cycle.request.running', 'utf8') || 'null'); } catch {}
const o = { arm: '$ARM', exit: $RC, start: '$START', end: '$END', checks: '$CHECKS' === '--checks', log: '$OUT/cycle.log', summary: '$OUT/cycle.json', load: '$OUT/load.json',
  frames: '$OUT/frames/frames30', sheets: '$OUT/frames/shots', shotList: '$OUT/frames/SHOTS.md', parity: '$OUT/parity', checksDir: '$OUT/checks', request: req };
fs.writeFileSync('$OUT/cycle.done.tmp', JSON.stringify(o, null, 2)); fs.renameSync('$OUT/cycle.done.tmp', '$OUT/cycle.done');"
    rm -f "$OUT/cycle.request.running"; say "cycle done: exit $RC; wrote cycle.done"
  fi
  sleep 5
done
say "STOP found: runner ends"
