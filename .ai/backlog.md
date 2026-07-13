# ZakatFlow Development Backlog

Version: 2.0
Status: Refactor Roadmap

This backlog converts the Software Requirements Specification (SRS) into a structured implementation plan.

The project must be completed **Epic by Epic**, **Story by Story**, and **Task by Task**.

Never implement multiple Epics simultaneously.

---

# Project Progress

| Epic | Status |
|-------|--------|
| EPIC 01 – Foundation Hygiene & Hardening | 🟨 In Progress (8/9) |
| EPIC 02 – Authentication & RBAC | 🟩 Complete |
| EPIC 03 – Beneficiary Management | 🟩 Complete |
| EPIC 04 – Verification Workflow | 🟩 Complete |
| EPIC 05 – Eligibility Engine | ⬜ Not Started |
| EPIC 06 – Donation Management | ⬜ Not Started |
| EPIC 07 – Allocation Engine | ⬜ Not Started |
| EPIC 08 – Duplicate Detection | ⬜ Not Started |
| EPIC 09 – Financial Ledger | ⬜ Not Started |
| EPIC 10 – Dashboards | ⬜ Not Started |
| EPIC 11 – Reports & Analytics | ⬜ Not Started |
| EPIC 12 – Audit Logging | ⬜ Not Started |
| EPIC 13 – Testing | ⬜ Not Started |
| EPIC 14 – Documentation | ⬜ Not Started |

---

# EPIC 01 — Foundation Hygiene & Hardening

## Objective

Make the existing codebase safe and predictable before introducing the new domain model. Zero functional changes; pure safety net.

> **Note:** the prior `EPIC 01 – Foundation Refactor` (Stories 1.1–1.3) described a broader folder-restructuring effort that was subsumed by the migration plan delivered before EPIC 01 work began. Those refactors are now distributed across later Epics (02 onward). A pre-implementation audit of the codebase has already been completed in the analysis phase.

---

## Stories

### Story 1.1 — Rotate secrets & remove checked-in `.env`

Status: ✅ Done (2026-07-13)

- Remove `server/.env` from working tree.
- Add explicit `server/.env*` rules to root `.gitignore`.
- Confirm Atlas password + JWT secret rotated (operational step; developer responsibility).
- Tighten README "Database Configuration" section.

---

### Story 1.2 — Backend Architecture Refactor

Status: ⬜ Not Started → ✅ Done (this commit)

Adopt the 7-file module template (`*.model.js`, `*.service.js`, `*.repository.js`, `*.controller.js`, `*.routes.js`, `*.validation.js`, `*.constants.js`, `index.js`). Add `server/shared/` cross-cutting utilities. Extract `payments.service.js` / `payments.repository.js` from `payments.controller.js`. Switch `app.js` to import from module barrels. Zero breaking changes; pure structural refactor.

---

### Story 1.2a — Remove JWT secret hard-coded fallback

Status: ⬜ Not Started

`auth.service.js` and `auth.middleware.js` fall back to a literal string when `JWT_SECRET` is missing. Replace with `throw new Error('JWT_SECRET not configured')`.

---

### Story 1.3 — Remove self-service admin assignment

Status: ⬜ Not Started → ✅ Done (this commit)

`auth.controller.registerUser` trusts a `role` field from the body. Force new registrations to `donor`. Provide a `scripts/seedAdmin.js` for the first admin.

---

### Story 1.4 — Standardize module shape

Status: ⬜ Not Started → ✅ Done (this commit)

Backfill missing `service.js` for `payments` (currently inline in controller). Document the canonical 7-file template.

---

### Story 1.5 — Unify frontend import paths

Status: ✅ Done (2026-07-13)

Pick `@/` everywhere; replace all relative imports in `frontend/src/**/*.jsx`.

---

### Story 1.6 — Strip legacy branding & dead theme tokens

Status: ⬜ Not Started → ✅ Done (this commit)

Remove "Backed by Y Combinator" badge from `Home.jsx`. Decide on `dark:` theme tokens (remove or wire).

---

### Story 1.7 — Centralized response envelope

Status: ✅ Done (2026-07-13)

Wrap controllers in `sendSuccess`/`sendError` helpers. Update `error.middleware` to emit `{success:false, message, errors[]}`.

---

### Story 1.8 — Standardize module index re-exports

Status: ✅ Done (2026-07-13)

