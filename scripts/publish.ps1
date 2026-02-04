# ============================================================
# NPM 一键发布脚本 - Claude Model Manager
# ============================================================
# 使用方式:
#   .\scripts\publish.ps1           # 发布 patch 版本 (1.0.0 -> 1.0.1)
#   .\scripts\publish.ps1 minor     # 发布 minor 版本 (1.0.0 -> 1.1.0)
#   .\scripts\publish.ps1 major     # 发布 major 版本 (1.0.0 -> 2.0.0)
#   .\scripts\publish.ps1 1.2.3     # 发布指定版本
# ============================================================

param(
    [string]$VersionBump = "patch"
)

$ErrorActionPreference = "Stop"

# 颜色输出函数
function Write-Info { param($msg) Write-Host "[INFO] $msg" -ForegroundColor Cyan }
function Write-Success { param($msg) Write-Host "[SUCCESS] $msg" -ForegroundColor Green }
function Write-Warning { param($msg) Write-Host "[WARNING] $msg" -ForegroundColor Yellow }
function Write-Error { param($msg) Write-Host "[ERROR] $msg" -ForegroundColor Red }

# 切换到项目根目录
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectRoot = Split-Path -Parent $ScriptDir
Set-Location $ProjectRoot

Write-Host ""
Write-Host "============================================" -ForegroundColor Magenta
Write-Host "   Claude Model Manager - NPM 发布工具" -ForegroundColor Magenta
Write-Host "============================================" -ForegroundColor Magenta
Write-Host ""

# 1. 检查 npm 登录状态
Write-Info "检查 npm 登录状态..."
try {
    $npmUser = npm whoami 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Error "未登录 npm，请先执行: npm login"
        exit 1
    }
    Write-Success "已登录 npm 账号: $npmUser"
} catch {
    Write-Error "未登录 npm，请先执行: npm login"
    exit 1
}

# 2. 检查 git 状态
Write-Info "检查 git 工作区状态..."
$gitStatus = git status --porcelain
if ($gitStatus) {
    Write-Warning "检测到未提交的更改:"
    git status --short
    Write-Host ""
    $confirm = Read-Host "是否继续发布? (y/N)"
    if ($confirm -ne "y" -and $confirm -ne "Y") {
        Write-Info "发布已取消"
        exit 0
    }
}

# 3. 安装依赖
Write-Info "安装依赖..."
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Error "依赖安装失败"
    exit 1
}

# 4. 构建项目
Write-Info "构建项目..."
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Error "构建失败"
    exit 1
}
Write-Success "构建成功"

# 5. 检查构建产物
if (-not (Test-Path "dist/index.js")) {
    Write-Error "构建产物 dist/index.js 不存在"
    exit 1
}
Write-Success "构建产物验证通过"

# 6. 获取当前版本
$packageJson = Get-Content "package.json" | ConvertFrom-Json
$currentVersion = $packageJson.version
Write-Info "当前版本: $currentVersion"

# 7. 更新版本号
Write-Info "更新版本号 ($VersionBump)..."
if ($VersionBump -match '^\d+\.\d+\.\d+') {
    # 指定具体版本
    npm version $VersionBump --no-git-tag-version
} else {
    # 使用 patch/minor/major
    npm version $VersionBump --no-git-tag-version
}

if ($LASTEXITCODE -ne 0) {
    Write-Error "版本更新失败"
    exit 1
}

# 获取新版本
$packageJson = Get-Content "package.json" | ConvertFrom-Json
$newVersion = $packageJson.version
Write-Success "版本已更新: $currentVersion -> $newVersion"

# 8. 发布确认
Write-Host ""
Write-Host "============================================" -ForegroundColor Yellow
Write-Host "   准备发布包信息:" -ForegroundColor Yellow
Write-Host "============================================" -ForegroundColor Yellow
Write-Host "   包名: $($packageJson.name)"
Write-Host "   版本: $newVersion"
Write-Host "   描述: $($packageJson.description)"
Write-Host "============================================" -ForegroundColor Yellow
Write-Host ""

$confirm = Read-Host "确认发布到 npm? (y/N)"
if ($confirm -ne "y" -and $confirm -ne "Y") {
    Write-Info "发布已取消，正在回退版本..."
    npm version $currentVersion --no-git-tag-version --allow-same-version
    Write-Info "版本已回退到 $currentVersion"
    exit 0
}

# 9. 发布到 npm
Write-Info "发布到 npm..."
npm publish --access public
if ($LASTEXITCODE -ne 0) {
    Write-Error "发布失败"
    Write-Info "正在回退版本..."
    npm version $currentVersion --no-git-tag-version --allow-same-version
    exit 1
}

Write-Success "发布成功!"

# 10. 创建 git tag 并提交
Write-Info "创建 git commit 和 tag..."
git add package.json package-lock.json
git commit -m "chore: release v$newVersion"
git tag -a "v$newVersion" -m "Release v$newVersion"

Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host "   发布完成!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host "   版本: v$newVersion"
Write-Host "   查看: https://www.npmjs.com/package/$($packageJson.name)"
Write-Host ""
Write-Host "   推送 tag 到远程仓库:" -ForegroundColor Cyan
Write-Host "   git push && git push --tags" -ForegroundColor White
Write-Host "============================================" -ForegroundColor Green
