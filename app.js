// ============================================
// ОСНОВНАЯ ЛОГИКА ПРИЛОЖЕНИЯ
// ============================================

let currentTab = 'audit';
let conversationHistory = {
    audit: [],
    sentiment: [],
    knowledge: []
};

// Прикрепленные файлы
let attachedFiles = [];
let fileIdCounter = 0;

// DOM Elements
const messagesContainer = document.getElementById('messages');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const tabs = document.querySelectorAll('.tab');
const appLogo = document.getElementById('appLogo');
const fileInput = document.getElementById('fileInput');
const attachBtn = document.getElementById('attachBtn');
const attachmentsPreview = document.getElementById('attachmentsPreview');

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
    loadAppName();
    setupTabs();
    setupInput();
    setupFileUpload();
});

// Загрузка названия из настроек
function loadAppName() {
    if (appLogo) {
        appLogo.textContent = CONFIG.APP_NAME;
        document.title = CONFIG.APP_NAME;
    }
}

// Настройка вкладок
function setupTabs() {
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentTab = tab.dataset.tab;
            renderMessages();
        });
    });
}

// Настройка ввода
function setupInput() {
    // Авто-resize textarea
    userInput.addEventListener('input', () => {
        userInput.style.height = 'auto';
        userInput.style.height = userInput.scrollHeight + 'px';
    });

    // Enter для отправки (Shift+Enter для новой строки)
    userInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    // Кнопка отправки
    sendBtn.addEventListener('click', sendMessage);
}

// Настройка загрузки файлов
function setupFileUpload() {
    attachBtn.addEventListener('click', () => {
        fileInput.click();
    });

    fileInput.addEventListener('change', handleFileSelect);

    // Drag & Drop на область сообщений
    const dropZone = document.querySelector('.chat-container');
    
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = '#4a9eff';
    });

    dropZone.addEventListener('dragleave', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = '';
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = '';
        
        const files = Array.from(e.dataTransfer.files);
        processFiles(files);
    });
}

// Обработка выбора файлов
function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    processFiles(files);
    fileInput.value = ''; // Сброс input для повторного выбора того же файла
}

// Обработка файлов
async function processFiles(files) {
    for (const file of files) {
        // Проверка размера (макс 20MB)
        if (file.size > 20 * 1024 * 1024) {
            alert(`Файл "${file.name}" слишком большой (макс 20MB)`);
            continue;
        }

        const fileData = {
            id: ++fileIdCounter,
            name: file.name,
            size: file.size,
            type: file.type,
            isImage: file.type.startsWith('image/')
        };

        if (fileData.isImage) {
            // Для изображений - конвертируем в base64
            fileData.base64 = await fileToBase64(file);
            fileData.preview = fileData.base64;
        } else {
            // Для текстовых файлов - читаем содержимое
            try {
                fileData.content = await fileToText(file);
            } catch (err) {
                fileData.content = '[Не удалось прочитать файл]';
            }
        }

        attachedFiles.push(fileData);
    }

    renderAttachmentsPreview();
    updateAttachButton();
}

// Конвертация файла в base64
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Чтение текстового файла
function fileToText(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsText(file);
    });
}

// Отображение превью прикрепленных файлов
function renderAttachmentsPreview() {
    if (attachedFiles.length === 0) {
        attachmentsPreview.innerHTML = '';
        return;
    }

    attachmentsPreview.innerHTML = attachedFiles.map(file => `
        <div class="attachment-item" data-id="${file.id}">
            ${file.isImage
                ? `<img src="${file.preview}" alt="${escapeHtml(file.name)}">`
                : `<div class="file-icon">${escapeHtml(getFileExtension(file.name))}</div>`
            }
            <div class="attachment-info">
                <span class="attachment-name">${escapeHtml(file.name)}</span>
                <span class="attachment-size">${formatFileSize(file.size)}</span>
            </div>
            <button class="attachment-remove" onclick="removeAttachment(${file.id})">×</button>
        </div>
    `).join('');
}

// Удаление прикрепленного файла
function removeAttachment(id) {
    attachedFiles = attachedFiles.filter(f => f.id !== id);
    renderAttachmentsPreview();
    updateAttachButton();
}

// Обновление кнопки прикрепления
function updateAttachButton() {
    if (attachedFiles.length > 0) {
        attachBtn.classList.add('has-files');
    } else {
        attachBtn.classList.remove('has-files');
    }
}

// Получение расширения файла
function getFileExtension(filename) {
    return filename.split('.').pop().toUpperCase();
}

// Форматирование размера файла
function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

