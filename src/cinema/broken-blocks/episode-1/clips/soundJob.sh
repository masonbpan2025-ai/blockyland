#!/bin/bash
# The Age of Broken Blocks, episode 1: a clip's sound job, the same for every clip (no copy per clip). One detached job
# runs the steps a sound agent needs, in order, each page load through heavy.mjs; the agent waits on it with
# `film/scripts/wait-job.mjs`, one call per 4.5 minutes (film/README.md, "Keeping a clip's token cost down";
# ANNOTATED_COMMON.md §10).
#
#   bash src/cinema/broken-blocks/episode-1/clips/soundJob.sh <clip> <step> [<step> ...]
#
# Steps:
#   export   the soundtrack from the clip's page: mix.wav, stems/, mix-report.json (soundExport.mjs; a page load).
#            MUSIC=<name> exports with a music trial's piece (--music=).
#   measure  soundMeasure.py: the length, the loudness, every meaningful sound and gap, each story sound over its beds,
#            the seam (with the next clip's mix.wav when it exists), and the bundle's sync when the bundle has a
#            soundtrack. Writes measurements.md (read that), .json and sound-picture.png. No browser.
#   listen   soundListen.mjs --cues: the listener on every story sound, all slices in one round, into
#            listen/<LTAG>.md (LTAG, default r<time>). Sends OpenRouter only the audio slices and the question.
#   check    check-film-sound.mjs on the page (a page load), into check-film-sound.log.
#   build    the Theater bundle EP/theater_mode_clips/theater<clip> rebuilt in place with mix.wav (a page load).
#   frames   the bundle's frames at the first frame, each story sound and the last frame, and its play from a second
#            before the first story sound (bundleSound.mjs, tag TAG, default after; TIMES= and PLAY= to choose).
#   ponly    the same picture built WITHOUT sound into bundle/picture-only (never theater<clip>), its frames (tag ponly)
#            at the same times, and the comparison with the sound bundle's (tag after): the picture must be the same
#            pixel for pixel (bundle/compare-ponly-after.json). Both builds come from the same working tree, so a
#            change made to the picture's code by someone else in between does not read as the sound's doing.
#   draws    check-theater-draws on the bundle, into draws.log.
#   verify   the earlier clips exported again with the shared code as it is now (into verify/clipNN) and compared with
#            their own mix.wav sample by sample: a shared change must not move an approved clip.
#   round    = export measure listen                         (a change to the mix, heard and measured)
#   all      = export measure build frames ponly draws check measure   (the delivery: the second measure adds the sync)
#   deliver [steps]  the clip's whole delivery, from the mix to the sheets, with the checks run on the bundle: handed
#            to deliver.sh beside this file (`soundJob.sh 6 deliver` = `deliver.sh 6 --fg`; its header lists the steps).
#            Its log is EP/build-critic/clipNN/delivery/progress.log.
#
# deliver.sh sources this file for its functions (export_, measure, build, frames, ponly, ...): sourced, it sets the
# clip's variables from its first argument and runs nothing. BUNDLE_OUT=<dir> puts frames' and ponly's output there
# instead of $D/bundle.
#
# Start it detached (PowerShell; the path has no spaces):
#   $p = 'C:\Users\pope1\.gemini\antigravity\scratch\Minecraft_in_browser\src\cinema\broken-blocks\episode-1\clips\soundJob.sh'
#   Start-Process 'C:\Program Files\Git\bin\bash.exe' -ArgumentList @(('"' + $p + '"'), '4', 'all') -WindowStyle Hidden
# then: node film/scripts/wait-job.mjs --log="<EP>/sound/clip04/progress.log" --since=<its size before the start>
#
# progress.log gets "<step>: start", "<step>: done (exit N)", a few summary lines, and "ALL DONE (<steps>)" last. An
# export or a build that fails stops the job. The picture's code (clipNN.js, common.js) is hashed at the start and the
# end: if another agent changed it while the job ran, the log says so.
cd "$(dirname "${BASH_SOURCE[0]}")/../../../../.." || exit 1
SJ_SOURCED=0; [ "${BASH_SOURCE[0]}" != "$0" ] && SJ_SOURCED=1   # sourced by deliver.sh: variables and functions only
[ $SJ_SOURCED = 1 ] || [ -n "$2" ] || { echo "usage: soundJob.sh <clip> <step> [<step> ...]"; exit 2; }
[ $SJ_SOURCED = 0 ] && [ "$2" = deliver ] && { c=$1; shift 2; exec bash "src/cinema/broken-blocks/episode-1/clips/deliver.sh" "$c" --fg "$@"; }
N=$((10#$1)); shift; NN=$(printf %02d "$N")
EP="outputs/broken-blocks/episode 1 - Ashes of the Oath"; CL="src/cinema/broken-blocks/episode-1/clips"
D="${SOUND_DIR:-$EP/sound/clip$NN}"; OUT="$EP/theater_mode_clips/theater$N"; PAGE="broken-blocks-1-clip$NN.html"
AUDIO_DIR="${AUDIO_DIR:-cinema-broken-g4}"   # the voices' folder under public/, given to every build (a clip page whose script has no
                                            # literal `audioDir:` gets no voice manifest from the build's own guess)
LOG="$D/progress.log"; PY=python3.10; NEXTWAV="$EP/sound/clip$(printf %02d $((N + 1)))/mix.wav"
mkdir -p "$D"
say() { echo "[$(date +%T)] $*" >> "$LOG"; }
step() { local name=$1; shift; say "$name: start"; "$@"; local rc=$?; say "$name: done (exit $rc)"; return $rc; }
heavy() { node film/scripts/heavy.mjs "$@"; }
pichash() { cat "$CL/clip$NN.js" "$CL/common.js" 2>/dev/null | sha256sum | cut -c1-16; }

export_() { heavy node "$CL/soundExport.mjs" "$PAGE" "$D" ${MUSIC:+--music=$MUSIC} >> "$LOG" 2>&1; }
measure() {
  local a=("$D"); [ -f "$NEXTWAV" ] && a+=("--next=$NEXTWAV"); [ -f "$OUT/soundtrack.mp3" ] && a+=("--bundle=$OUT")
  $PY "$CL/soundMeasure.py" "${a[@]}" > "$D/measure.log" 2>&1; local rc=$?
  [ $rc -ne 0 ] && tail -5 "$D/measure.log" >> "$LOG"
  [ -f "$D/measurements.json" ] && node -e "
const m=JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'));
const s=m.storySounds||[], low=s.filter(t=>t.overBedsDB<12).map(t=>t.cue+' '+t.overBedsDB+' dB');
console.log('  length '+(m.length.exact?'exact':'NOT EXACT')+'; '+m.loudness.integratedLUFS+' LUFS, true peak '+m.loudness.truePeakDBTP+' dBTP');
console.log('  gaps: longest '+m.gaps.longest+' s, silent start '+m.gaps.silentStart+' s, silent end '+m.gaps.silentEnd+' s'+(m.gaps.over3s.length?', OVER 3 s: '+m.gaps.over3s.map(g=>g.from+'-'+g.to).join(' '):''));
console.log('  story sounds: '+s.length+(low.length?', under 12 dB over the beds: '+low.join(', '):', each 12 dB or more over the beds'));
if(m.seam) console.log('  seam: '+(m.seam.noOverlapNoGap?'no gap or overlap':'GAP OR OVERLAP')+', '+(m.seam.click?'A CLICK':'no click'));
if(m.sync) console.log('  sync: '+(m.sync.missing?'no soundtrack.mp3':(m.sync.aligned?'aligned':'NOT ALIGNED')+', '+(m.sync.thisMix?'this mix':'NOT THIS MIX')));
" "$D/measurements.json" >> "$LOG" 2>&1
  return $rc
}
listen() { node "$CL/soundListen.mjs" "$D" --cues --tag="${LTAG:-r$(date +%H%M)}" >> "$LOG" 2>&1; }
check() { heavy node film/scripts/check-film-sound.mjs "$PAGE" > "$D/check-film-sound.log" 2>&1; local rc=$?; tail -6 "$D/check-film-sound.log" >> "$LOG"; return $rc; }
build() { heavy node film/scripts/build-theater.mjs "$PAGE" --in-place --out="$OUT" --audio="$D/mix.wav" --audioDir="$AUDIO_DIR" >> "$LOG" 2>&1; }
frames() {
  local tp; tp=$(node -e "
const r=JSON.parse(require('fs').readFileSync(process.argv[1],'utf8')), f=r.picture.fps, last=(Math.round(r.picture.end*f)-1)/f;
const story=r.cues.filter(c=>c.meaningful&&c.kind!=='VOICE').map(c=>c.from).sort((a,b)=>a-b);
const t=[...new Set([.5,...story,last].map(x=>Math.min(last,Math.round(x*f)/f)).map(x=>+x.toFixed(4)))].sort((a,b)=>a-b);
const p0=Math.max(0,(story[0]??1)-1); console.log(t.join(',')+' '+p0.toFixed(2)+','+Math.min(last,p0+7).toFixed(2));
" "$D/mix-report.json")
  heavy node "$CL/bundleSound.mjs" "${FBUNDLE:-$OUT}" "${BUNDLE_OUT:-$D/bundle}" --tag="${TAG:-after}" --times="${TIMES:-${tp% *}}" --play="${PLAY:-${tp#* }}" >> "$LOG" 2>&1
}
ponly() {
  local B="${BUNDLE_OUT:-$D/bundle}" rc; local P="$B/picture-only"
  heavy node film/scripts/build-theater.mjs "$PAGE" --out="$P" --audioDir="$AUDIO_DIR" >> "$LOG" 2>&1 || return 1
  FBUNDLE="$P" TAG=ponly frames || return 1
  node "$CL/bundleSound.mjs" "$B" --compare=ponly,"${TAG:-after}" > "$B/compare.log" 2>&1; rc=$?
  head -16 "$B/compare.log" | cut -c1-160 >> "$LOG"; return $rc
}
draws() { heavy node film/scripts/check-theater-draws.mjs "$OUT" --json="$D/draws.json" > "$D/draws.log" 2>&1; local rc=$?; tail -4 "$D/draws.log" >> "$LOG"; return $rc; }
verify() {
  local rc=0 k KK
  for ((k = 1; k < N; k++)); do KK=$(printf %02d $k); mkdir -p "$D/verify/clip$KK"
    heavy node "$CL/soundExport.mjs" "broken-blocks-1-clip$KK.html" "$D/verify/clip$KK" >> "$LOG" 2>&1 || rc=1
    $PY "$CL/soundMeasure.py" --compare "$EP/sound/clip$KK/mix.wav" "$D/verify/clip$KK/mix.wav" >> "$LOG" 2>&1 || rc=1
  done; return $rc
}

[ $SJ_SOURCED = 1 ] && return 0   # (deliver.sh: the functions only)
STEPS=(); for s in "$@"; do case "$s" in
  round) STEPS+=(export measure listen) ;;
  all) STEPS+=(export measure build frames ponly draws check measure) ;;
  *) STEPS+=("$s") ;;
esac; done
H1=$(pichash); say "soundJob clip $NN: ${STEPS[*]} (picture code $H1)"
for s in "${STEPS[@]}"; do
  case "$s" in
    export) step export export_ || { say "ALL DONE ($*) (stopped: the export failed)"; exit 1; } ;;
    build) step build build || { say "ALL DONE ($*) (stopped: the build failed)"; exit 1; } ;;
    measure|listen|check|frames|ponly|draws|verify) step "$s" "$s" ;;
    *) say "unknown step: $s (exit 2)" ;;
  esac
done
H2=$(pichash); [ "$H1" = "$H2" ] && say "picture code unchanged through the job" || say "picture code CHANGED during the job ($H1 -> $H2): the bundle may hold a picture the sound was not made on"
say "ALL DONE ($*)"
