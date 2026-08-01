param(
  [ValidateSet("daily", "monthly")]
  [string]$Mode = "daily",
  [string]$BaseUrl = "http://localhost:3000"
)

$projectRoot = Split-Path -Parent $PSScriptRoot
$envFile = Join-Path $projectRoot ".env"
if (Test-Path $envFile) {
  Get-Content $envFile | ForEach-Object {
    if ($_ -match '^\s*([^#=\s]+)\s*=\s*(.*)\s*$') {
      [Environment]::SetEnvironmentVariable($matches[1], $matches[2].Trim('"'), 'Process')
    }
  }
}

$headers = @{}
if ($env:ALERT_CRON_SECRET -and $env:ALERT_CRON_SECRET -ne "remplacez-par-un-secret-de-planification") {
  $headers["x-alert-secret"] = $env:ALERT_CRON_SECRET
}

Invoke-RestMethod -Method Post -Uri "$BaseUrl/api/alerts/run?mode=$Mode" -Headers $headers
