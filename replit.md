# ShopNow

A modern e-commerce marketplace (Shopee-like) with buyer/seller flows, product listings, cart, checkout, and seller dashboard.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/shopee-clone run dev` — run the frontend (port 23709)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm exec tsx scripts/src/seed.ts` — reseed MongoDB with demo data

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, wouter (routing), TanStack Query
- Backend: Express 5, TypeScript
- DB: MongoDB Atlas + Mongoose
- Auth: JWT (stored in localStorage, attached via custom-fetch)
- Validation: Zod (`zod/v4`)
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — single source of truth for API contracts
- `lib/api-client-react/src/generated/` — generated React Query hooks
- `lib/api-zod/src/generated/` — generated Zod schemas
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/api-server/src/models/` — Mongoose models (User, Product, Category, Cart, Order, Review)
- `artifacts/api-server/src/lib/auth.ts` — JWT auth middleware
- `artifacts/api-server/src/lib/mongodb.ts` — MongoDB connection
- `artifacts/shopee-clone/src/` — React frontend
- `scripts/src/seed.ts` — Demo data seeder

## Architecture decisions

- MongoDB Atlas (not Replit Postgres) because user explicitly requested it — MONGODB_URI secret required
- JWT in localStorage (not sessions) — attached to API calls via custom-fetch.ts reading localStorage
- Express routes skip Drizzle/PostgreSQL entirely; all persistence is through Mongoose models
- Orval codegen still used for React Query hooks and Zod schemas from OpenAPI spec
- `lib/db` (Drizzle/Postgres) is present but unused — MongoDB handles all storage

## Product

- Buyers: Browse products by category/search/filter, view product details with reviews, add to cart, checkout, track orders
- Sellers: Register as seller, manage product listings (add/edit/delete), view dashboard stats, manage order statuses
- Demo accounts: seller@shopnow.com / password123 and buyer@shopnow.com / password123

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- MongoDB Atlas may have legacy indexes from previous projects — seed script drops `telegramId_1` index before seeding
- `lib/db` package references PostgreSQL and is imported by api-server tsconfig but NOT used at runtime — don't add DB_URL requirement to routes
- The api-server tsconfig still references `@workspace/db` — if DATABASE_URL is missing at build time it will fail; keep DATABASE_URL env set or update tsconfig references
- Run `pnpm exec tsx scripts/src/seed.ts` to repopulate demo data after clearing MongoDB

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
