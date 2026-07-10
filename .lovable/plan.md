
## Overview

Convert the current prototype (fake role switcher, in-memory seed data) into a **live app** on Lovable Cloud with real email/password auth, database persistence, and RLS-enforced role/branch scoping — matching the updated spec.

This is a large build. I'll do it in phases and check in after each major phase so you can steer.

---

## Phase 1 — Enable backend + schema + seed

Enable Lovable Cloud, then create the schema in one migration:

- `organizations` (single row seeded; hidden from UI, present for future multi-tenancy)
- `branches` (1 Main + 4 Daughter, parent_branch_id FK)
- `contacts` (personal info, home_branch_id, contact_type[], tags[], linked to auth user via optional user_id)
- `households`, `contact_status_history`
- `event_series`, `events`
- `registrations`, `attendance` (with home_branch_id captured at check-in), `giving`, `serving_assignments`, `care_interactions` (with `sensitive` flag)
- `app_role` enum: `tech_admin`, `main_pastor`, `branch_pastor`, `cell_group_leader`, `youth_leader`, `ops_staff`, `finance_admin`, `member`
- `user_roles` (user_id, role, scope_type, scope_id) — multiple rows per user allowed
- `account_status` enum: `pending`, `active`, `suspended`, `deactivated` — stored on a `profiles` table
- `leadership_requests` (self-registration requests awaiting approval)
- `invitations` (pre-assigned role+scope invites)
- `audit_log` (role/status changes)

`has_role(uid, role)` and `user_in_branch_scope(uid, branch_id)` security-definer functions. Full RLS on every table: contacts/events/attendance/giving scoped by branch via those helpers; youth leader gets cross-branch reads restricted to `'Youth' = ANY(tags)`; care_interactions restricted to pastors; sensitive notes still readable (UI does the confirm-gate) but audit-logged.

GRANTs on every public table per the required pattern.

Seed data in migration: 1 org, 5 branches, ~50 contacts, event series + past instances, attendance, giving, care notes, 2 pending leadership requests. **One seeded Tech Admin** (creates the auth user + profile + user_role via `supabaseAdmin` at first boot through a one-shot server function protected by a setup token, OR directly via SQL using `auth.admin` — I'll use a migration that inserts into `auth.users` with a known email + password so you have a way in on day one). I'll show you the credentials after Phase 1 completes.

## Phase 2 — Auth & account lifecycle

- Remove the fake role switcher and `DemoProvider` entirely.
- `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email` routes.
- Register form: name, email, password, phone, branch dropdown, "I'm a Member/Visitor" vs. "Requesting a leadership role" (role dropdown + optional cell group).
- On signup: create auth user (email verification on), create `profiles` row (status=`pending` if leadership requested, else `active` with `member` role), insert `leadership_requests` row if applicable.
- `/pending` holding screen for pending users.
- `_authenticated` layout gate that reads the real session, redirects to `/login`, redirects pending users to `/pending`.
- Password reset + email verification via Supabase Auth.

## Phase 3 — User Management (Tech Admin + Main Pastor)

- `/admin/users` — all accounts table, filters, row actions (change role/scope, suspend, reactivate, deactivate, resend invite).
- `/admin/requests` — pending leadership requests queue with Approve (scope confirm) / Reject (note).
- `/admin/invite` — invite new leader form, sends email with signup link carrying a signed token that pre-fills role/scope.
- `/admin/audit` — audit log (Tech Admin only).
- "View as" for Tech Admin with persistent banner + one-click exit. Enforced server-side by a session claim, not just UI hide.
- Server-side authorization on every mutation (server functions with `requireSupabaseAuth` + `has_role` checks); RLS is the second line of defense.

## Phase 4 — Rewire existing feature screens to live data

Dashboard, Contacts, Contact profile, Events, Event detail, Check-in, Giving, Care, Reports — all currently read from `src/lib/seed.ts`. Convert each to server functions + TanStack Query, driven by the authenticated user's real role/scope. Kiosk check-in keeps its mobile-first layout; Youth Meeting variant keeps the home-branch selector. Care notes keep sensitive confirm-to-view. Branch chips stay everywhere data is scoped.

Delete `src/lib/seed.ts` and `src/lib/demo-context.tsx` at the end of this phase.

## Phase 5 — Polish & verify

- Head metadata per route.
- Run through each role end-to-end via Playwright (login as tech admin → invite branch pastor → approve leadership request → check-in a Youth attendee → view giving rollup).
- Security scan.

---

## Technical notes

- Stack unchanged: TanStack Start + Supabase (Lovable Cloud). Server functions for all mutations; loaders where safe.
- `supabaseAdmin` only inside `.server.ts` files, called from privileged server functions gated by `has_role(uid, 'tech_admin')` etc.
- Email delivery uses Supabase Auth's built-in emails for verify/reset. Leadership invites and approval notifications use a small server function calling the Resend API via the AI Gateway pattern (or Supabase's `send_email` if simpler) — I'll pick the simplest path that works out of the box on Cloud.
- Multi-tenancy stays schema-only: every scoped table has `organization_id` with a default pointing at the seeded org; no UI exposes it.

---

## What I need from you before starting

1. **Go/no-go on the phased plan above** — I'll implement Phase 1 fully, share the seeded Tech Admin credentials, then continue.
2. **Email for the seeded Tech Admin** (I'll set a temporary password you rotate on first login). If you don't specify, I'll use `admin@gracenetwork.test` / `ChangeMe!2026`.

This is a multi-turn build. I won't try to cram all 5 phases into one response.
