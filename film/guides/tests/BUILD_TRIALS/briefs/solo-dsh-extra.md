
## For the DeepSeek sandbox (arm D1)

You run in a sandbox that cannot take a page slot. So **never run `cycle.sh` yourself.** For each cycle:
1. Delete `outputs/build-trials/D1/cycle.done` if it exists.
2. Write `outputs/build-trials/D1/cycle.request`, containing `{}` (or `{ "checks": true }` for cycle 3).
3. Wait until `outputs/build-trials/D1/cycle.done` appears. Check every 30 seconds with PowerShell
   (`Start-Sleep -Seconds 30`). A cycle takes 4-15 minutes, plus any wait for a slot.
4. Read `cycle.done` (its `exit`, and the folders it names), then look at the frames with your image tool.

A runner outside the sandbox does the cycle for you: the same `cycle.sh` every arm uses. `probe.mjs` runs inside the
sandbox: use it freely.

Look at the sheets and frames with the image tool (`read_image`). Do not guess what is on them.
