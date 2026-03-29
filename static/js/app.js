// 主应用逻辑
class ChatApp {
    constructor() {
        this.chatMessages = document.getElementById('chat-messages');
        this.chatInput = document.getElementById('chat-input');
        this.sendBtn = document.getElementById('send-btn');
        this.clearBtn = document.getElementById('clear-btn');
        this.themeBtn = document.getElementById('theme-btn');
        this.loadingOverlay = document.getElementById('loading-overlay');
        this.faqItems = document.querySelectorAll('.faq-item');
        
        this.init();
    }
    
    init() {
        // 绑定事件
        this.bindEvents();
        
        // 检查主题设置
        this.checkTheme();
        
        // 滚动到底部
        this.scrollToBottom();
    }
    
    bindEvents() {
        // 发送按钮点击
        this.sendBtn.addEventListener('click', () => this.sendMessage());
        
        // 输入框回车
        this.chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });
        
        // 清空按钮
        this.clearBtn.addEventListener('click', () => this.clearChat());
        
        // 主题切换
        this.themeBtn.addEventListener('click', () => this.toggleTheme());
        
        // FAQ 点击
        this.faqItems.forEach(item => {
            item.addEventListener('click', () => {
                const question = item.dataset.question;
                this.chatInput.value = question;
                this.sendMessage();
            });
        });
    }
    
    // 发送消息
    async sendMessage() {
        const message = this.chatInput.value.trim();
        if (!message) return;
        
        // 添加用户消息
        this.addUserMessage(message);
        
        // 清空输入框
        this.chatInput.value = '';
        
        // 显示加载动画
        this.showLoading();
        
        try {
            // 调用 API
            const response = await this.callChatAPI(message);
            
            // 添加 AI 消息
            this.addAIMessage(response);
        } catch (error) {
            // 添加错误消息
            this.addErrorMessage('抱歉，我暂时无法回答你的问题，请稍后再试。');
            console.error('API 错误:', error);
        } finally {
            // 隐藏加载动画
            this.hideLoading();
        }
    }
    
    // 调用聊天 API
    async callChatAPI(question) {
        const response = await fetch('/chat/invoke', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                input: {
                    role: '傲娇的二次元美少女程序员',
                    instructions: '说话总是带点小脾气，结尾喜欢加\'哼！\'。',
                    question: question
                }
            })
        });
        
        if (!response.ok) {
            throw new Error('API 请求失败');
        }
        
        const data = await response.json();
        return data.output.content;
    }
    
    // 添加用户消息
    addUserMessage(message) {
        const messageElement = document.createElement('div');
        messageElement.className = 'message user-message';
        messageElement.innerHTML = `
            <div class="message-avatar">
                <i class="fa fa-user" aria-hidden="true"></i>
            </div>
            <div class="message-content">
                <p>${this.escapeHtml(message)}</p>
            </div>
        `;
        this.chatMessages.appendChild(messageElement);
        this.scrollToBottom();
    }
    
    // 添加 AI 消息
    addAIMessage(message) {
        const messageElement = document.createElement('div');
        messageElement.className = 'message ai-message';
        messageElement.innerHTML = `
            <div class="message-avatar">
                <i class="fa fa-robot" aria-hidden="true"></i>
            </div>
            <div class="message-content">
                <p>${this.escapeHtml(message)}</p>
            </div>
        `;
        this.chatMessages.appendChild(messageElement);
        this.scrollToBottom();
    }
    
    // 添加错误消息
    addErrorMessage(message) {
        const messageElement = document.createElement('div');
        messageElement.className = 'message ai-message';
        messageElement.innerHTML = `
            <div class="message-avatar">
                <i class="fa fa-exclamation-circle" aria-hidden="true"></i>
            </div>
            <div class="message-content" style="background: #ffebee; color: #c62828;">
                <p>${this.escapeHtml(message)}</p>
            </div>
        `;
        this.chatMessages.appendChild(messageElement);
        this.scrollToBottom();
    }
    
    // 清空聊天
    clearChat() {
        // 保留系统消息
        const systemMessage = this.chatMessages.querySelector('.system-message');
        this.chatMessages.innerHTML = '';
        if (systemMessage) {
            this.chatMessages.appendChild(systemMessage);
        }
        this.scrollToBottom();
    }
    
    // 切换主题
    toggleTheme() {
        document.body.classList.toggle('dark-theme');
        
        // 保存主题设置
        const isDark = document.body.classList.contains('dark-theme');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        
        // 更新主题按钮图标
        const themeIcon = this.themeBtn.querySelector('i');
        if (isDark) {
            themeIcon.className = 'fa fa-sun-o';
        } else {
            themeIcon.className = 'fa fa-moon-o';
        }
    }
    
    // 检查主题设置
    checkTheme() {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-theme');
            const themeIcon = this.themeBtn.querySelector('i');
            themeIcon.className = 'fa fa-sun-o';
        }
    }
    
    // 显示加载动画
    showLoading() {
        this.loadingOverlay.style.display = 'flex';
    }
    
    // 隐藏加载动画
    hideLoading() {
        this.loadingOverlay.style.display = 'none';
    }
    
    // 滚动到底部
    scrollToBottom() {
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }
    
    // 转义 HTML
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', () => {
    new ChatApp();
});