# ZakatFlow Current State Analysis

Version: 2.0
Status: Baseline Before Refactor

This document describes the current implementation of ZakatFlow before the Version 2.0 refactor.

Its purpose is to help developers and AI assistants understand:

- What already exists
- What should be preserved
- What should be refactored
- What is missing
- What should never be rewritten unnecessarily

This document should be updated after every completed Epic.

---

# Current Project Summary

Current Project Type

Personal Zakat Calculator and Distribution Tracker

Target Project

Transparent Zakat Allocation System

Current Completion Estimate

Approximately 30–35% of the target SRS.

Most implemented functionality focuses on individual Zakat calculation rather than organizational Zakat distribution.

---

# Existing Technology

Frontend

- React 19
- Vite
- Tailwind CSS v4
- React Router v7
- Shadcn UI
- Lucide Icons

Backend

- Node.js
- Express
- MongoDB
- Mongoose
- JWT Authentication

Architecture

Feature-based backend with modular routing.

Frontend uses reusable components but requires better feature separation.

---

# Existing Modules

## Authentication

Status

Implemented

Features

- Registration
- Login
- JWT Authentication
- Password Hashing
- Protected Routes
- Admin Guard
- Current User API

Quality

Good

Reuse

Yes

Required Changes

- Introduce additional roles
- Improve permission middleware
- Refactor authorization logic

Priority

Medium

---

## Settings

Status

Implemented

Features

- Gold price
- Silver price
- Live synchronization
- Admin configuration

Quality

Excellent

Reuse

Yes

Required Changes

Minimal

Priority

Low

---

## Personal Zakat Calculator

Status

Implemented

Features

- Nisab calculation
- Gold/Silver selection
- Wealth calculation
- Zakat due
- History

Quality

Good

Reuse

Yes

Required Changes

Rename and relocate as an optional donor feature.

Priority

Low

Reason

The calculator is not part of the original SRS but provides additional value.

---

## Personal Distribution Tracking

Status

Implemented

Features

- Record personal distributions
- Asnaf categories
- Dashboard statistics

Quality

Fair

Reuse

Partial

Required Changes

Replace with organization-level Allocation module.

Priority

High

---

## Dashboard

Status

Implemented

Current Dashboard

- Personal obligation
- Personal payments
- Personal history

Quality

Good

Reuse

Partial

Required Changes

Completely redesign around organizational workflows.

Priority

High

---

# Missing Modules

The following modules do not currently exist.

---

## Beneficiary Management

Status

Missing

Needed

- CRUD
- Search
- Filters
- Details
- Documents

Priority

Critical

---

## Verification Workflow

Status

Missing

Needed

- Pending
- Verified
- Approved
- Rejected

Priority

Critical

---

## Eligibility Engine

Status

Missing

Needed

- Score calculation
- Priority classification
- Configurable weights

Priority

Critical

---

## Donation Module

Status

Missing

Needed

- Donation records
- History
- Payment details

Priority

Critical

---

## Allocation Engine

Status

Missing

Needed

- Allocation algorithm
- Allocation records
- Remaining balance
- Fund management

Priority

Critical

---

## Duplicate Detection

Status

Missing

Needed

- NID comparison
- Phone comparison
- Name matching

Priority

High

---

## Ledger

Status

Missing

Current

Payment history only.

Needed

True accounting ledger.

Priority

Critical

---

## Audit Logs

Status

Missing

Needed

- Login
- Approval
- Allocation
- Donation
- Settings

Priority

High

---

## Reports

Status

Missing

Needed

- Donations
- Allocations
- Beneficiaries
- Financial Summary

Priority

Medium

---

# Existing Database

Current Collections

```
users

calculations

payments

settings
```

Problems

- Calculation-centric
- Personal finance focused
- Missing beneficiary lifecycle
- No donation records
- No ledger
- No audit logs

---

# Target Database

```
users

beneficiaries

donations

allocations

ledger

audit_logs

settings
```

Future

```
notifications

documents

reports
```

---

# Existing Roles

Current

```
Admin

User
```

Problems

Insufficient for SRS.

---

# Target Roles

