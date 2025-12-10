# AI Classroom - Start Backend Server
# This script activates the virtual environment and starts the Django server

Write-Host "🚀 Starting AI Classroom Backend..." -ForegroundColor Cyan
Write-Host ""

# Check if virtual environment exists
if (-not (Test-Path "venv")) {
    Write-Host "❌ Virtual environment not found!" -ForegroundColor Red
    Write-Host "Please run setup.ps1 first" -ForegroundColor Yellow
    exit 1
}

# Activate virtual environment and start server
Write-Host "✓ Activating virtual environment..." -ForegroundColor Green
& .\venv\Scripts\Activate.ps1

Write-Host "✓ Starting Django development server..." -ForegroundColor Green
Write-Host ""
Write-Host "Backend will be available at:" -ForegroundColor Yellow
Write-Host "  API: http://localhost:8000/api/" -ForegroundColor Cyan
Write-Host "  Admin: http://localhost:8000/admin/" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Gray
Write-Host ""

python manage.py runserver
