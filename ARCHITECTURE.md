# SentinelX SIEM - Architecture & Implementation Plan

## 1. Directory Structure

The project is structured as a monorepo using npm workspaces.

```
/
├── apps/
│   ├── backend/         (Fastify, Prisma, WebSockets)
│   └── frontend/        (Next.js App Router, Tailwind, shadcn/ui)
├── packages/
│   └── shared/          (Shared Zod schemas, TypeScript types)
├── infrastructure/      (Terraform/Helm - optional future additions)
├── docker-compose.yml   (PostgreSQL & Redis for local dev)
└── package.json         (Monorepo workspace configuration)
```

## 2. Technology Stack
- **Backend:** Node.js, Fastify, Prisma ORM, PostgreSQL, Redis, JWT (Argon2), WebSockets (ws).
- **Frontend:** Next.js (TypeScript), TailwindCSS, shadcn/ui, Recharts, Framer Motion.
- **DevOps:** Docker, Docker Compose, GitHub Actions, Husky, Commitlint.

## 3. Database Schema (Planned)
- **User:** RBAC (ADMIN, USER), authentication.
- **Log/Event:** Stores ingested honeypot logs with payload, IP, signature.
- **Alert:** Generated from logs based on threshold/threat engine rules.
- **ThreatScore:** Track IP reputation over time.

## 4. Implementation Steps Completed
- **Architecture Setup:** Initialized monorepo with `apps/backend`, `apps/frontend`, and `packages/shared`.
- **Backend Foundation:** Initialized Fastify with basic plugins (cors, helmet, rate-limit), initialized Prisma.
- **Frontend Foundation:** Next.js created with TailwindCSS and `shadcn/ui` initialized.
- **Docker/Infrastructure:** Created `docker-compose.yml` with Postgres and Redis.

## 5. Next Steps
1. **Auth & Database Models:** Define Prisma schema (`User`, `Log`, `Alert`), run migrations, and implement JWT auth in Fastify.
2. **Ingestion API:** Implement `POST /api/events` with HMAC validation and input sanitization.
3. **WebSockets & Threat Engine:** Implement basic anomaly scoring and broadcast new alerts via WebSockets.
4. **Dashboard:** Build the Next.js UI (Cyberpunk-inspired dark mode) and connect to WebSockets.
5. **Testing & CI/CD:** Add Vitest/Supertest and GitHub Actions workflows.
