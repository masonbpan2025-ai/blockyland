#!/bin/bash
# The story's ground of an episode's clips, one after another (start it detached; two or three lanes with different clips share the page slots by themselves). A clip already recorded after its bundle was built is kept.
clips="$1"; out="$2"; page="$3"; shift 3; mkdir -p "$out"
for n in "$@"; do
  nn=$(printf %02d "$n"); f="$out/clip$nn.json"
  if [ -f "$f" ] && [ "$f" -nt "$clips/theater$n/index.html" ]; then echo "clip$nn kept"; continue; fi
  touch "$out/clip$nn.log.start"
  node film/scripts/job-slots.mjs --run=page -- node film/scripts/on-bundle.mjs "$clips/theater$n" film/scripts/record-story-ground.mjs "$(printf "$page" "$n")" "$f" > "$out/clip$nn.log" 2>&1
  if [ -f "$f" ] && [ "$f" -nt "$out/clip$nn.log.start" ]; then grep -E "done|PAGEERROR" "$out/clip$nn.log"; else echo "clip$nn FAILED: $(grep -E "FAILED|Error" "$out/clip$nn.log" | head -2)"; fi
done
echo LANE DONE
