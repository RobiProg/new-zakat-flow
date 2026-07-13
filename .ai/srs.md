# Software Requirements Specification (AI Reference)

Project: ZakatFlow — Transparent Zakat Allocation System
Version: 2.0
Status: Source of Truth
Architecture: MERN Stack

---

# Purpose

This document defines the functional and non-functional requirements for ZakatFlow.

Unlike a traditional SRS intended for human readers, this document is optimized for AI-assisted development.

Every feature implemented in the project should trace back to one or more requirements defined here.

If implementation conflicts with this document, this document takes precedence unless explicitly overridden.

---

# Project Goal

Develop a web-based platform that enables organizations to collect, manage, verify, allocate, and monitor Zakat funds in a transparent, secure, and accountable manner.

The platform must provide complete visibility into the lifecycle of donations while ensuring that beneficiaries receive assistance based on objective eligibility criteria.

---

# Stakeholders

- Administrator
- Field Officer
- Donor
- Beneficiary
- University Evaluator
- Developers

---

# User Roles

## Admin

Responsibilities

- Manage users
- Verify beneficiaries
- Approve beneficiaries
- Allocate funds
- View reports
- Configure settings

---

## Field Officer

Responsibilities

- Register beneficiaries
- Update beneficiary information
- Upload supporting information

Restrictions

- Cannot allocate funds
- Cannot approve beneficiaries

---

## Donor

Responsibilities

- Donate funds
- Track donations
- View allocation impact

---

## Beneficiary

Responsibilities

- View application status
- View received allocations

This role is optional for Version 2.

---

# Functional Requirements

---

## FR-001 Authentication

Priority

Critical

Description

The system shall authenticate users using secure credentials.

Acceptance Criteria

- Registration
- Login
- Logout
- Password hashing
- JWT authentication

Status

Partially Implemented

---

## FR-002 Role-Based Access Control

Priority

Critical

Description

Users shall only access features permitted by their assigned role.

Roles

- Admin
- FieldOfficer
- Donor
- Beneficiary

Status

Needs Refactor

---

## FR-003 Beneficiary Registration

Priority

Critical

Description

Field Officers shall register beneficiaries.

Required Fields

- Name
- National ID
- Phone
- Income
- Family Size
- Employment
- Address
- Location
- Vulnerability Information

Acceptance Criteria

Registration creates a Pending beneficiary.

Status

Missing

---

## FR-004 Beneficiary Verification

Priority

Critical

Description

Administrators shall review beneficiary applications.

Workflow

Pending

↓

Verified

↓

Approved

or

Rejected

Acceptance Criteria

Status history recorded.

Status

Missing

---

## FR-005 Eligibility Scoring

Priority

Critical

Description

The system shall calculate eligibility automatically.

Inputs

- Income
- Family Size
- Employment
- Housing
- Medical Condition
- Disability
- Vulnerability

Outputs

- Score
- Priority

Priority Levels

Low

Medium

High

Acceptance Criteria

Every approved beneficiary receives a calculated score.

Status

Missing

---

## FR-006 Donation Management

Priority

Critical

Description

The system shall record donor contributions.

Required Fields

- Donor
- Amount
- Date
- Payment Method
- Transaction Reference

Acceptance Criteria

Donation stored successfully.

Status

Missing

---

## FR-007 Allocation Engine

Priority

Critical

Description

The system shall distribute available funds fairly.

Rules

- Approved beneficiaries only
- Highest priority first
- Prevent over-allocation
- Record allocations

Acceptance Criteria

Allocation history maintained.

Status

Missing

---

## FR-008 Duplicate Detection

Priority

High

Description

The system shall detect duplicate beneficiaries.

Checks

- National ID
- Phone Number
- Name + Location

Acceptance Criteria

Possible duplicates reported before saving.

Status

Missing

---

## FR-009 Financial Ledger

Priority

Critical

Description

The system shall maintain immutable financial records.

Transactions

Donation

Allocation

Adjustment

Balance

Acceptance Criteria

Ledger balance always accurate.

Status

Partially Implemented

---

