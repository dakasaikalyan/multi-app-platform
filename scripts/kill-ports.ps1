$ErrorActionPreference = "SilentlyContinue"

$ports = @(3000, 3001, 3002, 5000, 5001, 5002)

foreach ($p in $ports) {
  $conns = Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue
  foreach ($c in $conns) {
    try {
      Stop-Process -Id $c.OwningProcess -Force -ErrorAction SilentlyContinue
    } catch {}
  }
}

Write-Host "Killed listeners on ports: $($ports -join ', ')"