```
Admin

FieldOfficer

Donor

Beneficiary
```

---

# Existing API

Current

Authentication

Settings

Zakat Calculation

History

Payments

Problems

API revolves around personal calculations instead of organizational operations.

---

# Target API

Authentication

Beneficiaries

Verification

Eligibility

Donations

Allocations

Ledger

Dashboard

Reports

Audit

Settings

---

# Existing UI

Current Pages

Home

Login

Register

Dashboard

History

Distributions

Admin Settings

Problems

No beneficiary workflow.

No officer workflow.

No donor workflow.

No organizational dashboard.

---

# Reusable Components

The following should be preserved whenever possible.

Authentication

JWT Middleware

Protected Routes

Admin Guard

Settings Module

Toast Notifications

Modal Components

Layout Components

API Client

Theme

Tailwind Configuration

Shared UI Components

These components should be refactored rather than rewritten.

---

# Components Recommended for Replacement

Personal Dashboard

Personal Distribution Pages

Payment Logic

History Layout

Navigation Structure

These no longer represent the target system.

---

# Technical Debt

## High

Personal calculator is treated as the primary workflow.

Dashboard centered around personal finance.

Missing business layer for organizational workflows.

---

## Medium

Authorization requires role expansion.

Frontend folder structure should become feature-based.

Business logic should move into services where necessary.

---

## Low

Naming consistency.

Shared utilities.

Documentation updates.

---

# Migration Strategy

The project should be migrated incrementally.

Recommended order

```
Authentication

↓

Beneficiary Module

↓

Verification

↓

Eligibility Engine

↓

Donation Module

↓

Allocation Engine

↓

Ledger

↓

Dashboards

↓

Reports

↓

Audit Logs

↓

Testing

↓

Documentation
```

Avoid deleting working code until the replacement feature has been implemented and verified.

---

# Risk Assessment

High Risk

- Database schema changes
- Allocation algorithm
- Ledger implementation

Medium Risk

- Dashboard redesign
- RBAC changes

Low Risk

- UI improvements
- Reports
- Documentation

---

# Refactor Principles

Always

- Reuse existing working code.
- Preserve backward compatibility where practical.
- Refactor incrementally.
- Keep commits small.
- Update documentation after each completed feature.

Never

- Rewrite the entire project at once.
- Delete working modules before replacements exist.
- Mix unrelated changes into one commit.
- Implement multiple Epics simultaneously.

---

# Current Progress Snapshot

| Area | Status |
|--------|--------|
| Authentication | ✅ Good |
| Authorization | 🟨 Needs Refactor |
| Settings | ✅ Complete |
| Personal Calculator | ✅ Complete (Extra Feature) |
| Beneficiary Management | ❌ Missing |
| Verification | ❌ Missing |
| Eligibility Engine | 🟨 Partial |
| Donations | ❌ Missing |
| Allocation | ❌ Missing |
| Duplicate Detection | ❌ Missing |
| Ledger | ❌ Missing |
| Dashboards | 🟨 Partial |
| Reports | ❌ Missing |
| Audit Logs | ❌ Missing |
| Testing | 🟨 Partial |
| Documentation | 🟨 Partial |

Estimated Overall Completion

Current

≈ 30–35%

Target

100%

---

# Foundation Hygiene Progress (EPIC 01)

Tracked separately from the application modules above. These stories are repo-/config-level work that precedes the domain refactor.

