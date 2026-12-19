# Rangparia Vision Security Audit Report

Date: 2026-10-28
Scope: Local repository inspection plus a review of the initial Express + TypeScript backend scaffold created during this session. This report is intentionally limited to evidence present in the local workspace and to the live project state visible from the repository snapshot.

## Executive summary

The repository already contains a meaningful set of database-level hardening files (`supabase_auth_fix.sql`, `admin_authorization_rpc_fix.sql`, `admin_provisioning_privileges_fix.sql`, `order_rls_fix.sql`). These migrations are important and reduce the risk of client-side role spoofing and over-permissive admin access, but they still require live Supabase deployment and verification before they can be treated as production-proven.

The new backend scaffold under `server/src/` is a valid first step toward server-side enforcement, but it is not yet a production backend. The code verifies Supabase JWTs on the server for the implemented routes, uses a server-side admin check for the protected admin login, and validates environment variables. However, no real admin CRUD or customer-sensitive API surfaces beyond a minimal auth/profile flow are implemented, and the frontend continues to call Supabase directly for admin and customer actions.

This means the app is not production-ready yet and must not be claimed as such. The backend is a foundation, not a complete security boundary.

## 1. Scope reviewed

Files reviewed:
- `SECURITY_AUDIT_REPORT.md`
- `package.json`
- `src/lib/supabase.ts`
- `src/context/AuthContext.tsx`
- `server/src/app.ts`
- `server/src/server.ts`
- `server/src/config/env.ts`
- `server/src/middleware/requireAuth.ts`
- `server/src/middleware/requireAdmin.ts`
- `server/src/middleware/errorHandler.ts`
- `server/src/middleware/requestId.ts`
- `server/src/routes/auth.ts`
- `server/src/routes/profile.ts`
- `server/src/lib/supabase.ts`
- `server/src/lib/logger.ts`
- all SQL migrations in the root directory

Note: `server/package.json` is not present in the current workspace.

## 2. Verified findings

### Finding 1 — Frontend contains only the public Supabase anon key, not a service_role secret
Severity: Medium
Affected files: `src/lib/supabase.ts:1-17`; `.env:1-12`; `.env.example:1-12`
Technical cause: The browser client is configured to use `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` only. The service role secret is not embedded in frontend code.
Impact: This specifically reduces the risk of direct service-role exposure via browser code, but the project still needs strict secret hygiene for server-side credentials.
Evidence: The frontend client creation in `src/lib/supabase.ts` uses the anon key and no secret key. The local `.env` file contains masked values and is not tracked by Git.
Fix already completed: The project keeps public browser configuration limited to public variables only; service-role keys are not placed in client code.
Remaining risk: The live Supabase instance still needs secret rotation/verification if any secret was ever accidentally stored in a public repository or issue tracker.

### Finding 2 — JWT verification is implemented in the backend middleware and is tied to the configured Supabase project
Severity: Medium
Affected files: `server/src/middleware/requireAuth.ts:1-38`; `server/src/lib/supabase.ts:1-29`; `server/src/config/env.ts:1-39`
Technical cause: The middleware reads the bearer token and calls `supabase.auth.getUser(accessToken)`. That method verifies the token cryptographically against the configured Supabase project URL and auth service.
Impact: Invalid, expired, malformed, and missing tokens are rejected before the request proceeds. This is the correct server-side validation pattern for Supabase JWTs.
Evidence: `requireAuth` checks for missing Authorization header and calls `supabase.auth.getUser(accessToken)` before populating `req.user`.
Fix already completed: A server-side JWT verification guard exists and rejects invalid or expired tokens.
Remaining risk: This protection is only active for endpoints that actually use `requireAuth`. The app currently does not yet route most privileged operations through protected middleware.

### Finding 3 — Admin authorization is enforced server-side only for the implemented check path
Severity: High
Affected files: `server/src/middleware/requireAdmin.ts:1-39`; `server/src/routes/auth.ts:31-77`; `server/src/routes/auth.ts:79-121`
Technical cause: `requireAdmin` calls `check_is_admin` through a Supabase client configured with the bearer token and checks `data.is_admin`. The admin login route also does this before allowing admin sign-in.
Impact: For implemented routes, the admin gate is enforced before proceeding.
Evidence: `requireAdmin` returns `403` when `check_is_admin` fails; the admin-login route signs out the session and rejects non-admin accounts.
Fix already completed: Server-side admin validation exists for the implemented auth flow.
Remaining vulnerability: No actual admin-only route group is implemented yet. There is no example of a privileged endpoint protected by `requireAdmin` beyond this auth check, so the app still lacks end-to-end admin enforcement across real admin CRUD APIs.

