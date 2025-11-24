# Cookies + CSRF demo

Express backend раздаёт сессионный cookie (`sessionId`) + CSRF cookie (`XSRF-TOKEN`), Next фронт отправляет защищённые/не защищённые запросы и показывает разницу.

## 🏗️ Стек

- **Backend** — Express + cookie-parser + double submit token (`sessionId` HttpOnly + `XSRF-TOKEN` доступен фронту).
- **Frontend** — Next.js (React) + `js-cookie`, кнопки логина/трансфера/атаки.
- **Docker Compose** стартует оба сервиса: `backend:4000`, `frontend:3000`.

## 🚀 Запуск

```bash
docker compose --project-name cookies-csrf-demo up --build
# frontend: http://localhost:3000
# backend: http://localhost:4000
```

Для локальной разработки без Docker:

```bash
# backend
cd labs/cookies-csrf-demo/backend
npm install
npm run dev

# frontend (новое окно)
cd labs/cookies-csrf-demo/frontend
npm install
npm run dev
```

## 🧪 Сценарии

На странице `http://localhost:3000` доступно пять кнопок:

1. **Login** — задаёт две cookies:
   - `sessionId` (HttpOnly, SameSite=Lax, защищает сессию),
   - `XSRF-TOKEN` (видимая cookie для double submit).
2. **Transfer (with token)** — читает `XSRF-TOKEN` через `js-cookie`, кладёт в заголовок `X-XSRF-TOKEN`. Сервер сравнивает заголовок и cookie → 200 OK.
3. **Transfer (no token)** — отправляет POST без заголовка → backend возвращает `403 CSRF token invalid`.
4. **Unsafe endpoint** — вызывает `/api/transfer/unsafe`, где нет CSRF-проверки (демонстрация к чему приводит отсутствие токена).
5. **Logout** — удаляет обе cookies (`Set-Cookie ...; Max-Age=0`).

В консоли Next-приложения видно статус каждого шага и полезный payload.

## 🔐 Backend детали

```text
POST /api/login          → выставляет sessionId (HttpOnly) + XSRF-TOKEN
GET  /api/profile        → возвращает user, если есть sessionId
POST /api/transfer       → требует sessionId + X-XSRF-TOKEN header
POST /api/transfer/unsafe→ тот же бизнес-кейс, но без CSRF проверки
POST /api/logout         → очищает cookie
```

- `sessionId`: `HttpOnly`, `SameSite=Lax`, `Secure` автоматически включается в production.
- `XSRF-TOKEN`: `SameSite=Strict`, доступен фронту.
- CSRF проверка сравнивает **cookie** `XSRF-TOKEN`, **заголовок** `X-XSRF-TOKEN` и значение, привязанное к `sessionId`.

## 📋 Acceptance Criteria

- [x] Показано чтение/запись cookies на сервере и клиенте.
- [x] `Secure/HttpOnly/SameSite` задокументированы и применены.
- [x] Реализован double submit token.
- [x] Есть инструкция по запуску и сценарии проверки.

## 🧰 Полезные команды

```bash
# Проверить cookie из браузера
chrome://settings/cookies/detail?site=localhost

# Снять заголовки от backend
curl -I http://localhost:4000/api/login
```
