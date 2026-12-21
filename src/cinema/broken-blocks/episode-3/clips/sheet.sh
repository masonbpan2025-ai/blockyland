#!/bin/bash
# sheet.sh <clip> <framesSubdir> <cols> <tileW>: contact sheet of delivery/<sub>/t*.png in time order -> delivery/<sub>.jpg (builder A's helper)
cd "$(dirname "$0")/../../../../.."
EP="outputs/broken-blocks/episode 3 - The First Hegemon"; D="$EP/build-critic/clip$1/delivery"; G="$D/g_$2"
rm -rf "$G"; mkdir -p "$G"; i=10
while IFS= read -r f; do cp "$f" "$G/$i-$(basename "$f")"; i=$((i+1)); done < <(ls "$D/$2"/t*.png | sort -V)
node src/cinema/broken-blocks/episode-3/clips/clip23/grid.mjs "$G" "$D/$2.jpg" "${3:-3}" "${4:-640}" 2>&1 | tail -1
