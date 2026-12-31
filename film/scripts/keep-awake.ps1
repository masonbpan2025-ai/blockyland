# Keeps Windows from going into standby while films are being built (2026-12-25: the screen's 30-minute idle timeout put
# the laptop into standby from 04:35 to 05:25 and again until 07:47). It changes no setting: Windows drops the request
# the moment this process ends. It ends by itself after $Hours, or when the file keep-awake.stop is made in outputs/.keep-awake.
param([double]$Hours = 24)
$dir = Join-Path $PSScriptRoot "..\..\outputs\.keep-awake"; New-Item -ItemType Directory -Force $dir | Out-Null   # its log and its stop file
$sig = '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint f);'
$k = Add-Type -MemberDefinition $sig -Name Awake -Namespace Film -PassThru
$stop = Join-Path $dir 'keep-awake.stop'; $log = Join-Path $dir 'keep-awake.log'
$end = (Get-Date).AddHours($Hours)
# continuous + system required + display required
$r = $k::SetThreadExecutionState([uint32]2147483651)
"$(Get-Date -Format s) on, pid $PID, previous state $r, until $($end.ToString('s'))" | Out-File $log -Append -Encoding utf8
while ((Get-Date) -lt $end -and -not (Test-Path $stop)) { Start-Sleep 30; [void]$k::SetThreadExecutionState([uint32]2147483651) }
[void]$k::SetThreadExecutionState([uint32]2147483648)
"$(Get-Date -Format s) off" | Out-File $log -Append -Encoding utf8