## FR-010 Donor Dashboard

Priority

Medium

Description

Donors shall monitor their donations.

Dashboard Includes

- Total Donated
- Donation History
- Allocation History
- Impact Summary

Status

Missing

---

## FR-011 Admin Dashboard

Priority

Critical

Dashboard Includes

- Total Beneficiaries
- Pending Verification
- Approved Beneficiaries
- Donations
- Available Funds
- Ledger Balance
- Recent Activity

Status

Missing

---

## FR-012 Reports

Priority

Medium

Reports

- Donations
- Allocations
- Beneficiaries
- Financial Summary

Status

Missing

---

## FR-013 Audit Logs

Priority

High

Description

Every important system action shall be logged.

Examples

- Login
- Approval
- Allocation
- Donation
- Settings Change

Acceptance Criteria

Logs are immutable.

Status

Missing

---

## FR-014 Personal Zakat Calculator

Priority

Low

Description

Users may calculate their own Zakat before donating.

This is an additional feature beyond the SRS.

Acceptance Criteria

Calculator remains functional.

Status

Implemented

---

# Non-Functional Requirements

---

## NFR-001 Performance

Priority

High

Requirements

- Support at least 500 concurrent users.
- Average response time under 2 seconds.
- Efficient database queries.

---

## NFR-002 Security

Priority

Critical

Requirements

- JWT authentication
- Password hashing
- Role authorization
- Input validation
- Protected admin routes

---

## NFR-003 Reliability

Priority

High

Requirements

- Consistent data
- Transaction integrity
- Regular backups
- Graceful error handling

---

## NFR-004 Maintainability

Priority

Critical

Requirements

- Modular architecture
- Feature-based organization
- Reusable components
- Documentation
- Tests

---

## NFR-005 Usability

Priority

Medium

Requirements

- Responsive UI
- Simple navigation
- Accessible forms
- Consistent interface

---

# Business Rules

## BR-001

Only verified beneficiaries may receive allocations.

---

## BR-002

Only approved beneficiaries participate in allocation.

---

## BR-003

Funds cannot become negative.

---

## BR-004

Duplicate beneficiaries shall not be approved.

---

## BR-005

Only administrators may approve beneficiaries.

---

## BR-006

Only administrators may allocate funds.

---

## BR-007

Every financial transaction must create a ledger entry.

---

## BR-008

Every important action must create an audit log.

---

# Out of Scope

Version 2 will not include

- Mobile application
- Payment gateway integration
- SMS notifications
- AI fraud detection
- Blockchain ledger
- Multi-language support

These may be considered future enhancements.

---

# Existing Features to Preserve

The current implementation includes functionality that should be retained where appropriate:

- JWT Authentication
- User Registration/Login
- Personal Zakat Calculator
- Gold/Silver Nisab Calculation
- Settings Module
- Personal Calculation History

These features should be integrated into the new architecture rather than removed unless they directly conflict with the SRS.

---

# Requirement Traceability

| Requirement | Planned Epic |
|-------------|--------------|
| FR-001 | EPIC-02 |
| FR-002 | EPIC-02 |
| FR-003 | EPIC-03 |
| FR-004 | EPIC-04 |
| FR-005 | EPIC-05 |
| FR-006 | EPIC-06 |
| FR-007 | EPIC-07 |
| FR-008 | EPIC-08 |
| FR-009 | EPIC-09 |
| FR-010 | EPIC-10 |
| FR-011 | EPIC-10 |
| FR-012 | EPIC-11 |
| FR-013 | EPIC-12 |
| FR-014 | Existing Feature |

---

# AI Assistant Instructions

Before implementing any feature:

1. Identify the relevant Functional Requirement(s).
2. Verify alignment with the architecture document.
3. Follow the coding rules.
4. Preserve existing functionality unless replacement is explicitly required.
5. Implement only the requested requirement(s).
6. Update documentation when requirement status changes.
7. Do not mark a requirement as complete until its acceptance criteria are satisfied.

This document is the authoritative requirements specification for the ZakatFlow project and should be used as the primary reference during AI-assisted development.