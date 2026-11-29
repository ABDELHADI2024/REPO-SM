$base = 'C:\Users\A\Downloads\SCHOOL-MANAGMENT-SYSTEM-V3.1.1'
$manifestFile = Join-Path $base 'MANIFEST-3.1.1.sha256'
$ok = 0
$missing = 0
$diff = 0
Get-Content $manifestFile | ForEach-Object {
    if ($_ -match '^([0-9a-f]{64})\s+(.*)$') {
        $hash = $matches[1]
        $rel = $matches[2]
        $full = Join-Path $base $rel
        if (Test-Path $full) {
            $calc = (Get-FileHash -Path $full -Algorithm SHA256).Hash.ToLower()
            if ($calc -eq $hash) { $ok++ } else { $diff++ }
        } else { $missing++ }
    }
}
Write-Output "OK=$ok Missing=$missing Diff=$diff"
