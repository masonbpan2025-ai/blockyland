# Memory watch: every 15 s, log any node / msedge / chrome / agy process whose private memory is over a limit, with its
# command line, and the machine's committed memory when it is high. It only logs: it never stops a process.
# Why (2026-12-19): Windows logged "low virtual memory" five times on 12-18 and 12-19, each time with one node.exe holding
# 39-43 GB, and the machine hung twice. The log names the command next time, so the cause can be fixed.
# Start (detached):  Start-Process powershell -ArgumentList '-NoProfile','-File','"<repo>\film\scripts\mem-watch.ps1"' -WindowStyle Hidden
# Log: outputs\.job-slots\memwatch.log   (one copy runs: a second start exits at once)
param([double]$LimitGB = 3, [int]$EverySec = 15)
$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$dir = Join-Path $root 'outputs\.job-slots'; New-Item -ItemType Directory -Force $dir | Out-Null
$log = Join-Path $dir 'memwatch.log'; $pidFile = Join-Path $dir 'memwatch.pid'
if (Test-Path $pidFile) { $old = [int](Get-Content $pidFile -ErrorAction SilentlyContinue); if ($old -and (Get-Process -Id $old -ErrorAction SilentlyContinue)) { exit 0 } }
Set-Content -Path $pidFile -Value $PID
function Say($s) { Add-Content -Path $log -Value ("[{0}] {1}" -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $s) }
Say "memwatch started (pid $PID, limit $LimitGB GB, every $EverySec s)"
$seen = @{}
while ($true) {
  try {
    $big = Get-Process -Name node, msedge, chrome, agy -ErrorAction SilentlyContinue | Where-Object { $_.PrivateMemorySize64 -gt $LimitGB * 1GB }
    foreach ($p in $big) {
      $gb = [math]::Round($p.PrivateMemorySize64 / 1GB, 1)
      $key = "$($p.Id)"
      # a process is logged when first seen over the limit and again each time it grows by 2 GB
      if (-not $seen.ContainsKey($key) -or $gb -ge $seen[$key] + 2) {
        $seen[$key] = $gb
        $c = Get-CimInstance Win32_Process -Filter "ProcessId=$($p.Id)" -ErrorAction SilentlyContinue
        $cmd = if ($c) { $c.CommandLine } else { '?' }; if ($cmd.Length -gt 500) { $cmd = $cmd.Substring(0, 500) }
        $parent = if ($c) { $c.ParentProcessId } else { '?' }
        Say ("{0} pid {1} (parent {2}) private {3} GB: {4}" -f $p.ProcessName, $p.Id, $parent, $gb, $cmd)
      }
    }
    $os = Get-CimInstance Win32_OperatingSystem
    $usedPct = [math]::Round(100 * (1 - $os.FreeVirtualMemory / $os.TotalVirtualMemorySize))
    if ($usedPct -ge 80) { Say ("committed memory {0}% of {1} GB; free RAM {2} GB" -f $usedPct, [math]::Round($os.TotalVirtualMemorySize / 1MB, 1), [math]::Round($os.FreePhysicalMemory / 1MB, 1)) }
  } catch { Say "error: $($_.Exception.Message)" }
  Start-Sleep -Seconds $EverySec
}
