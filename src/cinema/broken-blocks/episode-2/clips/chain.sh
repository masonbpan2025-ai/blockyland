#!/bin/bash
# runs several clips' deliveries one after the other, detached by its caller: bash chain.sh "<clip> <steps...>" "<clip> <steps...>" ...   (log: $TEMP/chain.log)
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
for job in "$@"; do set -- $job; c=$1; shift; echo "[$(date +%T)] clip $c: $*" >> "$TEMP/chain.log"; bash "$HERE/deliver.sh" $c --fg "$@"; done
echo "[$(date +%T)] CHAIN DONE" >> "$TEMP/chain.log"
