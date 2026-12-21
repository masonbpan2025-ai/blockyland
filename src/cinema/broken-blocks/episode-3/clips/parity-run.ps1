param([int]$n)
Set-Location 'C:\Users\pope1\.gemini\antigravity\scratch\Minecraft_in_browser'
$o = 'outputs\broken-blocks\episode 3 - The First Hegemon'
New-Item -ItemType Directory -Force "$o\build-critic\clip$n" | Out-Null
node film/scripts/parity-from-plan.mjs "broken-blocks-ep3-clip$n.html" "$o\theater_mode_clips\theater$n" "src/cinema/broken-blocks/episode-3/clips/clip$n/ANNOTATED_STORY.md" *> "$o\build-critic\clip$n\parity.log"