| Story | Description | Status |
|-------|-------------|--------|
| 1.1 | Rotate secrets & remove checked-in `.env` | ✅ Done |
| 1.2 | Backend Architecture Refactor — feature-based 7-file module template (model / service / repository / controller / routes / validation / constants / index.js), server-side `shared/` for cross-cutting utilities, barrel re-exports, zero behavior change | ✅ Done |
| 1.3 | Remove self-service admin assignment — `POST /api/auth/register` no longer honors `body.role`; role is assigned server-side (`DEFAULT_ROLE`). New `server/scripts/seedAdmin.js` is the only operator path to mint admins (blocked in production unless `ALLOW_PROD_SEED=1`). `auth.service` extended with `register`/`login`/`getProfile`/`upsertAdmin`; new `auth.repository.js`; controller slimmed to thin service callers. Hard-coded `'admin'` literal in `adminOnly` middleware is left for Story 2.2 (full role-system expansion). | ✅ Done |
| 1.4 | Standardize module shape — every backend module (`auth`, `payments`, `settings`, `zakat`) now conforms to the canonical 7-file template (`model` / `repository` / `service` / `controller` / `routes` / `validation` / `constants` / `index.js`). New `settings.repository.js` and `zakat.repository.js`. Inline Mongoose calls in `settings.controller` and `zakat.controller` removed. Owner-or-admin authorization on `GET /api/zakat/history/:id` moved into `zakat.service` (business rule, not HTTP transport). Cross-module dependency confirmed directional: `zakat → settings.service` only. Canonical template documented under `architecture.md`. Zero behavior change (status codes, response shapes, sort orders preserved). | ✅ Done |
| 1.5 | Unify frontend import paths — pick `@/` everywhere; replace all relative imports in `frontend/src/**/*.jsx`. | ✅ Done |
| 1.6 | Strip legacy branding & dead theme tokens — removed "Backed by Y Combinator" badge from `Home.jsx`; stripped every unused `dark:` token from `button.jsx`, `select.jsx`, `tabs.jsx`; removed `@custom-variant dark` and the entire `.dark { … }` CSS variables block from `index.css`. Dark mode is **deliberately removed** (never wired in any React code path); reintroducing it requires a fresh design pass (tokens, provider hook, persistence, toggle UI) outside Story 1.6 scope. Light-mode rendering is unchanged except for the deletion of the YC badge. Backend untouched. | ✅ Done |
| 1.7 | Centralized response envelope — introduced `server/shared/response.js` with `sendSuccess`/`sendError` helpers. Updated global `error.middleware.js` to format uncaught exceptions using the unified standard. Standardized success returns across all active backend controllers (`auth`, `settings`, `zakat`, `payments`) using the new wrapper. Configured Axios interceptor in `frontend/src/lib/api.js` to transparently unwrap success envelopes for backward-compatibility. | ✅ Done |
| 1.8 | Standardize module index re-exports — created `index.js` barrels in `auth`, `settings`, `zakat`, and `payments` modules exporting `{ router, Model, service }`. Updated `zakat.service.js` to consume settings services via settings module barrel. Routes in `app.js` remain cleanly imported through their modular index entry points. | ✅ Done |

---

# Authentication & RBAC Progress (EPIC 02)

Tracked separately from the application modules above. These stories implement the expanded four-role matrix and route permissions.

| Story | Description | Status |
|-------|-------------|--------|
| 2.1 | Expand User.role enum — Mongoose User model schema `role` enum expanded to support `['admin', 'fieldOfficer', 'donor', 'beneficiary']`. Defined new default role as `donor` (replacing `user`). Implemented boot-time migration `migrations/001-role-expansion.js` and runner `migrations/runner.js` to migrate all legacy `'user'` records in database to `'donor'`. | ✅ Done |
| 2.2 | Replace adminOnly with requireRoles(...roles) middleware — created new generalized `requireRoles(...roles)` role protection middleware in `auth.middleware.js` using `sendError` envelopes. Replaced `adminOnly` in `settings.routes.js` with `requireRoles('admin')`. Kept `adminOnly` as an alias mapping to `requireRoles('admin')` for backwards compatibility. Added forward-looking `requirePermission(action)` stub. | ✅ Done |
| 2.3 | Permission matrix — created centralized permissions catalog in `server/shared/permissions.js` containing fine-grained `PERMISSIONS` keys and their corresponding mapping to the four user roles inside a static matrix. Wired the active `hasPermission(role, action)` checks directly into the `requirePermission` middleware. | ✅ Done |
| 2.4 | Logout endpoint — created `POST /api/auth/logout` endpoint in `auth.controller.js` and registered in `auth.routes.js` which returns a standardized success response envelope. Refactored the `logout` action in `AuthContext.jsx` to call the endpoint and clear local credentials in a `finally` block to support offline operation. | ✅ Done |
| 2.5 | /api/auth/me returns role-aware payload — modified backend `registerUser`, `loginUser`, and `getUserProfile` endpoints in `auth.controller.js` to dynamically look up and inject the `permissions` array (using the `getPermissionsForRole` utility) inside the success payloads. Updated frontend `AuthContext.jsx` to expose this `permissions` list to context consumers. | ✅ Done |
| 2.6 | Frontend role helpers — extended frontend `AuthContext.jsx` to export `isFieldOfficer`, `isDonor`, and `isBeneficiary` Boolean helper flags computed from the active user's role. Retained `isAdmin` helper for backward-compatibility. | ✅ Done |
| 2.7 | Route guard expansion — created generic `<RoleGuard>` component and deleted legacy `<AdminGuard>`. Refactored `ProtectedRoute.jsx` to support dynamic gating using the `allowedRoles` array prop, falling back to `adminOnly` check. Wired `<RoleGuard roles={['admin']}>` in `App.jsx` for settings route protection. | ✅ Done |

