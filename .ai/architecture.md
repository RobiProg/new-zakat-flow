# ZakatFlow Architecture

Version: 2.0
Status: Target Architecture
Pattern: Feature-Based Modular MERN Architecture

---

# Architecture Goals

The architecture should be:

- Modular
- Scalable
- Testable
- Maintainable
- Easy for new developers to understand
- Suitable for production deployment
- Easy to extend with new modules

The system must follow Separation of Concerns.

Business logic must never be tightly coupled to routing, UI, or database implementation.

---

# High-Level Architecture

```
                React Frontend
                      │
                      │ REST API
                      ▼
              Express API Server
                      │
      ┌───────────────┼────────────────┐
      │               │                │
 Authentication   Business Logic    Infrastructure
      │               │                │
      └───────────────┼────────────────┘
                      │
                 MongoDB Database
```

---

# Backend Architecture

The backend follows Feature-Based Modular Architecture.

```
server/

config/

middleware/

shared/

modules/

tests/

server.js
```

Every business feature lives inside its own module.

Example

```
modules/

auth/

beneficiary/

donation/

allocation/

ledger/

eligibility/

dashboard/

settings/

audit/
```

Every module should be independent.

---

# Module Structure

Every module follows the same layout.

```
beneficiary/

beneficiary.model.js

beneficiary.controller.js

beneficiary.service.js

beneficiary.repository.js

beneficiary.routes.js

beneficiary.validation.js

beneficiary.constants.js

index.js
```

> **Canonical 7-File Module Template** (per Story 1.4 documentation;
> supersedes the older `(optional)` annotation on `repository.js`).
> Every new or refactored module MUST conform to this shape:

| File | Single Responsibility | Allowed to depend on | Forbidden |
|---|---|---|---|
| `*.model.js` | Mongoose schema only (fields, indexes, pre-save hooks). | mongoose, sibling `*.constants.js`. | Business rules, request parsing, HTTP status codes. |
| `*.repository.js` | Thin DB accessors — find / create / update / delete / findPending-shaped named functions. | the module's own `*.model.js`. | Business rules, validation, request/response handling, peer's models or repositories. |
| `*.service.js` | Business rules, validation, calculations, transactions, cross-module coordination. | the module's `*.repository.js`, the module's `*.model.js` (for schema-only access), `*.constants.js`, **peer modules' `*.service.js`**. | HTTP request/response, raw DB calls, `req`/`res`. |
| `*.controller.js` | HTTP transport: parse `req.body`/`req.params`, call `service.<fn>`, return JSON. | the module's `*.service.js`, `*.constants.js`, middleware. | Business rules, validation decisions, the model class, Mongoose calls. |
| `*.routes.js` | Express routes only — bind HTTP methods + paths to controllers and middleware. | the module's `*.controller.js`, route-level middleware (e.g. `protect`, `adminOnly`). | Anything that isn't a route declaration. |
| `*.validation.js` | Request schemas (registered with `validate.middleware` once a validator library is picked; placeholder body until then). | external validator library, `*.constants.js` for enum re-use. | DB calls, business rules. |
| `*.constants.js` | Module-local enums, defaults, message strings, magic-number elimination. | frozen `Object.freeze` exports. | Logic, DB calls. |
| `index.js` | Public barrel — re-exports `{ router, Model, service }` so other modules and `app.js` depend on the module's surface, not its internals. | the module's own files only. | Peers' internals. |

Rules

Controller

- HTTP only
- No business logic

Service

- Business logic
- Validation
- Rules
- Transactions

Repository

- Database access only

Model

- Schema only

Routes

- Express routes only

Validation

- Request validation

Constants

- Shared enums

---

# API Layer

Flow

```
Client

↓

Routes

↓

Middleware

↓

Controller

↓

Service

↓

Repository

↓

MongoDB
```

Never skip layers unless the operation is extremely simple.

---

# Authentication Flow

```
Login

↓

JWT Generated

↓

Client Stores Token

↓

Protected Route

↓

Middleware

↓

Role Validation

↓

Controller
```

JWT should remain the authentication mechanism.

Passwords must always be hashed.

---

# Role-Based Access Control

Supported Roles

```
Admin

FieldOfficer

Donor

Beneficiary
```

Permission examples

Admin

- Full access

Field Officer

- Beneficiary CRUD
- Cannot allocate funds

Donor

- Donations
- Dashboard

Beneficiary

- View own profile
- View allocation status

Authorization must be middleware-based.

Never check permissions inside React components.

---

# Frontend Architecture

```
frontend/

src/

app/

assets/

components/

features/

hooks/

layouts/

lib/

pages/

services/

stores/

types/

utils/

routes/

styles/
```

Feature folders should contain everything related to that feature.

Example

```
features/

beneficiary/

components/

pages/

hooks/

services/

types/

validation/
```

Avoid creating huge global component folders.

---

# Theming

The project uses Tailwind CSS v4 with custom design tokens declared in `frontend/src/index.css`.

**Light mode is the only theme.** A dark theme was deliberately removed in Story 1.6 because:

- The `.dark { … }` CSS variable overrides were defined but never applied (no React code path toggled a `.dark` ancestor on `<html>` or any container).
- The `@custom-variant dark` Tailwind directive enabled `dark:` tokens in three UI primitive files (`components/ui/button.jsx`, `select.jsx`, `tabs.jsx`) that were again unreachable at runtime.
- Removing the dead code eliminates a misleading visual contract: a future Story that flips the toggle on by accident would produce an unbalanced, low-contrast palette using the `oklch()` greyscale defaults.

**To reintroduce dark mode properly, a future Story must:**

1. Design a balanced dark palette (the current `:root` is the only source of truth; no `.dark` block must be reintroduced by copy-paste from old code).
2. Add a `useTheme` hook or context provider that toggles `document.documentElement.classList` (`'dark'`).
3. Persist the user's choice (`localStorage`) and read `prefers-color-scheme` only as a first-load default.
4. Provide a UI toggle in the navbar / layout.
5. Re-declare `@custom-variant dark` and re-add the variant strings to the UI primitives deliberately, with a token-design pass.

Until then, the canonical rule is: **never commit a `dark:` token**, **never commit a `.dark { … }` selector block**, **never wire `prefers-color-scheme` into React**.

---

# Component Rules

Prefer

```
Small

Reusable

Composable

Single Responsibility
```

Avoid

```
Large pages with 500+ lines

Deep prop drilling

Duplicated UI
```

---

# Routing

Public Routes

```
/

about

login

register

calculator

donate
```

Private Routes

```
dashboard

profile
```

Admin

```
admin

admin/users

admin/beneficiaries

admin/donations

admin/allocations

admin/reports

admin/settings
```

Field Officer

```
officer

officer/register

officer/beneficiaries
```

---

# Database Design

Primary Collections

```
users

beneficiaries

donations

allocations

ledger

audit_logs

settings
```

Future Collections

```
notifications

reports

documents
```

---

# Entity Relationships

```
User

│

├── Donation

│

├── Allocation

│

└── AuditLog


Beneficiary

│

├── Eligibility

│

└── Allocation


Donation

│

└── Ledger


Allocation

│

└── Ledger
```

---

# Business Flow

## Beneficiary Flow

```
Officer

↓

Register

↓

Pending

↓

Admin Verification

↓

Approved

↓

Eligibility Score

↓

Ready for Allocation
```

---

## Donation Flow

```
Donor

↓

Donation

↓

Ledger Credit

↓

Available Fund
```

---

## Allocation Flow

```
Available Fund

↓

Eligible Beneficiaries

↓

Priority Ranking

↓

Allocation

↓

Ledger Debit

↓

Audit Log
```

---

# Validation Strategy

Every endpoint must validate:

- Body
- Params
- Query
- Authentication
- Authorization

Validation should happen before controllers execute.

Never trust frontend validation.

---

# Error Handling

Centralized error middleware.

Standard response

```
{
    "success": false,
    "message": "...",
    "errors": []
}
```

Success response

```
{
    "success": true,
    "data": {}
}
```

Keep response format consistent across every endpoint.

---

# Logging

Every important operation should generate an audit log.

Examples

- Login
- Registration
- Beneficiary approval
- Donation
- Allocation
- Settings update

Audit logs should never be editable.

---

# Testing Strategy

Each module should include:

- Unit Tests
- Integration Tests
- API Tests

Critical modules

- Authentication
- Beneficiary
- Allocation
- Ledger

must have high test coverage.

---

# Code Organization Rules

Prefer

- Composition over inheritance
- Feature-based organization
- Reusable utilities
- Explicit naming
- Small functions
- Dependency injection where appropriate

Avoid

- Circular dependencies
- Utility dumping grounds
- Massive controllers
- Duplicate business logic
- Global mutable state

---

# Performance Guidelines

- Paginate large lists.
- Index searchable MongoDB fields.
- Use lean() where appropriate.
- Avoid unnecessary database queries.
- Cache infrequently changing settings if needed.
- Optimize dashboard aggregations.

---

# Security Guidelines

Always

- Hash passwords
- Validate JWT
- Sanitize input
- Validate ObjectIds
- Escape user input where necessary
- Use HTTPS in production
- Protect admin routes
- Never expose internal errors

---

# Documentation Rules

Every module should contain:

- Purpose
- API Endpoints
- Request Format
- Response Format
- Validation Rules
- Business Rules

Update documentation whenever functionality changes.

---

# AI Development Rules

When implementing new features:

1. Reuse existing architecture whenever possible.
2. Follow the feature-based module structure.
3. Do not introduce inconsistent patterns.
4. Keep controllers thin.
5. Place business rules inside services.
6. Do not modify unrelated modules.
7. Preserve backward compatibility where practical.
8. Write maintainable code over clever code.
9. Generate tests for new business logic.
10. Stop after completing the requested feature instead of continuing into unrelated work.

This architecture document is the source of truth for all implementation decisions unless explicitly overridden by the SRS.