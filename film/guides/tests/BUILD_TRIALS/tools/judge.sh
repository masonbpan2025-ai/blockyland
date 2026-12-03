#!/usr/bin/env bash
# BUILD_TRIALS: run one judge on one arm (PLAN.md sections 6 and 12). The lead starts it detached:
#   bash film/guides/tests/BUILD_TRIALS/tools/judge.sh <arm> gemini|deepseek
# (The Opus judge is a Claude Code subagent the lead starts with briefs/judge.md.)
# Gemini 4 Neon xhigh runs through agy with file tools only (no shell), allowed to write only outputs/build-trials/<arm>/.
# DeepSeek V4.1 Flash runs through dsh-task.sh (label judge-deepseek: its tokens are the experiment's, not the arm's).
ROOT=/c/Users/pope1/.gemini/antigravity/scratch/Minecraft_in_browser
cd "$ROOT" || exit 1
ARM="$1"; J="$2"; OUT=outputs/build-trials/$ARM; mkdir -p "$OUT/judges"
BRIEF="$OUT/judges/brief-$J.md"
sed -e "s/<ARM>/$ARM/g" -e "s/<JUDGE>/$J/g" film/guides/tests/BUILD_TRIALS/briefs/judge.md > "$BRIEF"
START=$(date -u +%Y-%m-%dT%H:%M:%SZ)
echo "[$(date +%T)] judge $J on $ARM: start" >> "$OUT/judges/judges.log"
if [ "$J" = gemini ]; then
  W="C:/Users/pope1/.gemini/antigravity/scratch/Minecraft_in_browser"
  printf '{ "permissions": { "allow": [ "read_file(%s)", "view_file(%s)", "list_dir(%s)", "write_file(%s/%s)", "edit_file(%s/%s)" ] } }\n' \
    "$W" "$W" "$W" "$W" "$OUT" "$W" "$OUT" > "$OUT/judges/settings-gemini.json"
  PROMPT="You have NO shell: use only your file tools (list_dir, read_file, view_file to look at images, write_file). $(cat "$BRIEF")"
  "/c/Users/pope1/AppData/Local/agy/bin/agy.exe" --print "$PROMPT" --model gemini-4-neon-xhigh --effort xhigh \
    --settings "$W/$OUT/judges/settings-gemini.json" > "$OUT/judges/gemini.out" 2>&1
  RC=$?
  END=$(date -u +%Y-%m-%dT%H:%M:%SZ)
  node film/guides/tests/BUILD_TRIALS/tools/log-agent.mjs "$ARM" judge judge-gemini gemini-4-neon-xhigh xhigh "$START" "$END" "$RC"
elif [ "$J" = deepseek ]; then
  bash film/guides/tests/BUILD_TRIALS/tools/dsh-task.sh "$ARM" judge-deepseek "$BRIEF" > "$OUT/judges/deepseek.out" 2>&1
  RC=$?
else
  echo "judge must be gemini or deepseek"; exit 2
fi
if [ -f "$OUT/judge-$J.json" ]; then STATE=written; else STATE=MISSING; fi
echo "[$(date +%T)] judge $J on $ARM: end (exit $RC); judge-$J.json $STATE" >> "$OUT/judges/judges.log"
