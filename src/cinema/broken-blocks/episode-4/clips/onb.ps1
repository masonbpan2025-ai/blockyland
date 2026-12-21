# Detached on-bundle run: powershell -File onb.ps1 <clip n> <script (relative to clips/clipNN/)> <times> <outSubdir>   (log: delivery/<outSubdir>.log, frames: delivery/<outSubdir>/)
param([int]$n, [string]$script, [string]$times, [string]$sub)
Set-Location 'C:\Users\pope1\.gemini\antigravity\scratch\Minecraft_in_browser'
$nn = '{0:00}' -f $n
$o = 'outputs\broken-blocks\episode 4 - The Exiled Hegemon'
$d = "$o\build-critic\clip$nn\delivery"
Remove-Item -Recurse -Force "$d\$sub" -ErrorAction SilentlyContinue
node film/scripts/on-bundle.mjs "$o\theater_mode_clips\theater$n" "src/cinema/broken-blocks/episode-4/clips/clip$nn/$script" "broken-blocks-ep4-clip$nn.html" $times "$d\$sub" *> "$d\$sub.log"
