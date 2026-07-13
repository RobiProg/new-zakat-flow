ZakatFlow — Complete Migration Plan (v2.0)

 Project: ZakatFlow — Transparent Zakat Allocation System
 Source of Truth: .ai/srs.md, .ai/architecture.md, .ai/coding_rules.md, .ai/backlog.md, .ai/decisions.md,
 .ai/current_state.md
 Migration Strategy: ADR-011 — Incremental refactor; preserve working modules; never delete until replacement is
 verified.
 Preservation Target: Authentication (FR-001 partial), Settings module, Personal Zakat Calculator (FR-014), As n af
  distribution tracking (semantics mapped to SRS Allocation module).

 ---
 Migration Principles

 1. No Big Bang. One Epic at a time, one Story at a time, one Task at a time.
 2. Backward compatibility. Existing endpoints keep working until their replacement is in place. A new endpoint is
 added; old is deprecated; only then removed.
 3. Auth never breaks. Existing JWT tokens, login, register, /me keep working at every step. Role changes happen
 with a database migration that preserves token validity.
 4. No parallel architecture. Refactor by extraction, not by duplication.
 5. Documentation is part of "Done." Every Story updates .ai/current_state.md and (if relevant) .ai/backlog.md,
 README, and ADR list.

 Difficulty Legend

 - 🟢 Low — < 1 day, isolated, mostly extraction or schema extension.
 - 🟡 Medium — 1–3 days, touches 2–4 files, requires care around backward compat.
 - 🟠 High — 3–7 days, multi-file, needs migration script, breaks or rewires key flows.
 - 🔴 Very High — > 1 week, requires new patterns, multiple Epics of prep, security or data integrity implications.

 Dependency Legend

 - D→X means "depends on Epic X being completed (or at least started)."
 - P→X means "can run in parallel with Epic X after its dependencies are met."

 ---
 EPIC 01 — Foundation Hygiene & Hardening

 Objective: Make the existing codebase safe and predictable before introducing the new domain model. Zero
 functional changes; pure safety net.

 Status: 🟨 In Progress (7/9 Stories Completed)
 SRS Trace: NFR-002 (Security), NFR-004 (Maintainability)
 Backlog Trace: Foundation prerequisite (not in original backlog; required before EPIC 02)

 Story: 1.1 Rotate secrets & remove checked-in .env
 Description: Remove server/.env from working tree, add server/.env to .gitignore, rotate Atlas credentials,
   regenerate JWT secret, document .env.example.
 Difficulty: 🟢 Low
 Backend Changes: None (operational)
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 1.2 Remove JWT secret hard-coded fallback
 Description: auth.service.js and auth.middleware.js both fall back to 'zakat_flow_secret_key_2026_local_dev'.
   Replace with throw new Error('JWT_SECRET not configured') in production.
 Difficulty: 🟢 Low
 Backend Changes: 2 files (auth.service.js, auth.middleware.js)
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 1.3 Remove self-service admin assignment
 Description: auth.controller.registerUser accepts arbitrary role in body and trusts it. Force new registrations to

   donor role. Add seed script for creating the first admin.
 Difficulty: 🟢 Low
 Backend Changes: 1 file (auth.controller.js); new scripts/seedAdmin.js
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 1.4 Standardize module shape
 Description: Document the required files per module (*.controller.js, *.service.js, *.model.js, *.routes.js,
   *.validation.js, *.constants.js, index.js). Backfill where missing (only payments is short a service file).
 Difficulty: 🟢 Low
 Backend Changes: 1 file (payments.service.js extracted as thin pass-through for now)
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 1.5 Unify frontend import paths
 Description: Pick @/ everywhere. Replace all relative imports in frontend/src/**/*.jsx. Update ESLint/Oxlint if
   needed.
 Difficulty: 🟢 Low
 Backend Changes: None
 Frontend Changes: ~6 files
 Database Migration: None
 ────────────────────────────────────────
 Story: 1.6 Strip legacy branding
 Description: Remove "Backed by Y Combinator" badge from Home.jsx. Remove dead dark: theme tokens (or wire dark
   mode) — decision per Story 1.6a/1.6b.
 Difficulty: 🟢 Low
 Backend Changes: None
 Frontend Changes: 1–2 files
 Database Migration: None
 ────────────────────────────────────────
 Story: 1.7 Centralized response envelope
 Description: Wrap controllers in a sendSuccess(res, data) / sendError(res, message, errors) helper. Update
   error.middleware to emit {success:false, message, errors[]} instead of {message, stack}.
 Difficulty: 🟡 Medium
 Backend Changes: server/shared/response.js, server/middleware/error.middleware.js, all controllers
 Frontend Changes: None (response shape change is internal — only error messages in FE change)
 Database Migration: None
 ────────────────────────────────────────
 Story: 1.8 Standardize module index re-exports
 Description: Each module's index.js exports {router, Model, service} so other modules don't reach into siblings'
   internals.
 Difficulty: 🟡 Medium
 Backend Changes: 4 module index.js files
 Frontend Changes: None
 Database Migration: None

 Total EPIC 01 difficulty: 🟡 Medium overall. Must finish before EPIC 02 starts.

 Acceptance Criteria:
 - No secrets in repo.
 - No code path can register as admin.
 - No silent JWT secret fallback.
 - All modules expose a single index.js.
 - All API responses conform to {success, message, data|errors}.
 - Existing Postman collection still works end-to-end.

 ---
 EPIC 02 — Authentication & RBAC Refactor

 Objective: Expand roles to SRS-defined four, add a permission matrix, keep auth fully backward-compatible.

 Depends on: EPIC 01
 SRS Trace: FR-001, FR-002, BR-005, BR-006
 Status: 🟩 Complete

 Story: 2.1 Expand User.role enum
 Description: Mongoose migration: role ∈ [admin, fieldOfficer, donor, beneficiary]. Map old values: user → donor,
   admin → admin.
 Difficulty: 🟠 High
 Backend Changes: auth.model.js, migration script migrations/001-role-expansion.js
 Frontend Changes: None
 Database Migration: Yes — M1 (see below)
 ────────────────────────────────────────
 Story: 2.2 Replace adminOnly with requireRoles(...roles) middleware
 Description: Generalize role gating. Add requirePermission(action) helper as forward-looking hook.
 Difficulty: 🟡 Medium
 Backend Changes: middleware/auth.middleware.js, every route file
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 2.3 Permission matrix
 Description: Document in server/shared/permissions.js. Roles × actions × allowed boolean.
 Difficulty: 🟡 Medium
 Backend Changes: New file server/shared/permissions.js
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 2.4 Logout endpoint
 Description: POST /api/auth/logout (token blacklist optional; for now simply client-side removeItem and a no-op
   server ack).
 Difficulty: 🟢 Low
 Backend Changes: auth.controller.js, auth.routes.js
 Frontend Changes: AuthContext.logout already exists — wire it to call the endpoint
 Database Migration: None
 ────────────────────────────────────────
 Story: 2.5 /api/auth/me returns role-aware payload
 Description: Include permissions[] derived from role to avoid client-side string comparison everywhere.
 Difficulty: 🟡 Medium
 Backend Changes: auth.controller.getUserProfile
 Frontend Changes: AuthContext exposes permissions
 Database Migration: None
 ────────────────────────────────────────
 Story: 2.6 Frontend role helpers
 Description: Add isFieldOfficer, isDonor, isBeneficiary to AuthContext. Keep isAdmin for backward compat.
 Difficulty: 🟢 Low
 Backend Changes: None
 Frontend Changes: context/AuthContext.jsx
 Database Migration: None
 ────────────────────────────────────────
 Story: 2.7 Route guard expansion
 Description: Extend ProtectedRoute to accept a roles prop; <AdminGuard> becomes <RoleGuard roles={['admin']}>.
 Difficulty: 🟢 Low
 Backend Changes: None
 Frontend Changes: components/common/ProtectedRoute.jsx, AdminGuard.jsx (rename to RoleGuard)
 Database Migration: None

 Acceptance Criteria:
 - Login/register/me/logout still work with no client changes other than calling the new logout endpoint.
 - A donor cannot call /api/settings (PUT).
 - A fieldOfficer cannot call /api/auth/register as admin.
 - Old user-role JWTs in flight still resolve; the role migration runs once at boot.

 ---
 EPIC 03 — Beneficiary Management

 Objective: Implement the Beneficiary model, CRUD, search, and the registration form. Duplicate detection is split
 out into EPIC 08 to honor dependency order.

 Depends on: EPIC 02
 SRS Trace: FR-003, FR-008 (basic shape), BR-004
 Status: 🟩 Complete

 Story: 3.1 Beneficiary schema
 Description: New Beneficiary model: name, nid, phone, income, familySize, employment, address, location, housing,
   medicalCondition, disability, vulnerability, status ∈ {pending, verified, approved, rejected,  archived},
   createdBy → User, verifiedBy → User, approvedBy → User, verifiedAt, approvedAt,  eligibilityScore, priority ∈
   {low, medium, high}, timestamps. Indexes: nid, phone, status, eligibilityScore, createdBy.
 Difficulty: 🟡 Medium
 Backend Changes: New modules/beneficiary/ folder (7 files + index)
 Frontend Changes: None
 Database Migration: Yes — M2
 ────────────────────────────────────────
 Story: 3.2 Beneficiary CRUD service
 Description: create, getById, list (paginated, filtered), update, archive. Repository pattern
   (beneficiary.repository.js) for DB access; service enforces business rules.
 Difficulty: 🟠 High
 Backend Changes: beneficiary.service.js, beneficiary.repository.js, beneficiary.validation.js
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 3.3 Beneficiary controller + routes
 Description: POST /api/beneficiaries (officer), GET /api/beneficiaries (officer/admin), GET
 /api/beneficiaries/:id,
   PUT /api/beneficiaries/:id (officer/admin), DELETE /api/beneficiaries/:id (admin only, soft delete).
 Difficulty: 🟠 High
 Backend Changes: beneficiary.controller.js, beneficiary.routes.js
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 3.4 Frontend registration form
 Description: New page /officer/register and /officer/beneficiaries/edit/:id. Form follows SRS §FR-003 required
   fields.
 Difficulty: 🟠 High
 Backend Changes: None
 Frontend Changes: New pages/officer/Register.jsx, EditBeneficiary.jsx, components in features/beneficiary/
 Database Migration: None
 ────────────────────────────────────────
 Story: 3.5 Frontend beneficiary list + details
 Description: /officer/beneficiaries paginated table; /officer/beneficiaries/:id details view. Reuse shadcn table
   primitive.
 Difficulty: 🟡 Medium
 Backend Changes: None
 Frontend Changes: pages/officer/Beneficiaries.jsx, BeneficiaryDetails.jsx
 Database Migration: None
 ────────────────────────────────────────
 Story: 3.6 Frontend route wiring
 Description: Add officer routes to App.jsx. Update navItems.js. Protect with <RoleGuard
   roles={['admin','fieldOfficer']}>.
 Difficulty: 🟢 Low
 Backend Changes: None
 Frontend Changes: App.jsx, components/dashboard/navItems.js
 Database Migration: None
 ────────────────────────────────────────
 Story: 3.7 Soft-delete support
 Description: status: 'archived' instead of deletion. list query excludes archived by default.
 Difficulty: 🟢 Low
 Backend Changes: beneficiary.service.js filter defaults
 Frontend Changes: None
 Database Migration: None

 Acceptance Criteria:
 - Field officer can register a beneficiary.
 - Status defaults to pending.
 - Records are paginated and filterable by status.
 - No beneficiary data is lost during the EPIC; existing collections are untouched.

 ---
 EPIC 04 — Verification Workflow

 Objective: Add Pending → Verified → Approved/Rejected state machine with status history.

 Depends on: EPIC 03
 SRS Trace: FR-004, BR-005
 Status: 🟩 Complete

 Story: 4.1 Status history schema
 Description: Embedded verificationHistory[] on Beneficiary: {from, to, actor, note, timestamp}.
 Difficulty: 🟡 Medium
 Backend Changes: beneficiary.model.js
 Frontend Changes: None
 Database Migration: Yes — M3 (embedded sub-doc, no data loss)
 ────────────────────────────────────────
 Story: 4.2 Verification service methods
 Description: verify(actor), approve(actor), reject(actor, reason). Idempotent; reject illegal transitions.
 Difficulty: 🟡 Medium
 Backend Changes: beneficiary.service.js
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 4.3 Verification routes
 Description: POST /api/beneficiaries/:id/verify (admin), POST /api/beneficiaries/:id/approve (admin), POST
   /api/beneficiaries/:id/reject (admin).
 Difficulty: 🟡 Medium
 Backend Changes: beneficiary.controller.js, beneficiary.routes.js
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 4.4 Admin verification screen
 Description: /admin/verifications list of pending. Each row: View / Approve / Reject dialogs.
 Difficulty: 🟠 High
 Backend Changes: None
 Frontend Changes: pages/admin/Verifications.jsx, VerifyDialog.jsx, RejectDialog.jsx
 Database Migration: None
 ────────────────────────────────────────
 Story: 4.5 Status timeline UI
 Description: Detail page shows verification history as a vertical timeline.
 Difficulty: 🟡 Medium
 Backend Changes: None
 Frontend Changes: components/beneficiary/StatusTimeline.jsx
 Database Migration: None
 ────────────────────────────────────────
 Story: 4.6 Officer pending list view
 Description: Officers see their own pending applications.
 Difficulty: 🟢 Low
 Backend Changes: Backend filter createdBy; route guard
 Frontend Changes: pages/officer/MyBeneficiaries.jsx
 Database Migration: None

 Acceptance Criteria:
 - A pending beneficiary cannot skip to approved.
 - Rejection requires a reason recorded in history.
 - History is append-only — no edits allowed from the API.

 ---
 EPIC 05 — Eligibility Engine

 Objective: Compute a weighted eligibility score for every approved beneficiary and classify priority
 Low/Medium/High.

 Depends on: EPIC 04
 SRS Trace: FR-005, BR-002, ADR-006
 Status: ⬜ Not Started

 Story: 5.1 Configurable weight store
 Description: Settings.eligibilityWeights = {income, familySize, employment, housing, medical, disability,
   vulnerability}. Defaults seeded.
 Difficulty: 🟡 Medium
 Backend Changes: settings.model.js, settings.service.js
 Frontend Changes: None
 Database Migration: Yes — M4 (additive field with default)
 ────────────────────────────────────────
 Story: 5.2 Scoring service
 Description: Pure function calculateScore(beneficiary, weights) returning {score: 0-100, priority}. Unit-testable,

   no DB.
 Difficulty: 🟠 High
 Backend Changes: modules/eligibility/eligibility.service.js (pure functions only)
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 5.3 Score persistence + recompute hook
 Description: Beneficiary.eligibilityScore and Beneficiary.priority updated whenever weights change or beneficiary
   is updated/approved.
 Difficulty: 🟡 Medium
 Backend Changes: beneficiary.service.js calls eligibility.service
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 5.4 Admin weight configuration UI
 Description: /admin/settings/eligibility — sliders or number inputs for each weight. Live preview against a sample

   beneficiary.
 Difficulty: 🟠 High
 Backend Changes: PUT /api/settings already exists; extend payload
 Frontend Changes: pages/admin/EligibilityWeights.jsx
 Database Migration: None
 ────────────────────────────────────────
 Story: 5.5 Priority badge component
 Description: Reusable `<PriorityBadge level="low
 Difficulty: medium
 Backend Changes: high" />` used in beneficiary lists.
 Frontend Changes: 🟢 Low
 Database Migration: None.

 Acceptance Criteria:
 - Every approved beneficiary has a non-null score.
 - Changing a weight recomputes scores for approved beneficiaries.
 - Score formula is pure and tested.

 ---
 EPIC 06 — Donation Management

 Objective: Introduce the organizational Donation concept. Old payments (self-logged charity outflows) is preserved
  as Distributions (renamed) and remains operational until EPIC 07 finishes.

 Depends on: EPIC 02 (auth/roles); P→ EPIC 03 (uses User model for donor)
 SRS Trace: FR-006, FR-010, BR-007
 Status: ⬜ Not Started

 Story: 6.1 Donation schema
 Description: Donation {donor → User, amount, date, paymentMethod, transactionReference, currency, status ∈
   {pending, confirmed, cancelled}, notes, createdBy, timestamps}. Indexes: donor, date, status.
 Difficulty: 🟡 Medium
 Backend Changes: New modules/donation/
 Frontend Changes: None
 Database Migration: Yes — M5
 ────────────────────────────────────────
 Story: 6.2 Donation service + repository
 Description: create, listForDonor, listAll (admin), getById, cancel. Payment methods enum.
 Difficulty: 🟡 Medium
 Backend Changes: donation.service.js, donation.repository.js
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 6.3 Donation routes
 Description: POST /api/donations (donor), GET /api/donations (donor sees own; admin sees all), GET
   /api/donations/:id.
 Difficulty: 🟡 Medium
 Backend Changes: donation.controller.js, donation.routes.js
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 6.4 Donor donation page
 Description: /donor/donate form (amount, method, txn reference) and /donor/donations history table.
 Difficulty: 🟠 High
 Backend Changes: None
 Frontend Changes: pages/donor/Donate.jsx, pages/donor/Donations.jsx
 Database Migration: None
 ────────────────────────────────────────
 Story: 6.5 Donation triggers ledger credit
 Description: On donation.confirm, write a ledger entry (deferred implementation — see EPIC 09). For now, leave a
   TODO at the donation confirmation site.
 Difficulty: 🟢 Low
 Backend Changes: Service hook
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 6.6 Admin donation dashboard widget
 Description: Reuses admin overview coming in EPIC 10. For now, expose /api/donations summary endpoint.
 Difficulty: 🟡 Medium
 Backend Changes: donation.service.summary()
 Frontend Changes: None
 Database Migration: None

 Acceptance Criteria:
 - Donor can record a donation; admin can see all donations.
 - Old payments (now semantically "personal distributions") untouched.

 ---
 EPIC 07 — Allocation Engine

 Objective: Distribute available funds to approved beneficiaries by priority, write allocation records, and update
 the ledger.

 Depends on: EPIC 04 (approved beneficiaries), EPIC 06 (available funds from donations), EPIC 09 (ledger write)
 SRS Trace: FR-007, FR-009 (write-side), BR-001, BR-002, BR-003, BR-006, ADR-007
 Status: ⬜ Not Started

 Story: 7.1 Allocation schema
 Description: Allocation {beneficiary → Beneficiary, donation → Donation (nullable), amount, allocatedBy → User,
   allocationDate, asnafCategory, status, notes, timestamps}.
 Difficulty: 🟡 Medium
 Backend Changes: New modules/allocation/
 Frontend Changes: None
 Database Migration: Yes — M6
 ────────────────────────────────────────
 Story: 7.2 Allocation service — core algorithm
 Description: Pure allocate(availableFund, beneficiaries, options) → allocations[]. Highest score first; prevent
   over-allocation; never go negative (BR-003).
 Difficulty: 🔴 Very High
 Backend Changes: allocation.service.js
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 7.3 Allocation repository + persistence
 Description: Persist allocations inside a Mongoose transaction with the ledger write.
 Difficulty: 🟠 High
 Backend Changes: allocation.repository.js
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 7.4 Allocation routes
 Description: POST /api/allocations/run (admin), GET /api/allocations (admin), GET /api/allocations/beneficiary/:id

   (officer/admin), GET /api/allocations/donor/:donationId (donor, own only).
 Difficulty: 🟠 High
 Backend Changes: allocation.controller.js, allocation.routes.js
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 7.5 Admin allocation UI
 Description: /admin/allocations shows available fund, eligible beneficiaries, dry-run preview, then "Run
   Allocation" button with confirmation.
 Difficulty: 🟠 High
 Backend Changes: None
 Frontend Changes: pages/admin/Allocations.jsx, AllocationPreview.jsx
 Database Migration: None
 ────────────────────────────────────────
 Story: 7.6 Donor impact view
 Description: /donor/impact shows how their donations were allocated.
 Difficulty: 🟡 Medium
 Backend Changes: None
 Frontend Changes: pages/donor/Impact.jsx
 Database Migration: None
 ────────────────────────────────────────
 Story: 7.7 Beneficiary allocation history
 Description: /beneficiary/allocations shows what was received.
 Difficulty: 🟡 Medium
 Backend Changes: None
 Frontend Changes: pages/beneficiary/Allocations.jsx
 Database Migration: None
 ────────────────────────────────────────
 Story: 7.8 Retire old payments semantics
 Description: Rename payments module to distributions; route stays; data stays. Add a doc note that this is the
   personal charity outflow log, distinct from organizational allocations.
 Difficulty: 🟢 Low
 Backend Changes: payments → distributions (path rename + barrel update)
 Frontend Changes: Update imports in useAuditData, LogDistributionDialog, Overview, History, Distributions
 Database Migration: None

 Acceptance Criteria:
 - Admin can run allocation; algorithm never goes negative.
 - Each allocation creates a ledger debit (M6 paired with M7 — see EPIC 09).
 - Existing /api/payments continues to work (now under /api/distributions alias).

 ---
 EPIC 08 — Duplicate Detection

 Objective: Detect duplicate beneficiaries before they enter the database.

 Depends on: EPIC 03 (Beneficiary model exists)
 SRS Trace: FR-008, BR-004
 Status: ⬜ Not Started

 Story: 8.1 Duplicate detection service
 Description: findDuplicates(input) returns matches on (1) exact nid, (2) exact phone, (3) normalized name +
   location fuzzy match.
 Difficulty: 🟠 High
 Backend Changes: modules/duplicatedetection/duplicateDetection.service.js (or beneficiary.service.js extension)
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 8.2 Wire into POST /api/beneficiaries
 Description: Service checks before insert; on match returns 409 with array of candidates. Officer may override
 with
   ?force=true and a reason (audit-logged).
 Difficulty: 🟡 Medium
 Backend Changes: beneficiary.service.create
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 8.3 Admin duplicates dashboard
 Description: /admin/duplicates shows flagged cases.
 Difficulty: 🟡 Medium
 Backend Changes: New GET /api/beneficiaries/duplicates
 Frontend Changes: pages/admin/Duplicates.jsx
 Database Migration: None
 ────────────────────────────────────────
 Story: 8.4 Frontend inline duplicate warning
 Description: Registration form warns the user live before submit.
 Difficulty: 🟡 Medium
 Backend Changes: None
 Frontend Changes: pages/officer/Register.jsx enhancement
 Database Migration: None

 Acceptance Criteria:
 - Two beneficiaries cannot share a NID unless explicitly overridden.
 - Override action is recorded in audit log (EPIC 12).

 ---
 EPIC 09 — Financial Ledger

 Objective: Implement an immutable, append-only ledger as the single source of truth for all fund movements.

 Depends on: EPIC 06 (donations write), EPIC 07 (allocations write)
 SRS Trace: FR-009, BR-007, ADR-008
 Status: ⬜ Not Started

 Story: 9.1 Ledger schema
 Description: LedgerEntry {type ∈ {donation, allocation, adjustment, refund}, direction ∈ {credit, debit}, amount,
   balance, reference (polymorphic), actor, timestamp, immutable: true}.
 Difficulty: 🟠 High
 Backend Changes: New modules/ledger/
 Frontend Changes: None
 Database Migration: Yes — M7
 ────────────────────────────────────────
 Story: 9.2 Ledger write service
 Description: recordCredit, recordDebit enforce running balance; append-only via Mongoose hook that rejects
   updates/deletes.
 Difficulty: 🟠 High
 Backend Changes: ledger.service.js
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 9.3 Ledger hooks from Donation + Allocation
 Description: Donation confirm → credit; Allocation create → debit; both wrapped in Mongoose transactions.
 Difficulty: 🟠 High
 Backend Changes: donation.service.confirm, allocation.service.create
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 9.4 Ledger balance endpoint
 Description: GET /api/ledger/balance (admin), GET /api/ledger/transactions (admin, paginated, filterable).
 Difficulty: 🟡 Medium
 Backend Changes: ledger.controller.js, ledger.routes.js
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 9.5 Admin ledger UI
 Description: /admin/ledger transaction table + balance card.
 Difficulty: 🟡 Medium
 Backend Changes: None
 Frontend Changes: pages/admin/Ledger.jsx
 Database Migration: None
 ────────────────────────────────────────
 Story: 9.6 Donor ledger view
 Description: /donor/ledger shows only credits originating from that donor's donations.
 Difficulty: 🟡 Medium
 Backend Changes: None
 Frontend Changes: pages/donor/Ledger.jsx
 Database Migration: None
 ────────────────────────────────────────
 Story: 9.7 Immutability enforcement tests
 Description: Integration tests confirm that any update or delete against ledgerentries is rejected by the model
   hook.
 Difficulty: 🟢 Low
 Backend Changes: Test files only
 Frontend Changes: None
 Database Migration: None

 Acceptance Criteria:
 - Every donation creates exactly one ledger entry.
 - Every allocation creates exactly one ledger entry.
 - The collection is uneditable at the model layer.
 - Balance is consistent with (sum credits - sum debits) at any time.

 ---
 EPIC 10 — Dashboards

 Objective: Replace the personal-calculator-centric dashboard with role-aware dashboards per SRS.

 Depends on: EPIC 05 (eligibility), EPIC 06 (donations), EPIC 07 (allocations), EPIC 09 (ledger)
 SRS Trace: FR-010, FR-011
 Status: 🟨 Partial → target 🟩 Complete

 Story: 10.1 Backend aggregation endpoints
 Description: /api/dashboard/admin, /api/dashboard/donor, /api/dashboard/officer, /api/dashboard/beneficiary. Each
   returns a single payload tailored to its role.
 Difficulty: 🟠 High
 Backend Changes: New modules/dashboard/ (read-only aggregations)
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 10.2 Split useAuditData into role hooks
 Description: Decompose into useAdminOverview, useDonorOverview, useOfficerOverview, useBeneficiaryOverview.
   Preserve useAuditData as a deprecated alias for one release.
 Difficulty: 🟠 High
 Backend Changes: None
 Frontend Changes: hooks/dashboard/*
 Database Migration: None
 ────────────────────────────────────────
 Story: 10.3 Role-routed dashboard root
 Description: /dashboard reads user.role and renders the appropriate overview page.
 Difficulty: 🟢 Low
 Backend Changes: None
 Frontend Changes: pages/dashboard/Overview.jsx becomes a router
 Database Migration: None
 ────────────────────────────────────────
 Story: 10.4 Admin overview
 Description: Cards: total beneficiaries, pending verifications, approved, donations, available funds, ledger
   balance, recent activity.
 Difficulty: 🟠 High
 Backend Changes: (covered in 10.1)
 Frontend Changes: pages/admin/Overview.jsx
 Database Migration: None
 ────────────────────────────────────────
 Story: 10.5 Donor overview
 Description: Cards: total donated, total allocated, beneficiaries helped, allocation impact, recent donations.
 Difficulty: 🟡 Medium
 Backend Changes: (covered in 10.1)
 Frontend Changes: pages/donor/Overview.jsx
 Database Migration: None
 ────────────────────────────────────────
 Story: 10.6 Officer overview
 Description: Cards: assigned beneficiaries, pending verifications awaiting admin, recent activity.
 Difficulty: 🟡 Medium
 Backend Changes: (covered in 10.1)
 Frontend Changes: pages/officer/Overview.jsx
 Database Migration: None
 ────────────────────────────────────────
 Story: 10.7 Beneficiary overview
 Description: Cards: application status, allocations received.
 Difficulty: 🟡 Medium
 Backend Changes: (covered in 10.1)
 Frontend Changes: pages/beneficiary/Overview.jsx
 Database Migration: None
 ────────────────────────────────────────
 Story: 10.8 Retire old useAuditData alias
 Description: Remove deprecation shim after one release cycle.
 Difficulty: 🟢 Low
 Backend Changes: None
 Frontend Changes: hooks/useAuditData.js deleted
 Database Migration: None

 Acceptance Criteria:
 - Each role sees only data permitted by permissions.js.
 - All Overview pages reuse PageHeader, useDashboard(role) hooks, and shadcn cards.

 ---
 EPIC 11 — Reports

 Objective: Reporting endpoints and pages for donations, allocations, beneficiaries, financial summary.

 Depends on: EPIC 09 (ledger), EPIC 07 (allocations), EPIC 06 (donations)
 SRS Trace: FR-012
 Status: ⬜ Not Started

 ┌───────────┬───────────────────────────────────────┬─────────┬─────────────────┬──────────────────┬────────┐
 │           │                                       │ Difficu │                 │                  │ Databa │
 │   Story   │              Description              │   lty   │ Backend Changes │ Frontend Changes │ se Mig │
 │           │                                       │         │                 │                  │ ration │
 ├───────────┼───────────────────────────────────────┼─────────┼─────────────────┼──────────────────┼────────┤
 │ 11.1      │                                       │         │                 │                  │        │
 │ Reports   │ modules/reports/ with service that    │ 🟡      │ reports.service │ None             │ None   │
 │ module    │ composes aggregation pipelines.       │ Medium  │ .js             │                  │        │
 │ skeleton  │                                       │         │                 │                  │        │
 ├───────────┼───────────────────────────────────────┼─────────┼─────────────────┼──────────────────┼────────┤
 │ 11.2      │ GET /api/reports/donations?from&to&gr │ 🟡      │ reports.control │                  │        │
 │ Donations │ oupBy.                                │ Medium  │ ler.js          │ None             │ None   │
 │ report    │                                       │         │                 │                  │        │
 ├───────────┼───────────────────────────────────────┼─────────┼─────────────────┼──────────────────┼────────┤
 │ 11.3 Allo │ GET /api/reports/allocations?from&to& │ 🟡      │                 │                  │        │
 │ cations   │ asnaf.                                │ Medium  │ Same controller │ None             │ None   │
 │ report    │                                       │         │                 │                  │        │
 ├───────────┼───────────────────────────────────────┼─────────┼─────────────────┼──────────────────┼────────┤
 │ 11.4 Bene │ GET /api/reports/beneficiaries?status │ 🟡      │                 │                  │        │
 │ ficiaries │ &location&priority.                   │ Medium  │ Same controller │ None             │ None   │
 │  report   │                                       │         │                 │                  │        │
 ├───────────┼───────────────────────────────────────┼─────────┼─────────────────┼──────────────────┼────────┤
 │ 11.5      │ GET /api/reports/financial-summary —  │ 🟡      │                 │                  │        │
 │ Financial │ total in/out/balance over a period.   │ Medium  │ Same controller │ None             │ None   │
 │  summary  │                                       │         │                 │                  │        │
 ├───────────┼───────────────────────────────────────┼─────────┼─────────────────┼──────────────────┼────────┤
 │ 11.6      │ /admin/reports with tabbed report     │         │                 │                  │        │
 │ Admin     │ viewers (donations / allocations /    │ 🟠 High │ None            │ pages/admin/Repo │ None   │
 │ reports   │ beneficiaries / financial).           │         │                 │ rts.jsx          │        │
 │ UI        │                                       │         │                 │                  │        │
 └───────────┴───────────────────────────────────────┴─────────┴─────────────────┴──────────────────┴────────┘

 Acceptance Criteria:
 - All reports respect requireRoles('admin').
 - Reports are aggregated server-side; the FE never aggregates more than one page worth of data.

 ---
 EPIC 12 — Audit Logging

 Objective: Append-only audit trail of every important action.

 Depends on: EPIC 02 (auth), can be retro-wired to earlier Epics
 SRS Trace: FR-013, BR-008, ADR-009
 Status: ⬜ Not Started

 Story: 12.1 AuditLog schema
 Description: AuditLog {action, actor → User, targetType, targetId, before, after, ip, userAgent, timestamp,
   immutable: true}.
 Difficulty: 🟡 Medium
 Backend Changes: New modules/audit/
 Frontend Changes: None
 Database Migration: Yes — M8
 ────────────────────────────────────────
 Story: 12.2 Audit service
 Description: audit.log(action, actor, target, meta) — internal helper, used explicitly.
 Difficulty: 🟡 Medium
 Backend Changes: audit.service.js
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 12.3 Wire into existing modules
 Description: Login, register, settings update, beneficiary create/approve/reject, donation create, allocation run,

   ledger adjustments.
 Difficulty: 🟠 High
 Backend Changes: Touch every service
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 12.4 Audit endpoints
 Description: GET /api/audit (admin, paginated, filterable by action/actor/targetType).
 Difficulty: 🟢 Low
 Backend Changes: audit.controller.js, audit.routes.js
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 12.5 Admin audit viewer
 Description: /admin/audit table with filters.
 Difficulty: 🟡 Medium
 Backend Changes: None
 Frontend Changes: pages/admin/Audit.jsx
 Database Migration: None
 ────────────────────────────────────────
 Story: 12.6 Immutability test
 Description: Integration test confirms update/delete is rejected at the model layer.
 Difficulty: 🟢 Low
 Backend Changes: Test files only
 Frontend Changes: None
 Database Migration: None

 Acceptance Criteria:
 - Every action listed in BR-008 produces exactly one audit entry.
 - The collection is uneditable at the model layer.

 ---
 EPIC 13 — Testing

 Objective: Replace the single integration script with a proper suite and add unit/integration tests for every new
 module.

 Depends on: All prior Epics
 SRS Trace: NFR-004
 Status: 🟨 Partial → target 🟩 Complete

 Story: 13.1 Test harness setup
 Description: Replace assert + fetch script with Jest/Vitest. Configure per-module test folders.
 Difficulty: 🟡 Medium
 Backend Changes: package.json, jest.config.js, tests/ skeleton
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 13.2 Auth tests
 Description: Unit + integration covering FR-001 acceptance criteria + authz denials.
 Difficulty: 🟡 Medium
 Backend Changes: tests/auth/*
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 13.3 Beneficiary tests
 Description: CRUD, verification transitions, duplicate detection.
 Difficulty: 🟡 Medium
 Backend Changes: tests/beneficiary/*
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 13.4 Eligibility tests
 Description: Weighted score formula on known inputs.
 Difficulty: 🟡 Medium
 Backend Changes: tests/eligibility/*
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 13.5 Allocation tests
 Description: Algorithm never negative; respects priority; respects remaining balance.
 Difficulty: 🟠 High
 Backend Changes: tests/allocation/*
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 13.6 Ledger tests
 Description: Immutability, balance invariant under load.
 Difficulty: 🟠 High
 Backend Changes: tests/ledger/*
 Frontend Changes: None
 Database Migration: None
 ────────────────────────────────────────
 Story: 13.7 Frontend component tests
 Description: Vitest + React Testing Library for shadcn primitives and feature components.
 Difficulty: 🟡 Medium
 Backend Changes: None
 Frontend Changes: frontend/tests/*
 Database Migration: None
 ────────────────────────────────────────
 Story: 13.8 Remove test-integration.js
 Description: Once the new suite is green, delete the old script.
 Difficulty: 🟢 Low
 Backend Changes: server/test-integration.js removed
 Frontend Changes: None
 Database Migration: None

 Acceptance Criteria:
 - npm test runs in CI with > 80% coverage on critical modules (auth, beneficiary, eligibility, allocation,
 ledger).
 - All SRS FR/NFR acceptance criteria have at least one test.

 ---
 EPIC 14 — Documentation

 Objective: Synchronize every document with the new architecture and produce deliverable artifacts.

 Depends on: All prior Epics
 SRS Trace: NFR-004
 Status: 🟨 Partial → target 🟩 Complete

 ┌────────────────────────┬──────────────────────────────────┬────────────┬──────────┬───────────┬────────────┐
 │         Story          │           Description            │ Difficulty │ Backend  │ Frontend  │ Database   │
 │                        │                                  │            │ Changes  │  Changes  │ Migration  │
 ├────────────────────────┼──────────────────────────────────┼────────────┼──────────┼───────────┼────────────┤
 │                        │ Generate OpenAPI/Swagger from    │            │          │           │            │
 │ 14.1 Update docs/api/  │ route definitions or hand-author │ 🟡 Medium  │ None     │ None      │ None       │
 │                        │  equivalent docs per module.     │            │          │           │            │
 ├────────────────────────┼──────────────────────────────────┼────────────┼──────────┼───────────┼────────────┤
 │                        │ Place in docs/diagram/erd.md     │            │          │           │            │
 │ 14.2 ER diagram        │ (mermaid) reflecting final       │ 🟢 Low     │ None     │ None      │ None       │
 │                        │ collections.                     │            │          │           │            │
 ├────────────────────────┼──────────────────────────────────┼────────────┼──────────┼───────────┼────────────┤
 │ 14.3 Use case diagram  │ Per role.                        │ 🟢 Low     │ None     │ None      │ None       │
 ├────────────────────────┼──────────────────────────────────┼────────────┼──────────┼───────────┼────────────┤
 │ 14.4 DFD (level 0 +    │ Donor/Admin/Officer flows.       │ 🟢 Low     │ None     │ None      │ None       │
 │ level 1)               │                                  │            │          │           │            │
 ├────────────────────────┼──────────────────────────────────┼────────────┼──────────┼───────────┼────────────┤
 │ 14.5 Sequence diagrams │ Allocation run, beneficiary      │ 🟢 Low     │ None     │ None      │ None       │
 │                        │ approval, donation lifecycle.    │            │          │           │            │
 ├────────────────────────┼──────────────────────────────────┼────────────┼──────────┼───────────┼────────────┤
 │ 14.6 Deployment guide  │ Atlas, environment variables,    │ 🟡 Medium  │ None     │ None      │ None       │
 │                        │ CI, prod hardening.              │            │          │           │            │
 ├────────────────────────┼──────────────────────────────────┼────────────┼──────────┼───────────┼────────────┤
 │ 14.7 Update README     │ Reflect new architecture, roles, │ 🟢 Low     │ None     │ None      │ None       │
 │                        │  dashboards.                     │            │          │           │            │
 ├────────────────────────┼──────────────────────────────────┼────────────┼──────────┼───────────┼────────────┤
 │ 14.8 Update            │ Mark every Epic as complete.     │ 🟢 Low     │ None     │ None      │ None       │
 │ .ai/current_state.md   │                                  │            │          │           │            │
 └────────────────────────┴──────────────────────────────────┴────────────┴──────────┴───────────┴────────────┘

 Acceptance Criteria:
 - A new contributor can set up the project using only README.md + docs/.
 - .ai/current_state.md accurately reflects the codebase.

 ---
 Database Migrations — Master Schedule

 ┌─────┬─────────────────────┬──────────────────────────────┬────────────────────┬─────────────────────┬──────┐
 │ ID  │        Name         │     Affected Collections     │        Risk        │     Reversible?     │ Epic │
 ├─────┼─────────────────────┼──────────────────────────────┼────────────────────┼─────────────────────┼──────┤
 │ M1  │ Role expansion      │ users (rename role values)   │ Low (preserves IDs │ Yes (down-migration │ 02   │
 │     │                     │                              │  and tokens)       │  script)            │      │
 ├─────┼─────────────────────┼──────────────────────────────┼────────────────────┼─────────────────────┼──────┤
 │ M2  │ Beneficiary         │ new beneficiaries            │ None (additive)    │ Yes (drop)          │ 03   │
 │     │ collection created  │                              │                    │                     │      │
 ├─────┼─────────────────────┼──────────────────────────────┼────────────────────┼─────────────────────┼──────┤
 │     │ Beneficiary status  │ beneficiaries (add           │ Low (additive      │                     │      │
 │ M3  │ history embedded    │ verificationHistory[])       │ field, defaults to │ Yes                 │ 04   │
 │     │                     │                              │  [])               │                     │      │
 ├─────┼─────────────────────┼──────────────────────────────┼────────────────────┼─────────────────────┼──────┤
 │ M4  │ Eligibility weights │ settings (add                │ Low (additive,     │ Yes                 │ 05   │
 │     │  added              │ eligibilityWeights)          │ seeded)            │                     │      │
 ├─────┼─────────────────────┼──────────────────────────────┼────────────────────┼─────────────────────┼──────┤
 │ M5  │ Donation collection │ new donations                │ None (additive)    │ Yes                 │ 06   │
 │     │  created            │                              │                    │                     │      │
 ├─────┼─────────────────────┼──────────────────────────────┼────────────────────┼─────────────────────┼──────┤
 │ M6  │ Allocation          │ new allocations              │ None (additive)    │ Yes                 │ 07   │
 │     │ collection created  │                              │                    │                     │      │
 ├─────┼─────────────────────┼──────────────────────────────┼────────────────────┼─────────────────────┼──────┤
 │ M7  │ Ledger collection   │ new ledgerentries            │ None (additive)    │ Yes                 │ 09   │
 │     │ created             │                              │                    │                     │      │
 ├─────┼─────────────────────┼──────────────────────────────┼────────────────────┼─────────────────────┼──────┤
 │ M8  │ Audit collection    │ new auditlogs                │ None (additive)    │ Yes                 │ 12   │
 │     │ created             │                              │                    │                     │      │
 └─────┴─────────────────────┴──────────────────────────────┴────────────────────┴─────────────────────┴──────┘

 Migration policy:
 - Every migration is a standalone Node script under server/migrations/NNN-name.js.
 - Migrations are idempotent: re-running on an already-migrated DB is a no-op.
 - Migrations log a header row that the bootstrap script can read to know which have run.
 - Migrations are committed; they run at server boot only in development unless an explicit --migrate flag is
 passed.

 ---
 Frontend Changes — Summary

 ┌───────────────┬─────────────────────────────────────────────────────────────────────────────────────────────┐
 │    Concern    │                                          Approach                                           │
 ├───────────────┼─────────────────────────────────────────────────────────────────────────────────────────────┤
 │               │ Adopt the feature-based layout from .ai/architecture.md:                                    │
 │ Folder        │ features/{beneficiary,donation,allocation,ledger,eligibility,verification,audit}/ each      │
 │ structure     │ containing components/, hooks/, services/, pages/. Top-level pages/ keeps role-shell pages  │
 │               │ (Home, Login, Register).                                                                    │
 ├───────────────┼─────────────────────────────────────────────────────────────────────────────────────────────┤
 │ Shared        │ Reuse everything currently in components/dashboard/ and components/ui/. Add                 │
 │ components    │ <PriorityBadge>, <RoleGuard>, <StatusTimeline>, <LedgerEntryRow>.                           │
 ├───────────────┼─────────────────────────────────────────────────────────────────────────────────────────────┤
 │ Routing       │ Move to nested role routes: /admin/*, /officer/*, /donor/*, /beneficiary/*, plus shared     │
 │               │ /dashboard shell that branches by role.                                                     │
 ├───────────────┼─────────────────────────────────────────────────────────────────────────────────────────────┤
 │               │ Keep AuthContext for identity. Replace useAuditData with per-role hooks (EPIC 10).          │
 │ State         │ Introduce useDonations, useAllocations, useBeneficiaries, useLedger, useAuditLog hooks,     │
 │               │ each backed by a typed service module.                                                      │
 ├───────────────┼─────────────────────────────────────────────────────────────────────────────────────────────┤
 │               │ Extend lib/api.js with module-specific files:                                               │
 │ API client    │ lib/api/{beneficiary,donation,allocation,ledger,audit,eligibility}.js. Each wraps axios     │
 │               │ calls with typed signatures.                                                                │
 ├───────────────┼─────────────────────────────────────────────────────────────────────────────────────────────┤
 │ Theme         │ Keep index.css Relate theme unchanged. Remove dead dark: tokens or wire them up (decision   │
 │               │ tracked in Story 1.6).                                                                      │
 ├───────────────┼─────────────────────────────────────────────────────────────────────────────────────────────┤
 │ Form patterns │ Adopt a shared <FormField> wrapper + Zod schema hook for validation parity across modules.  │
 ├───────────────┼─────────────────────────────────────────────────────────────────────────────────────────────┤
 │ Mobile        │ Reuse Sheet drawer pattern from DashboardLayout for new module sub-pages.                   │
 │ experience    │                                                                                             │
 ├───────────────┼─────────────────────────────────────────────────────────────────────────────────────────────┤
 │ Backward      │ All existing dashboard pages (/dashboard, /dashboard/history, /dashboard/distributions,     │
 │ compatibility │ /admin/dashboard) remain functional throughout the migration; new role-routed pages are     │
 │               │ added alongside.                                                                            │
 └───────────────┴─────────────────────────────────────────────────────────────────────────────────────────────┘

 ---
 Backend Changes — Summary

 ┌─────────────────┬───────────────────────────────────────────────────────────────────────────────────────────┐
 │     Concern     │                                         Approach                                          │
 ├─────────────────┼───────────────────────────────────────────────────────────────────────────────────────────┤
 │ Module shape    │ Adopt the full module template (model, controller, service, repository, validation,       │
 │                 │ constants, routes, index).                                                                │
 ├─────────────────┼───────────────────────────────────────────────────────────────────────────────────────────┤
 │ Layering        │ Controller → Service → Repository → Model. No cross-layer skipping except for trivial     │
 │                 │ reads.                                                                                    │
 ├─────────────────┼───────────────────────────────────────────────────────────────────────────────────────────┤
 │ Validation      │ Zod (or Joi) schemas per module, mounted as middleware before controllers.                │
 ├─────────────────┼───────────────────────────────────────────────────────────────────────────────────────────┤
 │ Errors          │ Centralized AppError class; error.middleware renders {success:false, message, errors[]}.  │
 ├─────────────────┼───────────────────────────────────────────────────────────────────────────────────────────┤
 │ Transactions    │ Mandatory for any flow touching multiple collections (donation + ledger; allocation +     │
 │                 │ ledger).                                                                                  │
 ├─────────────────┼───────────────────────────────────────────────────────────────────────────────────────────┤
 │ Indexes         │ Defined in every model. Documented in ER diagram.                                         │
 ├─────────────────┼───────────────────────────────────────────────────────────────────────────────────────────┤
 │ Permissions     │ requireRoles(...roles) middleware; requirePermission(action) for fine-grained checks.     │
 │                 │ Permissions matrix lives in server/shared/permissions.js.                                 │
 ├─────────────────┼───────────────────────────────────────────────────────────────────────────────────────────┤
 │ Audit           │ audit.log(...) called explicitly inside services.                                         │
 ├─────────────────┼───────────────────────────────────────────────────────────────────────────────────────────┤
 │ Backward        │ Existing endpoints (/api/auth/*, /api/settings/*, /api/zakat/*, /api/payments/*) remain   │
 │ compatibility   │ operational until their replacement is live and deprecation is announced. /api/payments   │
 │                 │ becomes an alias of /api/distributions during EPIC 07.                                    │
 ├─────────────────┼───────────────────────────────────────────────────────────────────────────────────────────┤
 │ Config          │ MONGO_URI, JWT_SECRET, PORT, NODE_ENV required. No hard-coded fallbacks. Optional:        │
 │                 │ ALLOWED_ORIGINS, LOG_LEVEL.                                                               │
 ├─────────────────┼───────────────────────────────────────────────────────────────────────────────────────────┤
 │ Tests           │ Jest/Vitest with a real Mongo (Testcontainers) for integration; mocks for unit.           │
 └─────────────────┴───────────────────────────────────────────────────────────────────────────────────────────┴───────────────────────┘

 ---
 Dependency Graph (Story-Level, Critical Path)

 EPIC 01  →  EPIC 02  ─┬─→  EPIC 03  →  EPIC 04  →  EPIC 05  ─┐
                       │                                       │
                       ├─→  EPIC 06  ──────────────────────────┼─→  EPIC 07  ─→  EPIC 10
                       │                                       │        │
                       ├─→  EPIC 08 (after 03) ───────────────┘        │
                       │                                                │
                       └─────────────────────────────────────────────→├─→  EPIC 09
                                                                        │
                                                                        └─→  EPIC 11

 EPIC 12 can be retrofitted after EPIC 02.
 EPIC 13 + EPIC 14 follow after all functional Epics.

 Critical path: 01 → 02 → 03 → 04 → 05 → 07 → 10 → 13 → 14
 Parallelizable: 06 (independent until 07), 08 (independent until 07), 09 (parallel until 07 writes), 11 (after
 09), 12 (after 02).

 ---
 Effort Estimate Summary

 ┌────────────────────┬───────────────┬──────────────┬───────────────┬────────────────────────────┐
 │        Epic        │  Difficulty   │ Backend Days │ Frontend Days │ Calendar Days (single dev) │
 ├────────────────────┼───────────────┼──────────────┼───────────────┼────────────────────────────┤
 │ 01 — Foundation    │ 🟡 Medium     │ 2            │ 1             │ 3                          │
 ├────────────────────┼───────────────┼──────────────┼───────────────┼────────────────────────────┤
 │ 02 — RBAC          │ 🟠 High       │ 4            │ 2             │ 5                          │
 ├────────────────────┼───────────────┼──────────────┼───────────────┼────────────────────────────┤
 │ 03 — Beneficiary   │ 🟠 High       │ 4            │ 4             │ 6                          │
 ├────────────────────┼───────────────┼──────────────┼───────────────┼────────────────────────────┤
 │ 04 — Verification  │ 🟡 Medium     │ 3            │ 3             │ 5                          │
 ├────────────────────┼───────────────┼──────────────┼───────────────┼────────────────────────────┤
 │ 05 — Eligibility   │ 🟠 High       │ 4            │ 3             │ 5                          │
 ├────────────────────┼───────────────┼──────────────┼───────────────┼────────────────────────────┤
 │ 06 — Donations     │ 🟡 Medium     │ 3            │ 3             │ 4                          │
 ├────────────────────┼───────────────┼──────────────┼───────────────┼────────────────────────────┤
 │ 07 — Allocation    │ 🔴 Very High  │ 6            │ 5             │ 8                          │
 ├────────────────────┼───────────────┼──────────────┼───────────────┼────────────────────────────┤
 │ 08 — Duplicates    │ 🟡 Medium     │ 3            │ 2             │ 3                          │
 ├────────────────────┼───────────────┼──────────────┼───────────────┼────────────────────────────┤
 │ 09 — Ledger        │ 🟠 High       │ 5            │ 3             │ 6                          │
 ├────────────────────┼───────────────┼──────────────┼───────────────┼────────────────────────────┤
 │ 10 — Dashboards    │ 🟠 High       │ 3            │ 5             │ 6                          │
 ├────────────────────┼───────────────┼──────────────┼───────────────┼────────────────────────────┤
 │ 11 — Reports       │ 🟡 Medium     │ 3            │ 3             │ 4                          │
 ├────────────────────┼───────────────┼──────────────┼───────────────┼────────────────────────────┤
 │ 12 — Audit         │ 🟠 High       │ 4            │ 2             │ 5                          │
 ├────────────────────┼───────────────┼──────────────┼───────────────┼────────────────────────────┤
 │ 13 — Testing       │ 🟠 High       │ 6            │ 3             │ 7                          │
 ├────────────────────┼───────────────┼──────────────┼───────────────┼────────────────────────────┤
 │ 14 — Documentation │ 🟢 Low/Medium │ 1            │ 1             │ 3                          │
 └────────────────────┴───────────────┴──────────────┴───────────────┴────────────────────────────┘

 Total: ~70 calendar days for a single developer (~14 weeks). Compress to ~8 weeks with two developers (one
 backend-led, one frontend-led) working in parallel on independent Epics.

 ---
 Risk Hot-Spots

 1. EPIC 07 (Allocation Engine) — algorithm correctness, idempotency, transaction handling. Highest technical risk;
  allocate the most experienced reviewer.
 2. EPIC 09 (Ledger) — immutability and balance invariants must be enforced at the model layer, not just the
 service layer, or a future bug bypasses them.
 3. EPIC 02 (RBAC migration M1) — running role-expansion while old tokens are in flight can produce 403s. Mitigate
 by accepting both old and new role values during a 1-week deprecation window.
 4. EPIC 12 (Audit retro-wiring) — easy to miss audit calls. Mitigation: a code-review checklist, plus a test that
 ensures every controller that mutates state has at least one matching audit.log() in its trace.
 5. Documentation drift — .ai/current_state.md is currently 30–35% accurate; updating it Story-by-Story is the only
  way to prevent it from going stale again.
