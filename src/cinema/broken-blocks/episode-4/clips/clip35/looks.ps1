# source frames for the flashes (detached, three in parallel): clip 1's drop, ep3 clip 30's Haldor, ep4 clip 3's Sorin.   powershell -File looks.ps1 <look|final>
param([string]$mode = 'look')
Set-Location 'C:\Users\pope1\.gemini\antigravity\scratch\Minecraft_in_browser'
$g = 'src\cinema\broken-blocks\episode-4\clips\clip35\grab.ps1'
$o = (Resolve-Path 'outputs\broken-blocks\episode 4 - The Exiled Hegemon\build-critic\clip35').Path + '\delivery'
$e3 = (Resolve-Path 'outputs\broken-blocks\episode 3 - The First Hegemon\theater_mode_clips\theater30').Path
$e4 = (Resolve-Path 'outputs\broken-blocks\episode 4 - The Exiled Hegemon\theater_mode_clips\theater3').Path
$e1 = (Resolve-Path 'outputs\broken-blocks\episode 4 - The Exiled Hegemon\theater_mode_clips\theater1').Path
if ($mode -eq 'look') { $gs = @('5.99:1,6.14:1,6.29:1', '17.8:1,18.4:1', '26.3:1,48.6:1,49.1:1,49.9:1,52.3:1,52.9:1,53.5:1') }
else { $gs = @('6.03:9', '17.8:9', '48.55:9') }
$jobs = @(@($e1, 'broken-blocks-ep4-clip01.html', $gs[0], 'f1'), @($e3, 'broken-blocks-ep3-clip30.html', $gs[1], 'f2'), @($e4, 'broken-blocks-ep4-clip03.html', $gs[2], 'f3'))
foreach ($j in $jobs) { Start-Process powershell -WindowStyle Hidden -ArgumentList '-NoProfile','-ExecutionPolicy','Bypass','-File',$g,('"' + $j[0] + '"'),$j[1],$j[2],('"' + $o + '\' + $mode + '-' + $j[3] + '"') }
