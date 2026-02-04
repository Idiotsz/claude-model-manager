# ============================================================
# NPM Publish Script - Claude Model Manager
# ============================================================
# Usage:
#   .\scripts\publish.ps1           # patch (1.0.0 -> 1.0.1)
#   .\scripts\publish.ps1 minor     # minor (1.0.0 -> 1.1.0)
#   .\scripts\publish.ps1 major     # major (1.0.0 -> 2.0.0)
#   .\scripts\publish.ps1 1.2.3     # specific version
# ============================================================

param(
    [string]$VersionBump = "patch"
)

$ErrorActionPreference = "Stop"

# Color output functions
function Write-InfoMsg { 
    param($msg) 
    Write-Host "[INFO] $msg" -ForegroundColor Cyan 
}

function Write-SuccessMsg { 
    param($msg) 
    Write-Host "[SUCCESS] $msg" -ForegroundColor Green 
}

function Write-WarnMsg { 
    param($msg) 
    Write-Host "[WARNING] $msg" -ForegroundColor Yellow 
}

function Write-ErrMsg { 
    param($msg) 
    Write-Host "[ERROR] $msg" -ForegroundColor Red 
}

# Change to project root
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectRoot = Split-Path -Parent $ScriptDir
Set-Location $ProjectRoot

Write-Host ""
Write-Host "============================================" -ForegroundColor Magenta
Write-Host "   Claude Model Manager - NPM Publish Tool" -ForegroundColor Magenta
Write-Host "============================================" -ForegroundColor Magenta
Write-Host ""

# 1. Check npm login
Write-InfoMsg "Checking npm login status..."
try {
    $npmUser = npm whoami 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-ErrMsg "Not logged in to npm. Please run: npm login"
        exit 1
    }
    Write-SuccessMsg "Logged in as: $npmUser"
}
catch {
    Write-ErrMsg "Not logged in to npm. Please run: npm login"
    exit 1
}

# 2. Check git status
Write-InfoMsg "Checking git working directory..."
$gitStatus = git status --porcelain
if ($gitStatus) {
    Write-WarnMsg "Uncommitted changes detected:"
    git status --short
    Write-Host ""
    $confirm = Read-Host "Continue publishing? (y/N)"
    if ($confirm -ne "y" -and $confirm -ne "Y") {
        Write-InfoMsg "Publishing cancelled"
        exit 0
    }
}

# 3. Install dependencies
Write-InfoMsg "Installing dependencies..."
npm install
if ($LASTEXITCODE -ne 0) {
    Write-ErrMsg "Failed to install dependencies"
    exit 1
}

# 4. Build project
Write-InfoMsg "Building project..."
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-ErrMsg "Build failed"
    exit 1
}
Write-SuccessMsg "Build successful"

# 5. Verify build output
if (-not (Test-Path "dist/index.js")) {
    Write-ErrMsg "Build output dist/index.js not found"
    exit 1
}
Write-SuccessMsg "Build output verified"

# 6. Get current version
$packageJson = Get-Content "package.json" | ConvertFrom-Json
$currentVersion = $packageJson.version
Write-InfoMsg "Current version: $currentVersion"

# 7. Update version
Write-InfoMsg "Updating version ($VersionBump)..."
if ($VersionBump -match '^\d+\.\d+\.\d+') {
    npm version $VersionBump --no-git-tag-version
}
else {
    npm version $VersionBump --no-git-tag-version
}

if ($LASTEXITCODE -ne 0) {
    Write-ErrMsg "Version update failed"
    exit 1
}

# Get new version
$packageJson = Get-Content "package.json" | ConvertFrom-Json
$newVersion = $packageJson.version
Write-SuccessMsg "Version updated: $currentVersion -> $newVersion"

# 8. Confirm publish
Write-Host ""
Write-Host "============================================" -ForegroundColor Yellow
Write-Host "   Package Info:" -ForegroundColor Yellow
Write-Host "============================================" -ForegroundColor Yellow
Write-Host "   Name: $($packageJson.name)"
Write-Host "   Version: $newVersion"
Write-Host "   Description: $($packageJson.description)"
Write-Host "============================================" -ForegroundColor Yellow
Write-Host ""

$confirm = Read-Host "Confirm publish to npm? (y/N)"
if ($confirm -ne "y" -and $confirm -ne "Y") {
    Write-InfoMsg "Publishing cancelled, rolling back version..."
    npm version $currentVersion --no-git-tag-version --allow-same-version
    Write-InfoMsg "Version rolled back to $currentVersion"
    exit 0
}

# 9. Publish to npm
Write-InfoMsg "Publishing to npm..."
npm publish --access public
if ($LASTEXITCODE -ne 0) {
    Write-ErrMsg "Publish failed"
    Write-InfoMsg "Rolling back version..."
    npm version $currentVersion --no-git-tag-version --allow-same-version
    exit 1
}

Write-SuccessMsg "Published successfully!"

# 10. Create git tag and commit
Write-InfoMsg "Creating git commit and tag..."
git add package.json package-lock.json
git commit -m "chore: release v$newVersion"
git tag -a "v$newVersion" -m "Release v$newVersion"

Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host "   Publish Complete!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host "   Version: v$newVersion"
Write-Host "   View: https://www.npmjs.com/package/$($packageJson.name)"
Write-Host ""
Write-Host "   Push tag to remote:" -ForegroundColor Cyan
Write-Host "   git push && git push --tags" -ForegroundColor White
Write-Host "============================================" -ForegroundColor Green