// Отправка сообщения
async function sendMessage() {
    const text = userInput.value.trim();
    if (!text && attachedFiles.length === 0) return;

    // Формируем данные сообщения для отображения
    const userMessageData = {
        role: 'user',
        content: text,
        attachments: [...attachedFiles]
    };

    // Добавляем сообщение пользователя
    conversationHistory[currentTab].push(userMessageData);

    // Сохраняем файлы для отправки
    const filesToSend = [...attachedFiles];

    // Очищаем поле ввода и файлы
    userInput.value = '';
    userInput.style.height = 'auto';
    attachedFiles = [];
    renderAttachmentsPreview();
    updateAttachButton();

    // Отображаем
    renderMessages();
    showLoading();

    // Блокируем кнопку отправки
    sendBtn.disabled = true;

    // Отправляем в API
    try {
        const response = await callOpenAI(text, filesToSend);
        
        // Удаляем индикатор загрузки
        removeLoading();
        
        // Добавляем ответ ассистента
        conversationHistory[currentTab].push({
            role: 'assistant',
            content: response
        });
    } catch (error) {
        // Удаляем индикатор загрузки
        removeLoading();
        
        conversationHistory[currentTab].push({
            role: 'assistant',
            content: `Ошибка: ${error.message}`,
            isError: true
        });
    }

    // Разблокируем кнопку
    sendBtn.disabled = false;

    // Обновляем отображение
    renderMessages();
}

// Вызов OpenAI API
async function callOpenAI(userMessage, files = []) {
    const systemPrompt = CONFIG.PROMPTS[currentTab];

    // Формируем историю для API
    const apiMessages = [
        { role: 'system', content: systemPrompt }
    ];

    // Добавляем историю переписки
    for (const msg of conversationHistory[currentTab]) {
        if (msg.role === 'user') {
            // Для пользовательских сообщений формируем контент с файлами
            let msgContent = [];
            
            if (msg.content) {
                msgContent.push({ type: 'text', text: msg.content });
            }
            
            if (msg.attachments && msg.attachments.length > 0) {
                for (const file of msg.attachments) {
                    if (file.isImage) {
                        msgContent.push({
                            type: 'image_url',
                            image_url: { url: file.base64, detail: 'auto' }
                        });
                    } else if (file.content) {
                        msgContent.push({
                            type: 'text',
                            text: `\n\n--- Файл: ${file.name} ---\n${file.content}\n--- Конец файла ---\n`
                        });
                    }
                }
            }

            // Упрощаем если только текст
            if (msgContent.length === 1 && msgContent[0].type === 'text') {
                apiMessages.push({ role: 'user', content: msgContent[0].text });
            } else if (msgContent.length > 0) {
                apiMessages.push({ role: 'user', content: msgContent });
            }
        } else {
            apiMessages.push({ role: 'assistant', content: msg.content });
        }
    }

    const requestBody = {
        model: CONFIG.MODEL,
        messages: apiMessages,
        temperature: 0.7,
        max_tokens: 4000
    };

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${CONFIG.API_KEY}`
        },
        body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
        let errorMessage = 'Ошибка API';
        try {
            const error = await response.json();
            errorMessage = error.error?.message || errorMessage;
        } catch (e) {
            errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        }
        throw new Error(errorMessage);
    }

    let data;
    try {
        data = await response.json();
    } catch (e) {
        throw new Error('Не удалось разобрать ответ API');
    }

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
        throw new Error('Некорректный формат ответа API');
    }

    return data.choices[0].message.content;
}

// Отображение сообщений
function renderMessages() {
    const history = conversationHistory[currentTab];
    
    if (history.length === 0) {
        messagesContainer.innerHTML = `
            <div class="welcome-message">
                Выберите режим и начните диалог
            </div>
        `;
        return;
    }

    messagesContainer.innerHTML = history.map(msg => {
        let attachmentsHtml = '';
        
        // Отображаем прикрепленные файлы
        if (msg.attachments && msg.attachments.length > 0) {
            attachmentsHtml = `
                <div class="message-attachments">
                    ${msg.attachments.map(file => {
                        if (file.isImage) {
                            return `<div class="message-attachment"><img src="${file.preview}" alt="${escapeHtml(file.name)}"></div>`;
                        } else {
                            return `
                                <div class="message-attachment-file">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                                        <polyline points="14 2 14 8 20 8"/>
                                    </svg>
                                    ${escapeHtml(file.name)}
                                </div>
                            `;
                        }
                    }).join('')}
                </div>
            `;
        }

        const contentClass = msg.isError ? 'message-content error-text' : 'message-content';

        return `
            <div class="message ${msg.role}">
                <div class="message-label">${msg.role === 'user' ? 'Вы' : 'Ассистент'}</div>
                <div class="${contentClass}">${escapeHtml(msg.content)}</div>
                ${attachmentsHtml}
            </div>
        `;
    }).join('');

    // Скролл вниз
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Индикатор загрузки
function showLoading() {
    // Удаляем старый если есть
    removeLoading();
    
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'loading';
    loadingDiv.id = 'loadingIndicator';
    loadingDiv.innerHTML = '<span></span><span></span><span></span>';
    messagesContainer.appendChild(loadingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Удаление индикатора загрузки
function removeLoading() {
    const loading = document.getElementById('loadingIndicator');
    if (loading) {
        loading.remove();
    }
}

// Экранирование HTML
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
