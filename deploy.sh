#!/bin/bash

# 快速部署脚本 - 使用 ngrok 快速分享应用

echo "🚀 启动快速部署..."

# 检查 ngrok 是否安装
if ! command -v ngrok &> /dev/null; then
    echo "❌ ngrok 未安装"
    echo "请访问 https://ngrok.com/download 下载安装"
    exit 1
fi

# 检查应用是否运行
if ! lsof -Pi :8000 -sTCP:LISTEN -t >/dev/null ; then
    echo "📝 启动应用..."
    python app.py &
    APP_PID=$!
    echo "✅ 应用已启动 (PID: $APP_PID)"
    
    # 等待应用启动
    sleep 3
else
    echo "✅ 应用已在运行"
fi

# 启动 ngrok
echo "🌐 启动 ngrok..."
ngrok http 8000 &

NGROK_PID=$!
echo "✅ ngrok 已启动 (PID: $NGROK_PID)"

# 等待 ngrok 生成 URL
sleep 5

# 获取公网 URL
echo "📡 获取公网 URL..."
PUBLIC_URL=$(curl -s http://localhost:4040/api/tunnels | grep -o '"public_url":"[^"]*' | cut -d'"' -f4)

if [ -z "$PUBLIC_URL" ]; then
    echo "❌ 无法获取公网 URL"
    echo "请手动检查 ngrok 控制台: http://localhost:4040"
else
    echo "🎉 公网 URL: $PUBLIC_URL"
    echo ""
    echo "📋 分享链接给朋友："
    echo "$PUBLIC_URL"
    echo ""
    echo "💡 提示：ngrok URL 每次启动都会变化"
fi

# 清理函数
cleanup() {
    echo ""
    echo "🛑 停止服务..."
    if [ ! -z "$APP_PID" ]; then
        kill $APP_PID 2>/dev/null
        echo "✅ 应用已停止"
    fi
    if [ ! -z "$NGROK_PID" ]; then
        kill $NGROK_PID 2>/dev/null
        echo "✅ ngrok 已停止"
    fi
    exit 0
}

# 捕获退出信号
trap cleanup SIGINT SIGTERM

# 保持脚本运行
echo "🔄 服务运行中... (按 Ctrl+C 停止)"
wait