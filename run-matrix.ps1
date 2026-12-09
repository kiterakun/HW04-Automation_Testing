# Chay 3 FR x 3 browser. Re-seed DB (restart backend) truoc moi lan de tranh state leakage.
# HTML report duoc tao boi reporter trong playwright.config.ts (khong override bang CLI).
$ErrorActionPreference = 'Continue'
Set-Location 'D:/save/Learn/Test/HW04/HW04-Automation_Testing'
$backend = 'D:/save/Learn/Test/HW04/eshop-sut/backend'
$frs = @('fr-03-forgot-reset-password', 'fr-09-discount-coupons', 'fr-14-category-management')
$browsers = @('chromium', 'firefox', 'webkit')
$results = @()

function Restart-Backend {
  $conn = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
  if ($conn) { Stop-Process -Id $conn.OwningProcess -Force -ErrorAction SilentlyContinue }
  Start-Sleep -Milliseconds 800
  Start-Process -FilePath 'node' -ArgumentList 'server.js' -WorkingDirectory $backend -WindowStyle Hidden | Out-Null
  for ($i = 0; $i -lt 60; $i++) {
    try {
      $r = Invoke-WebRequest 'http://localhost:3000/api/categories' -TimeoutSec 2 -UseBasicParsing
      if ($r.StatusCode -eq 200) { return }
    } catch { }
    Start-Sleep -Milliseconds 250
  }
  throw 'backend khong san sang sau restart'
}

foreach ($fr in $frs) {
  foreach ($b in $browsers) {
    Restart-Backend
    $outDir = "reports/$fr/$b"
    $env:PLAYWRIGHT_HTML_OUTPUT_DIR = $outDir
    $log = npx playwright test "tests/$fr/$fr.spec.ts" --project=$b 2>&1 | Out-String
    $exit = $LASTEXITCODE
    $summary = (($log -split "`n") | Where-Object { $_ -match '\d+ (passed|failed|skipped|did not run|flaky)' } | Select-Object -Last 2) -join ' | '
    python scripts/stamp_report.py --report-dir $outDir --student-id 23120341 --reporter playwright | Out-Null
    $stamped = Select-String -Path "$outDir/index.html" -Pattern 'Run by: 23120341' -Quiet
    $iso = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')
    $results += [pscustomobject]@{
      FR = $fr; Browser = $b; Exit = $exit; Summary = $summary; Stamped = $stamped; RunAt = $iso
    }
    Write-Output "$fr / $b => exit=$exit stamped=$stamped :: $summary"
  }
}
New-Item -ItemType Directory -Force -Path 'automation-testing-outputs/05-runs' | Out-Null
$results | Export-Csv -Path 'automation-testing-outputs/05-runs/results.csv' -NoTypeInformation -Encoding UTF8
Write-Output 'DONE'
