# 导入操作系统模块，用于处理环境变量
import os

# 从 dotenv 模块导入 load_dotenv 函数，用于加载 .env 文件
from dotenv import load_dotenv

# 从 langchain_core.prompts 导入 ChatPromptTemplate，用于构建提示词模板
from langchain_core.prompts import ChatPromptTemplate

# 从 langchain_openai 导入 ChatOpenAI 类，用于与 OpenAI 兼容的模型交互
from langchain_openai import ChatOpenAI

# 加载 .env 文件中的环境变量到系统环境
load_dotenv()

# 初始化 ChatOpenAI 实例，配置模型参数
llm = ChatOpenAI(
    # 设置使用的模型为通义千问的 qwen-plus 模型
    model="qwen-plus",
    # 设置温度参数为 0.7，控制输出的随机性，值越高越随机
    temperature=0.7,
    # 设置模型 API 地址，从环境变量读取，默认使用阿里云 DashScope
    base_url=os.getenv("OPENAI_BASE_URL", "https://dashscope.aliyuncs.com/compatible-mode/v1")
)

# 定义系统消息模板，包含角色和指令两个变量
system_template = "你是一个{role}，{instructions}"

# 定义用户消息模板，包含问题变量
user_template = "{question}"

# 创建 ChatPromptTemplate 实例
prompt = ChatPromptTemplate.from_messages([
    # 添加系统消息，使用系统消息模板
    ("system", system_template),
    # 添加 AI 消息，作为对话历史的示例
    ("ai", "Python 的列表就像是一个大抽屉，什么破铜烂铁都能往里塞，哼！"),
    # 添加用户消息，使用用户消息模板
    ("user", user_template)
])

# 创建链：使用管道操作符连接提示词模板和语言模型
# prompt - 提示词模板，负责格式化输入
# | - 管道操作符，将前一个组件的输出传递给下一个组件
# llm - 语言模型，负责生成回复
chain = prompt | llm