---

# Beneficiary Management Progress (EPIC 03)

| Story | Description | Status |
|-------|-------------|--------|
| 3.1 | Beneficiary schema — created `server/modules/beneficiary/` domain directory with standard 7-file structure and index barrel. Defined `beneficiary.model.js` schema containing socio-economic, medical, workflow, audit, and calculated priority fields. Created database indexes on `nid`, `phone`, `status`, `eligibilityScore`, and `createdBy` fields. Mounted beneficiary modular routes in `app.js`. | ✅ Done |
| 3.2 | Beneficiary CRUD service — implemented data-access queries (create, findById, findOne, findAndCount, and update) inside `beneficiary.repository.js`. Coded the initial/re-calculating `calculateEligibility(data)` logic inside `beneficiary.service.js` which determines socioeconomic priority scores and ranges, and completed the coordinate service functions. | ✅ Done |
| 3.3 | Beneficiary controller + routes — implemented input validation middleware inside `beneficiary.validation.js`. Wrote Express controller handlers in `beneficiary.controller.js` to process requests and map them to service functions. Bound CRUD and soft-delete endpoints to standard routes in `beneficiary.routes.js` with role authorization protections. | ✅ Done |
| 3.4 | Frontend registration form — implemented a highly reusable input form page `BeneficiaryForm.jsx` supporting both registration and editing capabilities. Organizes attributes in Bento-style layout sections, performs automatic coercions and client validations, handles locks on archived records, and registered the routes inside `App.jsx`. | ✅ Done |
| 3.5 | Frontend beneficiary list + details — created `BeneficiaryList.jsx` containing a paginated and filterable profiles list. Embedded a responsive details overlay Dialog displaying the socio-economic indicators and the audit logs. Added delete buttons (for Admins) and edit shortcuts. | ✅ Done |
| 3.6 | Frontend route wiring — wired paths inside `App.jsx` wrapped inside RoleGuards, imported `Users` icons and added nav items in `navItems.js`, and refactored desktop and mobile sidebars to dynamically filter links for field officers and admins only. | ✅ Done |
| 3.7 | Soft-delete support — implemented soft-delete archival flow (toggling status to `'archived'`) in both backend services and frontend tables, hiding soft-deleted records from default active workspace listings. | ✅ Done |

---

# Verification Workflow Progress (EPIC 04)

