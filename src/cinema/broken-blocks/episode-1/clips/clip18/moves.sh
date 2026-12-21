#!/bin/bash
# the arm and body moves the story names, through their frames: start, middle and end of each of those shots (scout-shots --at=start,mid,end)
cd "$(dirname "$0")/../../../../../.." || exit 1
EP="outputs/broken-blocks/episode 1 - Ashes of the Oath"; B="$EP/theater_mode_clips/theater18"; O="$EP/build-critic/clip18/delivery/moves"; LOG="$O/progress.log"; mkdir -p "$O"; : > "$LOG"
say() { echo "[$(date +%H:%M:%S)] $*" >> "$LOG"; }
for w in "kneel 10.6 13.8" "look 51.2 54.0"; do set -- $w
  node film/scripts/scout-shots.mjs "$B" "$O/$1" --at=start,mid,end --from=$2 --to=$3 --play=off > "$O/$1.log" 2>&1; say "$1: done (exit $?)"
done
say "ALL DONE"
