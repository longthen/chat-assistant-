# 导入 FastAPI 框架，用于构建 REST API 服务
from fastapi import FastAPI

# 导入 CORS 中间件，用于处理跨域请求
from fastapi.middleware.cors import CORSMiddleware

# 导入 StaticFiles，用于提供静态文件
from fastapi.staticfiles import StaticFiles

# 导入 LangServe 的 add_routes 函数，用于添加链的路由
from langserve import add_routes

# 导入自定义的链
from chains import chain

# 创建 FastAPI 应用实例
app = FastAPI(
    # 设置 API 的标题
    title="傲娇程序员助手 API",
    # 设置 API 的版本号
    version="1.0.0",
    # 设置 API 的描述信息
    description="基于 LangChain 和通义千问的对话助手 API"
)

# 配置 CORS 中间件，允许跨域请求，告诉浏览器：这个外部来源是安全的，放他进来。
app.add_middleware(
    # 指定要添加的中间件类
    CORSMiddleware,
    # 允许所有来源的请求（允许所有网站访问）
    allow_origins=["*"],
    # 允许携带凭证（如 cookies）
    allow_credentials=True,
    # 允许所有 HTTP 方法（GET、POST、PUT、DELETE 等）
    allow_methods=["*"],
    # 允许所有请求头
    allow_headers=["*"],
)

# 挂载静态文件目录
# /static - 访问路径
# directory="static" - 本地目录
app.mount("/static", StaticFiles(directory="static"), name="static")

# 添加链的路由
# app - FastAPI 应用实例
# chain - 要部署的 LangChain 链
# path="/chat" - API 路径前缀
add_routes(
    app,
    chain,
    path="/chat"
)

# 定义根路径的 GET 端点，返回前端页面
@app.get("/")
async def root():
    # 从静态文件目录返回 index.html
    from fastapi.responses import FileResponse
    return FileResponse("static/index.html")

# 定义健康检查端点
@app.get("/health")
# 异步函数，处理健康检查请求
async def health_check():
    # 返回健康状态
    return {"status": "healthy"}

# 启动应用
# 检查是否作为主程序运行
if __name__ == "__main__":
    # 导入 uvicorn 服务器
    import uvicorn
    # 启动 uvicorn 服务器
    # app - FastAPI 应用实例
    # host="0.0.0.0" - 监听所有网络接口
    # port=8000 - 监听 8000 端口
    uvicorn.run(app, host="0.0.0.0", port=8000)