# HEARTWINS Enlightenment · Monolithic App

Полный гибридный прототип:

- **Backend (Node.js + Express + MongoDB)** в `backend/`
  - Auth (`/api/auth`)
  - Life Tracker (`/api/life-tracker`)
  - Breathing Rewards (`/api/breath`)
  - Partners & API keys (`/api/partners`)
  - Generator stub (`/api/generator`)
- **Frontend SPA** в `frontend/`
  - Генератор HEARTWINS с двойным сердцем и потоком частиц
  - Визуализация чакр (цвета + частоты + сутры)
  - Лайф-трекер в виде цветка
  - Бесплатная дыхательная медитация 8–2–8 с микрофоном и начислением HEARTWINS
  - Партнёрская панель с API ключами
- **CosmWasm placeholder** в `cosmwasm-enlightenment/` (место для Rust-контрактов)
- **render.yaml** для деплоя на Render (rootDir = `backend`)

## Локальный запуск

```bash
cd backend
npm install
npm start
```

По умолчанию сервер слушает `http://localhost:5000` и раздаёт статику из `../frontend`.

## Переменные окружения

- `MONGO_URI` — строка подключения к MongoDB
- `JWT_SECRET` — секрет для JWT (любая длинная строка)

## Деплой на Render

1. Залейте этот проект на GitHub.
2. В Render создайте **Web Service**, выберите репозиторий.
3. Укажите:
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `npm start`
4. В настройках добавьте `MONGO_URI` и `JWT_SECRET`.
5. После деплоя откройте выданный Render URL — загрузится SPA с генератором HEARTWINS.
