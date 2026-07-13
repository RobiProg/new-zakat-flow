ZakatFlow — Project Analysis Report

 Project: ZakatFlow — Transparent Zakat Allocation System
 Version: 2.0 (Major Refactor)
 Stack: MERN (React 19 + Vite, Node + Express 5, MongoDB + Mongoose 9, JWT)
 Status of codebase: Functional Personal Zakat Calculator / Distribution Tracker. Roughly 30–35% of the SRS is
 implemented. Full architecture & refactor roadmap is fully specified in .ai/.

 ---
 1. Current Architecture Summary

 What the code actually is

 A feature-based modular MERN application organized around four business domains:

 React SPA  ──(REST /api/*, JWT)──▶  Express 5  ──(Mongoose 9)──▶  MongoDB

 - Backend lives in server/ and follows a modules-by-domain layout: auth/, settings/, zakat/, payments/. Each
 module owns its own model, controller, routes, and (where extracted) service.
 - Frontend is a single-page React 19 app under frontend/src/, organized into:
   - pages/ (route-level views)
   - components/{common,dashboard,layout,ui}/ (shared components)
   - context/AuthContext (JWT auth state)
   - hooks/useAuditData (shared data hook for the dashboard)
   - lib/{api,asnaf,utils} (axios client, Asnaf enum, class-name helper)
 - Theme system is a custom Tailwind v4 token set ("Relate" theme) defined in index.css, with custom brand colors
 (royal-signal, lavender-wash, etc.) and Inter/Roboto Mono typography.
 - No real layering for repositories or business services; most "services" are thin helpers and the real business
 logic (e.g., Zakat math, settings sync) sits in service modules but is invoked directly from controllers.

 What .ai/ declares as the target architecture

 - Strict Controller → Service → Repository → Model pipeline.
 - One module per business capability (beneficiary, donation, allocation, ledger, eligibility, verification, audit,
  dashboard, settings).
 - Centralized validation, error envelope {success, message, errors[]}, audit logging for every important action,
 immutable ledger.

 Gap

 The implemented architecture is closer to the .ai/architecture.md target than the legacy docs suggest, but it
 still doesn't yet implement the beneficiary-centric domain model the SRS requires. The current system is
 "calculation + personal payment log" — the SRS is "organization-managed Zakat distribution."

 ---
 2. Existing Modules

 Backend (server/modules/)

 ┌──────────┬───────────────────────────────────┬────────────────────────────────┬─────────────────────────────┐
 │  Module  │               Files               │            Purpose             │            Notes            │
 ├──────────┼───────────────────────────────────┼────────────────────────────────┼─────────────────────────────┤
 │          │ auth.model.js,                    │ Registration, login, /me.      │                             │
 │ auth     │ auth.controller.js,               │ Token generation lives in      │ Role enum: user/admin.      │
 │          │ auth.routes.js, auth.service.js   │ auth.service.js (just JWT      │                             │
 │          │                                   │ signing).                      │                             │
 ├──────────┼───────────────────────────────────┼────────────────────────────────┼─────────────────────────────┤
 │          │ settings.model.js,                │ Gold/Silver prices, Nisab      │                             │
 │ settings │ settings.controller.js,           │ weights, admin override, live  │ Singleton-style collection. │
 │          │ settings.routes.js,               │ sync from gold-api.com +       │                             │
 │          │ settings.service.js               │ open.er-api.com (BDT).         │                             │
 ├──────────┼───────────────────────────────────┼────────────────────────────────┼─────────────────────────────┤
 │          │ zakat.model.js,                   │ Public calculator (no save),   │ Math implemented as         │
 │ zakat    │ zakat.controller.js,              │ save calculation to history,   │ calculateZakatRaw() in      │
 │          │ zakat.routes.js, zakat.service.js │ list/get history.              │ service.                    │
 ├──────────┼───────────────────────────────────┼────────────────────────────────┼─────────────────────────────┤
 │          │ payments.model.js,                │ Log a Zakat payment against a  │ Uses 8 Quranic Asnaf enum.  │
 │ payments │ payments.controller.js,           │ calculation, list user's       │ No service.js (logic inline │
 │          │ payments.routes.js                │ payments.                      │  in controller).            │
 └──────────┴───────────────────────────────────┴────────────────────────────────┴─────────────────────────────┘

 Cross-cutting (server/)

 - config/db.js — Mongoose connection.
 - middleware/auth.middleware.js — protect (JWT decode + user load) and adminOnly (role gate).
 - middleware/error.middleware.js — Generic error + 404 handler.
 - app.js — Express bootstrap; mounts /api/{auth,settings,zakat,payments}.
 - server.js — Listener; awaits DB before binding.
 - test-integration.js — Single end-to-end integration script using assert + fetch.

 Frontend (frontend/src/)

 Area: App / routing
 Files: App.jsx, main.jsx, index.css
 Purpose: Routes public + dashboard. Wraps AuthProvider. Agentation in dev.
 ────────────────────────────────────────
 Area: Layout
 Files: components/layout/Navbar.jsx, Footer.jsx
 Purpose: Top marketing nav + global footer.
 ────────────────────────────────────────
 Area: Common / guards
 Files: components/common/ProtectedRoute.jsx, AdminGuard.jsx
 Purpose: Auth + role gating.
 ────────────────────────────────────────
 Area: Dashboard shell
 Files: components/dashboard/DashboardLayout.jsx, Sidebar.jsx, Topbar.jsx, MobileSidebarTrigger.jsx,
 PageHeader.jsx,
   navItems.js
 Purpose: Persistent sidebar shell + mobile Sheet drawer; topbar hosts Log Distribution.
 ────────────────────────────────────────
 Area: Dashboard dialogs
 Files: components/dashboard/CalcDetailsDialog.jsx, LogDistributionDialog.jsx
 Purpose: Reused by Overview/History; opens a payment log form.
 ────────────────────────────────────────
 Area: UI primitives
 Files: components/ui/{button,card,dialog,input,label,progress,select,sheet,table,tabs}.jsx
 Purpose: shadcn-style primitives built on @base-ui/react.
 ────────────────────────────────────────
 Area: Context / hooks / lib
 Files: context/AuthContext.jsx, hooks/useAuditData.js, lib/{api.js,asnaf.js,utils.js}
 Purpose: JWT state; shared fetch hook for dashboard; Axios client with 401 interceptor; Asnaf enum + label helper;

   cn() helper.
 ────────────────────────────────────────
 Area: Pages
 Files: pages/Home.jsx, Login.jsx, Register.jsx, AdminSettings.jsx,
   pages/dashboard/{Overview,History,Distributions}.jsx
 Purpose: Public + protected screens.

 ---
 3. Existing Database Models (Mongoose)

 ┌────────────────────┬─────────────────────────────────────────────────────────────────────┬──────────────────┐
 │     Collection     │                               Fields                                │     Purpose      │
 ├────────────────────┼─────────────────────────────────────────────────────────────────────┼──────────────────┤
 │                    │                                                                     │ Authentication   │
 │ users (User)       │ name, email (unique, lowercase), password (bcrypt), role ∈ {user,   │ identity. Has    │
 │                    │ admin}, timestamps                                                  │ matchPassword()  │
 │                    │                                                                     │ instance method. │
 ├────────────────────┼─────────────────────────────────────────────────────────────────────┼──────────────────┤
 │ settings           │ goldPricePerGram, silverPricePerGram, nisabGoldGrams=87.48,         │ Singleton for    │
 │ (Settings)         │ nisabSilverGrams=612.36, updatedBy→User, timestamps                 │ market prices +  │
 │                    │                                                                     │ Nisab weights.   │
 ├────────────────────┼─────────────────────────────────────────────────────────────────────┼──────────────────┤
 │                    │ userId→User (nullable), calculationDate,                            │ Per-user Zakat   │
 │ calculations       │ assets{cash,gold,silver,investments,receivables,businessAssets},    │ obligation       │
 │ (ZakatCalculation) │ liabilities{debts,bills}, netWealth, nisabThreshold, nisabMetalUsed │ snapshots.       │
 │                    │  ∈ {gold,silver}, zakatDue, isEligible, timestamps                  │                  │
 ├────────────────────┼─────────────────────────────────────────────────────────────────────┼──────────────────┤
 │                    │ userId→User, calculationId→ZakatCalculation (nullable), amount > 0, │ User-logged      │
 │ payments           │  paymentDate, category ∈ {poor, needy, administrators,              │ charity          │
 │ (ZakatPayment)     │ reconciliation, slaves, debtors, cause-of-allah, wayfarer},         │ distributions.   │
 │                    │ recipientDetails, notes, timestamps                                 │                  │
 └────────────────────┴─────────────────────────────────────────────────────────────────────┴──────────────────┘

 Missing collections per SRS: beneficiaries, donations, allocations, ledger, audit_logs. Optional future:
 notifications, documents, reports, eligibility_snapshots.

 Index observations: users.email is unique (indexed implicitly). No other explicit indexes — nid, phone, status,
 eligibilityScore indexes called out by coding rules are absent because the underlying collections don't exist yet.

 ---
 4. Existing Routes

 Mounted under /api

 ┌────────┬────────────────────────┬─────────────────┬─────────────────────────────────────────────────────────┐
 │ Method │          Path          │      Auth       │                    Handler location                     │
 ├────────┼────────────────────────┼─────────────────┼─────────────────────────────────────────────────────────┤
 │ GET    │ /                      │ public          │ inline in app.js — health check                         │
 ├────────┼────────────────────────┼─────────────────┼─────────────────────────────────────────────────────────┤
 │ POST   │ /api/auth/register     │ public          │ auth.controller.registerUser                            │
 ├────────┼────────────────────────┼─────────────────┼─────────────────────────────────────────────────────────┤
 │ POST   │ /api/auth/login        │ public          │ auth.controller.loginUser                               │
 ├────────┼────────────────────────┼─────────────────┼─────────────────────────────────────────────────────────┤
 │ GET    │ /api/auth/me           │ private         │ auth.controller.getUserProfile                          │
 ├────────┼────────────────────────┼─────────────────┼─────────────────────────────────────────────────────────┤
 │ GET    │ /api/settings          │ public          │ settings.controller.getSettings                         │
 ├────────┼────────────────────────┼─────────────────┼─────────────────────────────────────────────────────────┤
 │ PUT    │ /api/settings          │ admin           │ settings.controller.putSettings                         │
 ├────────┼────────────────────────┼─────────────────┼─────────────────────────────────────────────────────────┤
 │ POST   │ /api/settings/sync     │ admin           │ settings.controller.syncSettings (gold-api.com +        │
 │        │                        │                 │ open.er-api.com, BDT)                                   │
 ├────────┼────────────────────────┼─────────────────┼─────────────────────────────────────────────────────────┤
 │ POST   │ /api/zakat/calculate   │ public          │ zakat.controller.calculateZakat (in-memory only)        │
 ├────────┼────────────────────────┼─────────────────┼─────────────────────────────────────────────────────────┤
 │ POST   │ /api/zakat/history     │ private         │ zakat.controller.saveZakatCalculation                   │
 ├────────┼────────────────────────┼─────────────────┼─────────────────────────────────────────────────────────┤
 │ GET    │ /api/zakat/history     │ private         │ zakat.controller.getZakatHistory                        │
 ├────────┼────────────────────────┼─────────────────┼─────────────────────────────────────────────────────────┤
 │ GET    │ /api/zakat/history/:id │ private (owner  │ zakat.controller.getZakatCalculationById                │
 │        │                        │ or admin)       │                                                         │
 ├────────┼────────────────────────┼─────────────────┼─────────────────────────────────────────────────────────┤
 │ POST   │ /api/payments          │ private         │ payments.controller.logPayment                          │
 ├────────┼────────────────────────┼─────────────────┼─────────────────────────────────────────────────────────┤
 │ GET    │ /api/payments          │ private         │ payments.controller.getPayments                         │
 └────────┴────────────────────────┴─────────────────┴─────────────────────────────────────────────────────────┘

 Frontend routes (React Router v7)

 - / — Home (calculator + save)
 - /login, /register — auth
 - /dashboard — Overview (3 cards + Asnaf breakdown)
 - /dashboard/history — History table with per-row CalcDetailsDialog
 - /dashboard/distributions — Distributions table
 - /admin/dashboard — AdminSettings (price sync + override), wrapped in <AdminGuard> inside the same dashboard
 shell

 Vite dev server proxies /api → http://127.0.0.1:5000.

 ---
 5. Existing Frontend Pages

 Route: /
 Page: Home.jsx
 What it does: Hero (with "Backed by Y Combinator" badge — branding artifact), live metal price banner, full
   wealth/liabilities calculator form, live preview pane with progress to Nisab, optional Save Audit (auth only).
   Debounced recalculation every 400ms.
 ────────────────────────────────────────
 Route: /login
 Page: Login.jsx
 What it does: Email/password form; on success routes to /admin/dashboard if role===admin else /dashboard.
 ────────────────────────────────────────
 Route: /register
 Page: Register.jsx
 What it does: Name/email/password; same routing rule.
 ────────────────────────────────────────
 Route: /admin/dashboard
 Page: AdminSettings.jsx
 What it does: Edit gold/silver prices, plus "Sync Live Prices" button hitting /api/settings/sync.
 ────────────────────────────────────────
 Route: /dashboard
 Page: pages/dashboard/Overview.jsx
 What it does: 3 metric cards (Obligation Snapshot, Total Purified, Remaining Balance) + Asnaf Allocations bar
 list.
   Reuses useAuditData() and CalcDetailsDialog.
 ────────────────────────────────────────
 Route: /dashboard/history
 Page: pages/dashboard/History.jsx
 What it does: Table of past calculations; "View" opens CalcDetailsDialog (refetches by id).
 ────────────────────────────────────────
 Route: /dashboard/distributions
 Page: pages/dashboard/Distributions.jsx
 What it does: Table of logged payments; "Log Distribution" button is in the global Topbar (LogDistributionDialog).

 Reusable dashboard pieces in place: DashboardLayout (sidebar + topbar + Sheet drawer),
 Sidebar/MobileSidebarTrigger/navItems, Topbar, PageHeader, CalcDetailsDialog, LogDistributionDialog,
 useAuditData() (single source of truth for Overview/History/Distributions), AuthContext, axios client.

 Theme: Custom Tailwind v4 theme "Relate" defined in index.css. Uses snow-canvas, lavender-wash, midnight-ink,
 royal-signal, mint-win, coral-lost, amber-pending, azure-focus, etc. Inter (sans) + Roboto Mono (mono). No dark
 mode is actually wired in despite tokens existing.

 ---
 6. Technical Debt

 High

 1. Domain model mismatch. The system models User → Calculation → Payment. The SRS models Beneficiary →
 Verification → Allocation with User (Donor/Admin/Officer) → Donation → Ledger. The "payment" concept is misnamed —
  it is really a self-reported charity outflow, not an organizational allocation against an approved beneficiary.
 2. No real role system. role ∈ {user, admin}. SRS requires Admin, FieldOfficer, Donor, Beneficiary. Middleware
 only knows about admin.
 3. No duplicate detection, eligibility engine, real ledger, or audit logs — four major SRS pillars missing.
 4. Self-registered admin role. auth.controller.registerUser accepts an arbitrary role from the body and trusts it
 (role && ['user', 'admin'].includes(role) ? role : 'user'). Anyone can register as admin.
 5. Branding artifact. Home.jsx hero still says "Backed by Y Combinator." Reads as left-over copy from a template.
 6. Inconsistent module shape. auth and settings have service.js; payments does not. The "service" in zakat is
 really a pure helper function, while settings mixes business logic and external API orchestration in one service.
 No repositories anywhere.
 7. No centralized response envelope. error.middleware emits {message, stack}; success endpoints return raw
 objects. .ai/coding_rules.md mandates {success, message, data} / {success, message, errors[]}.
 8. No request validation layer. All input checks are scattered across controllers (if (!email) ...), and there is
 no shared validation module as required by the architecture.
 9. No audit logging. Important actions (login, settings change, payment log) emit nothing.

 Medium

 10. Weak controller ↔ service separation. Several endpoints perform validation + business logic + persistence
 inline in controllers (e.g., payments.controller.logPayment).
 11. Calculations never expire. No concept of a calculation's "settled" state; useAuditData always treats
 history[0] as the active obligation, which is meaningless in a multi-year system.
 12. useAuditData mixes "active calculation" semantics. It defines "active" as history[0] — first item in sorted
 history — which conflates "most recent" with "currently binding obligation."
 13. Frontend imports use mixed path styles. lib/api is imported as both '../lib/api' and '@/lib/api' (e.g.,
 Home.jsx uses relative paths, while dashboard pages use @/).
 14. Logout from sidebar and Navbar use different navigation patterns. Sidebar → navigate('/'), Navbar →
 navigate('/'); identical, but the duplication exists in two places.
 15. Topbar always passes history to LogDistributionDialog, even on pages where the user has no calculations. This
 causes the "Linked Audit Reference" picker to render an empty list silently.
 16. JWT secret fallback. auth.middleware.js and auth.service.js both fall back to
 'zakat_flow_secret_key_2026_local_dev' if JWT_SECRET is missing — should hard-fail in production.
 17. .env file is checked into the working tree with a real Atlas URI and credentials visible in plaintext
 (server/.env). The repo has no .env listed in .gitignore for server/.
 18. Agentation is hard-rendered in App.jsx under process.env.NODE_ENV === "development" — fine, but worth noting
 because it forces a dev dependency into the bundle if the env var is misconfigured.
 19. Test coverage is one integration script with assert + fetch. No unit tests, no per-module tests, no authz
 tests, no validation tests.
 20. Dashboard layout mixes mobile drawer logic inline in DashboardLayout.jsx (NavGroupMobile is defined in the
 same file as the layout). This is acceptable but a future refactor target.

 Low

 21. Naming: payments module refers to "Zakat distribution" semantics; could be distributions (the SRS calls them
 allocations).
 22. Magic strings in AuthContext: 'auth-logout' event name and the user?.role === 'admin' check are stringly
 typed.
 23. Theme dark-mode tokens exist but no toggle. Dead config.
 24. SRS mentions FR-009 ledger balance but the existing ZakatPayment has no balance field — it just stores amount
 + cumulative derivation happens in useAuditData.
 25. docs/refactor/ and docs/api/ and docs/diagram/ are empty — they're intended for documentation artifacts but
 contain nothing.

 ---
 7. SRS Gap Analysis

 Cross-referencing .ai/srs.md and docs/legacy/refactor-plan.md against what is actually built:

 SRS ID: FR-001
 Title: Authentication (register/login/logout/JWT)
 Required Status: Critical
 Actual Status: Implemented (but role is user-defined at register; logout not implemented server-side beyond
   client-side removeItem)
 Gap: Self-service admin registration; missing explicit logout endpoint.
 ────────────────────────────────────────
 SRS ID: FR-002
 Title: RBAC (4 roles)
 Required Status: Critical
 Actual Status: Partial — only user/admin enforced
 Gap: Add FieldOfficer, Donor, Beneficiary. Middleware must accept multiple roles.
 ────────────────────────────────────────
 SRS ID: FR-003
 Title: Beneficiary Registration
 Required Status: Critical
 Actual Status: Missing
 Gap: Need Beneficiary model, CRUD, duplicate detection on save.
 ────────────────────────────────────────
 SRS ID: FR-004
 Title: Beneficiary Verification (Pending → Verified → Approved/Rejected)
 Required Status: Critical
 Actual Status: Missing
 Gap: New verification workflow + status history.
 ────────────────────────────────────────
 SRS ID: FR-005
 Title: Eligibility Scoring (weighted, Low/Med/High)
 Required Status: Critical
 Actual Status: Missing
 Gap: Need scoring service with configurable weights.
 ────────────────────────────────────────
 SRS ID: FR-006
 Title: Donation Management
 Required Status: Critical
 Actual Status: Missing
 Gap: The "payment" record is a self-reported charity outflow, not an organizational donation. Need Donation model
   with paymentMethod, transactionId, etc.
 ────────────────────────────────────────
 SRS ID: FR-007
 Title: Allocation Engine
 Required Status: Critical
 Actual Status: Missing
 Gap: New module: sorts approved beneficiaries by priority, debits the available fund, writes allocation records.
 ────────────────────────────────────────
 SRS ID: FR-008
 Title: Duplicate Detection (NID/Phone/Name+Location)
 Required Status: High
 Actual Status: Missing
 Gap: New service called by Beneficiary create/update.
 ────────────────────────────────────────
 SRS ID: FR-009
 Title: Financial Ledger (immutable, balance)
 Required Status: Critical
 Actual Status: Partial
 Gap: Only "payment log" exists. No immutable ledger, no running balance, no credit/debit semantics.
 ────────────────────────────────────────
 SRS ID: FR-010
 Title: Donor Dashboard
 Required Status: Medium
 Actual Status: Missing
 Gap: Current dashboard is per-user personal; the SRS expects a Donor view of donation history + impact.
 ────────────────────────────────────────
 SRS ID: FR-011
 Title: Admin Dashboard
 Required Status: Critical
 Actual Status: Missing
 Gap: No admin-facing totals (pending, approved, donations, available fund, ledger balance, recent activity).
 ────────────────────────────────────────
 SRS ID: FR-012
 Title: Reports
 Required Status: Medium
 Actual Status: Missing
 Gap: No reports endpoints or pages.
 ────────────────────────────────────────
 SRS ID: FR-013
 Title: Audit Logs
 Required Status: High
 Actual Status: Missing
 Gap: No audit collection; no log-on-action hooks.
 ────────────────────────────────────────
 SRS ID: FR-014
 Title: Personal Zakat Calculator
 Required Status: Low (extra)
 Actual Status: Implemented (Home page + History)
 Gap: Keep; rename and contextualize as donor pre-check per ADR-004.
 ────────────────────────────────────────
 SRS ID: NFR-001
 Title: Performance
 Required Status: High
 Actual Status: Partial
 Gap: Pagination not implemented; no indexes beyond unique email.
 ────────────────────────────────────────
 SRS ID: NFR-002
 Title: Security
 Required Status: Critical
 Actual Status: Partial
 Gap: JWT + hashing good; admin route gating incomplete; response format leaks stack in dev; raw admin role
 accepted
   from body.
 ────────────────────────────────────────
 SRS ID: NFR-003
 Title: Reliability
 Required Status: High
 Actual Status: Partial
 Gap: No transactions across donations/allocations/ledger (they don't even exist yet).
 ────────────────────────────────────────
 SRS ID: NFR-004
 Title: Maintainability
 Required Status: Critical
 Actual Status: Partial
 Gap: Modules exist but layer separation is loose; no validators, repositories, or shared utilities.
 ────────────────────────────────────────
 SRS ID: NFR-005
 Title: Usability
 Required Status: Medium
 Actual Status: Implemented
 Gap: Responsive design, modern UI, shadcn primitives.

 Summary of SRS coverage: ~30% of FRs implemented (FR-001 partial, FR-002 partial, FR-009 partial, FR-014 done). 9
 of 14 FRs (FR-003 → FR-013) are entirely missing.

 ---
 8. Refactor Risks

 1. Database migration. Introducing beneficiaries, donations, allocations, ledger, audit_logs requires deciding
 whether to coexist with calculations/payments (recommended) or migrate them. Either way, every existing dashboard
 page (Overview, History, Distributions) will need rewriting.
 2. Self-payment semantics. The existing payments collection maps to the donor's charity outflow. The SRS
 allocation is an admin-driven distribution to approved beneficiaries. Conflating these two is the most likely
 source of design confusion during refactor.
 3. Role model change. Switching from {user, admin} to 4 roles invalidates every existing JWT in flight and forces
 a logout for all current users. The auth.controller.registerUser "trust-the-body" bug must be fixed at the same
 time.
 4. "Active calculation" semantics. useAuditData derives the active obligation from history[0]. After introducing
 organizational ledgers, "active obligation" may become a donor-specific concept, not a global one — the hook will
 need to be split.
 5. Settings module reuse. The current Settings model embeds Nisab weights as constants. SRS §BR calls for
 eligibility weights to be configurable. Either expand Settings or create a new eligibility_weights collection —
 backward-compatible decision needed.
 6. Live currency sync. settings.service.syncSettingsFromAPI couples to gold-api.com + open.er-api.com and
 hard-codes BDT. If the SRS introduces multi-currency donations, this becomes a multi-tenant settings model.
 7. Frontend import paths. Mixed @/ and relative imports will cause tooling friction; a single convention must be
 enforced before feature folders are introduced.
 8. JWT secret fallback in code. Two files have a hard-coded fallback secret. Fixing this could break dev
 environments that relied on the fallback.
 9. .env checked in. Real Atlas credentials in plaintext are committed. Must be removed and rotated before any
 external collaboration.
 10. Integration test coupling. test-integration.js opens its own MongoDB connection alongside server.js's
 connection and uses deleteMany({}) on startup. Adding new collections is fine, but if any refactor renames the DB
 or seeds differently, the test breaks silently.
 11. Authz pattern drift. Currently routes are gated by route-level middleware only. SRS wants permission matrix
 (admin / officer / donor / beneficiary). Introducing req.user.role-based resource ownership checks (e.g., a donor
 can only see their own donations, an officer only sees beneficiaries they created) needs a shared helper or it
 will get copy-pasted.
 12. "Y Combinator" branding on the public hero is misleading and probably embarrassing in a viva — easy to forget
 when doing larger refactors.
 13. Empty docs/refactor/, docs/api/, docs/diagram/ directories suggest planned documentation that was never
 written. Risk: documentation will be promised during refactor but not delivered unless explicitly tracked per
 Story.

 ---
 9. Migration Recommendations

 Strategy

 Follow ADR-011: incremental refactor, one Epic at a time, never delete working code until the replacement exists.
 Stick to the order in .ai/backlog.md:

 EPIC 01 Foundation → EPIC 02 Auth/RBAC → EPIC 03 Beneficiary → EPIC 04 Verification
 → EPIC 05 Eligibility → EPIC 06 Donation → EPIC 07 Allocation → EPIC 08 Duplicate
 → EPIC 09 Ledger → EPIC 10 Dashboards → EPIC 11 Reports → EPIC 12 Audit → EPIC 13 Tests → EPIC 14 Docs

 Concrete recommendations, in order

 Phase 0 — Hygiene (do first, before any new feature)
 - Move server/.env out of the working tree (delete + rotate Atlas credentials + add server/.env to .gitignore).
 - Remove the hard-coded JWT fallback in auth.service.js and auth.middleware.js; require JWT_SECRET.
 - Remove the "Backed by Y Combinator" badge from Home.jsx.
 - Remove self-service admin assignment in auth.controller.registerUser. Admin role must be assigned via a separate
  admin endpoint or seed script.
 - Pick one import convention (@/ everywhere) and unify frontend imports.

 Phase 1 — Foundation (EPIC 01)
 - Introduce standard module shape: *.controller.js, *.service.js, *.model.js, *.routes.js, *.validation.js,
 *.constants.js, index.js per module.
 - Add a shared middleware/response.middleware.js or wrap controllers in a sendSuccess/sendError helper that always
  emits {success, message, data|errors}.
 - Add a shared validation layer (e.g., zod or joi) — the architecture document explicitly requires it.
 - Add server/shared/errors/AppError.js and update error.middleware to render {success:false, message, errors[]}.

 Phase 2 — RBAC (EPIC 02)
 - Change User.role enum to [admin, fieldOfficer, donor, beneficiary]. Write a migration script that maps user →
 donor and admin → admin.
 - Replace adminOnly with requireRoles(...roles) middleware.
 - Update AuthContext.isAdmin to a set of role helpers (isAdmin, isFieldOfficer, isDonor, isBeneficiary).
 - Update the FE route guard so /admin/* uses requireRoles(['admin']).

 Phase 3 — New domain modules (EPIC 03 → 09)
 - Build beneficiary/, verification/, eligibility/, donation/, allocation/, ledger/, audit/ modules in that order.
 - Keep payments and calculations running until their equivalents (donations and allocation records) are wired up —
  at which point migrate existing personal data into the new shape and deprecate.
 - Add indexes called out by coding rules: nid, phone, status, eligibilityScore on beneficiaries;
 transactionReference and date on donations; immutable index or timestamps policy on ledger.
 - For the ledger, write a small ledger.service.recordDonation() / recordAllocation() that the donation/allocation
 services call inside a Mongoose transaction. This is the only place BR-007 ("every financial transaction must
 create a ledger entry") can be enforced correctly.

 Phase 4 — Dashboards (EPIC 10)
 - Refactor useAuditData into per-role hooks: useDonorOverview, useAdminOverview, useOfficerOverview. The current
 hook is a personal-calculator hook in disguise.
 - Rewrite /dashboard to branch by role: Admin sees org-wide stats, Donor sees donation/impact, Officer sees
 assigned beneficiaries, Beneficiary sees own status.
 - Move the public calculator to a dedicated route (per ADR-004: "Calculate My Zakat" pre-donation step).

 Phase 5 — Audit + Reports + Tests + Docs (EPIC 11–14)
 - Audit logging should be a thin middleware/utility called explicitly from each service
 (audit.log('beneficiary.approved', actor, target)). Don't try to retro-fit AOP; just call it.
 - Reports can be simple aggregation endpoints (/api/reports/donations?from=...&to=...) backed by MongoDB
 aggregation pipelines.
 - Replace test-integration.js with a Jest/Vitest suite broken into tests/unit/ + tests/integration/ per module,
 focusing on auth/beneficiary/eligibility/allocation/ledger per the architecture document.
 - Update .ai/current_state.md and .ai/backlog.md after each Story. Don't let them drift.

 Reuse priorities

 - JWT, auth middleware, password hashing → keep verbatim.
 - AuthContext shape, axios client, ProtectedRoute / AdminGuard pattern → keep; just expand role checks.
 - Settings model + sync → keep; expand to include eligibility weights.
 - Calculator engine (calculateZakatRaw) → keep as a utility under donor/ or zakat/calculator/ for the donor
 pre-check feature.
 - All shadcn UI primitives, theme tokens, DashboardLayout shell, PageHeader, CalcDetailsDialog,
 LogDistributionDialog → keep; they will be reused by the new modules.
 - useAuditData hook pattern → refactor, don't delete; it correctly establishes "shared fetch lifecycle across
 dashboard pages" which is exactly what the new dashboards need.

 Non-goals for the refactor (already out-of-scope per SRS)

 - Mobile app, payment gateway, SMS, AI fraud, blockchain ledger, i18n. Don't touch.

 ---
