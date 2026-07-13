The biggest issue is that your current implementation is solving a **different problem** than the one your SRS describes.

Your SRS describes **a Zakat Distribution Management System** for organizations. The current project is primarily a **Personal Zakat Calculator & Tracker**. 

That means adding features on top won't be enough. You need a structured refactor so that, by the end, the software matches the SRS while preserving useful parts of the existing implementation.

I would approach it as if this were a real software engineering project with milestones. This also looks much stronger during a university viva because you can explain how requirements evolved into software.

# Phase 0 – Requirement Gap Analysis

Do this before writing a single line of code.

Create a document like this.

| SRS Requirement          | Current Status  | Action        |
| ------------------------ | --------------- | ------------- |
| Authentication           | ✅ Implemented   | Refactor RBAC |
| Beneficiary Registration | ❌ Missing       | Build         |
| Beneficiary Verification | ❌ Missing       | Build         |
| Eligibility Scoring      | ❌ Missing       | Build         |
| Zakat Allocation         | ❌ Missing       | Build         |
| Duplicate Detection      | ❌ Missing       | Build         |
| Ledger                   | ⚠ Partial       | Redesign      |
| Donor Dashboard          | ❌ Missing       | Build         |
| Zakat Calculator         | ✅ Extra Feature | Keep          |

You'll probably discover only around **30%** of the SRS has actually been implemented.

---

# Phase 1 – Refactor Architecture

Current architecture revolves around

```
User
↓
Calculation
↓
Payments
```

Your SRS should revolve around

```
User
├── Donor
├── Admin
├── Field Officer

Beneficiary

Donation

Verification

Allocation

Ledger

Audit Log
```

Instead of calculations being the center of the system,

**Beneficiaries become the center.**

---

# Phase 2 – New Database Design

Current models likely include

```
User
Calculation
Payment
Settings
```

Replace with

```
User

Beneficiary

Donation

Allocation

Verification

Ledger

AuditLog
```

Optional

```
EligibilitySnapshot

Notification

Documents
```

---

## Beneficiary

```
_id

name

nid

phone

income

familySize

employment

location

vulnerability

status

eligibilityScore

priority

verifiedBy

verifiedAt

createdBy
```

---

## Donation

```
_id

donor

amount

date

paymentMethod

transactionId

status
```

---

## Allocation

```
_id

beneficiary

donation

amount

allocatedBy

allocationDate
```

---

## Ledger

```
_id

type

credit/debit

reference

amount

balance

timestamp
```

This is much closer to real financial systems.

---

# Phase 3 – RBAC Refactor

Current roles

```
Admin

User
```

Need

```
Admin

FieldOfficer

Donor

Beneficiary (optional)
```

Permissions

Admin

* approve beneficiary

* allocate fund

* manage donations

* dashboard

Field Officer

* register beneficiary

* edit pending profile

Donor

* donate

* see donations

Beneficiary

* see application

* allocation status

---

# Phase 4 – Beneficiary Module

Currently doesn't exist.

Pages

```
/beneficiaries

/add-beneficiary

/edit-beneficiary

/view-beneficiary
```

Workflow

```
Officer

↓

Fill form

↓

Pending

↓

Admin Review

↓

Approved

↓

Eligible

↓

Allocation
```

---

# Phase 5 – Verification Workflow

SRS requires

```
Pending

↓

Verified

↓

Approved
```

Need

Admin Panel

```
Pending List

Approve

Reject

Request Update
```

---

# Phase 6 – Eligibility Engine

Currently

```
Net Wealth

↓

2.5%
```

Replace with

```
Income

Family Size

Employment

Disability

Widow

Orphan

Housing

Medical Condition

↓

Score

↓

Priority
```

Example

```
score =

incomeWeight

+

familyWeight

+

medicalWeight

+

disabilityWeight

+

housingWeight
```

Then

```
0–30 Low

31–70 Medium

71–100 High
```

Keep formula configurable.

---

# Phase 7 – Allocation Engine

One of the biggest missing features.

Input

```
Available Fund

Approved Beneficiaries
```

Algorithm

```
Sort by score descending

↓

Highest first

↓

Allocate until fund exhausted

↓

Update remaining balance
```

Example

```
Fund

100000

↓

B1

30000

↓

B2

25000

↓

B3

20000

↓

Remaining
```

---

# Phase 8 – Duplicate Detection

Current

None

Need

```
NID

Phone

Name + Location
```

If duplicate

```
Reject

or

Show Warning
```

This demonstrates database validation.

---

# Phase 9 – Ledger Refactor

Your current payment history isn't a true ledger.

Need

```
Donation +5000

Donation +2000

Allocation -3000

Allocation -1500

Balance 2500
```

Every transaction immutable.

No deletion.

---

# Phase 10 – Donor Dashboard

Current dashboard

Mostly calculator

Need

```
Total Donated

Total Distributed

Beneficiaries Helped

Allocation History

Recent Donations

Impact Statistics
```

---

# Phase 11 – Admin Dashboard

Dashboard cards

```
Pending Beneficiaries

Approved

Rejected

Available Fund

Total Donations

Total Allocations

Ledger Balance

Recent Activity
```

Charts

```
Monthly Donations

Allocation Trend

Beneficiary Priority

Distribution by Location
```

---

# Phase 12 – Audit Trail

University teachers love this.

Create

```
AuditLog

action

performedBy

timestamp

oldValue

newValue
```

Every approval

Every allocation

Every edit

gets logged.

---

# Phase 13 – UI Refactor

Instead of calculator-first

Landing

```
Home

About

How It Works

Donate

Login
```

Dashboard

```
Overview

Beneficiaries

Donations

Allocations

Ledger

Reports

Settings
```

---

# Phase 14 – Testing

Test

Authentication

Beneficiary CRUD

Verification

Eligibility

Allocation

Duplicate Detection

Ledger

Authorization

API Tests

Unit Tests

Integration Tests

---

# Keep These From Current Project

Do **not** throw away everything. Several parts already align well with the new vision:

* JWT authentication and password hashing.
* Role-based route protection (extend it beyond Admin/User).
* Settings module for configurable values.
* The personal Zakat Calculator as an **extra feature** ("Calculate My Zakat Before Donating").
* Overall MERN project structure and API organization. 

# Final Target Architecture

By the end of the refactor, the project should follow a domain structure like:

```text
Auth
├── Login
├── Register
└── RBAC

Beneficiary
├── Registration
├── Verification
├── Eligibility
└── Duplicate Detection

Donation
├── Create
├── History
└── Reports

Allocation
├── Allocation Engine
├── Distribution
└── Tracking

Ledger
├── Transactions
├── Balance
└── Audit Logs

Dashboard
├── Admin
├── Officer
├── Donor
└── Beneficiary
```

This roadmap transforms your project from a **personal Zakat calculator with payment tracking** into the **Transparent Zakat Allocation System** described in your SRS. It aligns the implementation with the requirements while producing a much stronger software engineering project for your university evaluation.