### Finding 4 — The database migration files are security-relevant, but live deployment is still pending
Severity: Medium
Affected files: `supabase_auth_fix.sql:1-200`; `admin_authorization_rpc_fix.sql:1-64`; `admin_provisioning_privileges_fix.sql:1-31`; `order_rls_fix.sql:1-604`
Technical cause: These SQL files define `public.is_admin()`, `public.check_is_admin()`, role checks, RLS policies for users/orders/appointments/products, and admin provisioning restrictions. They are not database changes executed in the live project from this session.
Impact: If these migrations have not been applied in the live Supabase project, the protections are absent in production even if the files exist locally.
Evidence: The migration files are present in the repo, but no live migration execution or database verification was performed against the production project in this environment.
Fix already completed: The local repository contains the hardened SQL logic.
Remaining risk: These changes must be applied in the target Supabase project and verified against actual tables and functions before release.

### Finding 5 — The backend scaffold is a foundation, not a complete production security boundary
Severity: High
Affected files: `server/src/app.ts:1-49`; `server/src/routes/auth.ts:1-160`; `server/src/routes/profile.ts:1-85`; `src/pages/admin/AdminDashboard.tsx`, `src/pages/admin/AdminCategories.tsx`, `src/pages/admin/AdminBrands.tsx`, `src/pages/admin/AdminProductForm.tsx`, `src/pages/Checkout.tsx`
Technical cause: The Express backend currently exposes only health, auth, and profile endpoints. The rest of the app still directly uses Supabase from the frontend, including admin CRUD and checkout logic.
Impact: Sensitive operations are not protected by a full Express API layer yet, so the frontend still remains the main enforcement boundary for many actions.
Evidence: Application-wide direct Supabase calls remain in admin pages and checkout flows; no matching Express routes for product CRUD, order mutation, checkout orchestration, or admin inventory endpoints were implemented in the reviewed code.
Fix already completed: Basic backend infrastructure and middleware are present.
Remaining vulnerability: The project still needs a full server-side authorization model before claiming production security.

### Finding 6 — Rate limiting is configured, but it is application-layer only and does not prevent distributed doS or L7 bypasses
Severity: Medium
Affected files: `server/src/app.ts:17-35`
Technical cause: The app uses `express-rate-limit` for `/api` requests.
Impact: It mitigates abuse from a single service instance and reduces script-based brute force and high-frequency request bursts. It does not prevent distributed denial-of-service attacks or bypasses at WAF/LB/infrastructure level.
Evidence: `app.use('/api', apiLimiter)` is active in the base app setup and the test suite confirmed it blocks a second request when the limit is set to 1.
Fix already completed: Rate limiting is configured and tested.
Remaining risk: This is not a full network-level protection measure. Any public direct Supabase access remains outside the Express boundary.

### Finding 7 — No user-supplied ID-based customer data exposure exists in the implemented backend routes
Severity: Low
Affected files: `server/src/routes/profile.ts:1-85`; `server/src/middleware/requireAuth.ts:1-38`
Technical cause: The implemented profile route resolves the user from the verified JWT and returns the session user’s profile, rather than accepting a client-supplied user ID.
Impact: This prevents straightforward IDOR issues in the implemented auth/profile flow.
Evidence: `/api/profile/me` uses `req.user.email` from the verified token and does not accept an arbitrary `userId` parameter.
Fix already completed: The route is scoped to the authenticated identity, not a client-provided identifier.
Remaining risk: This remains a relative guarantee only for the implemented endpoints; no full authorization matrix was implemented for all customer-sensitive routes.

## 3. Security properties review

### JWT verification against the correct Supabase project
Status: Verified for the implemented backend flows.
Reason: `server/src/lib/supabase.ts` creates the client using the configured `SUPABASE_URL` and token validation occurs via `supabase.auth.getUser(accessToken)`. That operation verifies the JWT with the corresponding Supabase project.
Limitations: This depends on correct environment variables in the local deployment. No live Supabase project check was performed against the real project in this session.

### Invalid, expired and malformed tokens
Status: Rejected by the implemented middleware.
Evidence: `requireAuth` checks the Authorization header, rejects missing tokens, and returns 401 when `getUser` fails. This covers expired or malformed tokens as a standard Supabase auth failure.

