# Architecture Decision Records (ADR)

Project: ZakatFlow
Version: 2.0
Status: Living Document

---

# Purpose

This document records significant architectural and technical decisions made during the development of ZakatFlow.

Every major decision should include:

- Context
- Decision
- Alternatives considered
- Consequences

This document prevents future contributors and AI assistants from reversing previous architectural decisions without understanding why they were made.

---

# ADR-001

Title

Use MERN Stack

Status

Accepted

Date

2026-07-13

## Context

The project is a university software engineering project requiring rapid development, moderate complexity, and full-stack implementation.

## Decision

Use

- React
- Node.js
- Express
- MongoDB
- Mongoose

## Alternatives Considered

- Laravel
- Django
- Spring Boot
- Next.js Full Stack

## Reason

The development team is most experienced with MERN.

It allows rapid iteration while remaining suitable for the project requirements.

## Consequences

Positive

- Fast development
- Large ecosystem
- Easy deployment

Negative

- No relational database constraints
- Manual transaction handling

---

# ADR-002

Title

Use JWT Authentication

Status

Accepted

## Context

The system requires authentication for multiple user roles.

## Decision

Use JWT access tokens.

Passwords stored using bcrypt hashing.

## Alternatives

- Session Authentication
- OAuth Only

## Reason

JWT integrates well with React SPA architecture.

## Consequences

Positive

Stateless authentication.

Simple deployment.

Negative

Token expiration must be handled carefully.

---

# ADR-003

Title

Feature-Based Folder Structure

Status

Accepted

## Context

The project will continue growing throughout development.

## Decision

Organize backend by business features rather than technical layers.

Example

```
modules/

auth/

beneficiary/

donation/

allocation/

ledger/
```

## Alternatives

Layer-based

```
controllers/

models/

routes/

services/
```

## Reason

Feature-based architecture improves scalability and maintainability.

---

# ADR-004

Title

Keep Personal Zakat Calculator

Status

Accepted

## Context

The original project already includes a personal Zakat calculator.

Although not part of the SRS, it provides additional value.

## Decision

Retain the calculator.

Move it into the Donor experience.

Rename as

"Calculate My Zakat"

before making a donation.

## Consequences

Positive

Reuses existing work.

Adds value.

Improves demonstration.

---

# ADR-005

Title

Beneficiary-Centric Architecture

Status

Accepted

## Context

Current implementation revolves around

Calculation

↓

Payments

The SRS revolves around

Beneficiaries

↓

Verification

↓

Allocation

## Decision

Refactor the project so Beneficiary becomes the central domain entity.

## Consequences

Existing payment module will be redesigned.

Dashboard will be rebuilt.

---

# ADR-006

Title

Weighted Eligibility Scoring

Status

Accepted

## Context

Beneficiaries require objective prioritization.

## Decision

Eligibility will be calculated using configurable weighted factors.

Example

Income

Family Size

Employment

Housing

Medical Condition

Disability

Vulnerability

## Alternatives

Manual approval only.

## Reason

Provides transparency and repeatability.

---

# ADR-007

Title

Allocation Strategy

Status

Accepted

## Context

Funds should be distributed fairly.

## Decision

Allocation algorithm

Available Fund

↓

Approved Beneficiaries

↓

Sort by Priority

↓

Highest Score First

↓

Allocate

↓

Update Ledger

## Alternatives

Manual allocation only.

## Consequences

Transparent distribution.

Reproducible allocation.

---

# ADR-008

Title

Financial Ledger

Status

Accepted

## Context

Payment history is insufficient for financial auditing.

## Decision

Every financial event creates immutable ledger entries.

Examples

Donation

Allocation

Adjustment

Refund (future)

## Reason

Ensures accountability.

---

# ADR-009

Title

Audit Logging

Status

Accepted

## Context

Administrative actions should be traceable.

## Decision

Log

Login

Approval

Allocation

Settings

Deletion

Role changes

## Consequences

Supports transparency.

Improves debugging.

---

# ADR-010

Title

Role-Based Access Control

Status

Accepted

## Decision

Supported roles

Admin

FieldOfficer

Donor

Beneficiary

Permissions enforced by backend middleware.

Frontend hides UI but never replaces backend authorization.

---

# ADR-011

Title

Incremental Refactor

Status

Accepted

## Context

The project already contains working functionality.

## Decision

Refactor incrementally.

Never rewrite the entire project.

Migration path

Old Module

↓

New Module

↓

Testing

↓

Replace

---

# ADR-012

Title

Documentation First

Status

Accepted

## Decision

Every completed Story updates

- backlog.md
- current_state.md
- README
- API documentation
- ADR (if applicable)

Documentation is part of the Definition of Done.

---

# Future ADR Template

Copy this template for every major decision.

---

# ADR-XXX

Title

Status

Accepted / Proposed / Deprecated

Date

YYYY-MM-DD

## Context

Why is this decision needed?

## Decision

What was decided?

## Alternatives

What else was considered?

## Reason

Why was this option chosen?

## Consequences

Positive

Negative

## Related Requirements

FR-XXX

NFR-XXX

BR-XXX

---

# AI Instructions

Before making any architectural change:

1. Read existing ADRs.
2. Check if the decision already exists.
3. If introducing a new architectural pattern, create a new ADR.
4. Never silently reverse an accepted ADR.
5. Reference ADR IDs in implementation notes where appropriate.

This document preserves architectural consistency throughout the lifetime of the project.