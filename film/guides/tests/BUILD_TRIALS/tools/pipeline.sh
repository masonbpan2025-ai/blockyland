#!/usr/bin/env bash
# BUILD_TRIALS: a scripted arm in which DeepSeek V4.1 Flash builds and someone else reviews the frames (PLAN.md section 13).
#   bash film/guides/tests/BUILD_TRIALS/tools/pipeline.sh <arm> gemini|external
# Steps: dsh build -> cycle 1 -> review-1 -> dsh fix-1 -> cycle 2 -> review-2 -> dsh fix-2 -> cycle 3 --checks.
# reviewer gemini:   Gemini 4 Neon xhigh through agy (file tools only), briefs/reviewer.md; no Claude anywhere in the arm.
# reviewer external: the pipeline waits for outputs/build-trials/<arm>/review-N.md, which the lead has written by a Claude
#                    agent (briefs/reviewer.md); "waiting for review-N" in the log is the lead's cue.
# The lead starts it detached. Log: outputs/build-trials/<arm>/pipeline.log. It stops early on outputs/build-trials/<arm>/STOP.
ROOT=/c/Users/pope1/.gemini/antigravity/scratch/Minecraft_in_browser
cd "$ROOT" || exit 1
ARM="$1"; REV="$2"; T=film/guides/tests/BUILD_TRIALS; OUT=outputs/build-trials/$ARM; mkdir -p "$OUT/briefs"
LOG=$OUT/pipeline.log; say() { echo "[$(date +%H:%M:%S)] $*" >> "$LOG"; }
stop() { [ -f "$OUT/STOP" ] && { say "STOP found"; exit 3; }; }
builder() {   # $1: task (build | fix-1 | fix-2)
  local B=$OUT/briefs/$1.md
  sed -e "s/<ARM>/$ARM/g" -e "s/<TASK>/$1/g" $T/briefs/builder-reviewed.md > "$B"
  say "builder $1: start"; bash $T/tools/dsh-task.sh "$ARM" "$1" "$B" > "$OUT/briefs/$1.out" 2>&1; say "builder $1: end (exit $?)"; }
cycle() {     # $1: n, $2: --checks or empty
  say "cycle $1 $2: start"; bash $T/tools/cycle.sh "$ARM" $2 > /dev/null 2>&1; local rc=$?; say "cycle $1: end (exit $rc)"; }
review() {    # $1: n
  local B=$OUT/briefs/review-$1.md R=$OUT/review-$1.md
  sed -e "s/<ARM>/$ARM/g" -e "s/<N>/$1/g" $T/briefs/reviewer.md > "$B"
  if [ "$REV" = gemini ]; then
    local W="C:/Users/pope1/.gemini/antigravity/scratch/Minecraft_in_browser" S
    S=$(date -u +%Y-%m-%dT%H:%M:%SZ)
    printf '{ "permissions": { "allow": [ "read_file(%s)", "view_file(%s)", "list_dir(%s)", "write_file(%s/%s)", "edit_file(%s/%s)" ] } }\n' \
      "$W" "$W" "$W" "$W" "$OUT" "$W" "$OUT" > "$OUT/briefs/settings-gemini.json"
    say "review $1 (gemini): start"
    "/c/Users/pope1/AppData/Local/agy/bin/agy.exe" --print "You have NO shell: use only your file tools (list_dir, read_file, view_file to look at images, write_file). $(cat "$B")" \
      --model gemini-4-neon-xhigh --effort xhigh --settings "$W/$OUT/briefs/settings-gemini.json" > "$OUT/briefs/review-$1.gemini.out" 2>&1
    local rc=$?; node $T/tools/log-agent.mjs "$ARM" reviewer "review-$1" gemini-4-neon-xhigh xhigh "$S" now "$rc" > /dev/null
    say "review $1 (gemini): end (exit $rc); review-$1.md $( [ -f "$R" ] && echo written || echo MISSING )"
    # (lead, 2026-12-02 05:35) no review, no fix round: stop, so a builder never fixes without orders (D4 at 05:30: Gemini's
    # quota ran out mid-review). Resume with FROM=review$1 once the reviewer is back.
    [ -f "$R" ] || { say "STOPPED: review-$1.md missing; resume with FROM=review$1"; exit 4; }
  else
    say "waiting for review-$1 (external: the lead's Claude reviewer; brief $B)"
    until [ -f "$R" ]; do stop; sleep 15; done; sleep 5; say "review-$1.md found"
  fi; }
# FROM=<step> resumes a stopped pipeline at that step (build cycle1 review1 fix-1 cycle2 review2 fix-2 cycle3).
FROM=${FROM:-build}
[ "$FROM" = build ] && node $T/tools/log-agent.mjs "$ARM" --started now > /dev/null
say "pipeline $ARM with reviewer $REV: start (from $FROM)"
go=0
for st in build cycle1 review1 fix-1 cycle2 review2 fix-2 cycle3; do
  [ "$st" = "$FROM" ] && go=1; [ $go = 1 ] || continue
  case $st in build|fix-1|fix-2) builder $st ;; cycle1) cycle 1 ;; cycle2) cycle 2 ;; cycle3) cycle 3 --checks ;; review1) review 1 ;; review2) review 2 ;; esac
  stop
done
node $T/tools/log-agent.mjs "$ARM" --finished now > /dev/null; say "pipeline done"
