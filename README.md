# 傲娇程序员助手 API

基于 LangChain 和通义千问的对话助手 API 服务，使用 LangServe 部署。

## 功能特性

- 基于 LangChain 的可扩展对话链
- 使用通义千问大模型
- 支持自定义角色和指令
- RESTful API 接口
- 自动生成的 API 文档
- 跨域请求支持

## 安装依赖

```bash
pip install -r requirements.txt
```

## 配置环境变量

确保 `.env` 文件包含以下配置：

```env
OPENAI_API_KEY=your_api_key
OPENAI_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
```

## 启动服务

```bash
python app.py
```

服务将在 `http://localhost:8000` 启动。

## API 端点

### 1. 根路径
- **URL**: `GET /`
- **描述**: 获取 API 基本信息

### 2. 健康检查
- **URL**: `GET /health`
- **描述**: 检查服务状态

### 3. 对话接口
- **URL**: `POST /chat/invoke`
- **描述**: 发送对话请求

#### 请求示例

```bash
curl -X POST "http://localhost:8000/chat/invoke" \
     -H "Content-Type: application/json" \
     -d '{
       "input": {
         "role": "傲娇的二次元美少女程序员",
         "instructions": "说话总是带点小脾气，结尾喜欢加'哼！'。",
         "question": "什么是 Python？"
       }
     }'
```

#### Python 客户端示例

```python
import requests

response = requests.post(
    "http://localhost:8000/chat/invoke",
    json={
        "input": {
            "role": "傲娇的二次元美少女程序员",
            "instructions": "说话总是带点小脾气，结尾喜欢加'哼！'。",
            "question": "什么是 Python？"
        }
    }
)

print(response.json()["output"]["content"])
```

### 4. API 文档
- **URL**: `GET /docs`
- **描述**: Swagger UI 交互式文档

### 5. OpenAPI 规范
- **URL**: `GET /openapi.json`
- **描述**: OpenAPI JSON 规范

## 流式响应

支持流式响应，使用 `/chat/stream` 端点：

```bash
curl -X POST "http://localhost:8000/chat/stream" \
     -H "Content-Type: application/json" \
     -d '{
       "input": {
         "role": "傲娇的二次元美少女程序员",
         "instructions": "说话总是带点小脾气，结尾喜欢加'哼！'。",
         "question": "什么是 Python？"
       }
     }'
```

## 批量请求

支持批量处理多个请求，使用 `/chat/batch` 端点：

```bash
curl -X POST "http://localhost:8000/chat/batch" \
     -H "Content-Type: application/json" \
     -d '{
       "inputs": [
         {
           "role": "傲娇的二次元美少女程序员",
           "instructions": "说话总是带点小脾气，结尾喜欢加'哼！'。",
           "question": "什么是 Python？"
         },
         {
           "role": "专业的技术顾问",
           "instructions": "回答要简洁明了。",
           "question": "什么是机器学习？"
         }
       ]
     }'
```

## 项目结构

```
.
├── app.py              # FastAPI 应用主文件
├── chains/             # 链定义目录
│   └── __init__.py    # 链的实现
├── core_test.py       # 测试文件
├── .env              # 环境变量配置
├── requirements.txt   # Python 依赖
└── README.md         # 项目文档
```

## 扩展开发

### 添加新的链

在 `chains/__init__.py` 中定义新的链：

```python
# 创建新的链
new_chain = new_prompt | llm
```

在 `app.py` 中添加路由：

```python
add_routes(app, new_chain, path="/new-endpoint")
```

### 部署到生产环境

#### 使用 Docker

创建 `Dockerfile`：

```dockerfile
FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

CMD ["python", "app.py"]
```

构建和运行：

```bash
docker build -t langchain-api .
docker run -p 8000:8000 langchain-api
```

#### 部署到云服务

- **Heroku**: 使用 `Procfile`
- **AWS**: 使用 EC2 或 Lambda
- **GCP**: 使用 Cloud Run
- **Azure**: 使用 App Service

## 监控和日志

### 启用日志

```python
import logging
logging.basicConfig(level=logging.INFO)
```

### 性能监控

使用 LangSmith 进行追踪：

```python
os.environ["LANGCHAIN_TRACING_V2"] = "true"
os.environ["LANGCHAIN_API_KEY"] = "your_langsmith_key"
```

## 常见问题

### Q: 如何修改模型参数？
A: 在 `chains/__init__.py` 中修改 `ChatOpenAI` 的参数。

### Q: 如何添加身份验证？
A: 在 FastAPI 中添加中间件或依赖项。

### Q: 如何处理大量并发请求？
A: 使用负载均衡器或部署多个实例。

## 许可证

MIT License