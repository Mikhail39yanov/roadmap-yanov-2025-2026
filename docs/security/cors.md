# Конспект: CORS (Cross-Origin Resource Sharing)

## 🎯 Основная проблема

**Same-Origin Policy (SOP)** — браузер блокирует запросы к другому домену/порту/протоколу для безопасности.

**CORS** — механизм, позволяющий серверу явно разрешить кросс-доменные запросы через HTTP-заголовки.

## 🔑 Ключевые понятия

### Origin (источник)

Три компонента должны совпадать:

- **Протокол** (http/https)
- **Домен** (example.com)
- **Порт** (80, 443, 3000 и т.д.)

Примеры:

- `http://localhost:3000` ≠ `http://localhost:8080` (разные порты)
- `https://example.com` ≠ `http://example.com` (разные протоколы)
- `https://api.example.com` ≠ `https://example.com` (разные поддомены)

## 📋 Типы запросов

### Simple Requests (простые запросы)

**Условия:**

- Методы: `GET`, `POST`, `HEAD`
- Заголовки только из whitelist:
  - `Accept`
  - `Accept-Language`
  - `Content-Language`
  - `Content-Type` (только: `text/plain`, `multipart/form-data`, `application/x-www-form-urlencoded`)
- Нет кастомных заголовков

**Как работает:**

1. Браузер сразу отправляет запрос
2. Сервер отвечает с заголовком `Access-Control-Allow-Origin`
3. Если заголовка нет или origin не разрешён → браузер блокирует ответ

**Пример:**

```javascript
// Simple request
fetch('https://api.example.com/data')
```

### Complex Requests (сложные запросы)

**Когда становится сложным:**

- Методы: `PUT`, `DELETE`, `PATCH`, `OPTIONS`
- Кастомные заголовки: `X-Custom-Header`, `Authorization` и т.д.
- `Content-Type`: `application/json`, `application/xml` и т.д.

**Как работает (Preflight):**

1. Браузер отправляет **OPTIONS** запрос (preflight)
2. Сервер отвечает заголовками:
   - `Access-Control-Allow-Origin`
   - `Access-Control-Allow-Methods`
   - `Access-Control-Allow-Headers`
   - `Access-Control-Max-Age` (кеширование preflight)
3. Если preflight успешен → браузер отправляет основной запрос
4. Если preflight провалился → основной запрос не отправляется

**Пример:**

```javascript
// Complex request (JSON + кастомный заголовок)
fetch('https://api.example.com/data', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Custom-Header': 'value'
  },
  body: JSON.stringify({ data: 'test' })
})
```

## 🔧 HTTP-заголовки CORS

### Заголовки запроса (браузер отправляет автоматически)

- **`Origin`** — источник запроса (браузер добавляет сам)

### Заголовки ответа (сервер должен отправить)

- **`Access-Control-Allow-Origin`**
  - `*` — разрешить всем (не работает с credentials!)
  - `https://example.com` — конкретный домен
  - Должен точно совпадать с `Origin` или быть `*`

- **`Access-Control-Allow-Methods`**
  - Список разрешённых методов: `GET, POST, PUT, DELETE`
  - Нужен для preflight

- **`Access-Control-Allow-Headers`**
  - Список разрешённых заголовков: `Content-Type, Authorization, X-Custom-Header`
  - Нужен для preflight

- **`Access-Control-Allow-Credentials`**
  - `true` — разрешить отправку cookies/authorization headers
  - **Важно:** если `true`, то `Access-Control-Allow-Origin` НЕ может быть `*`!

- **`Access-Control-Expose-Headers`**
  - Какие заголовки ответа доступны JS (по умолчанию только простые)
  - Пример: `X-Total-Count, X-Page-Number`

- **`Access-Control-Max-Age`**
  - Сколько секунд кешировать preflight ответ
  - Пример: `86400` (24 часа)

## 🚨 Важные моменты

### XSS vs CORS

- **XSS** — выполнение враждебного скрипта в контексте доверенного origin (скрипт получает доступ к cookies/storage текущего сайта и действует от имени пользователя).
- **CORS** — механизм, который ограничивает чтение ответов из другого origin; он не мешает скрипту, уже оказавшемуся внутри страницы, делать запросы.
- **XSS ≠ CORS**: уязвимость XSS позволяет атакующему обойти CORS, потому что браузер считает скрипт «своим» и same-origin политика больше не мешает.
- **Митигации XSS**: строгий sanitization и escaping, `Content-Security-Policy`, отказ от `eval`/`innerHTML`, контроль пользовательского ввода.
- **Вывод**: CORS решает межorigin доступ, а XSS устраняется другими средствами; CORS не спасает от XSS, зато XSS делает бессмысленной CORS-конфигурацию.

### Credentials (cookies, authorization)

```javascript
// Клиент
fetch('https://api.example.com/data', {
  credentials: 'include' // отправляем cookies
})

// Сервер ОБЯЗАН ответить:
// Access-Control-Allow-Origin: https://example.com (не *)
// Access-Control-Allow-Credentials: true
```

### Preflight кеширование

Браузер кеширует успешный preflight ответ на время `Access-Control-Max-Age`, чтобы не отправлять OPTIONS при каждом запросе.

## 🧪 Практические сценарии

### Сценарий 1: Простой GET запрос

```http
Client: GET /api/data
        Origin: https://example.com

Server: 200 OK
        Access-Control-Allow-Origin: https://example.com
        { "data": "..." }
```

### Сценарий 2: POST с JSON (preflight)

```http
Client: OPTIONS /api/data (preflight)
        Origin: https://example.com
        Access-Control-Request-Method: POST
        Access-Control-Request-Headers: content-type

Server: 200 OK
        Access-Control-Allow-Origin: https://example.com
        Access-Control-Allow-Methods: POST, GET
        Access-Control-Allow-Headers: content-type

Client: POST /api/data (основной запрос)
        Origin: https://example.com
        Content-Type: application/json
        { "name": "test" }

Server: 200 OK
        Access-Control-Allow-Origin: https://example.com
        { "success": true }
```

### Сценарий 3: С credentials

```http
Client: GET /api/user
        Origin: https://example.com
        Cookie: session=abc123

Server: 200 OK
        Access-Control-Allow-Origin: https://example.com
        Access-Control-Allow-Credentials: true
        { "user": "..." }
```

## ⚠️ Частые ошибки

1. **`Access-Control-Allow-Origin: *` с credentials**
   - Решение: указать конкретный домен

2. **Забыли обработать OPTIONS (preflight)**
   - Решение: сервер должен отвечать на OPTIONS с нужными заголовками

3. **Не указали `Access-Control-Allow-Headers`**
   - Решение: перечислить все кастомные заголовки

4. **CORS работает только в браузере**
   - curl, Postman и т.д. не проверяют CORS (это защита браузера)

## 📚 Дополнительные материалы

- [learn.javascript.ru: fetch-crossorigin](https://learn.javascript.ru/fetch-crossorigin)
- [MDN: HTTP access control (CORS)](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)
