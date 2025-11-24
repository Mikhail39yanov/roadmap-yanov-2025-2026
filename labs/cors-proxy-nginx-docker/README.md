---
title: CORS proxy via nginx
area: security
status: in-progress
estimate: 8h
spent: 2h
criteria:
  - [x] Два запроса проксируются через nginx
  - [x] Первый к HackerNews — БЛОКИРУЕТСЯ CORS (нет заголовков)
  - [x] Второй к /api/users — РАЗРЕШЁН политиками CORS
  - [x] Отдельный контейнер с index.html отправляет запросы
- [x] Всё поднимается `docker compose up`
  - [x] Протестированы simple и complex запросы (preflight)
---

Демонстрация работы CORS через nginx proxy с разными политиками доступа.

## 🏗️ Архитектура

```text
┌─────────────┐         ┌─────────────┐         ┌──────────────┐
│  Frontend   │ ──────> │   Gateway   │ ──────> │  External    │
│ localhost:  │         │   (nginx)   │         │    APIs      │
│   8081      │         │ localhost: │         │              │
│             │         │   8080     │         │              │
└─────────────┘         └─────────────┘         └──────────────┘
     │                         │                         │
     │                         │                         │
     └─────────────────────────┴─────────────────────────┘
              Cross-Origin Request (CORS)
```

- **Frontend** (`localhost:8081`) — статический HTML с тестами
- **Gateway** (`localhost:8080`) — nginx proxy с CORS политиками
- **External APIs** — HackerNews API и trck-dev API

## 🚀 Запуск

```bash
# Поднять контейнеры с фиксированным именем проекта
docker compose --project-name cors-proxy-nginx-docker up -d

# После изменения nginx.conf - перезапустить gateway
docker compose --project-name cors-proxy-nginx-docker restart gateway

# Или пересобрать всё заново
docker compose --project-name cors-proxy-nginx-docker down
docker compose --project-name cors-proxy-nginx-docker up -d --build

# Проверить логи
docker compose --project-name cors-proxy-nginx-docker logs -f gateway

# Остановить
docker compose --project-name cors-proxy-nginx-docker down
```

## 🧪 Тесты

Открой `http://localhost:8081` в браузере и открой DevTools (Console + Network).

### Тест 1: Simple GET к HackerNews (блокируется)

```javascript
fetch('http://localhost:8080/api/hackernews/v0/item/1.json')
```

**Ожидаемый результат:** Браузер блокирует ответ, т.к. нет CORS заголовков.

**В DevTools Network:**

- Запрос отправлен (200 OK от сервера)
- Но JS не может прочитать ответ → `CORS policy: No 'Access-Control-Allow-Origin' header`

### Тест 2: Simple GET к /api/users (разрешается)

```javascript
fetch('http://localhost:8080/api/users/')
```

**Ожидаемый результат:** Запрос успешен, ответ доступен.

**В DevTools Network:**

- Запрос отправлен
- В ответе есть `Access-Control-Allow-Origin: http://localhost:8081`
- JS может прочитать ответ

### Тест 3: Complex POST с JSON (preflight)

```javascript
fetch('http://localhost:8080/api/users/', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Custom-Header': 'test'
  },
  body: JSON.stringify({ test: 'data' })
})
```

**Ожидаемый результат:** Сначала OPTIONS (preflight), потом POST.

**В DevTools Network:**

1. **OPTIONS** запрос (preflight):
   - `Access-Control-Request-Method: POST`
   - `Access-Control-Request-Headers: content-type, x-custom-header`
   - Ответ: `204 No Content` с CORS заголовками
2. **POST** запрос (основной):
   - Отправляется только если preflight успешен

## 📋 Что демонстрируется

1. **Simple Requests** — GET без кастомных заголовков → сразу отправляется
2. **Complex Requests** — POST/PUT с JSON → сначала OPTIONS (preflight)
3. **CORS блокировка** — без заголовков браузер блокирует ответ
4. **CORS разрешение** — с правильными заголовками запрос проходит

## 🔍 Разбор preflight в DevTools

1. Открой DevTools → Network
2. Отправь complex запрос (POST с JSON)
3. Найди **OPTIONS** запрос:
   - Request Headers: `Access-Control-Request-Method`, `Access-Control-Request-Headers`
   - Response Headers: `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, `Access-Control-Allow-Headers`
4. Найди **POST** запрос (основной) — отправлен после успешного preflight

## 📝 Конфигурация nginx

### Location `/api/hackernews/` (блокируется)

```nginx
location /api/hackernews/ {
  proxy_pass https://hacker-news.firebaseio.com/;
  # НЕТ CORS заголовков → браузер блокирует
}
```

### Location `/api/users/` (разрешается)

```nginx
location /api/users/ {
  proxy_pass https://trck-dev.rdclr.ru/api/users;
  
  # CORS заголовки
  add_header Access-Control-Allow-Origin "http://localhost:8081" always;
  add_header Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS" always;
  add_header Access-Control-Allow-Headers "Content-Type, Authorization, X-Custom-Header" always;
  
  # Обработка preflight
  if ($request_method = OPTIONS) {
    return 204;
  }
}
```

## ⚠️ Важные моменты

- CORS работает только в браузере (curl/Postman не проверяют CORS)
- Preflight кешируется браузером на время `Access-Control-Max-Age`
- `Access-Control-Allow-Origin` должен точно совпадать с `Origin` (или быть `*`, но не с credentials)