| Story | Description | Status |
|-------|-------------|--------|
| 4.1 | Status history schema — embedded the `verificationHistory` sub-document array schema into `beneficiary.model.js` to log the `from` status, `to` status, executing `actor` ID, optional `note`, and transaction `timestamp`. | ✅ Done |
| 4.2 | Verification service methods — implemented `verifyBeneficiary`, `approveBeneficiary`, and `rejectBeneficiary` workflow transition methods inside `beneficiary.service.js`. Enforces state logic constraints, ensures idempotency, writes auditing fields, and logs audit histories. | ✅ Done |
| 4.3 | Verification routes — declared route handlers in `beneficiary.controller.js` to process requests and map them to service functions. Bound `verify`, `approve`, and `reject` routes inside `beneficiary.routes.js` with admin role checks. | ✅ Done |
| 4.4 | Admin verification screen — created `Verifications.jsx` page displaying the pending actions queue. Added inspection overlays, Verify/Approve triggers, and the Rejection Reason dialog modal. Registered the admin routes and navigation sidebar buttons. | ✅ Done |
| 4.5 | Status timeline UI — created reusable `StatusTimeline.jsx` component. Integrated it into the Details Dialogs in both `BeneficiaryList.jsx` and `Verifications.jsx`. Configured backend ObjectIds to automatically populate names and emails. | ✅ Done |
| 4.6 | Officer pending list view — updated the backend queries to filter by `createdBy`. Implemented `MyBeneficiaries.jsx` listing only the logged-in field officer's submissions, and added conditional navigation routing. | ✅ Done |


---

# Eligibility Engine Progress (EPIC 05)

| Story | Description | Status |
|-------|-------------|--------|
| 5.1 | Configurable weight store — Mongoose Settings model schema expanded to store a configurable sub-document `eligibilityWeights` with default weights for scoring criteria (income, family size, housing, etc.). Implemented validation on update ensuring non-negative inputs. Added database migration `002-eligibility-weights.js` to seed existing documents. | ✅ Done |
| 5.2 | Scoring service — Implemented a pure, decoupled scoring service `calculateScore(beneficiary, weights)` inside `server/modules/eligibility/` computing normalized priority scores (0-100) and low/medium/high priority bands. Created native unit tests file `eligibility.service.test.js` validating various edge cases. | ✅ Done |
| 5.3 | Score persistence + recompute hook — Wired scoring computations into beneficiary creation and updates. Implemented an event-driven recomputation flow using a shared `eventBus` so that updating settings weights automatically recomputes the scores and priorities of all non-archived beneficiaries. | ✅ Done |
| 5.4 | Admin weight configuration UI — Created an interactive weights settings page `EligibilityWeights.jsx` with range sliders, sample beneficiary inputs, real-time client-side preview calculations, and settings database persistence. Added mobile and desktop sidebar routing links. | ✅ Done |
| 5.5 | Priority badge component — Extracted priority presentation logic to a reusable `<PriorityBadge>` component under `frontend/src/components/beneficiary/PriorityBadge.jsx` and refactored table and modal listings. | ✅ Done |

---

# Donation Management Progress (EPIC 06)

| Story | Description | Status |
|-------|-------------|--------|
| 6.1 | Donation schema — Created Donation Mongoose schema with fields for donor reference, amount, date, payment method, currency, transaction reference, status, and createdBy. Registered migration `003-create-donations.js` to build indexes on `donor`, `date`, and `status`. | ✅ Done |
| 6.2 | Donation service + repository — Created repository layer populated with user profiles, and service layer managing validations, idempotent confirmation gates, and event emissions. | ✅ Done |
| 6.3 | Donation routes — Implemented controller actions with IDOR/BOLA security checks, registered endpoints, and mounted them under `/api/donations` in `app.js`. | ✅ Done |
| 6.4 | Donor donation page — Created frontend views for recording donations (`Donate.jsx`) and listing historical contributions (`Donations.jsx`). Wired routes into unified app layout and integrated sidebar links. | ✅ Done |
| 6.5 | Donation triggers ledger credit — Injected integration TODO comment inside confirmation service logic mapping future Epic 09 double-entry ledger credit configurations. | ✅ Done |
| 6.6 | Admin donation dashboard widget — Implemented Mongoose aggregation query, controller action, and registered `/api/donations/summary` endpoint (restricted to administrators) for reporting. | ✅ Done |

---

# AI Assistant Instructions

Before implementing any feature:

1. Read this document to understand the current implementation.
2. Reuse existing modules whenever possible.
3. Do not remove existing functionality unless a replacement is implemented.
4. Update this document after completing each Epic.
5. Mark module status accurately (Implemented, Partial, Refactored, Deprecated).
6. Keep this document synchronized with the actual codebase.

This document is the authoritative description of the project's current implementation state and serves as the baseline for all future refactoring work.