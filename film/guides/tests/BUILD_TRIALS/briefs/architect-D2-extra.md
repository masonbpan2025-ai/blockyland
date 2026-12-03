
## Running the DeepSeek crew yourself (arm D2)

Your crew is DeepSeek V4.1 Flash, run through `dsh` in a sandbox.
- **Start a crew's task** with `bash film/guides/tests/BUILD_TRIALS/tools/dsh-task.sh D2 <label> <briefFile>`. Write the
  brief file yourself under `outputs/build-trials/D2/orders/`.
- **Labels:** `crew-1` .. `crew-3` for the first build, `fix-1-crew-N` and `fix-2-crew-N` for the fixes.
- **Run the three in parallel:** start each in the background with `&`, then `wait`.
- **Each brief** says: read `film/guides/tests/BUILD_TRIALS/briefs/crew.md` and follow it; your arm is D2; your orders are
  `outputs/build-trials/D2/orders/<file>.md`.
- **A fresh session every time:** a task does not remember an earlier one. The fix brief names the shots and the fix
  order, and the crew reads its own modules again.
- **Tokens are logged by `dsh-task.sh`.** Don't count them yourself.
- **You run the cycles yourself.** You are not in the sandbox. The crew never runs a cycle; it probes only.
