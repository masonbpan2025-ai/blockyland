#!/bin/bash
# rebuild each named clip's bundle in place, one after the other, then look for wide subtitles in each (a detached job; log outputs/.../build-critic/rebuild.log)
#   powershell Start-Process bash -ArgumentList 'src/cinema/broken-blocks/episode-2/clips/rebuild-all.sh','"1 2 3"'
cd "$(dirname "${BASH_SOURCE[0]}")/../../../../.." || exit 1
EP="outputs/broken-blocks/episode 2 - Honor the Emperor"; LOG="$EP/build-critic/rebuild.log"; : > "$LOG"
for n in $1; do echo "[$(date +%T)] build clip $n" >> "$LOG"; bash src/cinema/broken-blocks/episode-2/clips/deliver.sh $n --fg build >> "$LOG" 2>&1; echo "[$(date +%T)] build clip $n: exit $?" >> "$LOG"; done
bash src/cinema/broken-blocks/episode-2/clips/subs-all.sh "$1"
echo "[$(date +%T)] ALL DONE" >> "$LOG"
