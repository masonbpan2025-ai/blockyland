# source frames for clip 36's flashes (detached, in parallel): clip 9's Jorah handing over the bread, clip 26's column marching back.   powershell -File looks.ps1 <look|final>
param([string]$mode = 'look')
Set-Location 'C:\Users\pope1\.gemini\antigravity\scratch\Minecraft_in_browser'
$g = 'src\cinema\broken-blocks\episode-4\clips\clip36\grab.ps1'
$o = (Resolve-Path 'outputs\broken-blocks\episode 4 - The Exiled Hegemon\build-critic\clip36').Path + '\delivery'
New-Item -ItemType Directory -Force $o | Out-Null
$e9 = (Resolve-Path 'outputs\broken-blocks\episode 4 - The Exiled Hegemon\theater_mode_clips\theater9').Path
$e26 = (Resolve-Path 'outputs\broken-blocks\episode 4 - The Exiled Hegemon\theater_mode_clips\theater26').Path
if ($mode -eq 'look') { $gs = @('7.2:1,7.7:1,8.2:1,8.8:1', '31.0:1,34.6:1,36.5:1,38.5:1') } else { $gs = @($env:G9, $env:G26) }
$jobs = @(@($e9, 'broken-blocks-ep4-clip09.html', $gs[0], 'f1'), @($e26, 'broken-blocks-ep4-clip26.html', $gs[1], 'f2'))
foreach ($j in $jobs) { Start-Process powershell -WindowStyle Hidden -ArgumentList '-NoProfile','-ExecutionPolicy','Bypass','-File',$g,('"' + $j[0] + '"'),$j[1],$j[2],('"' + $o + '\' + $mode + '-' + $j[3] + '"') }
