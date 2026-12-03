#!/usr/bin/env bash
# BUILD_TRIALS: one DeepSeek V4.1 Flash task (PLAN.md section 11), headless, in the workspace-write sandbox.
#   bash film/guides/tests/BUILD_TRIALS/tools/dsh-task.sh <arm> <label> <briefFile>
# Runs `dsh --profile headless --permission-mode workspace-write --approval-policy never --json -` with the brief on stdin,
# from the repository's root (its workspace). Every JSON event is kept, stamped with the time it arrived, in
# outputs/build-trials/<arm>/dsh/<label>.jsonl (stderr in <label>.err). Prints the task's final text, then appends one entry
# to outputs/build-trials/<arm>/log.json: model deepseek-flash, label, start, end, exit, and the tokens summed over every
# event with a `usage` (inputTokens: the cache misses; cacheReadTokens: the hits; outputTokens), split by the price window
# each step ended in (peak: 01:00-04:00 and 06:00-10:00 UTC, Monday to Friday; else off-peak). score.mjs prices them.
# TMP and TEMP are left as they are: dsh gives every command its own private temp OUTSIDE the workspace and refuses to run one
# when TEMP is inside it ("windows-acl temp root must be outside the workspace", 2026-12-01). The sandbox still writes nothing
# else outside the repository; outputs/build-trials/<arm>/tmp is there for a tool a task points at it itself.
ROOT=/c/Users/pope1/.gemini/antigravity/scratch/Minecraft_in_browser
cd "$ROOT" || exit 1
ARM="$1"; LABEL="$2"; BRIEF="$3"
[ -z "$ARM" ] || [ -z "$LABEL" ] || [ ! -f "$BRIEF" ] && { echo "usage: dsh-task.sh <arm> <label> <briefFile>"; exit 2; }
OUT=outputs/build-trials/$ARM; mkdir -p "$OUT/dsh" "$OUT/tmp"
START=$(date -u +%Y-%m-%dT%H:%M:%SZ)
dsh --profile headless --permission-mode workspace-write --approval-policy never --json - < "$BRIEF" 2> "$OUT/dsh/$LABEL.err" \
  | node film/guides/tests/BUILD_TRIALS/tools/dsh-log.mjs "$ARM" "$LABEL" "$START" "$BRIEF"
RC=${PIPESTATUS[0]}
node film/guides/tests/BUILD_TRIALS/tools/dsh-log.mjs --exit "$ARM" "$LABEL" "$RC"
exit $RC
