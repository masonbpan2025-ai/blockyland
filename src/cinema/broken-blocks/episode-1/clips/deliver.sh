#!/bin/bash
# The Age of Broken Blocks, episode 1: a clip's delivery, from the mix to the sheets, in ONE detached job, the same for
# every clip (no copy per clip). The checks run on the built Theater bundle (film/scripts/on-bundle.mjs), not on the
# page's sources: about a minute each instead of 3-20. It shares soundJob.sh's functions (it sources it).
#
#   bash src/cinema/broken-blocks/episode-1/clips/deliver.sh <clip> [steps]      (or: soundJob.sh <clip> deliver [steps])
#
# It starts itself detached (PowerShell Start-Process, hidden) and prints the log and the wait command:
#   node film/scripts/wait-job.mjs --log="<EP>/build-critic/clipNN/delivery/progress.log" --since=<bytes>
# (--fg, or DELIVER_FG=1, runs it here instead: soundJob.sh's `deliver` does, being detached already.)
#
# The steps, in this order when none is named:
#   export      the mix: EP/sound/clipNN/mix.wav, stems/, mix-report.json (soundExport.mjs), exported on a picture-only
#               build (delivery/export-picture/, 10 s) through on-bundle.mjs: 2 minutes instead of 5 from the page, the
#               same samples. EXPORT=page exports from the page as soundJob.sh does; MUSIC=<name> as there.
#   measure     soundMeasure.py: length, loudness, gaps, story sounds, seam, and the bundle's sync (soundJob.sh measure)
#   build       the Theater bundle EP/theater_mode_clips/theater<clip> rebuilt in place with mix.wav
#   scout       film/scripts/scout-shots.mjs, Fast: one frame a shot, contact sheet, bodies in blocks, heads out, people
#               too near (delivery/scout/)
#   checks      = draws solids motion scenery background grips sound shimmer, all on the bundle:
#     draws       check-theater-draws.mjs (draw calls a shot)
#     solids      check-film-solids --nodraw          scenery   check-film-scenery
#     motion      check-film-motion: nobody slides, walks sideways or blinks across a set (B-37, 2026-12-08)
#     background  check-film-background --nodraw     sound     check-film-sound
#     grips       = grips-through grips-facing grips-upright (check-film-grips --only=..., --nodraw: all three proven
#                 identical with and without it on clip 6, film/README.md "Running the checks fast")
#     shimmer     check-theater-shimmer.mjs --quality=fast (delivery/shimmer/)
#   parity      the picture-only build and its comparison with the sound bundle, pixel for pixel (soundJob.sh frames and
#               ponly, into delivery/parity/)
#   frames      theater-samples.mjs: every frame at 30 fps, 800 wide, Fast (delivery/frames/frames30/)
#   sheets      shot-sheets.mjs: one sheet a shot from those frames (delivery/frames/shots/, SHOTS.md)
#   measure     again: the sync of the bundle just built
# Any of them can be named alone or in a list, in any order: `deliver.sh 6 solids grips`, `deliver.sh 6 build scout`.
#
# Everything goes under EP/build-critic/clipNN/delivery/: progress.log (one line a step: "<step>: done (exit N) in S s
# (queued Q s): <its verdict>"), <step>.log (the step's whole output) and the steps' folders. The sound stays in
# EP/sound/clipNN/. A failed export or build stops the job. A check that finds something does not: its line reads
# "(exit 1, findings)" (so wait-job.mjs does not take it for a failure); a check that could not run reads "(exit N)".
# The last lines: "CHECKS: n clean; with findings: <names>[; failed: <names>]", then "ALL DONE (<steps>) in S s".
# The picture's code (clipNN.js, common.js) is hashed at the start and the end, as soundJob.sh does.
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
[ -n "$1" ] || { echo "usage: deliver.sh <clip> [--fg] [steps]"; exit 2; }
CLIP=$1; shift
if [ "$1" = "--fg" ]; then shift
elif [ -z "$DELIVER_FG" ]; then
  # ---- start the job detached, and say where to wait for it
  cd "$HERE/../../../../.." || exit 1
  NN=$(printf %02d $((10#$CLIP))); DL="outputs/broken-blocks/episode 1 - Ashes of the Oath/build-critic/clip$NN/delivery"
  mkdir -p "$DL"; SINCE=$( [ -f "$DL/progress.log" ] && stat -c %s "$DL/progress.log" || echo 0 )
  BASH_EXE='C:\Program Files\Git\bin\bash.exe'; [ -f "/c/Program Files/Git/bin/bash.exe" ] || BASH_EXE=$(cygpath -w "$(command -v bash)")
  A="'\"$(cygpath -w "$HERE/deliver.sh")\"', '$CLIP', '--fg'"; for s in "$@"; do A="$A, '$s'"; done
  powershell.exe -NoProfile -Command "Start-Process -FilePath '$BASH_EXE' -ArgumentList @($A) -WindowStyle Hidden" || { echo "could not start the delivery detached"; exit 1; }
  echo "delivery of clip $NN started detached (${*:-every step}); its log: $DL/progress.log"
  echo "wait: node film/scripts/wait-job.mjs --log=\"$DL/progress.log\" --since=$SINCE"
  exit 0
fi

source "$HERE/soundJob.sh" "$CLIP" || exit 1          # cd to the root; EP CL D OUT PAGE N NN PY; export_ measure build frames ponly ...
DL="$EP/build-critic/clip$NN/delivery"; mkdir -p "$DL"
PLOG="$DL/progress.log"; LOG="$PLOG"                    # soundJob.sh's say() and measure() write here
BUNDLE_OUT="$DL/parity"                                 # soundJob.sh's frames and ponly write here
CLEAN=(); FOUND=(); BROKEN=()

# a step's verdict lines from its output: "clean...", a count ("3 problem(s)"), the sound check's own words
verdicts() { grep -E '^(clean\b|NOT CHECKED|VIDEO-GAME SOUNDS|[0-9]+ )' "$1" 2>/dev/null | grep -v ' | ' | grep -Ev '^[0-9]+ shots;' | tr -d '\r' | paste -sd '~' | sed 's/~/; /g' | cut -c1-240; }
lastline() { grep -v '^\s*$' "$1" 2>/dev/null | tail -1 | tr -d '\r' | cut -c1-200; }
queued() { grep -o 'after [0-9]* s' "$1" 2>/dev/null | head -1 | grep -o '[0-9]*'; }

# job <name> <function> [<regex>]: a step that makes something (export, build, frames, sheets); its output into
# <name>.log; its line ends with the last output line that matches the regex (else the last line)
job() {
  local name=$1 fn=$2 f="$DL/$1.log" s=$SECONDS; : > "$f"; say "$name: start"
  LOG="$f" "$fn" >> "$f" 2>&1; local rc=$?
  local q; q=$(queued "$f"); local m; [ -n "$3" ] && m=$(grep -E "$3" "$f" | tail -1 | tr -d '\r' | sed 's/^\[[0-9:]*\] //' | cut -c1-200)
  say "$name: done (exit $rc) in $((SECONDS - s)) s${q:+ (queued $q s)}: ${m:-$(lastline "$f")}"
  return $rc
}
# check <name> <function>: a check; exit 0 clean, exit 1 with a verdict findings, anything else failed
check() {
  local name=$1 fn=$2 f="$DL/$1.log" s=$SECONDS; : > "$f"; say "$name: start"
  LOG="$f" "$fn" >> "$f" 2>&1; local rc=$?
  local v; v=$(verdicts "$f"); local q; q=$(queued "$f"); local t="in $((SECONDS - s)) s${q:+ (queued $q s)}"
  if [ $rc = 0 ]; then CLEAN+=("$name"); say "$name: done (exit 0) $t: ${v:-clean}"
  elif [ $rc = 1 ] && [ -n "$v" ] && echo "$v" | sed 's/; /\n/g' | grep -qv '^clean'; then FOUND+=("$name"); say "$name: done (exit 1, findings) $t: $v"
  else BROKEN+=("$name"); say "$name: done (exit $rc) $t: $(lastline "$f")"; fi
  return 0
}

onb() { heavy node film/scripts/on-bundle.mjs "$OUT" "film/scripts/check-film-$1.mjs" "$PAGE" "${@:2}"; }
# the mix, exported on a picture-only build of the page (on-bundle.mjs): 2 minutes instead of 5, the same samples (clip
# 6, 2026-12-07). EXPORT=page exports from the page's sources instead, as soundJob.sh's export does.
s_export() {
  [ "$EXPORT" = page ] && { export_; return; }
  local P="$DL/export-picture"
  heavy node film/scripts/build-theater.mjs "$PAGE" --out="$P" --audioDir="$AUDIO_DIR" || { echo "the picture-only build failed: the mix is exported from the page"; export_; return; }
  heavy node film/scripts/on-bundle.mjs "$P" "$CL/soundExport.mjs" "$PAGE" "$D" ${MUSIC:+--music=$MUSIC}
}
s_build() { build; }
s_scout() { heavy node film/scripts/scout-shots.mjs "$OUT" "$DL/scout" --quality=fast; }
s_draws() { heavy node film/scripts/check-theater-draws.mjs "$OUT" --json="$DL/draws.json"; }
s_solids() { onb solids --nodraw; }
s_motion() { onb motion; }
s_scenery() { onb scenery; }
s_background() { onb background --nodraw --json="$DL/background.json"; }
s_grips_through() { onb grips --only=through --nodraw; }
s_grips_facing() { onb grips --only=facing --nodraw; }
s_grips_upright() { onb grips --only=upright --nodraw; }
s_sound() { onb sound; }
s_shimmer() { rm -rf "$DL/shimmer"; heavy node film/scripts/check-theater-shimmer.mjs "$OUT" "$DL/shimmer" --quality=fast; }
s_parity() {   # the sound bundle's frames (tag after), then the picture-only build, its frames and the comparison
  frames || return 2
  ponly; local rc=$? c="$BUNDLE_OUT/compare.log"
  [ -s "$c" ] || return 2
  local n d; n=$(grep -c '\.png' "$c"); d=$(grep '\.png' "$c" | grep -vc 'identical$')
  [ "$d" = 0 ] && echo "clean: the picture identical with and without the sound, $n frames" || echo "$d of $n frames differ in the picture (rows 90-640): $c"
  return $rc
}
s_frames() { rm -rf "$DL/frames"; heavy node film/scripts/theater-samples.mjs "$OUT" "$DL/frames" --width=800 --quality=fast --name="clip$NN"; }
s_sheets() { node film/scripts/shot-sheets.mjs "$DL/frames"; }

STEPS=(); for s in "${@:-export measure build scout checks parity frames sheets measure}"; do for w in $s; do case "$w" in
  checks) STEPS+=(draws solids motion scenery background grips-through grips-facing grips-upright sound shimmer) ;;
  grips) STEPS+=(grips-through grips-facing grips-upright) ;;
  *) STEPS+=("$w") ;;
