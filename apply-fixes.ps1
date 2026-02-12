# FitTrack - Apply Bug Fixes Script
# Run this script to update the database with new exercises

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "FitTrack Bug Fixes - Database Update Script" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

# Set paths
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$sqlFile = Join-Path $scriptPath "backend\auth-service\database\update-exercises.sql"

Write-Host "This script will:" -ForegroundColor Yellow
Write-Host "1. Add 2 new intermediate exercises (Dumbbell Curl, Tricep Dips)" -ForegroundColor White
Write-Host "2. Update Intermediate Strength plan to have 14 exercises" -ForegroundColor White
Write-Host "3. Verify exercise counts for all plans" -ForegroundColor White
Write-Host ""

# Check if SQL file exists
if (-not (Test-Path $sqlFile)) {
    Write-Host "ERROR: SQL file not found at: $sqlFile" -ForegroundColor Red
    exit 1
}

Write-Host "Database Configuration:" -ForegroundColor Green
$dbName = Read-Host "Enter database name (default: fittrack)"
if ([string]::IsNullOrWhiteSpace($dbName)) { $dbName = "fittrack" }

$dbUser = Read-Host "Enter database username (default: postgres)"
if ([string]::IsNullOrWhiteSpace($dbUser)) { $dbUser = "postgres" }

$dbHost = Read-Host "Enter database host (default: localhost)"
if ([string]::IsNullOrWhiteSpace($dbHost)) { $dbHost = "localhost" }

$dbPort = Read-Host "Enter database port (default: 5432)"
if ([string]::IsNullOrWhiteSpace($dbPort)) { $dbPort = "5432" }

Write-Host ""
Write-Host "Connecting to database: $dbName on $dbHost:$dbPort as $dbUser" -ForegroundColor Cyan
Write-Host ""

# Execute SQL script
Write-Host "Applying database updates..." -ForegroundColor Yellow

$env:PGPASSWORD = Read-Host "Enter database password" -AsSecureString | ConvertFrom-SecureString -AsPlainText

try {
    $output = & psql -h $dbHost -p $dbPort -U $dbUser -d $dbName -f $sqlFile 2>&1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "✅ Database updated successfully!" -ForegroundColor Green
        Write-Host ""
        Write-Host "Output:" -ForegroundColor Cyan
        Write-Host $output
        Write-Host ""
        Write-Host "Next Steps:" -ForegroundColor Yellow
        Write-Host "1. Restart your backend server (Ctrl+C then 'npm start')" -ForegroundColor White
        Write-Host "2. Test meal logging in the Nutrition screen" -ForegroundColor White
        Write-Host "3. Activate 'Intermediate Strength' plan to see 14 exercises" -ForegroundColor White
        Write-Host "4. Check Dashboard for today's workout exercises" -ForegroundColor White
    } else {
        Write-Host ""
        Write-Host "❌ Error applying updates:" -ForegroundColor Red
        Write-Host $output
        Write-Host ""
        Write-Host "Please check your database connection and try again." -ForegroundColor Yellow
    }
} catch {
    Write-Host ""
    Write-Host "❌ Error: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "Make sure PostgreSQL client (psql) is installed and in your PATH." -ForegroundColor Yellow
    Write-Host "You can also manually run the SQL file using pgAdmin or DBeaver." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