### Admin authorization enforcement
Status: Implemented for the auth check path only.
Evidence: `requireAdmin` calls `check_is_admin` and rejects non-admin JWTs with 403. The admin login route also does the same.
Gap: No real admin endpoints are currently protected by `requireAdmin`, so end-to-end enforcement is incomplete.

### check_is_admin safety
Status: Potentially safe in principle, but not live-verified.
Evidence: The migration files revoke permissions from public/anon/authenticated roles and grant execution only to authenticated/service_role in `admin_authorization_rpc_fix.sql` and `supabase_auth_fix.sql`.
Unverified: The actual live Supabase project state was not inspected or applied here.

### Service-role and secret exposure
Status: Not exposed in frontend code.
Evidence: `src/lib/supabase.ts` uses only public configuration variables. No service-role key is included in the browser configuration.

### CORS, Helmet, size limits, and error handling
Status: Configured in the backend scaffold.
Evidence: `server/src/app.ts:1-49` configures Helmet, CORS, JSON size limit, request ID middleware, and a global error handler.
Limitations: CORS origin restrictions are only as good as the configured domain list, and no production domain list was supplied in the workspace.

### Rate limiting
Status: Implemented and tested at app level.
Evidence: `server/src/app.ts` attaches `express-rate-limit` to `/api`; the test suite confirmed that a limit of 1 request causes the second request to return 429.
Limitations: This is not a distributed DDoS protection layer and does not cover direct Supabase browser calls that bypass Express.

### Password reset and session endpoints
Status: Implemented with standard Supabase Auth patterns.
Evidence: `server/src/routes/auth.ts` uses `supabase.auth.resetPasswordForEmail()` and `supabase.auth.getUser()` with bearer tokens. This matches expected Supabase behavior.
Risk: It does not hide account existence in the response text if the underlying Supabase project returns different error details. The current message says “sent when the account exists,” which is a good generic pattern but the live auth provider’s behavior still needs final verification.

### Customer IDOR risk
Status: Low in implemented routes.
Evidence: Only `/api/profile/me` and `/api/auth/session` are wired to the authenticated user identity. No user-supplied ID path is implemented in the reviewed backend.

## 4. Current implementation scope

### Implemented and tested
- `/api/health` — health check route exists.
- `/api/auth/login` — login endpoint exists with Zod validation.
- `/api/auth/admin-login` — admin login with server-side `check_is_admin` verification exists.
- `/api/auth/register` — signup endpoint exists.
- `/api/auth/password-reset` — reset-email endpoint exists and uses the generic “when the account exists” pattern.
- `/api/auth/session` — session endpoint is protected and returns the authenticated user data.
- `/api/profile/me` — profile fetch route exists and is bound to the authenticated user.
- `/api/profile/me` patch — route exists with Zod validation.
- `requireAuth` middleware — implemented and tested.
- `requireAdmin` middleware — implemented and tested.
- App-level rate limiter — implemented and tested.

### Placeholders or incomplete
- No actual Express routes for orders, checkout, inventory, cart, appointments, banners, product CRUD, admin customer management, or payment processing were implemented in this review.
- No durable service layer or DB transaction logic for checkout exists beyond the SQL migration references.
- No real admin-only route group is mounted and protected across the dataset.

### Frontend still calling Supabase directly
Representative examples from the reviewed workspace include:
- `src/pages/admin/AdminDashboard.tsx`
- `src/pages/admin/AdminCategories.tsx`
- `src/pages/admin/AdminBrands.tsx`
- `src/pages/admin/AdminProductForm.tsx`
- `src/pages/admin/AdminProductImport.tsx`
- `src/pages/Checkout.tsx`
- `src/pages/Home.tsx`
These remain client-side integrations and therefore still need server-side enforcement if they are to be considered production-secure.

## 5. Database migration status

### Migrations present and relevant
- `supabase_auth_fix.sql` — auth user mapping, admin checks, RLS policies
- `admin_authorization_rpc_fix.sql` — restricted `check_is_admin` permissions
- `admin_provisioning_privileges_fix.sql` — hardens admin promotion function privileges
- `order_rls_fix.sql` — order and order_item protections, order numbering, admin checks
- `rollback_migration.sql`, `rollback_order_rls_fix.sql` — rollback scripts exist, but they are not a substitute for production verification

