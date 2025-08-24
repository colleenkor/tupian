class SubtitleGenerator {
    constructor() {
        this.canvas = document.getElementById('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.image = null;
        this.imageLoaded = false;
        
        this.initializeElements();
        this.bindEvents();
        this.setDefaultValues();
    }
    
    initializeElements() {
        this.elements = {
            imageUpload: document.getElementById('imageUpload'),
            fileName: document.getElementById('fileName'),
            fontHeight: document.getElementById('fontHeight'),
            fontSize: document.getElementById('fontSize'),
            fontFamily: document.getElementById('fontFamily'),
            fontWeight: document.getElementById('fontWeight'),
            textColor: document.getElementById('textColor'),
            strokeColor: document.getElementById('strokeColor'),
            strokeWidth: document.getElementById('strokeWidth'),
            textShadow: document.getElementById('textShadow'),
            shadowColor: document.getElementById('shadowColor'),
            shadowBlur: document.getElementById('shadowBlur'),
            shadowOffsetX: document.getElementById('shadowOffsetX'),
            shadowOffsetY: document.getElementById('shadowOffsetY'),
            textInput: document.getElementById('textInput'),
            generateBtn: document.getElementById('generateBtn'),
            downloadBtn: document.getElementById('downloadBtn')
        };
    }
    
    bindEvents() {
        // 图片上传事件
        this.elements.imageUpload.addEventListener('change', (e) => this.handleImageUpload(e));
        
        // 生成按钮事件
        this.elements.generateBtn.addEventListener('click', () => this.generateSubtitle());
        
        // 下载按钮事件
        this.elements.downloadBtn.addEventListener('click', () => this.downloadImage());
        
        // 实时预览事件
        const updateEvents = ['input', 'change'];
        updateEvents.forEach(event => {
            this.elements.fontHeight.addEventListener(event, () => this.updatePreview());
            this.elements.fontSize.addEventListener(event, () => this.updatePreview());
            this.elements.fontFamily.addEventListener(event, () => this.updatePreview());
            this.elements.fontWeight.addEventListener(event, () => this.updatePreview());
            this.elements.textColor.addEventListener(event, () => this.updatePreview());
            this.elements.strokeColor.addEventListener(event, () => this.updatePreview());
            this.elements.strokeWidth.addEventListener(event, () => this.updatePreview());
            this.elements.textShadow.addEventListener(event, () => this.updatePreview());
            this.elements.shadowColor.addEventListener(event, () => this.updatePreview());
            this.elements.shadowBlur.addEventListener(event, () => this.updatePreview());
            this.elements.shadowOffsetX.addEventListener(event, () => this.updatePreview());
            this.elements.shadowOffsetY.addEventListener(event, () => this.updatePreview());
            this.elements.textInput.addEventListener(event, () => this.updatePreview());
        });
    }
    
    setDefaultValues() {
        this.elements.textInput.value = "我在给自己写代码\n对，这样头\n确信门锁都能自己代码了";
    }
    
    handleImageUpload(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        // 更新文件名显示
        this.elements.fileName.textContent = file.name;
        
        // 读取图片
        const reader = new FileReader();
        reader.onload = (e) => {
            this.image = new Image();
            this.image.onload = () => {
                this.imageLoaded = true;
                this.setupCanvas();
                this.updatePreview();
            };
            this.image.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
    
    setupCanvas() {
        if (!this.image) return;
        
        // 获取文本行数来计算总高度
        const text = this.elements.textInput.value.trim();
        const lines = text ? text.split('\n').filter(line => line.trim()) : [];
        const fontHeight = parseInt(this.elements.fontHeight.value);
        
        // 计算画布尺寸：原图高度 + (后续行数 × 每行高度)，第一行覆盖在原图上不增加高度
        const additionalLines = Math.max(0, lines.length - 1);
        const totalHeight = this.image.height + (additionalLines * fontHeight);
        
        this.canvas.width = this.image.width;
        this.canvas.height = totalHeight;
        
        // 设置画布显示尺寸（保持比例）
        const container = document.getElementById('previewContainer');
        const containerRect = container.getBoundingClientRect();
        const maxWidth = containerRect.width - 40;
        const maxHeight = containerRect.height - 40;
        
        const scale = Math.min(maxWidth / this.image.width, maxHeight / totalHeight, 1);
        
        this.canvas.style.width = (this.image.width * scale) + 'px';
        this.canvas.style.height = (totalHeight * scale) + 'px';
    }
    
    generateSubtitle() {
        if (!this.imageLoaded) {
            alert('请先上传图片');
            return;
        }
        
        this.updatePreview();
        this.elements.downloadBtn.disabled = false;
    }
    
    updatePreview() {
        if (!this.imageLoaded) return;
        
        // 重新设置画布尺寸
        this.setupCanvas();
        
        // 清空画布
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制原始图片
        this.ctx.drawImage(this.image, 0, 0);
        
        // 获取文本内容
        const text = this.elements.textInput.value.trim();
        if (!text) return;
        
        // 分割文本为多行
        const lines = text.split('\n').filter(line => line.trim());
        if (lines.length === 0) return;
        
        // 获取样式参数
        const styleParams = {
            fontHeight: parseInt(this.elements.fontHeight.value),
            fontSize: parseInt(this.elements.fontSize.value),
            fontFamily: this.elements.fontFamily.value,
            fontWeight: this.elements.fontWeight.value,
            textColor: this.elements.textColor.value,
            strokeColor: this.elements.strokeColor.value,
            strokeWidth: parseFloat(this.elements.strokeWidth.value),
            textShadow: this.elements.textShadow.checked,
            shadowColor: this.elements.shadowColor.value,
            shadowBlur: parseInt(this.elements.shadowBlur.value),
            shadowOffsetX: parseInt(this.elements.shadowOffsetX.value),
            shadowOffsetY: parseInt(this.elements.shadowOffsetY.value)
        };
        
        // 处理每一行文字
        this.processSubtitleLines(lines, styleParams);
        
        // 添加水印
        this.drawWatermark();
    }
    
    processSubtitleLines(lines, styleParams) {
        lines.forEach((line, index) => {
            if (index === 0) {
                // 第一行：覆盖在原图底部
                this.drawFirstLine(line, styleParams);
            } else {
                // 后续行：复制原图片段到下方
                this.drawSubsequentLine(line, index, styleParams);
            }
        });
    }
    
    drawFirstLine(line, styleParams) {
        // 第一行文字位置：原图底部
        const y = this.image.height - styleParams.fontHeight;
        
        // 绘制遮罩和文字
        this.drawLineMask(y, styleParams.fontHeight);
        this.drawLineText(line, y, styleParams.fontHeight, styleParams);
    }
    
    drawSubsequentLine(line, lineIndex, styleParams) {
        // 后续行的位置：从原图底部开始，每行向下偏移
        const targetY = this.image.height + (lineIndex - 1) * styleParams.fontHeight;
        
        // 复制原图底部片段到目标位置，实现切割叠加效果
        this.copyImageSegment(0, styleParams.fontHeight, targetY);
        
        // 在复制的背景上绘制遮罩
        this.drawLineMask(targetY, styleParams.fontHeight);
        
        // 在复制的背景上绘制文字
        this.drawLineText(line, targetY, styleParams.fontHeight, styleParams);
    }
    
    copyImageSegment(sourceY, height, targetY) {
        // 直接从原图复制底部片段到目标位置
        // 每一行都使用原图底部的同一片段作为背景
        const bottomSegmentY = this.image.height - height;
        
        this.ctx.drawImage(
            this.image,
            0, bottomSegmentY, this.image.width, height,  // 源区域：原图底部片段
            0, targetY, this.image.width, height          // 目标区域：当前行位置
        );
    }
    
    drawLineMask(y, height) {
        // 移除黑色遮罩，让文字直接显示在原图背景上
        // 不绘制任何遮罩效果
    }
    
    drawLineText(text, y, height, styleParams) {
        const ctx = this.ctx;
        
        // 设置字体
        ctx.font = `${styleParams.fontWeight} ${styleParams.fontSize}px ${styleParams.fontFamily}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // 计算文字位置（行的中心）
        const x = this.canvas.width / 2;
        const textY = y + height / 2;
        
        // 设置阴影效果
        if (styleParams.textShadow) {
            ctx.shadowColor = styleParams.shadowColor;
            ctx.shadowBlur = styleParams.shadowBlur;
            ctx.shadowOffsetX = styleParams.shadowOffsetX;
            ctx.shadowOffsetY = styleParams.shadowOffsetY;
        } else {
            ctx.shadowColor = 'transparent';
            ctx.shadowBlur = 0;
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = 0;
        }
        
        // 绘制文字描边
        if (styleParams.strokeWidth > 0) {
            ctx.strokeStyle = styleParams.strokeColor;
            ctx.lineWidth = styleParams.strokeWidth;
            ctx.strokeText(text, x, textY);
        }
        
        // 绘制文字填充
        ctx.fillStyle = styleParams.textColor;
        ctx.fillText(text, x, textY);
        
        // 清除阴影设置，避免影响后续绘制
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
    }
    
    drawWatermark() {
        const ctx = this.ctx;
        const watermarkText = 'colleenkor';
        
        // 保存当前绘图状态
        ctx.save();
        
        // 设置水印样式
        const watermarkSize = Math.max(12, Math.min(this.canvas.width / 40, 20));
        ctx.font = `${watermarkSize}px Arial, sans-serif`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        
        // 计算水印位置（右下角，留出边距）
        const margin = 10;
        const x = this.canvas.width - margin;
        const y = this.canvas.height - margin;
        
        // 绘制水印描边（增强可见性）
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.lineWidth = 2;
        ctx.strokeText(watermarkText, x, y);
        
        // 绘制水印文字
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillText(watermarkText, x, y);
        
        // 恢复绘图状态
        ctx.restore();
    }
    
    downloadImage() {
        if (!this.imageLoaded) {
            alert('请先生成字幕图片');
            return;
        }
        
        // 创建下载链接
        const link = document.createElement('a');
        link.download = 'subtitle_cutting_image.png';
        link.href = this.canvas.toDataURL('image/png');
        
        // 触发下载
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // 显示成功消息
        this.showSuccessMessage('切割字幕图片已保存到下载文件夹');
    }
    
    showSuccessMessage(message) {
        // 移除现有的成功消息
        const existingMessage = document.querySelector('.success-message');
        if (existingMessage) {
            existingMessage.remove();
        }
        
        // 创建新的成功消息
        const messageDiv = document.createElement('div');
        messageDiv.className = 'success-message';
        messageDiv.textContent = message;
        
        // 添加到操作按钮区域
        const actionButtons = document.querySelector('.action-buttons');
        actionButtons.parentNode.insertBefore(messageDiv, actionButtons.nextSibling);
        
        // 3秒后自动移除
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.remove();
            }
        }, 3000);
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    window.subtitleGenerator = new SubtitleGenerator();
});

// 处理窗口大小变化
window.addEventListener('resize', () => {
    // 重新调整画布显示尺寸
    const generator = window.subtitleGenerator;
    if (generator && generator.imageLoaded) {
        generator.setupCanvas();
        generator.updatePreview();
    }
});