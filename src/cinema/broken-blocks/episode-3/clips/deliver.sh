#!/bin/bash
# The Age of Broken Blocks, episode 3: a clip's delivery in ONE detached job (the speed process, film/CLIP_SPEED_PROCESS.md), the same for every clip.
# It uses episode 1's general tools (soundExport.mjs, soundMeasure.py, the film/scripts checks) and none of episode 1's clip files.
#
#   bash src/cinema/broken-blocks/episode-3/clips/deliver.sh <clip> [steps]
#
# Steps (export build flicker when none is named; every other step only with EP3_FULL_RENDER=1, at the full-movie render): export (the mix: EP/sound/clipNN/mix.wav, via a picture-only build and on-bundle.mjs), measure (soundMeasure.py: length, loudness, gaps),
# build (the Theater bundle EP/theater_mode_clips/theater<N> rebuilt in place with mix.wav), scout (film/scripts/scout-shots.mjs: a frame a shot, bodies in blocks, heads out, people too near,
# then Play), checks (= draws solids motion scenery background grips-through grips-facing grips-upright sound focus shimmer, all on the bundle).
# The log is EP/build-critic/clipNN/delivery/progress.log; it ends with "ALL DONE". Start it detached (it does that itself) and wait with film/scripts/wait-job.mjs.
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
[ -n "$1" ] || { echo "usage: deliver.sh <clip> [--fg] [steps]"; exit 2; }
CLIP=$1; shift
EP="outputs/broken-blocks/episode 3 - The First Hegemon"; L=${CLIP##*[0-9]}; N=$((10#${CLIP%%[a-z]})); NN=$(printf %02d $N)$L; N=$N$L   # (12b, 12c: clips put in after clip 12)
if [ "$1" = "--fg" ]; then shift
elif [ -z "$DELIVER_FG" ]; then
  cd "$HERE/../../../../.." || exit 1
  DL="$EP/build-critic/clip$NN/delivery"; mkdir -p "$DL"; SINCE=$( [ -f "$DL/progress.log" ] && stat -c %s "$DL/progress.log" || echo 0 )
  BASH_EXE='C:\Program Files\Git\bin\bash.exe'; [ -f "/c/Program Files/Git/bin/bash.exe" ] || BASH_EXE=$(cygpath -w "$(command -v bash)")
  A="'\"$(cygpath -w "$HERE/deliver.sh")\"', '$CLIP', '--fg'"; for s in "$@"; do A="$A, '$s'"; done
  powershell.exe -NoProfile -Command "Start-Process -FilePath '$BASH_EXE' -ArgumentList @($A) -WindowStyle Hidden" || { echo "could not start the delivery detached"; exit 1; }
  echo "delivery of clip $NN started detached (${*:-every step}); its log: $DL/progress.log"
  echo "wait: node film/scripts/wait-job.mjs --log=\"$DL/progress.log\" --since=$SINCE"
  exit 0
fi
cd "$HERE/../../../../.." || exit 1
CL1="src/cinema/broken-blocks/episode-1/clips"                       # episode 1's general tools, read only
D="$EP/sound/clip$NN"; OUT="$EP/theater_mode_clips/theater$N"; PAGE="broken-blocks-ep3-clip$NN.html"; AUDIO_DIR=cinema-broken-e3; PY=python3.10
DL="$EP/build-critic/clip$NN/delivery"; mkdir -p "$D" "$DL"; PLOG="$DL/progress.log"
say() { echo "[$(date +%T)] $*" >> "$PLOG"; }
CLEAN=(); FOUND=(); BROKEN=()
verdicts() { grep -E '^(clean\b|NOT CHECKED|FLICKER |VIDEO-GAME SOUNDS|[0-9]+ )' "$1" 2>/dev/null | grep -v ' | ' | grep -Ev '^[0-9]+ shots;' | tr -d '\r' | paste -sd '~' | sed 's/~/; /g' | cut -c1-240; }
lastline() { grep -v '^\s*$' "$1" 2>/dev/null | tail -1 | tr -d '\r' | cut -c1-200; }
job() { local name=$1 fn=$2 f="$DL/$1.log" s=$SECONDS; : > "$f"; say "$name: start"; "$fn" >> "$f" 2>&1; local rc=$?
  say "$name: done (exit $rc) in $((SECONDS - s)) s: $(lastline "$f")"; return $rc; }
check() { local name=$1 fn=$2 f="$DL/$1.log" s=$SECONDS; : > "$f"; say "$name: start"; "$fn" >> "$f" 2>&1; local rc=$?; local v; v=$(verdicts "$f"); local t="in $((SECONDS - s)) s"
  if [ $rc = 0 ]; then CLEAN+=("$name"); say "$name: done (exit 0) $t: ${v:-clean}"
  elif [ $rc = 1 ] && [ -n "$v" ] && echo "$v" | sed 's/; /\n/g' | grep -qv '^clean'; then FOUND+=("$name"); say "$name: done (exit 1, findings) $t: $v"
  else BROKEN+=("$name"); say "$name: done (exit $rc) $t: $(lastline "$f")"; fi; return 0; }
onb() { node film/scripts/on-bundle.mjs "$OUT" "film/scripts/check-film-$1.mjs" "$PAGE" "${@:2}"; }
s_export() { local P="$DL/export-picture"
  node film/scripts/build-theater.mjs "$PAGE" --out="$P" --audioDir="$AUDIO_DIR" || return 1
  node film/scripts/on-bundle.mjs "$P" "$CL1/soundExport.mjs" "$PAGE" "$D"; }
s_measure() { $PY "$CL1/soundMeasure.py" "$D" ${OUT:+--bundle=$OUT} > "$D/measure.log" 2>&1; local rc=$?
  node -e "const m=JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'));const s=m.storySounds||[],low=s.filter(t=>t.overBedsDB<12).map(t=>t.cue+' '+t.overBedsDB+' dB');
console.log('length '+(m.length.exact?'exact':'NOT EXACT')+'; '+m.loudness.integratedLUFS+' LUFS; gaps: longest '+m.gaps.longest+' s, silent start '+m.gaps.silentStart+' s, silent end '+m.gaps.silentEnd+' s'+(m.gaps.over3s.length?', OVER 3 s: '+m.gaps.over3s.map(g=>g.from+'-'+g.to).join(' '):'')+'; story sounds '+s.length+(low.length?', under 12 dB over the beds: '+low.join(', '):''))" "$D/measurements.json" 2>&1; return $rc; }
s_build() { local A=(--audio="$D/mix.wav"); [ -f "$D/mix.wav" ] || A=(--silent)   # (no mix yet: silent with its subtitles, until the user asks for the sound)
  node film/scripts/build-theater.mjs "$PAGE" --in-place --out="$OUT" "${A[@]}" --audioDir="$AUDIO_DIR"; }
s_scout() { node film/scripts/scout-shots.mjs "$OUT" "$DL/scout" --quality=fast; }
s_draws() { node film/scripts/check-theater-draws.mjs "$OUT" --json="$DL/draws.json"; }
s_solids() { onb solids --nodraw; }
s_motion() { onb motion; }
s_scenery() { onb scenery; }
s_background() { onb background --nodraw --json="$DL/background.json"; }
s_grips_through() { onb grips --only=through --nodraw; }
s_grips_facing() { onb grips --only=facing --nodraw; }
s_grips_upright() { onb grips --only=upright --nodraw; }
s_sound() { onb sound; }
s_focus() { onb focus --json="$DL/focus.json"; }   # (every 5th frame, posed and not drawn: a face a viewer reads with no face sharp, a named face soft; film/scripts/check-film-focus.mjs, B-54)
s_popins() { node film/scripts/on-bundle.mjs "$OUT" film/scripts/find-popins.mjs "$PAGE" --nodraw --pairs=6 --out="$DL/popins"; }   # (B-20, 2026-12-21: men who vanish, pop in or leave a hole; runs in the rounds too, on every clip with a crowd, BEFORE the user sees it: deliver.sh <n> build popins)
s_flicker() { node film/scripts/job-slots.mjs --run=page -- node film/scripts/flicker-sweep.mjs "$OUT"; }   # (2026-12-28: two surfaces in one plane anywhere in the clip, a prop that moves into another too; runs in the rounds, after every build: the user on clip 12b's flags)
s_shimmer() { rm -rf "$DL/shimmer"; node film/scripts/check-theater-shimmer.mjs "$OUT" "$DL/shimmer" --quality=fast; }
STEPS=(); for s in "${@:-export build flicker}"; do for w in $s; do case "$w" in
  checks) STEPS+=(draws solids motion scenery background grips-through grips-facing grips-upright sound focus shimmer) ;;
  *) STEPS+=("$w") ;; esac; done; done
