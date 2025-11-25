# Installation Script for New Features
# Run this script from the backend directory

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "C-FWMS Backend - New Features Installation" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Install dependencies
Write-Host "Step 1: Installing npm dependencies..." -ForegroundColor Yellow
npm install

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Dependencies installed successfully!" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Step 2: Check if .env exists
Write-Host "Step 2: Checking environment configuration..." -ForegroundColor Yellow
if (Test-Path ".env") {
    Write-Host "✅ .env file exists" -ForegroundColor Green
} else {
    Write-Host "⚠️  .env file not found. Creating from .env.example..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
    Write-Host "✅ .env file created. Please edit it with your configuration!" -ForegroundColor Green
}

Write-Host ""

# Step 3: Create uploads directory
Write-Host "Step 3: Creating uploads directory..." -ForegroundColor Yellow
if (-not (Test-Path "uploads")) {
    New-Item -ItemType Directory -Path "uploads" | Out-Null
    Write-Host "✅ uploads/ directory created" -ForegroundColor Green
} else {
    Write-Host "✅ uploads/ directory already exists" -ForegroundColor Green
}

Write-Host ""

# Step 4: Check Redis (optional)
Write-Host "Step 4: Checking Redis (optional)..." -ForegroundColor Yellow
try {
    $redisCheck = redis-cli ping 2>$null
    if ($redisCheck -eq "PONG") {
        Write-Host "✅ Redis is running!" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠️  Redis is not installed or not running" -ForegroundColor Yellow
    Write-Host "   Redis is optional - the app will work without it" -ForegroundColor Gray
    Write-Host "   To install Redis: choco install redis-64" -ForegroundColor Gray
}

Write-Host ""

# Step 5: Summary
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Installation Summary" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "✅ New Features Installed:" -ForegroundColor Green
Write-Host "   • Rate Limiting & Security Headers" -ForegroundColor White
Write-Host "   • Redis Caching (optional)" -ForegroundColor White
Write-Host "   • File Upload Handling" -ForegroundColor White
Write-Host "   • Email Notifications (optional)" -ForegroundColor White
Write-Host ""
Write-Host "📝 Next Steps:" -ForegroundColor Yellow
Write-Host "   1. Edit .env file with your configuration" -ForegroundColor White
Write-Host "   2. (Optional) Install and start Redis for caching" -ForegroundColor White
Write-Host "   3. (Optional) Configure SMTP settings for emails" -ForegroundColor White
Write-Host "   4. Run: npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "📖 Documentation: backend/NEW_FEATURES.md" -ForegroundColor Cyan
Write-Host "💡 Usage Examples: backend/src/USAGE_EXAMPLES.js" -ForegroundColor Cyan
Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
