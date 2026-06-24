---
name: MongoDB Atlas with Mongoose setup
description: This project uses MongoDB Atlas (not Replit Postgres) with Mongoose. JWT auth stored in localStorage. Legacy Atlas index conflicts on seed.
---

**Rule:** All persistence goes through Mongoose models in `artifacts/api-server/src/models/`. The `lib/db` (Drizzle/Postgres) package exists but is unused at runtime.

**Why:** User explicitly requested MongoDB Atlas as the database.

**How to apply:**
- MONGODB_URI secret must be set (not DATABASE_URL)
- api-server tsconfig still references `@workspace/db` — keep DATABASE_URL env set or the build may warn, but routes don't use it
- JWT token stored in `localStorage` as `auth_token`; `lib/api-client-react/src/custom-fetch.ts` reads it and attaches as `Authorization: Bearer <token>`
- Seed script: `pnpm exec tsx scripts/src/seed.ts` — drops the legacy `telegramId_1` index before inserting users (this index existed from a prior project on the same Atlas cluster)
- Demo accounts after seed: seller@shopnow.com / password123, buyer@shopnow.com / password123
