#!/usr/bin/env bash
# BUILD_TRIALS section 15: one pipeline builds one whole film independently, DeepSeek V4.1 Flash as the builder.
#   bash film/guides/tests/BUILD_TRIALS/tools/film-pipeline.sh <film: magic-vfx|army-rush-battle> <pipe> gemini|external|solo
# gemini:   build -> cycle 1 -> Gemini review 1 -> fix-1 -> cycle 2 -> review 2 -> fix-2 -> cycle 3 --checks
# external: the same, the reviews written by the lead's Claude reviewer (the pipeline waits for review-N.md)
# solo:     one DeepSeek task that builds, runs its own cycles through the request file (film-cycle-runner.sh) and reviews
#           its own frames
# Folders: code src/cinema/skillTests/pipes/<film>-<pipe>/, page skilltest-<film>-pipe-<pipe>.html, bundle
# film/guides/tests/<DIR>/skilltest-<film>-pipe-<pipe>-theater, notes outputs/build-trials/films/<film>-<pipe>/.
# FROM=<step> resumes (build cycle1 review1 fix-1 cycle2 review2 fix-2 cycle3). Stops on <out>/STOP or a missing review.
ROOT=/c/Users/pope1/.gemini/antigravity/scratch/Minecraft_in_browser
cd "$ROOT" || exit 1
FILM="$1"; PIPE="$2"; REV="$3"; T=film/guides/tests/BUILD_TRIALS
case "$FILM" in magic-vfx) DIR=MAGIC_VFX;; army-rush-battle) DIR=ARMY_RUSH_BATTLE;; *) echo "film?"; exit 2;; esac
TAG=$FILM-$PIPE; ARM=films/$TAG; OUT=outputs/build-trials/$ARM; PAGE=skilltest-$FILM-pipe-$PIPE.html
BUNDLE=film/guides/tests/$DIR/skilltest-$FILM-pipe-$PIPE-theater
mkdir -p "$OUT/briefs" "src/cinema/skillTests/pipes/$TAG"
LOG=$OUT/pipeline.log; say() { echo "[$(date +%H:%M:%S)] $*" >> "$LOG"; }
stop() { [ -f "$OUT/STOP" ] && { say "STOP found"; exit 3; }; }
fill() { sed -e "s#<FILM>#$FILM#g" -e "s#<PIPE>#$PIPE#g" -e "s#<DIR>#$DIR#g" -e "s#<BUNDLE>#$BUNDLE#g" -e "s#<TASK>#$2#g" -e "s#<N>#$3#g" \
  -e "s#<CYCLE_RULE>#$4#g" -e "s#film/guides/tests/BUILD_TRIALS/briefs/film-COMMON.md#$OUT/briefs/film-COMMON.md#g" "$1"; }
# the rules every builder and reviewer of this pipeline reads, with this film's and pipeline's names filled in
sed -e "s#<FILM>#$FILM#g" -e "s#<PIPE>#$PIPE#g" -e "s#<DIR>#$DIR#g" -e "s#<BUNDLE>#$BUNDLE#g" $T/briefs/film-COMMON.md > "$OUT/briefs/film-COMMON.md"
NOCYCLE="Never run a cycle and never load a page: the pipeline runs the cycle after you finish."
SOLOCYCLE="Then run your cycles yourself through the request file (film-COMMON.md, In the DeepSeek sandbox): at most three. After each, look at every shot's sheet against its Done when lines and the user's rules (film\/guides\/SKILL_BUILDER_CRITIC.md 6.4) and fix what fails; the third with checks. Time cap: 4 hours of work, waits for a page slot not counted."
builder() {   # $1: task
  local B=$OUT/briefs/$1.md; local RULE="$NOCYCLE"; [ "$REV" = solo ] && RULE="$SOLOCYCLE"
  { echo "Read and follow this brief. The independence rules in film-COMMON.md are absolute: never open an existing implementation of either film."; echo; fill $T/briefs/film-builder.md "$1" "" "$RULE"; } > "$B"
  say "builder $1: start"; bash $T/tools/dsh-task.sh "$ARM" "$1" "$B" > "$OUT/briefs/$1.out" 2>&1; say "builder $1: end (exit $?)"; }
cycle() { say "cycle $1 $2: start"; bash $T/tools/film-cycle.sh "$TAG" "$PAGE" "$BUNDLE" "$OUT" $2 > /dev/null 2>&1; local rc=$?; say "cycle $1: end (exit $rc)"; }
review() {
  local B=$OUT/briefs/review-$1.md R=$OUT/review-$1.md
  fill $T/briefs/film-reviewer.md "" "$1" "" > "$B"
  if [ "$REV" = gemini ]; then
    local W="C:/Users/pope1/.gemini/antigravity/scratch/Minecraft_in_browser" S; S=$(date -u +%Y-%m-%dT%H:%M:%SZ)
    printf '{ "permissions": { "allow": [ "read_file(%s)", "view_file(%s)", "list_dir(%s)", "write_file(%s/%s)", "edit_file(%s/%s)" ] } }\n' \
      "$W" "$W" "$W" "$W" "$OUT" "$W" "$OUT" > "$OUT/briefs/settings-gemini.json"
    say "review $1 (gemini): start"
    "/c/Users/pope1/AppData/Local/agy/bin/agy.exe" --print "You have NO shell: use only your file tools (list_dir, read_file, view_file to look at images, write_file). Write the review file directly as $R (you cannot rename). $(cat "$B")" \
      --model gemini-4-neon-xhigh --effort xhigh --settings "$W/$OUT/briefs/settings-gemini.json" > "$OUT/briefs/review-$1.gemini.out" 2>&1
    local rc=$?; node $T/tools/log-agent.mjs "$ARM" reviewer "review-$1" gemini-4-neon-xhigh xhigh "$S" now "$rc" > /dev/null
    say "review $1 (gemini): end (exit $rc); review-$1.md $( [ -f "$R" ] && echo written || echo MISSING )"
    [ -f "$R" ] || { say "STOPPED: review-$1.md missing; resume with FROM=review$1"; exit 4; }
  else
    say "waiting for review-$1 (external: the lead's Claude reviewer; brief $B)"
    until [ -f "$R" ]; do stop; sleep 15; done; sleep 5; say "review-$1.md found"
  fi; }
FROM=${FROM:-build}
[ "$FROM" = build ] && node $T/tools/log-agent.mjs "$ARM" --started now > /dev/null
say "pipeline $TAG ($REV): start (from $FROM)"
if [ "$REV" = solo ]; then
  bash $T/tools/film-cycle-runner.sh "$TAG" "$PAGE" "$BUNDLE" "$OUT" & RUNNER=$!
  builder build; touch "$OUT/STOP"; wait $RUNNER
  node $T/tools/log-agent.mjs "$ARM" --finished now > /dev/null; say "pipeline done"; exit 0
fi
go=0
for st in build cycle1 review1 fix-1 cycle2 review2 fix-2 cycle3; do
  [ "$st" = "$FROM" ] && go=1; [ $go = 1 ] || continue
  case $st in build|fix-1|fix-2) builder $st ;; cycle1) cycle 1 ;; cycle2) cycle 2 ;; cycle3) cycle 3 --checks ;; review1) review 1 ;; review2) review 2 ;; esac
  stop
done
node $T/tools/log-agent.mjs "$ARM" --finished now > /dev/null; say "pipeline done"
