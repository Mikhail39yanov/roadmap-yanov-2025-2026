# Дорожная карта 2025–2026 для Янов Михаил

Репозиторий — рабочая тетрадь: фазы обучения, шаблоны, лабораторки и проекты.

## 📂 Навигация по репозиторию

- [roadmap/](roadmap/) — фазы обучения (по времени)
- [topics/](topics/) — теория и чеклисты
  - [security/](topics/security) — Cookies, CORS, CSP
  - [auth/](topics/auth) — OAuth, JWT
  - [react/](topics/react) — useEffect, Re-rendering, Portals
  - [patterns/](topics/patterns) — GoF (Creational, Structural, Behavioral)
  - [principles/](topics/principles) — SOLID, MVC/MVP/MVVM, DDD/GRASP
  - [architecture/](topics/architecture) — Clean Architecture
  - [performance/](topics/performance) — Web Vitals, SEO, Memory Leaks
  - [platform/](topics/platform) — SSR, Service Worker, PWA
  - [devops/](topics/devops) — Docker, Nginx, CI/CD, Monitoring, Terraform
  - [linux/](topics/linux) — CLI, процессы/systemd
  - [realtime/](topics/realtime) — WebSocket
  - [api/](topics/api) — GraphQL
  - [microservices/](topics/microservices) — разбиение сервисов
  - [queues/](topics/queues) — RabbitMQ/Kafka
  - [cs/](topics/cs) — алгоритмы, структуры данных, ML, поиск
- [labs/](labs/) — лабораторки (CORS стенд, OAuth VK/Google, CSP, useEffect playground, Portals, SW/PWA, Memory leaks и др.)
- [projects/](projects/) — крупные проекты (todo-optimized, realworld-ddd-clean, perf-lighthouse-lab)
- [templates/](templates/) — шаблоны для топиков и PR
- [docs/](docs/) — конспекты, заметки

## Как работать с репозиторием

- Двигаться по фазам (Phase 1 → Phase 5), внутри — по спринтам (1–3 недели).
- Каждый топик хранится в `topics/<area>/<topic>/README.md` по шаблону `templates/TOPIC.md`.
- Практика в `labs/*` и учебные проекты в `projects/*`.
- Ветки: `feat/<area>/<topic>`, PR с чек‑листом `templates/PR-CHECKLIST.md`.
- Отмечайте прогресс во фронтматтере (`status`, `estimate`, `spent`) и чекбоксами.

## Фазы (кратко)

1) Безопасность и платформа: Cookies/CSRF, CORS (nginx/docker), OAuth/JWT, CSP.
2) React глубже: useEffect flow, оптимизация ререндеров, Portals.
3) Паттерны и принципы: GoF, SOLID, MVC/MVP/MVVM, DDD/GRASP.
4) Производительность/SSR/PWA: Web Vitals, SSR кэширование, SW/PWA, утечки памяти.
5) Инфра/DevOps: Docker/Compose/сети, Linux/Nginx/SSL/LB, CI/CD (GA), мониторинг.

Факультатив: CS/алгоструктуры, поиск, GraphQL, микросервисы/очереди, SEO, ML и др.

## Структура

См. `roadmap/` для фаз, `topics/` для теории, `labs/` для практики, `projects/` для больших учебных примеров.