esac; done; done
T0=$SECONDS; H1=$(pichash); say "deliver clip $NN: ${STEPS[*]} (picture code $H1; $(date +%F))"
for s in "${STEPS[@]}"; do
  case "$s" in
    export) job export s_export '^\[[0-9:]+\] mix: ' || { say "ALL DONE (${STEPS[*]}) (stopped: the export failed; read $DL/export.log)"; exit 1; } ;;
    build) job build s_build '^Built ' || { say "ALL DONE (${STEPS[*]}) (stopped: the build failed; read $DL/build.log)"; exit 1; } ;;
    measure) s0=$SECONDS; say "measure: start"; measure; say "measure: done (exit $?) in $((SECONDS - s0)) s" ;;
    frames) job frames s_frames 'frames done' ;;
    sheets) job sheets s_sheets ;;
    scout|draws|solids|motion|scenery|background|grips-through|grips-facing|grips-upright|sound|shimmer|parity) check "$s" "s_${s//-/_}" ;;
    *) say "unknown step: $s (exit 2)" ;;
  esac
done
H2=$(pichash); [ "$H1" = "$H2" ] && say "picture code unchanged through the job" || say "picture code CHANGED during the job ($H1 -> $H2): the bundle may hold a picture the checks were not run on"
N_CHECKS=$(( ${#CLEAN[@]} + ${#FOUND[@]} + ${#BROKEN[@]} ))
[ $N_CHECKS -gt 0 ] && say "CHECKS: ${#CLEAN[@]} clean; with findings: ${FOUND[*]:-none}$([ ${#BROKEN[@]} -gt 0 ] && echo "; failed: ${BROKEN[*]}")"
say "ALL DONE (${STEPS[*]}) in $((SECONDS - T0)) s"
