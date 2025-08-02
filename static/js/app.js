class HandDrawingApp {
    constructor() {
        this.video = document.getElementById('video');
        this.handCanvas = document.getElementById('handCanvas');
        this.drawingCanvas = document.getElementById('drawingCanvas');
        this.handCtx = this.handCanvas.getContext('2d');
        this.drawingCtx = this.drawingCanvas.getContext('2d');
        
        this.statusText = document.getElementById('statusText');
        this.handStatus = document.getElementById('handStatus');
        this.clearBtn = document.getElementById('clearBtn');
        this.saveBtn = document.getElementById('saveBtn');
        this.colorPicker = document.getElementById('colorPicker');
        this.brushSize = document.getElementById('brushSize');
        this.brushSizeValue = document.getElementById('brushSizeValue');
        this.eraserBtn = document.getElementById('eraserBtn');
        this.voiceBtn = document.getElementById('voiceBtn');
        
        this.isDrawing = false;
        this.isErasing = false;
        this.lastPoint = null;
        this.currentColor = '#000000';
        this.currentBrushSize = 5;
        this.eraserSize = 20;
        this.selectedTemplate = null;
        this.templateCanvas = null;
        
        // 语音识别相关
        this.recognition = null;
        this.isListening = false;
        this.speechSynthesis = window.speechSynthesis;
        
        // 颜色映射表
        this.colorMap = {
            '红色': '#FF0000',
            '绿色': '#00FF00',
            '蓝色': '#0000FF',
            '黄色': '#FFFF00',
            '紫色': '#FF00FF',
            '青色': '#00FFFF',
            '橙色': '#FFA500',
            '深紫色': '#800080',
            '黑色': '#000000',
            '白色': '#FFFFFF',
            '红': '#FF0000',
            '绿': '#00FF00',
            '蓝': '#0000FF',
            '黄': '#FFFF00',
            '紫': '#FF00FF',
            '青': '#00FFFF',
            '橙': '#FFA500',
            '黑': '#000000',
            '白': '#FFFFFF'
        };
        
        this.hands = null;
        this.camera = null;
        
        // 涂色模板数据 - 修改为只有轮廓，中间空白
        this.templates = {
            flower: {
                name: '花朵',
                paths: [
                    { type: 'circle', x: 50, y: 50, r: 12, fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'circle', x: 50, y: 35, r: 8, fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'circle', x: 65, y: 50, r: 8, fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'circle', x: 50, y: 65, r: 8, fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'circle', x: 35, y: 50, r: 8, fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'rect', x: 48, y: 70, w: 4, h: 20, fill: 'none', stroke: '#000000', strokeWidth: 2 }
                ]
            },
            tree: {
                name: '树',
                paths: [
                    { type: 'rect', x: 45, y: 60, w: 10, h: 35, fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'circle', x: 50, y: 45, r: 18, fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'circle', x: 50, y: 35, r: 15, fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'circle', x: 50, y: 25, r: 12, fill: 'none', stroke: '#000000', strokeWidth: 2 }
                ]
            },
            cactus: {
                name: '仙人掌',
                paths: [
                    { type: 'ellipse', x: 50, y: 50, rx: 12, ry: 35, fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'circle', x: 50, y: 35, r: 6, fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'circle', x: 50, y: 65, r: 6, fill: 'none', stroke: '#000000', strokeWidth: 2 }
                ]
            },
            grass: {
                name: '草地',
                paths: [
                    { type: 'path', d: 'M15 80L20 60L18 80L22 80L20 80L15 80Z', fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'path', d: 'M25 80L30 60L28 80L32 80L30 80L25 80Z', fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'path', d: 'M35 80L40 60L38 80L42 80L40 80L35 80Z', fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'path', d: 'M45 80L50 60L48 80L52 80L50 80L45 80Z', fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'path', d: 'M55 80L60 60L58 80L62 80L60 80L55 80Z', fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'path', d: 'M65 80L70 60L68 80L72 80L70 80L65 80Z', fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'path', d: 'M75 80L80 60L78 80L82 80L80 80L75 80Z', fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'path', d: 'M85 80L90 60L88 80L92 80L90 80L85 80Z', fill: 'none', stroke: '#000000', strokeWidth: 2 }
                ]
            },
            cat: {
                name: '猫',
                paths: [
                    { type: 'ellipse', x: 50, y: 50, rx: 20, ry: 18, fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'circle', x: 40, y: 45, r: 4, fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'circle', x: 60, y: 45, r: 4, fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'path', d: 'M48 52L52 52L50 56Z', fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'path', d: 'M30 35L35 30L30 25Z', fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'path', d: 'M70 35L65 30L70 25Z', fill: 'none', stroke: '#000000', strokeWidth: 2 }
                ]
            },
            dog: {
                name: '狗',
                paths: [
                    { type: 'ellipse', x: 50, y: 50, rx: 25, ry: 18, fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'circle', x: 40, y: 45, r: 4, fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'circle', x: 60, y: 45, r: 4, fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'path', d: 'M48 52L52 52L50 56Z', fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'path', d: 'M30 35L35 30L30 25Z', fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'path', d: 'M70 35L65 30L70 25Z', fill: 'none', stroke: '#000000', strokeWidth: 2 }
                ]
            },
            bird: {
                name: '鸟',
                paths: [
                    { type: 'ellipse', x: 50, y: 50, rx: 15, ry: 10, fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'path', d: 'M40 45L50 50L60 45', fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'circle', x: 45, y: 45, r: 2, fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'circle', x: 55, y: 45, r: 2, fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'path', d: 'M40 35L50 40L60 35', fill: 'none', stroke: '#000000', strokeWidth: 2 }
                ]
            },
            fish: {
                name: '鱼',
                paths: [
                    { type: 'ellipse', x: 50, y: 50, rx: 20, ry: 10, fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'circle', x: 60, y: 45, r: 3, fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'path', d: 'M30 50L20 45L20 55Z', fill: 'none', stroke: '#000000', strokeWidth: 2 },
                    { type: 'path', d: 'M40 40L50 45L40 50Z', fill: 'none', stroke: '#000000', strokeWidth: 2 }
                ]
            }
        };
        
        this.init();
    }
    
    async init() {
        try {
            await this.setupCamera();
            await this.setupHandTracking();
            this.setupEventListeners();
            this.setupCanvas();
            this.setupTemplates();
            this.setupSpeechRecognition();
            this.updateStatus('摄像头已启动，等待手部检测...');
        } catch (error) {
            console.error('初始化失败:', error);
            this.updateStatus('初始化失败: ' + error.message);
        }
    }
    
    setupSpeechRecognition() {
        // 检查浏览器是否支持语音识别
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            
            // 配置语音识别
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'zh-CN'; // 中文识别
            
            // 语音识别事件处理
            this.recognition.onstart = () => {
                this.isListening = true;
                this.voiceBtn.textContent = '🎤 停止';
                this.voiceBtn.classList.add('active');
                this.updateStatus('正在听您说话...');
            };
            
            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript.trim();
                this.processVoiceCommand(transcript);
            };
            
            this.recognition.onerror = (event) => {
                console.error('语音识别错误:', event.error);
                this.stopListening();
                this.updateStatus('语音识别出错，请重试');
            };
            
            this.recognition.onend = () => {
                this.stopListening();
            };
            
        } else {
            console.warn('浏览器不支持语音识别');
            this.voiceBtn.style.display = 'none';
        }
    }
    
    processVoiceCommand(command) {
        console.log('识别到语音命令:', command);
        
        // 处理颜色命令
        if (this.colorMap[command]) {
            const newColor = this.colorMap[command];
            this.currentColor = newColor;
            
            // 更新颜色选择器
            this.colorPicker.value = newColor;
            
            // 语音反馈
            this.speak(`已切换到${command}`);
            this.updateStatus(`语音切换颜色：${command}`);
            
            return;
        }
        
        // 处理其他命令
        if (command.includes('清除') || command.includes('清空')) {
            this.clearCanvas();
            this.speak('已清除画布');
            return;
        }
        
        if (command.includes('保存')) {
            this.saveImage();
            this.speak('已保存图片');
            return;
        }
        
        if (command.includes('橡皮擦') || command.includes('擦除')) {
            this.toggleEraser();
            this.speak('已切换到橡皮擦模式');
            return;
        }
        
        if (command.includes('画笔') || command.includes('笔刷')) {
            if (this.isErasing) {
                this.toggleEraser();
                this.speak('已切换到画笔模式');
            }
            return;
        }
        
        // 处理模板命令
        const templateCommands = {
            '花朵': 'flower',
            '花': 'flower',
            '树': 'tree',
            '仙人掌': 'cactus',
            '草地': 'grass',
            '猫': 'cat',
            '狗': 'dog',
            '鸟': 'bird',
            '鱼': 'fish'
        };
        
        if (templateCommands[command]) {
            this.selectTemplate(templateCommands[command]);
            this.speak(`已选择${command}模板`);
            return;
        }
        
        // 处理笔刷大小命令
        const sizeMatch = command.match(/(\d+)/);
        if (sizeMatch) {
            const size = parseInt(sizeMatch[1]);
            if (size >= 1 && size <= 30) {
                this.currentBrushSize = size;
                this.brushSize.value = size;
                this.brushSizeValue.textContent = size + 'px';
                this.speak(`笔刷大小设置为${size}`);
                this.updateStatus(`语音设置笔刷大小：${size}px`);
                return;
            }
        }
        
        // 未知命令
        this.speak('抱歉，没有识别到该命令');
        this.updateStatus(`未识别的语音命令：${command}`);
    }
    
    speak(text) {
        if (this.speechSynthesis) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'zh-CN';
            utterance.rate = 0.8;
            this.speechSynthesis.speak(utterance);
        }
    }
    
    toggleVoiceRecognition() {
        if (this.isListening) {
            this.stopListening();
        } else {
            this.startListening();
        }
    }
    
    startListening() {
        if (this.recognition) {
            try {
                this.recognition.start();
            } catch (error) {
                console.error('启动语音识别失败:', error);
                this.updateStatus('启动语音识别失败');
            }
        }
    }
    
    stopListening() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
            this.isListening = false;
            this.voiceBtn.textContent = '🎤 语音';
            this.voiceBtn.classList.remove('active');
        }
    }
    
    async setupCamera() {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: { ideal: 640 },
                height: { ideal: 480 },
                facingMode: 'user'
            }
        });
        
        this.video.srcObject = stream;
        
        return new Promise((resolve) => {
            this.video.onloadedmetadata = () => {
                // 设置所有画布为视频的实际尺寸
                this.handCanvas.width = this.video.videoWidth;
                this.handCanvas.height = this.video.videoHeight;
                this.drawingCanvas.width = this.video.videoWidth;
                this.drawingCanvas.height = this.video.videoHeight;
                
                // 创建模板画布
                this.templateCanvas = document.createElement('canvas');
                this.templateCanvas.width = this.video.videoWidth;
                this.templateCanvas.height = this.video.videoHeight;
                
                // 应用水平翻转效果到视频元素
                this.video.style.transform = 'scaleX(-1)';
                
                resolve();
            };
        });
    }
    
    async setupHandTracking() {
        this.hands = new Hands({
            locateFile: (file) => {
                return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
            }
        });
        
        this.hands.setOptions({
            maxNumHands: 1,
            modelComplexity: 1,
            minDetectionConfidence: 0.7,
            minTrackingConfidence: 0.7
        });
        
        this.hands.onResults((results) => this.onHandResults(results));
        
        this.camera = new Camera(this.video, {
            onFrame: async () => {
                await this.hands.send({ image: this.video });
            },
            width: 640,
            height: 480
        });
        
        await this.camera.start();
    }
    
    setupEventListeners() {
        this.clearBtn.addEventListener('click', () => this.clearCanvas());
        this.saveBtn.addEventListener('click', () => this.saveImage());
        this.eraserBtn.addEventListener('click', () => this.toggleEraser());
        this.voiceBtn.addEventListener('click', () => this.toggleVoiceRecognition());
        
        this.colorPicker.addEventListener('change', (e) => {
            this.currentColor = e.target.value;
            this.isErasing = false;
            this.updateToolStatus();
        });
        
        this.brushSize.addEventListener('input', (e) => {
            this.currentBrushSize = parseInt(e.target.value);
            this.brushSizeValue.textContent = this.currentBrushSize + 'px';
        });
        
        // 窗口大小改变时重新设置画布大小
        window.addEventListener('resize', () => {
            this.handCanvas.width = this.video.videoWidth;
            this.handCanvas.height = this.video.videoHeight;
            this.drawingCanvas.width = this.video.videoWidth;
            this.drawingCanvas.height = this.video.videoHeight;
            this.templateCanvas.width = this.video.videoWidth;
            this.templateCanvas.height = this.video.videoHeight;
            this.setupCanvas();
            if (this.selectedTemplate) {
                this.drawTemplate(this.selectedTemplate);
            }
        });
    }
    
    setupTemplates() {
        const templateItems = document.querySelectorAll('.template-item');
        templateItems.forEach(item => {
            item.addEventListener('click', () => {
                const templateName = item.dataset.template;
                this.selectTemplate(templateName);
            });
        });
    }
    
    selectTemplate(templateName) {
        // 移除之前的选中状态
        document.querySelectorAll('.template-item').forEach(item => {
            item.classList.remove('selected');
        });
        
        // 添加选中状态
        const selectedItem = document.querySelector(`[data-template="${templateName}"]`);
        if (selectedItem) {
            selectedItem.classList.add('selected');
        }
        
        this.selectedTemplate = templateName;
        this.drawTemplate(templateName);
        this.updateStatus(`已选择${this.templates[templateName].name}模板`);
    }
    
    drawTemplate(templateName) {
        const template = this.templates[templateName];
        if (!template) return;
        
        console.log(`绘制模板: ${templateName}`, template);
        
        // 清空模板画布
        const templateCtx = this.templateCanvas.getContext('2d');
        templateCtx.clearRect(0, 0, this.templateCanvas.width, this.templateCanvas.height);
        
        // 计算缩放比例，使模板适应画布
        const scaleX = this.templateCanvas.width / 100;
        const scaleY = this.templateCanvas.height / 100;
        const scale = Math.min(scaleX, scaleY) * 0.8; // 留一些边距
        
        // 居中绘制
        const offsetX = (this.templateCanvas.width - 100 * scale) / 2;
        const offsetY = (this.templateCanvas.height - 100 * scale) / 2;
        
        templateCtx.save();
        templateCtx.translate(offsetX, offsetY);
        templateCtx.scale(scale, scale);
        
        template.paths.forEach((path, index) => {
            console.log(`绘制路径 ${index}:`, path);
            templateCtx.fillStyle = path.fill;
            templateCtx.strokeStyle = path.stroke || '#000000';
            templateCtx.lineWidth = path.strokeWidth || 2;
            
            switch (path.type) {
                case 'circle':
                    templateCtx.beginPath();
                    templateCtx.arc(path.x, path.y, path.r, 0, 2 * Math.PI);
                    if (path.fill !== 'none') templateCtx.fill();
                    templateCtx.stroke();
                    break;
                    
                case 'ellipse':
                    templateCtx.beginPath();
                    templateCtx.ellipse(path.x, path.y, path.rx, path.ry, 0, 0, 2 * Math.PI);
                    if (path.fill !== 'none') templateCtx.fill();
                    templateCtx.stroke();
                    break;
                    
                case 'rect':
                    if (path.fill !== 'none') templateCtx.fillRect(path.x, path.y, path.w, path.h);
                    templateCtx.strokeRect(path.x, path.y, path.w, path.h);
                    break;
                    
                case 'path':
                    templateCtx.beginPath();
                    templateCtx.fillStyle = path.fill;
                    templateCtx.strokeStyle = path.stroke || '#000000';
                    templateCtx.lineWidth = path.strokeWidth || 2;
                    
                    // 改进的路径解析，支持更多SVG命令
                    const commands = path.d.split(/(?=[MLHVCSQTAZmlhvcsqtaz])/);
                    let currentX = 0, currentY = 0;
                    let pathStarted = false;
                    
                    commands.forEach(cmd => {
                        const trimmedCmd = cmd.trim();
                        if (!trimmedCmd) return;
                        
                        if (trimmedCmd.startsWith('M')) {
                            const coords = trimmedCmd.slice(1).trim().split(/[,\s]+/).map(Number);
                            if (coords.length >= 2) {
                                currentX = coords[0];
                                currentY = coords[1];
                                templateCtx.moveTo(currentX, currentY);
                                pathStarted = true;
                            }
                        } else if (trimmedCmd.startsWith('L')) {
                            const coords = trimmedCmd.slice(1).trim().split(/[,\s]+/).map(Number);
                            if (coords.length >= 2) {
                                currentX = coords[0];
                                currentY = coords[1];
                                templateCtx.lineTo(currentX, currentY);
                            }
                        } else if (trimmedCmd.startsWith('H')) {
                            const x = Number(trimmedCmd.slice(1).trim());
                            currentX = x;
                            templateCtx.lineTo(currentX, currentY);
                        } else if (trimmedCmd.startsWith('V')) {
                            const y = Number(trimmedCmd.slice(1).trim());
                            currentY = y;
                            templateCtx.lineTo(currentX, currentY);
                        } else if (trimmedCmd.startsWith('Z') || trimmedCmd.startsWith('z')) {
                            templateCtx.closePath();
                        }
                    });
                    
                    // 确保路径已经绘制
                    if (pathStarted) {
                        if (path.fill !== 'none') {
                            templateCtx.fill();
                        }
                        templateCtx.stroke();
                    }
                    break;
            }
        });
        
        templateCtx.restore();
        
        // 将模板绘制到主画布上
        this.redrawCanvas();
    }
    
    redrawCanvas() {
        // 清空主画布
        this.drawingCtx.clearRect(0, 0, this.drawingCanvas.width, this.drawingCanvas.height);
        
        // 绘制模板
        if (this.templateCanvas) {
            this.drawingCtx.drawImage(this.templateCanvas, 0, 0);
        }
    }
    
    setupCanvas() {
        // 清空画布，保持透明背景
        this.drawingCtx.clearRect(0, 0, this.drawingCanvas.width, this.drawingCanvas.height);
        this.drawingCtx.lineCap = 'round';
        this.drawingCtx.lineJoin = 'round';
    }
    
    onHandResults(results) {
        this.handCtx.clearRect(0, 0, this.handCanvas.width, this.handCanvas.height);
        
        if (results.multiHandLandmarks.length > 0) {
            const landmarks = results.multiHandLandmarks[0];
            this.drawHandLandmarks(landmarks);
            this.processHandGestures(landmarks);
            this.updateHandStatus('检测到手部', true);
        } else {
            this.updateHandStatus('未检测到手部', false);
            this.isDrawing = false;
        }
    }
    
    drawHandLandmarks(landmarks) {
        // 绘制手部关键点
        for (let i = 0; i < landmarks.length; i++) {
            const landmark = landmarks[i];
            // 由于视频水平翻转，需要调整X坐标
            const flippedX = 1 - landmark.x;
            const x = flippedX * this.handCanvas.width;
            const y = landmark.y * this.handCanvas.height;
            
            this.handCtx.beginPath();
            this.handCtx.arc(x, y, 3, 0, 2 * Math.PI);
            this.handCtx.fillStyle = '#00FF00';
            this.handCtx.fill();
        }
        
        // 绘制手部连接线
        this.drawHandConnections(landmarks);
    }
    
    drawHandConnections(landmarks) {
        const connections = [
            [0, 1], [1, 2], [2, 3], [3, 4], // 拇指
            [0, 5], [5, 6], [6, 7], [7, 8], // 食指
            [0, 9], [9, 10], [10, 11], [11, 12], // 中指
            [0, 13], [13, 14], [14, 15], [15, 16], // 无名指
            [0, 17], [17, 18], [18, 19], [19, 20], // 小指
            [5, 9], [9, 13], [13, 17] // 手掌连接
        ];
        
        this.handCtx.strokeStyle = '#00FF00';
        this.handCtx.lineWidth = 2;
        
        connections.forEach(([start, end]) => {
            const startPoint = landmarks[start];
            const endPoint = landmarks[end];
            
            // 由于视频水平翻转，需要调整X坐标
            const startFlippedX = 1 - startPoint.x;
            const endFlippedX = 1 - endPoint.x;
            
            this.handCtx.beginPath();
            this.handCtx.moveTo(
                startFlippedX * this.handCanvas.width,
                startPoint.y * this.handCanvas.height
            );
            this.handCtx.lineTo(
                endFlippedX * this.handCanvas.width,
                endPoint.y * this.handCanvas.height
            );
            this.handCtx.stroke();
        });
    }
    
    processHandGestures(landmarks) {
        // 检查各个手指的伸展状态
        const isIndexExtended = this.isFingerExtended(landmarks, 8);
        const isMiddleExtended = this.isFingerExtended(landmarks, 12);
        const isRingExtended = this.isFingerExtended(landmarks, 16);
        const isPinkyExtended = this.isFingerExtended(landmarks, 20);
        const isThumbExtended = this.isFingerExtended(landmarks, 4);
        
        // 获取食指尖端位置
        const indexFinger = landmarks[8];
        
        // 绘制模式：只有食指伸出
        if (isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended) {
            this.handleDrawing(indexFinger, false);
        }
        // 橡皮擦模式：食指和中指伸出
        else if (isIndexExtended && isMiddleExtended && !isRingExtended && !isPinkyExtended) {
            this.handleDrawing(indexFinger, true);
        }
        // 清除模式：所有手指都伸出
        else if (isIndexExtended && isMiddleExtended && isRingExtended && isPinkyExtended) {
            this.clearCanvas();
        }
        // 停止绘制：其他手势
        else {
            this.isDrawing = false;
        }
    }
    
    isFingerExtended(landmarks, fingerTipIndex) {
        const fingerTip = landmarks[fingerTipIndex];
        const fingerPip = landmarks[fingerTipIndex - 2]; // 第二关节
        
        // 对于拇指，使用不同的判断逻辑
        if (fingerTipIndex === 4) {
            const fingerMcp = landmarks[1]; // 拇指根部
            return fingerTip.x > fingerMcp.x;
        }
        
        return fingerTip.y < fingerPip.y;
    }
    
    handleDrawing(indexFinger, isErasing) {
        // 由于视频水平翻转，需要调整X坐标
        const flippedX = 1 - indexFinger.x; // 翻转X坐标
        const x = flippedX * this.drawingCanvas.width;
        const y = indexFinger.y * this.drawingCanvas.height;
        
        // 检查是否在画布范围内
        if (x >= 0 && x <= this.drawingCanvas.width && 
            y >= 0 && y <= this.drawingCanvas.height) {
            
            if (!this.isDrawing) {
                this.isDrawing = true;
                this.lastPoint = { x, y };
            } else {
                if (isErasing) {
                    this.eraseLine(this.lastPoint.x, this.lastPoint.y, x, y);
                } else {
                    this.drawLine(this.lastPoint.x, this.lastPoint.y, x, y);
                }
                this.lastPoint = { x, y };
            }
        } else {
            this.isDrawing = false;
        }
    }
    
    drawLine(startX, startY, endX, endY) {
        this.drawingCtx.strokeStyle = this.currentColor;
        this.drawingCtx.lineWidth = this.currentBrushSize;
        this.drawingCtx.globalCompositeOperation = 'source-over';
        
        this.drawingCtx.beginPath();
        this.drawingCtx.moveTo(startX, startY);
        this.drawingCtx.lineTo(endX, endY);
        this.drawingCtx.stroke();
    }
    
    eraseLine(startX, startY, endX, endY) {
        this.drawingCtx.strokeStyle = 'rgba(0, 0, 0, 0)';
        this.drawingCtx.lineWidth = this.eraserSize;
        this.drawingCtx.globalCompositeOperation = 'destination-out';
        
        this.drawingCtx.beginPath();
        this.drawingCtx.moveTo(startX, startY);
        this.drawingCtx.lineTo(endX, endY);
        this.drawingCtx.stroke();
        
        // 恢复绘制模式
        this.drawingCtx.globalCompositeOperation = 'source-over';
    }
    
    toggleEraser() {
        this.isErasing = !this.isErasing;
        this.updateToolStatus();
    }
    
    updateToolStatus() {
        if (this.isErasing) {
            this.eraserBtn.textContent = '🖌️ 画笔';
            this.eraserBtn.classList.add('active');
            this.updateStatus('橡皮擦模式');
        } else {
            this.eraserBtn.textContent = '🧽 橡皮擦';
            this.eraserBtn.classList.remove('active');
            this.updateStatus('画笔模式');
        }
    }
    
    clearCanvas() {
        this.drawingCtx.clearRect(0, 0, this.drawingCanvas.width, this.drawingCanvas.height);
        this.selectedTemplate = null;
        document.querySelectorAll('.template-item').forEach(item => {
            item.classList.remove('selected');
        });
        this.updateStatus('画布已清除');
    }
    
    saveImage() {
        // 创建一个临时画布来合并视频和绘制内容
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        
        tempCanvas.width = this.video.videoWidth;
        tempCanvas.height = this.video.videoHeight;
        
        // 应用水平翻转变换
        tempCtx.save();
        tempCtx.scale(-1, 1);
        tempCtx.translate(-tempCanvas.width, 0);
        
        // 绘制视频帧
        tempCtx.drawImage(this.video, 0, 0);
        
        // 绘制手部追踪线条
        tempCtx.drawImage(this.handCanvas, 0, 0);
        
        // 绘制用户绘制的内容
        tempCtx.drawImage(this.drawingCanvas, 0, 0);
        
        tempCtx.restore();
        
        const link = document.createElement('a');
        link.download = 'hand-drawing-' + new Date().toISOString().slice(0, 19) + '.png';
        link.href = tempCanvas.toDataURL();
        link.click();
        this.updateStatus('图片已保存');
    }
    
    updateStatus(message) {
        this.statusText.textContent = message;
    }
    
    updateHandStatus(message, detected) {
        this.handStatus.textContent = message;
        this.handStatus.className = detected ? 'hand-detected' : 'hand-not-detected';
    }
}

// 启动应用
document.addEventListener('DOMContentLoaded', () => {
    new HandDrawingApp();
}); 