Each module's `index.js` exports `{router, Model, service}`.

---

# EPIC 02 — Authentication & RBAC

Objective: Expand roles to SRS-defined four, add a permission matrix, keep auth fully backward-compatible.

---

## Stories

### Story 2.1 — Expand User.role enum

Status: ✅ Done (2026-07-13)

Mongoose migration: role ∈ [admin, fieldOfficer, donor, beneficiary]. Map old values: user → donor, admin → admin.

---

### Story 2.2 — Replace adminOnly with requireRoles(...roles) middleware

Status: ✅ Done (2026-07-13)

Generalize role gating. Add requirePermission(action) helper as forward-looking hook.

---

### Story 2.3 — Permission matrix

Status: ✅ Done (2026-07-13)

Document in server/shared/permissions.js. Roles × actions × allowed boolean.

---

### Story 2.4 — Logout endpoint

Status: ✅ Done (2026-07-13)

POST /api/auth/logout (token blacklist optional; for now simply client-side removeItem and a no-op server ack).

---

### Story 2.5 — /api/auth/me returns role-aware payload

Status: ✅ Done (2026-07-13)

Include permissions[] derived from role to avoid client-side string comparison everywhere.

---

### Story 2.6 — Frontend role helpers

Status: ✅ Done (2026-07-13)

Add isFieldOfficer, isDonor, isBeneficiary to AuthContext. Keep isAdmin for backward compat.

---

### Story 2.7 — Route guard expansion

Status: ✅ Done (2026-07-13)

Extend ProtectedRoute to accept a roles prop; <AdminGuard> becomes <RoleGuard roles={['admin']}>.

---

# EPIC 03 — Beneficiary Management

## Objective

Implement complete beneficiary lifecycle.

---

### Story 3.1

Status: ✅ Done (2026-07-13)

Beneficiary Schema

Tasks

- Model
- Validation
- Indexes

Acceptance Criteria

Schema created.

---

### Story 3.2

Status: ✅ Done (2026-07-13)

Beneficiary CRUD API

Tasks

- Create
- Update
- Delete
- Get
- Search

Acceptance Criteria

CRUD works.

---

### Story 3.3

Status: ✅ Done (2026-07-13)

Beneficiary UI

Tasks

- Registration Form
- Table
- Details Page
- Edit Form

Acceptance Criteria

Officer can manage beneficiaries.

---

### Story 3.4

Status: ✅ Done (2026-07-13)

Search & Filter

Tasks

- Name
- NID
- Status
- Location

Acceptance Criteria

Filtering works.

---

# EPIC 04 — Verification Workflow

## Objective

Implement approval pipeline.

---

### Story 4.1

Status: ✅ Done (2026-07-13)

Verification Status

States

Pending

↓

Verified

↓

Approved

↓

Rejected

Acceptance Criteria

Status changes recorded.

---

### Story 4.2

Status: ✅ Done (2026-07-13)

Verification Screen

Tasks

- Pending List
- Review
- Approve
- Reject

---

### Story 4.3

Status: ✅ Done (2026-07-13)

Approval History

Acceptance Criteria

Every approval logged.

---

# EPIC 05 — Eligibility Engine

## Objective

Automatically determine beneficiary priority.

---

### Story 5.1 — Configurable weight store

Status: ✅ Done (2026-07-13)

Store configurable eligibility weights (`income`, `familySize`, `employment`, `housing`, `medical`, `disability`, `vulnerability`) inside Settings model. Seed defaults and add input validations on update.

---

### Story 5.2 — Scoring service

Status: ✅ Done (2026-07-13)

Implement a pure function `calculateScore(beneficiary, weights)` returning `{score: 0-100, priority}`. Must be unit-testable and database-free.

---

### Story 5.3 — Score persistence + recompute hook

Status: ✅ Done (2026-07-13)

Update beneficiary `eligibilityScore` and `priority` fields whenever weights are updated or a beneficiary profile is created/edited/approved.

---

### Story 5.4 — Admin weight configuration UI

Status: ✅ Done (2026-07-13)

Create the administrator settings screen for eligibility weight sliders/number inputs, featuring a live scoring preview against a sample beneficiary.

---

### Story 5.5 — Priority badge component

Status: ✅ Done (2026-07-13)

Create reusable `<PriorityBadge level="low/medium/high" />` used in beneficiary lists and preview components.

---

