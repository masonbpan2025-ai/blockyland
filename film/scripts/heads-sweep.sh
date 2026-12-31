#!/bin/bash
# FACE over every clip of an episode: check-film-heads.mjs on each Theater bundle, three at a time (they take page slots), posed and not drawn. It detaches itself.
#   bash film/scripts/heads-sweep.sh "<episode output dir>" "<page with {NN}>" [clip ...]      the report: <dir>/build-critic/HEADS.log, ending with "ALL DONE"
cd "$(dirname "${BASH_SOURCE[0]}")/../.." || exit 1
if [ "$1" != --fg ]; then A=""; for a in "$@"; do A="$A \"$a\""; done
  powershell.exe -NoProfile -Command "Start-Process -FilePath 'C:\Program Files\Git\bin\bash.exe' -ArgumentList 'film/scripts/heads-sweep.sh --fg$A' -WindowStyle Hidden"; echo "$1/build-critic/HEADS.log"; exit 0; fi
shift; EP=$1; PG=$2; shift 2; L="$EP/build-critic/HEADS.log"; mkdir -p "$EP/build-critic"; : > "$L"
[ $# -gt 0 ] || set -- $(ls -d "$EP"/theater_mode_clips/theater* | sed -n 's/.*theater\([0-9]*\)$/\1/p' | sort -n)
one() { local NN; NN=$(printf %02d "$1"); local o; o=$(node film/scripts/on-bundle.mjs "$EP/theater_mode_clips/theater$1" film/scripts/check-film-heads.mjs "${PG/\{NN\}/$NN}" 2>&1 | grep -v '^\[' | cut -c1-600); printf 'clip %s: %s\n' "$NN" "$o" >> "$L"; }
for n in "$@"; do while [ "$(jobs -rp | wc -l)" -ge 3 ]; do wait -n; done; one "$n" & done; wait; echo "ALL DONE" >> "$L"
