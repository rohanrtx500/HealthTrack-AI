# PowerShell script to create clean submission ZIP without venv or node_modules
$destinationZip = "HealthTrack_AI_Submission.zip"
if (Test-Path $destinationZip) {
    Remove-Item $destinationZip -Force
}

$tempFolder = Join-Path $env:TEMP ("healthtrack_ai_export_" + (Get-Random))
New-Item -ItemType Directory -Path $tempFolder | Out-Null

$itemsToCopy = @(
    "backend",
    "frontend",
    "README.md",
    ".gitignore",
    "run_backend.bat",
    "run_frontend.bat"
)

foreach ($item in $itemsToCopy) {
    if (Test-Path $item) {
        Copy-Item -Path $item -Destination (Join-Path $tempFolder $item) -Recurse
    }
}

# Remove unwanted folders from temp
$excludeDirs = @("node_modules", "dist", ".pytest_cache", "__pycache__", ".venv")
foreach ($dir in $excludeDirs) {
    Get-ChildItem -Path $tempFolder -Recurse -Directory -Filter $dir | Remove-Item -Recurse -Force
}

Compress-Archive -Path "$tempFolder\*" -DestinationPath $destinationZip -CompressionLevel Optimal
Remove-Item -Path $tempFolder -Recurse -Force

Write-Host "Submission archive generated successfully: $destinationZip"
Get-Item $destinationZip | Select-Object Name, Length, LastWriteTime
