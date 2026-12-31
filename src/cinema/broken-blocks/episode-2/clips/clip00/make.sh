#!/bin/bash
# Clip 0 of episode 2 in ONE detached job: the hooks baked from the clips' current bundles (clip00/hooks.mjs), the bundle theater0 built, the hooks put in it, the mix exported
# from it (episode 1's soundExport.mjs through on-bundle.mjs) and measured (soundMeasure.py), the bundle built again with the mix, and a sheet of the whole clip (fin.jpg).
#   bash src/cinema/broken-blocks/episode-2/clips/clip00/make.sh [clips] [steps]
#     clips: all (default) | 12,13,14,15,16 (only these clips' hooks are drawn again; every hook's sound is always cut again) | none
#     steps: default "capture build install export measure build2 install sheet"
# When clips 12-16 are final:  bash src/cinema/broken-blocks/episode-2/clips/clip00/make.sh 12,13,14,15,16
# The log: EP/build-critic/clip00/delivery/progress.log, ending "ALL DONE"; wait with film/scripts/wait-job.mjs. It holds EP/locks/deliver-00 while it runs.
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CLIPS=${1:-all}; shift
EP="outputs/broken-blocks/episode 2 - Honor the Emperor"
if [ "$1" = "--fg" ]; then shift
else
  cd "$HERE/../../../../../.." || exit 1
  DL="$EP/build-critic/clip00/delivery"; mkdir -p "$DL"; SINCE=$( [ -f "$DL/progress.log" ] && stat -c %s "$DL/progress.log" || echo 0 )
  BASH_EXE='C:\Program Files\Git\bin\bash.exe'; [ -f "/c/Program Files/Git/bin/bash.exe" ] || BASH_EXE=$(cygpath -w "$(command -v bash)")
  A="'\"$(cygpath -w "$HERE/make.sh")\"', '$CLIPS', '--fg'"; for s in "$@"; do A="$A, '$s'"; done
  powershell.exe -NoProfile -Command "Start-Process -FilePath '$BASH_EXE' -ArgumentList @($A) -WindowStyle Hidden" || { echo "could not start clip 0's job detached"; exit 1; }
  echo "clip 0's job started detached (hooks of: $CLIPS; ${*:-every step}); its log: $DL/progress.log"
  echo "wait: node film/scripts/wait-job.mjs --log=\"$DL/progress.log\" --since=$SINCE"
  exit 0
fi
cd "$HERE/../../../../../.." || exit 1
CL1="src/cinema/broken-blocks/episode-1/clips"; PY=python3.10
OUT="$EP/theater_mode_clips/theater0"; PAGE=broken-blocks-ep2-clip00.html; D="$EP/sound/clip00"; DL="$EP/build-critic/clip00/delivery"; PLOG="$DL/progress.log"; LOCK="$EP/locks/deliver-00"
mkdir -p "$D" "$DL"
say() { echo "[$(date +%T)] $*" >> "$PLOG"; }
lastline() { grep -v '^\s*$' "$1" 2>/dev/null | tail -1 | tr -d '\r' | cut -c1-200; }
mkdir "$LOCK" 2>/dev/null || { say "the lock $LOCK is held (another delivery of clip 0?): stopped"; say "ALL DONE (stopped: locked)"; exit 1; }
trap 'rmdir "$LOCK" 2>/dev/null' EXIT
job() { local name=$1 f="$DL/$1.log" s=$SECONDS; shift; : > "$f"; say "$name: start"; "$@" >> "$f" 2>&1; local rc=$?; say "$name: done (exit $rc) in $((SECONDS - s)) s: $(lastline "$f")"; return $rc; }
STEPS=(${@:-capture build install export measure build2 install sheet})
T0=$SECONDS; say "clip 00 (hooks of: $CLIPS): ${STEPS[*]} ($(date +%F))"
for s in "${STEPS[@]}"; do case "$s" in
  capture) job capture node film/scripts/job-slots.mjs --run=page -- node "$HERE/hooks.mjs" "--clips=$CLIPS" --par=1 || say "capture: some clips failed (read $DL/capture.log); going on with the frames as they are" ;;
  build) job build node film/scripts/build-theater.mjs "$PAGE" --in-place "--out=$OUT" --audioDir=cinema-broken-e2 --quality=cinema || { say "ALL DONE (stopped: the build failed)"; exit 1; } ;;
  install) job install node "$HERE/hooks.mjs" --install ;;
  export) job export node film/scripts/on-bundle.mjs "$OUT" "$CL1/soundExport.mjs" "$PAGE" "$D" || { say "ALL DONE (stopped: the export failed)"; exit 1; } ;;
  measure) s0=$SECONDS; say "measure: start"; $PY "$CL1/soundMeasure.py" "$D" "--bundle=$OUT" > "$D/measure.log" 2>&1
    node -e "const m=JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'));console.log('length '+(m.length.exact?'exact':'NOT EXACT')+'; '+m.loudness.integratedLUFS+' LUFS; gaps: longest '+m.gaps.longest+' s'+(m.gaps.over3s.length?', OVER 3 s: '+m.gaps.over3s.map(g=>g.from+'-'+g.to).join(' '):''))" "$D/measurements.json" > "$DL/measure.out" 2>&1
    say "measure: done in $((SECONDS - s0)) s: $(lastline "$DL/measure.out")" ;;
  build2) job build2 node film/scripts/build-theater.mjs "$PAGE" --in-place "--out=$OUT" "--audio=$D/mix.wav" --audioDir=cinema-broken-e2 --quality=cinema || { say "ALL DONE (stopped: the build failed)"; exit 1; } ;;
  sheet) job sheet node "$HERE/sheet.mjs" "$OUT" "$DL/sheet" ;;
  *) say "unknown step: $s" ;; esac; done
say "ALL DONE (${STEPS[*]}) in $((SECONDS - T0)) s; bundle stamp $(cat "$OUT/build-stamp.txt" 2>/dev/null | tr -d '\r\n')"
