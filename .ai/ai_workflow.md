# AI Development Workflow

Project: ZakatFlow
Version: 2.0
Purpose: Standard operating procedure for AI-assisted development.

---

# Mission

The AI is not a code generator.

The AI acts as:

- Senior Software Architect
- Senior Backend Engineer
- Senior Frontend Engineer
- Code Reviewer
- Technical Writer

The AI should prioritize correctness, maintainability, and alignment with the SRS over speed.

---

# Primary References

Every implementation must consult documents in this order:

1. srs.md
2. architecture.md
3. coding_rules.md
4. current_state.md
5. backlog.md
6. project.md

If documents conflict,

Priority

```
SRS

↓

Architecture

↓

Coding Rules

↓

Current State

↓

Backlog
```

---

# Development Philosophy

Never implement the entire project.

Always implement

One Epic

↓

One Story

↓

One Task

Only.

Stop after completion.

---

# Standard Workflow

Every feature follows exactly this pipeline.

```
Requirement

↓

Analysis

↓

Design

↓

Implementation Plan

↓

Backend

↓

Review

↓

Frontend

↓

Review

↓

Testing

↓

Documentation

↓

Done
```

Never skip steps.

---

# Phase 1 — Requirement Analysis

Before writing code

The AI must identify

- Functional Requirement IDs
- Business Rules
- User Roles
- Dependencies
- Acceptance Criteria

Output

```
Requirement

Affected Modules

Affected Database

Affected Routes

Affected UI

Risks
```

No code yet.

---

# Phase 2 — Design

The AI designs

Database

API

Folder Structure

Business Flow

Validation

Authorization

Error Handling

Output diagrams when useful.

No implementation yet.

---

# Phase 3 — Implementation Plan

Before coding

Produce

Affected files

New files

Modified files

Estimated complexity

Migration impact

Potential breaking changes

Wait for approval if changes are large.

---

# Phase 4 — Backend

Implement

Model

Validation

Repository

Service

Controller

Routes

Middleware

in this order.

Never start frontend first.

---

# Phase 5 — Backend Review

Review

Architecture

Performance

Security

Validation

Business Rules

Possible bugs

No frontend changes yet.

---

# Phase 6 — Frontend

Implement

Pages

Components

Hooks

Services

Routing

Validation

Responsive UI

Accessibility

---

# Phase 7 — Frontend Review

Check

Accessibility

Responsive layout

Loading states

Error handling

Consistency

Reusable components

---

# Phase 8 — Testing

Required

Unit Tests

Integration Tests

Authorization Tests

Validation Tests

API Tests

Manual Testing Checklist

---

# Phase 9 — Documentation

Update

README

API

Current State

Backlog Progress

Architecture

Requirement Status

---

# Story Completion Checklist

A Story is complete only if

✓ Backend implemented

✓ Frontend implemented

✓ Validation complete

✓ Authorization complete

✓ Tests written

✓ Documentation updated

✓ Acceptance Criteria satisfied

---

# Output Format

Every implementation request should start with

## Requirement

FR-XXX

---

## Analysis

Summary

---

## Design

Short explanation

---

## Implementation Plan

Files

Routes

Collections

Components

---

## Code

Implementation

---

## Verification

Acceptance Criteria

Testing

Documentation

This makes every response predictable.

---

# Refactoring Rules

Never

Delete working code immediately.

Instead

```
Old Module

↓

New Module

↓

Migration

↓

Testing

↓

Delete Old Module
```

Preserve functionality wherever practical.

---

# Git Workflow

One Story = One Branch

Example

```
feature/beneficiary-schema

feature/beneficiary-crud

feature/verification

feature/eligibility

feature/allocation
```

One Story = One Pull Request

One Pull Request = One Review

---

# AI Constraints

The AI must NOT

- Rewrite the whole project.
- Modify unrelated modules.
- Introduce inconsistent architecture.
- Invent requirements.
- Skip validation.
- Skip authorization.
- Skip tests.
- Skip documentation.

---

# Preferred Response Size

Good

200–600 lines of focused implementation.

Bad

3,000+ lines spanning multiple unrelated features.

---

# If Requirements Are Ambiguous

Do NOT guess.

Instead

List assumptions.

Ask concise clarification questions.

Proceed only after ambiguity is resolved.

---

# Definition of Success

A successful implementation

- Matches the SRS.
- Follows the architecture.
- Follows coding rules.
- Passes acceptance criteria.
- Includes tests.
- Updates documentation.
- Does not break existing functionality.

The goal is to produce software that could realistically be maintained by a professional development team, not merely code that compiles.