# EPIC 06 — Donation Management

## Objective

Manage donor contributions.

---

### Story 6.1 — Donation schema

Status: ✅ Done (2026-07-13)

Create the Donation Mongoose model schema defining fields, validations, and indexes (`donor`, `date`, `status`).

---

### Story 6.2 — Donation service + repository

Status: ✅ Done (2026-07-13)

Create donation.service.js and donation.repository.js handling CRUD Mongoose queries and state transitions.

---

### Story 6.3 — Donation routes

Status: ✅ Done (2026-07-13)

Implement Express routes and controllers for creating, listForDonor, listAll, and cancel donation actions.

---

### Story 6.4 — Donor donation page

Status: ✅ Done (2026-07-13)

Create the donor dashboard screens for submitting donations and viewing donation history.

---

### Story 6.5 — Donation triggers ledger credit

Status: ✅ Done (2026-07-13)

Integrate ledger writing hook upon donation confirmation.

---

### Story 6.6 — Admin donation dashboard widget

Status: ✅ Done (2026-07-13)

Expose admin API statistics summary endpoints for donations.

---

# EPIC 07 — Allocation Engine

## Objective

Allocate Zakat fairly.

---

### Story 7.1

Available Fund Calculation

---

### Story 7.2

Priority Sorting

Highest Score First

---

### Story 7.3

Allocation Algorithm

Acceptance Criteria

Funds distributed correctly.

---

### Story 7.4

Allocation History

Acceptance Criteria

Admin can review all allocations.

---

# EPIC 08 — Duplicate Detection

## Objective

Prevent duplicate beneficiaries.

---

### Story 8.1

NID Duplicate Detection

---

### Story 8.2

Phone Duplicate Detection

---

### Story 8.3

Name + Location Matching

Acceptance Criteria

Potential duplicates identified.

---

# EPIC 09 — Financial Ledger

## Objective

Maintain complete financial records.

---

### Story 9.1

Ledger Schema

---

### Story 9.2

Ledger Service

Credit

Debit

Balance

---

### Story 9.3

Ledger UI

Acceptance Criteria

Every transaction visible.

---

# EPIC 10 — Dashboards

---

## Admin Dashboard

Stories

- Statistics
- Recent Activity
- Pending Reviews
- Ledger Summary
- Donation Summary

---

## Donor Dashboard

Stories

- Donation History
- Allocation Impact
- Contribution Statistics

---

## Field Officer Dashboard

Stories

- Assigned Beneficiaries
- Pending Verifications

---

## Beneficiary Dashboard

Stories

- Status
- Allocation History

---

# EPIC 11 — Reports

Stories

Monthly Reports

Donation Reports

Allocation Reports

Beneficiary Reports

Financial Reports

---

# EPIC 12 — Audit Logging

Stories

User Login

Beneficiary Approval

Allocation

Donation

Settings Update

Acceptance Criteria

Every important action recorded.

---

# EPIC 13 — Testing

Stories

Authentication Tests

Beneficiary Tests

Eligibility Tests

Allocation Tests

Ledger Tests

Authorization Tests

Integration Tests

Acceptance Criteria

Critical business logic tested.

---

# EPIC 14 — Documentation

Stories

Update README

API Documentation

ER Diagram

Use Case Diagram

DFD

Sequence Diagram

Deployment Guide

Acceptance Criteria

Documentation reflects implementation.

---

# Definition of Done

A Story is complete only if:

- Requirement implemented.
- Backend completed.
- Frontend completed.
- Validation implemented.
- Authorization implemented.
- Error handling implemented.
- Tests written.
- Documentation updated.
- Code reviewed.
- Acceptance criteria satisfied.

---

# Development Rules

Implement work in this order:

```
Epic

↓

Story

↓

Task

↓

Review

↓

Refactor

↓

Test

↓

Merge

↓

Documentation

↓

Next Story
```

Never skip directly to the next Epic until the current Epic satisfies its acceptance criteria.

---

# AI Assistant Instructions

For every implementation request:

1. Identify the Epic.
2. Identify the Story.
3. List affected files.
4. Explain the implementation approach before coding.
5. Implement only the requested Story.
6. Run through the Definition of Done checklist.
7. Update documentation if the feature changes project behavior.
8. Stop after completing the Story and wait for the next instruction.

This backlog is the authoritative implementation roadmap for the ZakatFlow refactor.