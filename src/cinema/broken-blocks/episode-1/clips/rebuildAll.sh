#!/bin/bash
# The Age of Broken Blocks, episode 1: rebuild every clip's Theater bundle, in place, with its own soundtrack, then the cast
# page and the structure page. Run it from the repository root (it finds the root itself) in your own terminal:
#
#   Git Bash:    bash src/cinema/broken-blocks/episode-1/clips/rebuildAll.sh            # clips 1 to 7
#                bash src/cinema/broken-blocks/episode-1/clips/rebuildAll.sh 3 6 7      # only these, in this order
#   PowerShell:  & 'C:\Program Files\Git\bin\bash.exe' 'C:\Users\pope1\.gemini\antigravity\scratch\Minecraft_in_browser\src\cinema\broken-blocks\episode-1\clips\rebuildAll.sh'
#                (a list of clips after the path, as above, picks some)
#
# What it does, for each clip N in order: soundJob.sh N build (clips/soundJob.sh: build-theater.mjs on broken-blocks-1-clipNN.html,
# --in-place into EP/theater_mode_clips/theaterN, --audio EP/sound/clipNN/mix.wav, every page load through film/scripts/heavy.mjs).
# With no arguments it then runs build-inspectors.mjs (cast.html and structure.html beside the clips). With a list of clips it does
# only those; add the word `inspectors` to a list to include the two pages (rebuildAll.sh 6 inspectors), or give it alone for only them.
# CHECK=1 also runs soundMeasure.py --bundle on each clip afterwards (needs python3.10) and prints its sync line.
#
# One progress log, EP/rebuildAll.log (also printed here): a line a step with "(exit N)", and "ALL DONE" last. A step that
# fails stops everything with a message that says which and where to look (each clip's own log is EP/sound/clipNN/progress.log).
cd "$(dirname "$0")/../../../../.." || { echo "cannot find the repository root"; exit 1; }
EP="outputs/broken-blocks/episode 1 - Ashes of the Oath"; CL="src/cinema/broken-blocks/episode-1/clips"; LOG="$EP/rebuildAll.log"
mkdir -p "$EP"
say() { echo "[$(date +%T)] $*" | tee -a "$LOG"; }
fail() { say "STOPPED: $*"; say "ALL DONE (stopped, nothing after this step was rebuilt)"; exit 1; }

CLIPS=(); INSPECT=0
for a in "$@"; do case "$a" in
  inspectors) INSPECT=1 ;;
  [1-9]|[1-9][0-9]|0[1-9]) CLIPS+=($((10#$a))) ;;
  *) echo "usage: rebuildAll.sh [clip numbers ...] [inspectors]   (no arguments: clips 1 to 7 and the inspectors)"; exit 2 ;;
esac; done
[ ${#CLIPS[@]} -eq 0 ] && [ $INSPECT -eq 0 ] && { CLIPS=(1 2 3 4 5 6 7); INSPECT=1; }

say "rebuildAll: clips ${CLIPS[*]:-none}$([ "$INSPECT" = 1 ] && echo ' + cast.html and structure.html'), from $(pwd)"
T0=$SECONDS

for N in "${CLIPS[@]}"; do
  NN=$(printf %02d "$N")
  [ -f "broken-blocks-1-clip$NN.html" ] || fail "clip $N has no page (broken-blocks-1-clip$NN.html)"
  [ -f "$EP/sound/clip$NN/mix.wav" ] || fail "clip $N has no soundtrack to keep: $EP/sound/clip$NN/mix.wav is missing (the sound agent's export)"
  say "clip $N: rebuild theater$N with sound/clip$NN/mix.wav: start"
  S0=$SECONDS
  bash "$CL/soundJob.sh" "$N" build
  rc=$?
  if [ $rc -ne 0 ] || ! tail -n 6 "$EP/sound/clip$NN/progress.log" | grep -q "build: done (exit 0)"; then
    say "clip $N: rebuild: failed (exit $rc) after $((SECONDS - S0)) s"
    echo "---- the last lines of $EP/sound/clip$NN/progress.log:"; tail -n 25 "$EP/sound/clip$NN/progress.log" | cut -c1-200
    fail "clip $N did not build; read $EP/sound/clip$NN/progress.log"
  fi
  say "clip $N: rebuild: done (exit 0) in $((SECONDS - S0)) s; stamp $(cat "$EP/theater_mode_clips/theater$N/build-stamp.txt" 2>/dev/null)"
  if [ "$CHECK" = 1 ]; then
    bash "$CL/soundJob.sh" "$N" measure; line=$(grep -h "sync:" "$EP/sound/clip$NN/progress.log" | tail -1)
    say "clip $N: sound sync: ${line:-no sync line (is python3.10 installed?)}"
  fi
done

if [ "$INSPECT" = 1 ]; then
  say "cast.html and structure.html: start"
  S0=$SECONDS
  node film/scripts/heavy.mjs node film/scripts/build-inspectors.mjs broken-blocks-gemini4 --out="$EP/theater_mode_clips" > "$EP/rebuildAll-inspectors.log" 2>&1
  rc=$?
  if [ $rc -ne 0 ]; then tail -n 15 "$EP/rebuildAll-inspectors.log" | cut -c1-200; fail "the inspector pages did not build (exit $rc); read $EP/rebuildAll-inspectors.log"; fi
  say "cast.html and structure.html: done (exit 0) in $((SECONDS - S0)) s"
fi

say "ALL DONE (clips ${CLIPS[*]:-none}$([ "$INSPECT" = 1 ] && echo ' + inspectors'), $((SECONDS - T0)) s)"
