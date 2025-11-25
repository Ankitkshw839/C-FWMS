# Setup Verification Script
# Run this to verify your C-FWMS installation

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "C-FWMS Setup Verification" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

$allGood = $true

# Check Node.js
Write-Host "Checking Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    if ($nodeVersion -match "v(\d+)\.") {
        $majorVersion = [int]$matches[1]
        if ($majorVersion -ge 18) {
            Write-Host "✅ Node.js $nodeVersion installed" -ForegroundColor Green
        } else {
            Write-Host "❌ Node.js version too old. Need v18+, found $nodeVersion" -ForegroundColor Red
            $allGood = $false
        }
    }
} catch {
    Write-Host "❌ Node.js not found. Please install from https://nodejs.org/" -ForegroundColor Red
    $allGood = $false
}

# Check npm
Write-Host "`nChecking npm..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version
    Write-Host "✅ npm $npmVersion installed" -ForegroundColor Green
} catch {
    Write-Host "❌ npm not found" -ForegroundColor Red
    $allGood = $false
}

# Check PostgreSQL
Write-Host "`nChecking PostgreSQL..." -ForegroundColor Yellow
try {
    $pgVersion = psql --version
    Write-Host "✅ PostgreSQL installed: $pgVersion" -ForegroundColor Green
    
    # Check if PostgreSQL service is running
    $pgService = Get-Service -Name "postgresql*" -ErrorAction SilentlyContinue
    if ($pgService) {
        if ($pgService.Status -eq "Running") {
            Write-Host "✅ PostgreSQL service is running" -ForegroundColor Green
        } else {
            Write-Host "⚠️  PostgreSQL service is not running" -ForegroundColor Yellow
            Write-Host "   Start it with: Start-Service $($pgService.Name)" -ForegroundColor Yellow
        }
    }
} catch {
    Write-Host "❌ PostgreSQL not found or not in PATH" -ForegroundColor Red
    Write-Host "   Install from: https://www.postgresql.org/download/" -ForegroundColor Red
    $allGood = $false
}

# Check project directories
Write-Host "`nChecking project structure..." -ForegroundColor Yellow

$projectRoot = "e:\dbms\C-FWMS"
if (Test-Path $projectRoot) {
    Write-Host "✅ Project directory exists" -ForegroundColor Green
} else {
    Write-Host "❌ Project directory not found at $projectRoot" -ForegroundColor Red
    $allGood = $false
}

# Check backend
$backendPath = Join-Path $projectRoot "backend"
if (Test-Path $backendPath) {
    Write-Host "✅ Backend directory exists" -ForegroundColor Green
    
    # Check backend package.json
    if (Test-Path (Join-Path $backendPath "package.json")) {
        Write-Host "✅ Backend package.json found" -ForegroundColor Green
    } else {
        Write-Host "❌ Backend package.json missing" -ForegroundColor Red
        $allGood = $false
    }
    
    # Check backend node_modules
    if (Test-Path (Join-Path $backendPath "node_modules")) {
        Write-Host "✅ Backend dependencies installed" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Backend dependencies not installed" -ForegroundColor Yellow
        Write-Host "   Run: cd backend; npm install" -ForegroundColor Yellow
    }
    
    # Check backend .env
    if (Test-Path (Join-Path $backendPath ".env")) {
        Write-Host "✅ Backend .env file exists" -ForegroundColor Green
        
        # Check if DATABASE_URL is configured
        $envContent = Get-Content (Join-Path $backendPath ".env") -Raw
        if ($envContent -match "DATABASE_URL") {
            Write-Host "✅ DATABASE_URL configured" -ForegroundColor Green
        } else {
            Write-Host "❌ DATABASE_URL not found in .env" -ForegroundColor Red
            $allGood = $false
        }
    } else {
        Write-Host "⚠️  Backend .env file missing" -ForegroundColor Yellow
        Write-Host "   Copy from: .env.example" -ForegroundColor Yellow
    }
} else {
    Write-Host "❌ Backend directory not found" -ForegroundColor Red
    $allGood = $false
}

