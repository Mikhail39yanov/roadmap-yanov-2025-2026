# Cookies, Secure/HttpOnly, CSRF/XSRF

⬅ [Назад к навигации](../../../README.md)

---
title: Cookies, Secure/HttpOnly, CSRF/XSRF
area: security
status: done
estimate: 6h
spent: 4h
links:

- <https://learn.javascript.ru/cookie>
- <https://developer.mozilla.org/en-US/docs/Web/API/Document/cookie>
- <https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html>
- <https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html>
criteria:
- [x] Запись и чтение cookies
- [x] Secure и HttpOnly атрибуты
- [x] SameSite стратегии
- [x] CSRF/XSRF защита (xsrf токены)

---

## 🎯 Цель

Понять, как браузер управляет cookies, какие атрибуты критичны для безопасности (Secure, HttpOnly, SameSite) и как они связаны с защитой от CSRF. Научиться проектировать set-cookie на бэкенде и прокладывать защиту на фронте (double submit, custom headers).

## 📚 Что изучить

- HTTP-поток: `Set-Cookie`, `Cookie`, ограничения 4KB/домен.
- Атрибуты: `Secure`, `HttpOnly`, `SameSite`, `Domain`, `Path`, `Expires/Max-Age`, `Priority`.
- SameSite режимы (Lax/Strict/None), дефолты современных браузеров.
- Модели CSRF атак и защит (synchronizer token, double submit, custom header + CORS, Origin-check).
- Практика с `axios/fetch`: `withCredentials`, настройка `X-XSRF-TOKEN`.

## 📝 Конспект

Детальный конспект: [`docs/security/cookies.md`](../../../docs/security/cookies.md)

**Ключевые тезисы:**

- Cookie желательно делать `Secure; HttpOnly; SameSite=Lax/Strict`.
- For SPA + отдельный домен → `SameSite=None; Secure` + CSRF токен.
- CSRF-токен ≥128 бит, привязан к пользователю и передаётся отдельным каналом (форма/заголовок).

## 🧪 Практика

### Лабораторка: `labs/cookies-csrf-demo/`

- Express backend (`sessionId` HttpOnly + `XSRF-TOKEN`), double submit токен и unsafe endpoint.
- Next.js frontend (кнопки login/transfer/attack/logout, логирование статусов).
- Docker Compose с именем проекта `cookies-csrf-demo`, README с инструкциями.
- Сценарии:
  1. Transfer с токеном → 200 OK (валидный заголовок `X-XSRF-TOKEN`).
  2. Transfer без токена → 403 (сервер сравнивает cookie/заголовок).
  3. Unsafe endpoint → 200 даже без токена (демо уязвимости).

## ✅ Acceptance Criteria

- [x] Cookie читаются/устанавливаются и защищены атрибутами.
- [x] Понимаю, когда и зачем включать `Secure`, `HttpOnly`, `SameSite`.
- [x] Реализована защита `double submit` или `synchronizer token` в лабораторке.
- [x] Описана инструкция по воспроизведению атаки и защиты в README.

## 📝 Заметки

- HttpOnly спасает только от XSS-эксфильтрации, но не от CSRF.
- SameSite=Lax не спасает от GET-запросов верхнего уровня (нужно CSRF токен для POST).
- Для мобильных deep-link схем стоит дополнительно проверять Origin/Referer.

## ⏳ Тайм‑лог

- 2025-01-XX → 1h: Изучение материалов, подготовка конспекта
- 2025-01-XX → 3h: Реализация лабораторки (Express+Next), тесты, документация
