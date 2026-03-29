# 快速部署脚本 - Windows 版本
# 使用 ngrok 快速分享应用到公网

Write-Host "Starting deployment..." -ForegroundColor Green

# 检查应用是否运行
$portInUse = Get-NetTCPConnection -LocalPort 8000 -ErrorAction SilentlyContinue
$appStartedByScript = $false

if ($portInUse) {
    Write-Host "App is already running" -ForegroundColor Yellow
} else {
    Write-Host "Starting app..." -ForegroundColor Cyan
    Start-Process python -ArgumentList "app.py" -NoNewWindow
    Start-Sleep -Seconds 3
    Write-Host "App started" -ForegroundColor Green
    $appStartedByScript = $true
}

# 检查 ngrok 是否安装
$ngrokPath = Get-Command ngrok -ErrorAction SilentlyContinue
if (-not $ngrokPath) {
    Write-Host "ngrok not installed" -ForegroundColor Red
    Write-Host "Please download from https://ngrok.com/download" -ForegroundColor Yellow
    exit 1
}

# 启动 ngrok
Write-Host "Starting ngrok..." -ForegroundColor Cyan
$ngrokProcess = Start-Process ngrok -ArgumentList "http", "8000" -PassThru -NoNewWindow
$ngrokPid = $ngrokProcess.Id

Write-Host "ngrok started (PID: $ngrokPid)" -ForegroundColor Green

# 等待 ngrok 生成 URL
Write-Host "Getting public URL..." -ForegroundColor Cyan
Start-Sleep -Seconds 5

# 获取公网 URL
try {
    $response = Invoke-WebRequest -Uri "http://localhost:4040/api/tunnels" -UseBasicParsing
    $publicUrl = ($response | ConvertFrom-Json).tunnels[0].public_url
    
    if ($publicUrl) {
        Write-Host ""
        Write-Host "Public URL: $publicUrl" -ForegroundColor Green
        Write-Host ""
        Write-Host "Share this link with friends:" -ForegroundColor White
        Write-Host $publicUrl -ForegroundColor Cyan
        Write-Host ""
        Write-Host "Note: ngrok URL changes each time" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "Running... (Press Ctrl+C to stop)" -ForegroundColor White
        
        # 等待用户按 Ctrl+C
        try {
            while ($true) {
                Start-Sleep -Seconds 1
            }
        } catch {
            # 捕获 Ctrl+C
        }
    } else {
        Write-Host "Failed to get public URL" -ForegroundColor Red
        Write-Host "Check ngrok console: http://localhost:4040" -ForegroundColor Yellow
    }
} catch {
    Write-Host "Failed to get URL: $_" -ForegroundColor Red
    Write-Host "Check ngrok console: http://localhost:4040" -ForegroundColor Yellow
}

# 清理
Write-Host ""
Write-Host "Stopping services..." -ForegroundColor Yellow

# 停止应用（如果由脚本启动）
if ($appStartedByScript) {
    $process = Get-Process python -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowTitle -like "*app.py*" }
    if ($process) {
        Stop-Process -Id $process.Id -Force
        Write-Host "App stopped" -ForegroundColor Green
    }
}

# 停止 ngrok
if ($ngrokPid) {
    Stop-Process -Id $ngrokPid -Force -ErrorAction SilentlyContinue
    Write-Host "ngrok stopped" -ForegroundColor Green
}

Write-Host "Goodbye!" -ForegroundColor Cyan