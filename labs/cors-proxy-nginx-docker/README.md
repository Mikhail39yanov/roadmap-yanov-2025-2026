---
title: CORS proxy via nginx
area: security
status: planned
estimate: 8h
criteria:
  - [ ] Два сложных запроса проксируются через nginx
  - [ ] Первый к https://hacker-news.firebaseio.com/v0/item/1.json — БЛОКИРУЕТСЯ CORS
  - [ ] Второй к https://trck-dev.rdclr.ru/api/users — РАЗРЕШЁН политиками CORS
  - [ ] Отдельный контейнер с index.html отправляет оба запроса
  - [ ] Всё поднимается docker‑compose up
---

# Шаги

1) docker-compose: `frontend` (static index.html) + `gateway` (nginx)
2) nginx: два location с разной CORS‑политикой
3) Скрипт в index.html отправляет оба запроса и логирует результат/ошибки
4) README: команды, схема, разбор preflight
