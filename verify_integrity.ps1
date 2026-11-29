$manifestPath = "C:\Users\A\Downloads\SCHOOL-MANAGMENT-SYSTEM-V3.1.1\MANIFEST-3.1.1.sha256"
$base = "C:\Users\A\Downloads\SCHOOL-MANAGMENT-SYSTEM-V3.1.1"
$report = "C:\Users\A\integrity_report.txt"

$missing = @()
$mismatch = @()
$lines = Get-Content $manifestPath

foreach ($line in $lines) {
    if ([string]::IsNullOrWhiteSpace($line)) { continue }
    $parts = $line -split '\s+'
    if ($parts.Count -lt 2) { continue }
    $hash = $parts[0]
    $relPath = $parts[1]
    if ($relPath -eq 'MANIFEST.sha256' -or $relPath -eq 'MANIFEST-3.1.1.sha256') { continue }
    $full = Join-Path $base $relPath
    if (-not (Test-Path $full -PathType Leaf)) {
        $missing += $relPath
        continue
    }
    $calc = (Get-FileHash -Algorithm SHA256 -Path $full).Hash.ToLower()
    if ($calc -ne $hash.ToLower()) {
        $mismatch += "$relPath (expected $hash, got $calc)"
    }
}
# Prepare manifest set for extra file detection
$manifestSet = $lines | ForEach-Object {
    $p = $_ -split '\s+'
    if ($p.Count -ge 2) { $p[1] } else { $null }
}
$extra = Get-ChildItem -Recurse -File $base | Where-Object {
    $rel = $_.FullName.Substring($base.Length+1).Replace('\\','/')
    -not ($manifestSet -contains $rel)
} | ForEach-Object {
    $_.FullName.Substring($base.Length+1).Replace('\\','/')
}

$reportContent = @"
Integrity Report
=================
Missing files:
$($missing -join "`n")

Mismatched hashes:
$($mismatch -join "`n")

Extra files not in manifest:
$($extra -join "`n")
"@

Set-Content -Path $report -Value $reportContent -Encoding UTF8
Write-Output "Report written to $report"