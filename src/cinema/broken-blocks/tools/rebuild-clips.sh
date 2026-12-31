#!/bin/bash
# Rebuild an episode's Theater bundles in place, each with its own soundtrack, in two lanes (as many as there are build slots). It detaches itself.
#   bash src/cinema/broken-blocks/tools/rebuild-clips.sh <episode> <clip> [<clip> ...]          the logs: EP/build-critic/rebuild/lane1.log, lane2.log, each ending with "ALL DONE"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; cd "$HERE/../../../.." || exit 1
if [ "$1" = --lane ]; then E=$2; L=$3; shift 3
  for n in "$@"; do bash "src/cinema/broken-blocks/episode-$E/clips/deliver.sh" "$n" --fg build >> "$L" 2>&1; echo "[$(date +%T)] clip $n exit $?" >> "$L"; done; echo "ALL DONE" >> "$L"; exit 0; fi
E=$1; shift; EP=$(ls -d "outputs/broken-blocks/episode $E - "* | head -1); [ -d "$EP" ] && [ -n "$1" ] || { echo "usage: rebuild-clips.sh <episode> <clip> ..."; exit 2; }
mkdir -p "$EP/build-critic/rebuild"; HALF=$(( ($# + 1) / 2 )); BASH_EXE='C:\Program Files\Git\bin\bash.exe'
for k in 1 2; do [ $k = 1 ] && C="${*:1:$HALF}" || C="${*:$((HALF + 1))}"; [ -n "$C" ] || continue; L="$EP/build-critic/rebuild/lane$k.log"; : > "$L"
  powershell.exe -NoProfile -Command "Start-Process -FilePath '$BASH_EXE' -ArgumentList '\"$(cygpath -m "$HERE/rebuild-clips.sh")\" --lane $E \"$L\" $C' -WindowStyle Hidden"; echo "lane $k (clips $C): $L"; done
