// ============================================
// ДЕФОЛТНАЯ КОНФИГУРАЦИЯ
// ============================================

const DEFAULT_CONFIG = {
    // Название приложения
    APP_NAME: 'NEXUS AI',
    
    // OpenAI API Key (set via admin panel or replace this placeholder)
    API_KEY: '',
    
    // Модель
    MODEL: 'gpt-4o',
    
    // Промты для каждого режима
    PROMPTS: {
        audit: `Ты — эксперт по аудиту телефонных звонков. 
Твоя задача — анализировать транскрипции звонков и оценивать:
- Качество обслуживания клиента
- Соблюдение скрипта
- Профессионализм оператора
- Выявление проблемных моментов
- Рекомендации по улучшению

Отвечай структурировано и по делу.`,

        sentiment: `Ты — специалист по анализу сентиментов и эмоциональной тональности текста.
Твоя задача — определять:
- Общую тональность (позитивная/негативная/нейтральная)
- Эмоции (радость, гнев, грусть, страх, удивление и др.)
- Уровень удовлетворённости клиента
- Критические точки в разговоре

Давай чёткую оценку с процентами и объяснениями.`,

        knowledge: `Ты — интеллектуальный ассистент базы знаний.
Твоя задача — отвечать на вопросы пользователей, помогать находить информацию и давать полезные рекомендации.
Отвечай дружелюбно, понятно и информативно.
Если не знаешь ответа — честно скажи об этом.`
    }
};

// ============================================
// ПОЛУЧЕНИЕ АКТУАЛЬНЫХ НАСТРОЕК
// ============================================

function getSettings() {
    const saved = localStorage.getItem('nexusSettings');

    if (saved) {
        try {
            const settings = JSON.parse(saved);
            return {
                APP_NAME: settings.appName || DEFAULT_CONFIG.APP_NAME,
                API_KEY: settings.apiKey || DEFAULT_CONFIG.API_KEY,
                MODEL: settings.model || DEFAULT_CONFIG.MODEL,
                PROMPTS: {
                    audit: settings.prompts?.audit || DEFAULT_CONFIG.PROMPTS.audit,
                    sentiment: settings.prompts?.sentiment || DEFAULT_CONFIG.PROMPTS.sentiment,
                    knowledge: settings.prompts?.knowledge || DEFAULT_CONFIG.PROMPTS.knowledge
                }
            };
        } catch (e) {
            console.error('Failed to parse settings:', e);
            localStorage.removeItem('nexusSettings');
            return DEFAULT_CONFIG;
        }
    }

    return DEFAULT_CONFIG;
}

// Активные настройки
const CONFIG = getSettings();
