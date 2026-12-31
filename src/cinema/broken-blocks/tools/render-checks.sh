#!/bin/bash
# The render pass's checks of an episode: the scout, the checks and measure run once, when the user asks for the full movie (film/BUILDER_CRITIC.md section 0). One clip after another, each through
# its episode's deliver.sh, holding its lock EP/locks/deliver-NN (a held lock is logged and that clip skipped). Each clip's findings: EP/build-critic/clipNN/delivery/progress.log.
#   bash src/cinema/broken-blocks/tools/render-checks.sh <episode> <clip> [<clip> ...]          the log: EP/build-critic/render-pass/checks.log.  Start it detached.
cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." || exit 1
E=$1; shift; EP=$(ls -d "outputs/broken-blocks/episode $E - "* | head -1); [ -d "$EP" ] && [ -n "$1" ] || { echo "usage: render-checks.sh <episode> <clip> ..."; exit 2; }
mkdir -p "$EP/build-critic/render-pass" "$EP/locks"; LOG="$EP/build-critic/render-pass/checks.log"; export "EP${E}_FULL_RENDER=1"
say() { echo "[$(date '+%F %T')] $*" >> "$LOG"; }
for n in "$@"; do NN=$(printf %02d $((10#${n%%[a-z]})))${n##*[0-9]}; LOCK="$EP/locks/deliver-$NN"
  mkdir "$LOCK" 2>/dev/null || { say "clip $NN: the lock $LOCK is held: skipped"; continue; }
  s=$SECONDS; say "clip $NN: checks start"
  DELIVER_FG=1 bash src/cinema/broken-blocks/episode-$E/clips/deliver.sh $NN --fg scout checks measure
  rmdir "$LOCK"
  say "clip $NN: checks done in $(( (SECONDS - s) / 60 )) min: $(grep -E 'CHECKS:' "$EP/build-critic/clip$NN/delivery/progress.log" | tail -1 | cut -c12-)"
done
say "ALL DONE ($*)"
