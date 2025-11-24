# Конспект: Cookies, Secure/HttpOnly, CSRF/XSRF

## 1. Зачем нужны cookies

- Cookie — пара `name=value`, автоматически отправляется браузером для совпадающего домена/пути.
- Используются для сессий, персонализации, A/B тестов, трекинга, CSRF-защиты.
- Ограничения: до ~20 cookies на домен, 4KB на cookie; `document.cookie` не возвращает HttpOnly cookies.

## 2. Как устанавливаются и читаются cookies

### 2.1. Через сервер (HTTP заголовок)

```http
Set-Cookie: sessionId=abc123; Path=/; Domain=.example.com; HttpOnly; Secure; SameSite=Lax; Max-Age=3600
```

- `Path` — путь, для которого cookie отправляется (по умолчанию текущий).
- `Domain` — домен/поддомены, где cookie действует (начинается с точки для поддоменов).
- `Expires`/`Max-Age` — срок жизни; без них cookie исчезает при закрытии браузера.

### 2.2. Через клиент (JavaScript)

```javascript
document.cookie = "theme=dark; path=/; max-age=31536000";
```

- JS может задавать атрибуты, но не читает HttpOnly.
- Удаление: `document.cookie = "theme=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"`.

### 2.3. Чтение

- Сервер: заголовок `Cookie: sessionId=abc123; theme=dark`.
- Клиент: `document.cookie` → строка `a=1; b=2` (только видимые cookie).

## 3. Атрибуты безопасности

| Атрибут | Назначение | Детали |
| --- | --- | --- |
| `Secure` | Отправлять cookie только по HTTPS | Защита от перехвата по HTTP |
| `HttpOnly` | Запрет на доступ из JS | Помогает против XSS-утечек сессионных cookie |
| `SameSite` | Управляет кросс-сайтовой отправкой | `Lax` (по умолчанию), `Strict`, `None; Secure` |
| `Domain`/`Path` | Ограничивают область | Ошибки → утечки между поддоменами |
| `Expires`/`Max-Age` | Контроль времени жизни | Удобно для remember-me |
| `Priority` | Политика удаления | `High` для важных cookie, чтобы браузер не удалил при нехватке квоты |

### SameSite подробно

- **Strict** — cookie отправляется только в рамках same-site (GET/POST с другого сайта не отправит).
- **Lax** — отправляется при навигации верхнего уровня через GET (ссылки), но не при POST/iframe/img.
- **None** — для третьих сторон; требует `Secure`.
- Современные браузеры по умолчанию ставят `SameSite=Lax`, если не указано.

## 4. CSRF/XSRF

### 4.1. Сценарий атаки

1. Пользователь залогинен на `bank.com`, браузер хранит `sessionId`.
2. Злоумышленник заставляет браузер отправить запрос `POST /transfer` на `bank.com` (через форму/img/script).
3. Браузер прикрепляет `sessionId`; перевод выполняется.

### 4.2. Механизмы защиты

- **CSRF-токены (Synchronizer Token)**: сервер хранит токен в сессии и добавляет его в форму; сервер сравнивает.
- **Double Submit Cookie**: сервер задаёт cookie `XSRF-TOKEN`, клиент копирует его в заголовок (`X-XSRF-TOKEN`), сервер сравнивает cookie и заголовок.
- **SameSite**: `Lax/Strict` блокируют большинство CSRF; `None` требует дополнительных мер.
- **Custom header + CORS**: SPA шлёт запрос с кастомным заголовком → злоумышленнику нужен preflight/CORS.
- **Origin/Referer validation**: проверять источник запроса (но Referer часто очищается).

### 4.3. Требования к токенам

- Случайность ≥128 бит.
- Привязка к сессии/пользователю.
- Хранение и передача только по HTTPS.
- Возможность ротации/инвалидации после использования.

## 5. Практические шаблоны

### 5.1. Express/Node

```javascript
app.use(cookieParser());

app.post('/login', (req, res) => {
  res.cookie('sessionId', createSession(req.user), {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    maxAge: 3_600_000,
  });

  res.cookie('XSRF-TOKEN', createCsrf(req.user), {
    httpOnly: false,
    secure: true,
    sameSite: 'strict',
  });

  res.json({ ok: true });
});

app.post('/transfer', requireAuth, verifyCsrf, (req, res) => {
  res.json({ ok: true });
});
```

`verifyCsrf` читает токен из заголовка `x-xsrf-token`, сравнивает с cookie/сессией.

### 5.2. Axios interceptor

```javascript
axios.defaults.withCredentials = true;
axios.interceptors.request.use((config) => {
  const token = Cookies.get('XSRF-TOKEN');
  if (token) config.headers['X-XSRF-TOKEN'] = token;
  return config;
});
```

### 5.3. Best practices

1. Все сессионные cookie: `Secure; HttpOnly; SameSite=Lax`.
2. Refresh/remember-me cookie храните отдельно, подписывайте значения.
3. Не складывайте чувствительные данные в cookie — только идентификаторы.
4. Делайте logout → `Set-Cookie: sessionId=; Max-Age=0`.
5. Логируйте `Set-Cookie` в интеграционных тестах.

## 6. Тестирование

- **DevTools → Application → Cookies**: проверка атрибутов.
- **curl -I**: посмотреть `Set-Cookie`.
- **Burp / OWASP ZAP**: автоматический поиск отсутствующих CSRF-токенов.
- **Автотесты**: сценарии без токена → 403, с токеном → 200.

## 7. Дополнительные материалы

- [learn.javascript.ru: cookie](https://learn.javascript.ru/cookie)
- [MDN: HTTP cookies](https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies)
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- [OWASP CSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
