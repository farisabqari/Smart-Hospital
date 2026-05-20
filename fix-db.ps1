Write-Host "=== SmartHospital DB Fix ===" -ForegroundColor Cyan
Write-Host "This script will drop and recreate the SmartHospitalDB." -ForegroundColor Yellow
Write-Host "WARNING: All existing data will be LOST!" -ForegroundColor Red
Write-Host ""

$confirmation = Read-Host "Are you sure you want to continue? (y/N)"
if ($confirmation -ne 'y') {
    Write-Host "Aborted." -ForegroundColor Red
    exit 1
}

Write-Host "`nStep 1: Checking MySQL..." -ForegroundColor Cyan
try {
    $test = mysql -u root -e "SELECT 1" 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: MySQL is not running or not accessible." -ForegroundColor Red
        Write-Host "Please start MySQL via XAMPP Control Panel first." -ForegroundColor Yellow
        exit 1
    }
    Write-Host "MySQL is running." -ForegroundColor Green
} catch {
    Write-Host "ERROR: MySQL not found. Make sure MySQL is in your PATH." -ForegroundColor Red
    exit 1
}

Write-Host "`nStep 2: Dropping and recreating SmartHospitalDB..." -ForegroundColor Cyan
mysql -u root -e "DROP DATABASE IF EXISTS SmartHospitalDB; CREATE DATABASE SmartHospitalDB;"
if ($LASTEXITCODE -eq 0) {
    Write-Host "SmartHospitalDB recreated successfully." -ForegroundColor Green
} else {
    Write-Host "ERROR: Failed to recreate database." -ForegroundColor Red
    exit 1
}

Write-Host "`nStep 3: Starting backend to seed data..." -ForegroundColor Cyan
Write-Host "Run the following command in a new terminal window:" -ForegroundColor Yellow
Write-Host "  cd $(Get-Location) && dotnet run" -ForegroundColor White
Write-Host ""
Write-Host "Login credentials after seeding:" -ForegroundColor Cyan
Write-Host "  Admin:       admin / Admin@123" -ForegroundColor White
Write-Host "  Doctor:      sarah.chen / Doctor@123" -ForegroundColor White
Write-Host "  Reception:   reception / Rec@123" -ForegroundColor White
