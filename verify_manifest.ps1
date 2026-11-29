$base = 'C:\Users\A\Downloads\SCHOOL-MANAGMENT-SYSTEM-V3.1.1'
$ok = 0
$missing = 0
$diff = 0
Get-Content "$base\MANIFEST-v3.sha256" | ForEach-Object {
    if ($_ -match '^([0-9a-f]{64})\s+(.*)$') {
        $hash = $matches[1]
        $rel = $matches[2]
        $full = Join-Path $base $rel
        if (Test-Path $full) {
            $calc = (Get-FileHash -Path $full -Algorithm SHA256).Hash.ToLower()
            if ($calc -eq $hash) { $ok++ } else { $diff++ }
        } else {
            $missing++
        }
    }
}
Write-Output "OK=$ok Missing=$missing Diff=$diff"