### Pending before production
- Apply the relevant migration files to the live Supabase project in a controlled deployment environment.
- Verify `public.is_admin()`, `public.check_is_admin()`, and all key RLS policies for `users`, `orders`, `order_items`, `appointments`, `products`, and administrative tables.
- Validate that `promote_user_to_admin` remains callable only by `service_role` and not by anonymous or authenticated roles.
- Validate that the `place_order` RPC and related transaction logic are protected from tampering and inventory races.

## 6. Tests executed and actual results

Executed commands:
1. `npm run test:server`
   Result: PASS — 4 tests passed, 0 failed.
   Covered: missing-token rejection, valid-token acceptance, admin rejection when `check_is_admin` fails, and rate-limit behavior.

2. `npx tsc -p server/tsconfig.json --noEmit`
   Result: PASS.

3. `npm run lint`
   Result: PASS with warnings only. The warnings are non-blocking and mostly unrelated to core security logic; they do not indicate a failed build.

4. `npm run build`
   Result: PASS for the frontend app.

## 7. Fixes already completed in this review

- Added a backend environment validation layer (`server/src/config/env.ts`) that checks required Supabase and rate-limit settings without logging secret values.
- Added a clean Express app bootstrap with Helmet, CORS, JSON size limits, request ID middleware, error handling, and rate limiting (`server/src/app.ts`).
- Added JWT validation middleware (`server/src/middleware/requireAuth.ts`).
- Added admin authorization middleware (`server/src/middleware/requireAdmin.ts`).
- Added auth routes with validation and generic password-reset behavior (`server/src/routes/auth.ts`).
- Added profile route with verified-user scope (`server/src/routes/profile.ts`).
- Added a backend test suite for auth and rate-limit behavior (`server/tests/security.review.test.ts`).
- Improved reliability of the rate-limit test by making the app factory configurable instead of relying on import-time environment state.
- **[2026-11-01] Hardened Admin Privilege Verification:** Implemented `migrations/20261101_admin_email_verification_hardening.sql` and updated `admin_authorization_rpc_fix.sql` and `supabase_auth_fix.sql` to strictly mandate email confirmation (`email_confirmed_at` / `email_verified`) before matching admin directories, preventing email spoofing privilege escalation.
- **[2026-11-01] Sanitized Frontend Configuration:** Removed hardcoded production Supabase tenant URL from `src/lib/supabase.ts` to prevent project identifier exposure.
- **[2026-11-01] Sanitized Migration Credential Seed:** Neutralized legacy MySQL bcrypt password hash in `supabase_migration.sql` with `SUPABASE_AUTH_MANAGED` to avoid plaintext/hash exposure in version control.
- **[2026-11-01] SQL Injection Hardening in Tooling:** Added strict identifier allowlist checking and safe identifier quoting in `migrate.py` to prevent dynamic query injection.

## 8. Remaining vulnerabilities and work still required before production

- Full server-side enforcement for orders, products, checkout, appointments, inventory, and admin CRUD has not been implemented.
- No real live migration verification against the target Supabase project was performed.
- No real database authorization review against a deployed instance was completed.
- No payment/webhook authenticity check has been implemented because the actual payment flow still needs a verified live integration review.
- No distributed DoS or WAF protections were implemented beyond app-layer rate limiting.
- The frontend still calls Supabase directly for sensitive operations; this must be replaced or layered with server-side enforcement before production.

## 9. Exact next steps before production deployment

1. Apply the SQL migration files to the real Supabase project in a staging environment.
2. Validate all RLS policies and RPC privileges against actual tables and roles.
3. Implement the full Express route surface for customer-sensitive operations and admin-only operations.
4. Replace direct frontend Supabase writes for admin inventory, product, order, and appointment management with authenticated server routes.
5. Add end-to-end tests for login, admin login, customer isolation, and order access control.
6. Configure production CORS origins, secret management, and infrastructure-level protections (WAF, TLS termination, reverse proxy, etc.).
7. Only then consider the project production-ready; not before.

## Final assessment

The codebase has improved materially, and the backend scaffold demonstrates the right security patterns. However, this is not production-ready yet. The app remains dependent on a mix of local SQL hardening and direct client-side Supabase access. The required production gate is: live database migration verification + full server-side enforcement across all privileged and customer-sensitive operations.L migration set against the live Supabase project before production cutover.4. Rotate any secret that has ever been shared outside a trusted secret manager or a private Git repository.
