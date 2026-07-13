
# ZakatFlow Coding Rules

Version: 2.0
Status: Project Standard

This document defines the coding standards that every contributor and AI assistant must follow.

These rules exist to keep the codebase clean, consistent, maintainable, and scalable.

If any generated code violates these rules, it should be considered incomplete.

---

# Core Principles

Every implementation should prioritize:

- Readability over cleverness
- Maintainability over speed of writing
- Consistency over personal preference
- Simplicity over unnecessary abstraction
- Explicit code over magic

Someone unfamiliar with the project should understand the code with minimal explanation.

---

# General Rules

Always

- Write clean code.
- Prefer descriptive names.
- Keep files focused.
- Keep functions small.
- Avoid duplicate logic.
- Follow existing architecture.

Never

- Copy-paste business logic.
- Introduce dead code.
- Leave TODOs without explanation.
- Create unnecessary abstractions.
- Change unrelated files.

---

# Project Philosophy

Before writing code ask:

1. Does this satisfy the SRS?

2. Does this match the architecture?

3. Does this reuse existing code?

4. Is there a simpler solution?

5. Can another developer understand this easily?

If the answer is "No", redesign before implementing.

---

# Naming Conventions

## Variables

Good

```js
beneficiary
eligibilityScore
allocationAmount
availableFund
```

Bad

```js
x
temp
obj
data1
```

---

## Functions

Use verbs.

Good

```js
calculateEligibility()

approveBeneficiary()

allocateFunds()

recordDonation()
```

Bad

```js
beneficiary()

handle()

process()

doStuff()
```

---

## Components

PascalCase

```
BeneficiaryTable

DonationCard

AllocationChart
```

---

## Hooks

```
useBeneficiaries()

useDonations()

useLedger()
```

---

## Files

```
beneficiary.service.js

beneficiary.routes.js

beneficiary.validation.js
```

Never

```
beneficiaryServiceNew.js

helper2.js

utilsFinal.js
```

---

# Folder Rules

Every feature owns its code.

Example

```
modules/

beneficiary/

beneficiary.model.js

beneficiary.service.js

beneficiary.controller.js

beneficiary.routes.js

beneficiary.validation.js
```

Do not place feature logic inside unrelated modules.

---

# Function Rules

Functions should

- Do one thing
- Be easy to test
- Avoid side effects
- Return predictable values

Prefer

```js
calculateScore()
```

over

```js
calculateScoreAndUpdateDatabaseAndSendEmail()
```

---

# Controller Rules

Controllers should only

- Receive request
- Validate request
- Call service
- Return response

Controllers should NOT

- Calculate eligibility
- Allocate funds
- Query multiple collections
- Contain business rules

Business logic belongs inside services.

---

# Service Rules

Services contain

- Business rules
- Validation
- Calculations
- Transactions
- Coordination between repositories

Example

```
approveBeneficiary()

calculateEligibility()

allocateFunds()
```

---

# Repository Rules

Repositories are responsible only for database operations.

Good

```
findById()

create()

update()

delete()

findPending()
```

Repositories should not contain business decisions.

---

# React Rules

Prefer

Small reusable components.

Avoid

Large page components exceeding approximately 250 lines.

Extract reusable UI when repeated.

---

# State Management

Keep state as local as possible.

Order of preference

1.

Component State

↓

2.

Context

↓

3.

Global Store (only if necessary)

Do not put everything into Context.

---

# Props

Pass only required props.

Avoid prop drilling through many layers.

If multiple nested components need the same data, consider Context or a custom hook.

---

# Styling

Use

Tailwind CSS

Shadcn UI

Utility classes

Avoid

Inline styles

Random spacing

Magic values

Example

Good

```html
class="p-4 rounded-lg border"
```

Bad

```html
style="padding:17px"
```

---

# Forms

Every form must include

- Validation
- Loading state
- Disabled submit while loading
- Error handling
- Success feedback

Never trust frontend validation alone.

---

# API Rules

RESTful naming

Good

```
GET /beneficiaries

POST /beneficiaries

PUT /beneficiaries/:id

DELETE /beneficiaries/:id
```

Bad

```
POST /getBeneficiary

POST /updateBeneficiary

POST /deleteBeneficiary
```

---

# Response Format

Always

Success

```json
{
  "success": true,
  "message": "Beneficiary created successfully.",
  "data": {}
}
```

Error

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": []
}
```

Maintain this format everywhere.

---

# Error Handling

Never

```js
catch (e) {}
```

Always

- Log meaningful errors.
- Return user-friendly messages.
- Hide internal server details.
- Use centralized error middleware.

---

# Validation

Validate

- Request body
- URL params
- Query params
- ObjectIds
- Required fields
- Data types

Reject invalid input before business logic executes.

---

# MongoDB Rules

Use indexes for

- NID
- Phone
- Email
- Status
- Eligibility Score

Use

```
lean()
```

for read-only queries when possible.

Avoid unnecessary populate() calls.

---

# Security Rules

Always

- Hash passwords
- Validate JWT
- Authorize roles
- Sanitize user input
- Protect admin routes

Never

- Store plain passwords
- Trust client input
- Expose secrets
- Return stack traces

---

# Performance Rules

Avoid

- N+1 queries
- Large payloads
- Duplicate database reads
- Unnecessary re-renders

Prefer

Pagination

Filtering

Sorting

Aggregation

Indexes

---

# Logging

Important actions should generate audit logs.

Examples

- Login
- Registration
- Approval
- Allocation
- Donation
- Settings update

Audit logs should never be deleted.

---

# Testing Rules

Every feature should include

- Happy path tests
- Validation tests
- Authorization tests
- Failure cases

Critical business logic must be tested before merging.

---

# Documentation Rules

Whenever a feature changes, update

- API documentation
- Architecture documentation
- README if applicable
- SRS traceability (if requirements are affected)

Documentation is part of the implementation.

---

# Git Rules

One feature per commit.

Example

```
feat: beneficiary registration

feat: eligibility engine

feat: allocation algorithm

fix: duplicate beneficiary detection

refactor: authentication middleware
```

Avoid large commits containing unrelated changes.

---

# Refactoring Rules

Before deleting existing code

Ask

- Is it reusable?
- Is it referenced elsewhere?
- Does it conflict with the SRS?

Prefer improving existing code over rewriting unless the design is fundamentally incorrect.

---

# AI Assistant Rules

When implementing a task:

1. Read the relevant section of the SRS first.
2. Follow the architecture document.
3. Reuse existing code where possible.
4. Modify only the files required for the current task.
5. Keep changes small and focused.
6. Explain architectural decisions when introducing new patterns.
7. Generate tests when adding business logic.
8. Do not continue into the next feature unless explicitly instructed.
9. If requirements are ambiguous, ask for clarification instead of making assumptions.
10. Prioritize correctness, readability, and maintainability over generating large amounts of code quickly.

This document is the coding standard for the ZakatFlow project. All human contributors and AI assistants should follow it consistently.