# PowerShell script to package FakeOMattic for Chrome Web Store submission

Write-Host "Packaging FakeOMattic for Chrome Web Store..." -ForegroundColor Cyan

# Define output file
$outputFile = "fakeomatic-v1.0.0.zip"

# Files and folders to include
$itemsToInclude = @(
    "manifest.json",
    "background",
    "content",
    "popup",
    "options",
    "lib",
    "icons",
    "README.md",
    "PRIVACY_POLICY.md"
)

# Remove existing ZIP if it exists
if (Test-Path $outputFile) {
    Write-Host "Removing existing $outputFile..." -ForegroundColor Yellow
    Remove-Item $outputFile
}

# Create ZIP file
Write-Host "Creating ZIP archive..." -ForegroundColor Green
Compress-Archive -Path $itemsToInclude -DestinationPath $outputFile -CompressionLevel Optimal

# Check if successful
if (Test-Path $outputFile) {
    $fileSize = (Get-Item $outputFile).Length / 1KB
    Write-Host "✓ Success! Created $outputFile" -ForegroundColor Green
    Write-Host "  File size: $([math]::Round($fileSize, 2)) KB" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "1. Go to https://chrome.google.com/webstore/devconsole" -ForegroundColor White
    Write-Host "2. Click 'New Item'" -ForegroundColor White
    Write-Host "3. Upload $outputFile" -ForegroundColor White
    Write-Host "4. Fill out the store listing (see PUBLISHING_GUIDE.md)" -ForegroundColor White
    Write-Host ""
    Write-Host "Don't forget to:" -ForegroundColor Yellow
    Write-Host "- Upload screenshots" -ForegroundColor White
    Write-Host "- Host PRIVACY_POLICY.md online and provide URL" -ForegroundColor White
    Write-Host "- Write store description" -ForegroundColor White
} else {
    Write-Host "✗ Error creating ZIP file" -ForegroundColor Red
}