# Check frontend
$frontendPath = Join-Path $projectRoot "frontend"
if (Test-Path $frontendPath) {
    Write-Host "✅ Frontend directory exists" -ForegroundColor Green
    
    # Check frontend package.json
    if (Test-Path (Join-Path $frontendPath "package.json")) {
        Write-Host "✅ Frontend package.json found" -ForegroundColor Green
    } else {
        Write-Host "❌ Frontend package.json missing" -ForegroundColor Red
        $allGood = $false
    }
    
    # Check frontend node_modules
    if (Test-Path (Join-Path $frontendPath "node_modules")) {
        Write-Host "✅ Frontend dependencies installed" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Frontend dependencies not installed" -ForegroundColor Yellow
        Write-Host "   Run: cd frontend; npm install" -ForegroundColor Yellow
    }
    
    # Check frontend .env.local
    if (Test-Path (Join-Path $frontendPath ".env.local")) {
        Write-Host "✅ Frontend .env.local file exists" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Frontend .env.local file missing" -ForegroundColor Yellow
        Write-Host "   Copy from: .env.example" -ForegroundColor Yellow
    }
} else {
    Write-Host "❌ Frontend directory not found" -ForegroundColor Red
    $allGood = $false
}

# Check database
Write-Host "`nChecking database..." -ForegroundColor Yellow
try {
    $dbCheck = psql -U postgres -l -t | Select-String "cfwms"
    if ($dbCheck) {
        Write-Host "✅ Database 'cfwms' exists" -ForegroundColor Green
        
        # Check if tables exist
        try {
            $tableCheck = psql -U postgres -d cfwms -c "\dt" 2>&1
            if ($tableCheck -match "users") {
                Write-Host "✅ Database tables created" -ForegroundColor Green
            } else {
                Write-Host "⚠️  Database tables not found" -ForegroundColor Yellow
                Write-Host "   Run: cd backend; npx prisma migrate dev" -ForegroundColor Yellow
            }
        } catch {
            Write-Host "⚠️  Could not check database tables" -ForegroundColor Yellow
        }
    } else {
        Write-Host "⚠️  Database 'cfwms' not found" -ForegroundColor Yellow
        Write-Host "   Create with: psql -U postgres -c 'CREATE DATABASE cfwms;'" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️  Could not connect to PostgreSQL" -ForegroundColor Yellow
    Write-Host "   Check if PostgreSQL is running and credentials are correct" -ForegroundColor Yellow
}

# Check if servers are running
Write-Host "`nChecking if servers are running..." -ForegroundColor Yellow

# Check backend server
try {
    $backendCheck = Invoke-WebRequest -Uri "http://localhost:5000/health" -Method Get -TimeoutSec 2 -ErrorAction Stop
    if ($backendCheck.StatusCode -eq 200) {
        Write-Host "✅ Backend server is running on port 5000" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠️  Backend server not running on port 5000" -ForegroundColor Yellow
    Write-Host "   Start with: cd backend; npm run dev" -ForegroundColor Yellow
}

# Check frontend server
try {
    $frontendCheck = Invoke-WebRequest -Uri "http://localhost:3000" -Method Get -TimeoutSec 2 -ErrorAction Stop
    if ($frontendCheck.StatusCode -eq 200) {
        Write-Host "✅ Frontend server is running on port 3000" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠️  Frontend server not running on port 3000" -ForegroundColor Yellow
    Write-Host "   Start with: cd frontend; npm run dev" -ForegroundColor Yellow
}

# Final summary
Write-Host "`n========================================" -ForegroundColor Cyan
if ($allGood) {
    Write-Host "✅ All critical checks passed!" -ForegroundColor Green
    Write-Host "`nYou're ready to start C-FWMS!" -ForegroundColor Green
    Write-Host "`nNext steps:" -ForegroundColor Cyan
    Write-Host "1. cd backend; npm run dev" -ForegroundColor White
    Write-Host "2. Open new terminal: cd frontend; npm run dev" -ForegroundColor White
    Write-Host "3. Open browser: http://localhost:3000" -ForegroundColor White
    Write-Host "4. Login with: admin@canteen.com / admin123" -ForegroundColor White
} else {
    Write-Host "❌ Some critical checks failed" -ForegroundColor Red
    Write-Host "`nPlease fix the issues above before proceeding" -ForegroundColor Yellow
    Write-Host "Refer to: docs/SETUP.md for detailed instructions" -ForegroundColor Yellow
}
Write-Host "========================================`n" -ForegroundColor Cyan