# No script-based checks while clips are made (the user, 2026-12-17: "clips using speed process should not run checks.
# Script based checks should only be run when the clips are ready for rendering full movie"). The scout, measure and the
# check steps run only with EP3_FULL_RENDER=1, at the full-movie render; otherwise they are skipped and the log says so.
if [ "${EP3_FULL_RENDER:-0}" != 1 ]; then KEEP=(); for s in "${STEPS[@]}"; do case "$s" in export|build|popins|flicker) KEEP+=("$s") ;;
  *) say "$s: skipped: no script checks until the full-movie render (the user, 2026-12-17; EP3_FULL_RENDER=1 runs it)" ;; esac; done
  STEPS=("${KEEP[@]}"); fi
T0=$SECONDS; say "deliver clip $NN: ${STEPS[*]} ($(date +%F))"
for s in "${STEPS[@]}"; do case "$s" in
  export) job export s_export || { say "ALL DONE (${STEPS[*]}) (stopped: the export failed; read $DL/export.log)"; exit 1; } ;;
  build) job build s_build || { say "ALL DONE (${STEPS[*]}) (stopped: the build failed; read $DL/build.log)"; exit 1; } ;;
  measure) s0=$SECONDS; say "measure: start"; s_measure >> "$DL/measure.out" 2>&1; say "measure: done in $((SECONDS - s0)) s: $(lastline "$DL/measure.out")" ;;
  scout|draws|solids|motion|scenery|background|grips-through|grips-facing|grips-upright|sound|focus|shimmer|popins|flicker) check "$s" "s_${s//-/_}" ;;
  *) say "unknown step: $s (exit 2)" ;; esac; done
N_CHECKS=$(( ${#CLEAN[@]} + ${#FOUND[@]} + ${#BROKEN[@]} ))
[ $N_CHECKS -gt 0 ] && say "CHECKS: ${#CLEAN[@]} clean; with findings: ${FOUND[*]:-none}$([ ${#BROKEN[@]} -gt 0 ] && echo "; failed: ${BROKEN[*]}")"
say "ALL DONE (${STEPS[*]}) in $((SECONDS - T0)) s"
