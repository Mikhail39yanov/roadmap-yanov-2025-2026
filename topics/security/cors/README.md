# CORS — simple/complex requests, preflight

⬅ [Назад к навигации](../../../README.md)

---
title: CORS — simple/complex requests, preflight
area: security
status: done
estimate: 8h
spent: 3h
links:

- <https://learn.javascript.ru/fetch-crossorigin>
- <https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS>

criteria:

- [x] Понимание XSS vs CORS проблематики
- [x] Simple vs Complex requests
- [x] Preflight: когда отправляется, когда нет
- [x] Практика: nginx/docker стенд (см. labs/cors-proxy-nginx-docker)

---

## 🎯 Цель

Понять механизм CORS: как браузер блокирует кросс-доменные запросы и как сервер может их разрешить. Разобрать разницу между simple/complex запросами, preflight механизм, работу с credentials. Применить на практике через nginx/docker стенд.

## 📚 Что изучить

- **Same-Origin Policy** — почему браузер блокирует запросы
- **Simple Requests** — когда preflight не нужен (GET, POST с простыми заголовками)
- **Complex Requests** — когда нужен preflight (PUT, DELETE, кастомные заголовки, JSON)
- **Preflight (OPTIONS)** — как браузер проверяет разрешения перед основным запросом
- **HTTP заголовки CORS:**
  - `Access-Control-Allow-Origin` (обязательный)
  - `Access-Control-Allow-Methods` (для preflight)
  - `Access-Control-Allow-Headers` (для preflight)
  - `Access-Control-Allow-Credentials` (для cookies/auth)
  - `Access-Control-Max-Age` (кеширование preflight)
- **XSS vs CORS** — разница в проблематике
- **Credentials** — почему `*` не работает с cookies

## 📝 Конспект

Детальный конспект: [`docs/security/cors.md`](../../../docs/security/cors.md)

**Ключевые моменты:**

- Simple request: GET/POST без кастомных заголовков → сразу отправляется
- Complex request: PUT/DELETE или кастомные заголовки → сначала OPTIONS (preflight)
- Credentials требуют конкретный `Access-Control-Allow-Origin` (не `*`)
- CORS — защита браузера, не работает в curl/Postman

## 🧪 Практика

### Лабораторка: `labs/cors-proxy-nginx-docker/`

**Задачи:**

1. Поднять `docker compose` сервисы с frontend (index.html) и gateway (nginx)
2. Настроить nginx с разными CORS-политиками для двух location:
   - `/api/hackernews` → блокируется (нет CORS заголовков)
   - `/api/users` → разрешено (есть CORS заголовки)
3. В index.html отправить оба запроса и зафиксировать результат
4. Протестировать simple и complex запросы
5. Протестировать с credentials

**Ожидаемый результат:**

- Понимание, когда запрос блокируется браузером
- Настройка nginx для CORS
- Разбор preflight в DevTools

## ✅ Acceptance Criteria

- [x] Конспект по CORS создан и изучен
- [x] Понимание XSS vs CORS проблематики
- [x] Simple vs Complex requests — знаю критерии
- [x] Preflight: когда отправляется, когда нет — могу объяснить
- [x] Практика: nginx/docker стенд работает и протестирован

## 📝 Заметки

- CORS работает только в браузере (защита от чтения ответов)
- Preflight кешируется браузером на время `Access-Control-Max-Age`
- `Access-Control-Allow-Origin: *` несовместим с `credentials: true`

## ⏳ Тайм‑лог

- 2025-01-XX → 1h: Изучение материалов, создание конспекта
- 2025-01-XX → 2h: Настройка nginx/docker лабораторки, тестирование CORS
