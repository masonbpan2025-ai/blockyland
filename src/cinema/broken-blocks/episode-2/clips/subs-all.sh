#!/bin/bash
# every episode-2 clip's wide subtitles: bash src/cinema/broken-blocks/episode-2/clips/subs-all.sh "<clips, e.g. 1 2 3>" (a detached job; log outputs/.../build-critic/subs.log)
cd "$(dirname "${BASH_SOURCE[0]}")/../../../../.." || exit 1
EP="outputs/broken-blocks/episode 2 - Honor the Emperor"; LOG="$EP/build-critic/subs.log"; : > "$LOG"
for n in $1; do NN=$(printf %02d $n); echo "== clip $NN" >> "$LOG"; node film/scripts/on-bundle.mjs "$EP/theater_mode_clips/theater$n" src/cinema/broken-blocks/episode-2/clips/subs.mjs "broken-blocks-ep2-clip$NN.html" 2>&1 | grep -E "WIDE|PAGEERROR|exit code" >> "$LOG"; done
echo "ALL DONE" >> "$LOG"
