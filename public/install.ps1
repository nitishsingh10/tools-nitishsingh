$ErrorActionPreference = "Stop"

$Repo = "nitishsingh10/DbWorkspace"
$ApiUrl = "https://api.github.com/repos/$Repo/releases/latest"

Write-Host "Fetching latest DbWorkspace release from GitHub..." -ForegroundColor Cyan

try {
  $Release = Invoke-RestMethod -Uri $ApiUrl -Headers @{ "User-Agent" = "DbWorkspace-Installer" }
} catch {
  Write-Host "Could not fetch release metadata from GitHub Releases." -ForegroundColor Yellow
  Write-Host "Visit https://github.com/$Repo/releases to download manually."
  exit 1
}

$Asset = $Release.assets | Where-Object { $_.name -match '\.exe$' } | Select-Object -First 1
if (-not $Asset) {
  $Asset = $Release.assets | Where-Object { $_.name -match '\.msi$' } | Select-Object -First 1
}

if (-not $Asset) {
  Write-Host "No Windows installer found on the latest release yet." -ForegroundColor Yellow
  Write-Host "Visit https://github.com/$Repo/releases to check available downloads."
  exit 1
}

$Dest = Join-Path $env:TEMP $Asset.name
Write-Host "Downloading $($Asset.name)..." -ForegroundColor Cyan
Invoke-WebRequest -Uri $Asset.browser_download_url -OutFile $Dest

Write-Host "Launching DbWorkspace installer..." -ForegroundColor Green
Start-Process -FilePath $Dest -Wait
Write-Host "DbWorkspace setup completed!" -ForegroundColor Green
