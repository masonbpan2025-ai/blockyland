# powershell -File grab.ps1 <bundle dir> <page> <groups t0:n,...> <outDir>  (runs grabseq.mjs)
param([string]$bundle, [string]$page, [string]$times, [string]$out)
Set-Location 'C:\Users\pope1\.gemini\antigravity\scratch\Minecraft_in_browser'
Remove-Item -Recurse -Force $out -ErrorAction SilentlyContinue
node film/scripts/on-bundle.mjs $bundle src/cinema/broken-blocks/episode-4/clips/clip35/grabseq.mjs $page $times $out *> "$out.log"
