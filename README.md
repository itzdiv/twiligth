# Twiligth (Driver Paymaster)

Modern Vite + React + TypeScript app for managing driver payments with Supabase auth and role-based access.

## Stack
- Vite + React 18 + TypeScript
- Tailwind CSS + shadcn/ui components
- Supabase (auth, row-level security, Postgres)
- React Query for data fetching

## Project structure
- [src](src): Frontend source
	- [src/pages](src/pages): Route screens (Auth, Dashboard, Drivers, Routes, Trips, Settlements)
	- [src/components](src/components): UI primitives (shadcn/ui) and layout (ProtectedRoute, DashboardLayout)
	- [src/contexts](src/contexts): Providers (AuthContext uses Supabase auth + roles)
	- [src/hooks](src/hooks): Data hooks (useDrivers, useRoutes, useTrips, useSettlements)
	- [src/integrations/supabase](src/integrations/supabase): Generated Supabase client and types
	- [src/lib](src/lib): Utilities (e.g., className helpers)
- [supabase/migrations](supabase/migrations): SQL migrations to create tables, enums, and RLS policies
- [public](public): Static assets served as-is

## Supabase data model (key tables)
- `user_roles`: Maps `auth.users.id` to an `app_role` enum (`admin`, `user`). Admins control access everywhere.
- `drivers`: Driver profiles with payment mode enum (`BATTA_ONLY`, `SALARY_ONLY`, `BATTA_AND_SALARY`).
- `routes`: Origin/destination with batta and salary per trip.
- `trips`: Links drivers to routes with per-trip amounts and settle flags.
- `settlements`: Aggregated settlement records; `settlement_items` link trips to settlements by component (`BATTA` | `SALARY`).
- RLS: Only admins can manage all business tables; `user_roles` readable by the owning user. No automatic admin assignment by default.

## Environment
Copy `.env.example` to `.env.local` and set:
```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-pk
```
Never commit secrets. Service role keys (if ever needed) belong only in server environments.

## Setup
```sh
npm i
npm run dev
```
The dev server runs on port 8080 (or the next free port). The sign-in form is pre-filled with a demo email/password for convenience; remove or change as needed.

## Deploy
- Build: `npm run build` (outputs `dist/`)
- Host on any static provider (Netlify, Vercel, Cloudflare Pages, etc.). Set env vars for `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in your host.

## Admin workflow
- New signups are **not** admins by default. To grant admin:
	- Find the user ID in Supabase Dashboard → Auth → Users
	- Run SQL:
		```sql
		INSERT INTO public.user_roles (user_id, role) VALUES ('<USER_ID>', 'admin');
		```
- `ProtectedRoute` checks `isAdmin` from `AuthContext`; non-admins see Access Denied when hitting protected routes.

## Migrations
- Apply migrations in order from [supabase/migrations](supabase/migrations) using Supabase CLI or SQL editor.
- The migration `20251218123000_remove_auto_admin.sql` removes auto-admin triggers/policies to keep access controlled.
