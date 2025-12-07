# NEXUS AI — Деплой на сервер

## 📁 Структура проекта

```
prototype/
├── index.html              # Основной чат
├── admin.html              # Админ-панель (пароль: admin)
├── app.js                  # Логика приложения
├── config.js               # Конфигурация
├── styles.css              # Стили
└── fonts/
    ├── sangbleusunrise-regular.woff2
    ├── sangbleusunrise-regular.woff
    └── sangbleusunrise-regular.ttf
```

---

## ⚙️ Требования

- Любой веб-сервер (Nginx, Apache, или статический хостинг)
- HTTPS обязателен (для безопасности API ключа)
- Нет бэкенда — чистый фронтенд

---

## 🚀 Варианты деплоя

### Вариант 1: VPS/Dedicated (Nginx)

```bash
# 1. Скопировать файлы на сервер
scp -r prototype/* user@server:/var/www/nexus-ai/

# 2. Настроить Nginx
sudo nano /etc/nginx/sites-available/nexus-ai
```

**Конфиг Nginx:**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/nexus-ai;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    # Кэширование шрифтов
    location ~* \.(woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

```bash
# 3. Активировать и перезапустить
sudo ln -s /etc/nginx/sites-available/nexus-ai /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# 4. Добавить SSL (Let's Encrypt)
sudo certbot --nginx -d your-domain.com
```

---

### Вариант 2: Vercel (бесплатно)

```bash
# 1. Установить Vercel CLI
npm i -g vercel

# 2. В папке проекта
cd prototype
vercel

# 3. Следовать инструкциям
```

---

### Вариант 3: Netlify (бесплатно)

1. Зайти на [netlify.com](https://netlify.com)
2. Drag & drop папку `prototype` в браузер
3. Готово!

---

### Вариант 4: GitHub Pages (бесплатно)

```bash
# 1. Создать репозиторий на GitHub

# 2. Загрузить файлы
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/username/nexus-ai.git
git push -u origin main

# 3. Settings → Pages → Source: main branch
```

---

## 🔐 После деплоя

1. Открыть `https://your-domain.com/admin.html`
2. Войти с паролем: `admin`
3. **Обязательно сменить пароль!**
4. Ввести OpenAI API ключ
5. Настроить промты под задачи
6. Сохранить

---

## ⚠️ Важно

| Пункт | Описание |
|-------|----------|
| HTTPS | Обязательно! Без него API ключ передаётся открыто |
| Пароль | Сменить `admin` на сложный сразу после деплоя |
| API ключ | Хранится в localStorage браузера пользователя |
| Доступ | Ограничить доступ к admin.html (IP, Basic Auth) |

---

## 🛡️ Дополнительная защита admin.html (Nginx)

```nginx
location /admin.html {
    # Только определённые IP
    allow 123.45.67.89;
    deny all;
    
    # Или Basic Auth
    # auth_basic "Admin";
    # auth_basic_user_file /etc/nginx/.htpasswd;
}
```

---

## 📞 Контакты

При проблемах с деплоем — обращайтесь!
