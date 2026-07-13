# ZakatFlow

Version: 2.0 (Major Refactor)
Status: Refactoring
Project Type: University Software Engineering Project
Architecture: MERN Stack

---

# Project Overview

ZakatFlow is a web-based Transparent Zakat Allocation System designed to help organizations manage the complete lifecycle of Zakat distribution.

The primary objective is to ensure that Zakat funds are distributed fairly, transparently, and efficiently while maintaining financial accountability.

Unlike a simple Zakat calculator, ZakatFlow manages beneficiaries, donations, verification, allocation, and financial records within a unified platform.

This project is being developed as a university software engineering project following the Software Requirements Specification (SRS).

---

# Project Vision

Build a modern, production-quality Zakat Management System that demonstrates:

- Software Engineering principles
- Clean Architecture
- Role-Based Access Control (RBAC)
- Financial transparency
- Secure authentication
- Modular backend architecture
- Maintainable frontend architecture
- Professional UI/UX
- Complete documentation

The finished system should be suitable for presentation as a final university project while following industry best practices.

---

# Primary Objectives

The system must allow administrators to:

- Register beneficiaries
- Verify beneficiaries
- Approve beneficiaries
- Calculate eligibility scores
- Receive donations
- Allocate Zakat fairly
- Prevent duplicate beneficiaries
- Maintain financial transparency
- Generate reports

The system must allow donors to:

- Donate funds
- Track donations
- View impact
- View allocation history

Field officers must be able to:

- Register beneficiaries
- Edit pending applications
- Upload supporting information

Beneficiaries may optionally:

- View application status
- View received allocations

---

# Core Features

## Authentication

- Login
- Registration
- JWT Authentication
- Role-Based Authorization

## Beneficiary Management

- Registration
- Verification
- Approval Workflow
- Duplicate Detection

## Eligibility Engine

Automatic eligibility scoring based on:

- Income
- Family Size
- Employment
- Vulnerability Factors
- Housing
- Medical Conditions

## Donation Management

- Receive donations
- Donation history
- Donation analytics

## Allocation Engine

Automatically allocate funds according to eligibility priority.

## Ledger

Maintain immutable financial transaction history.

## Dashboards

Separate dashboards for:

- Admin
- Donor
- Field Officer
- Beneficiary

## Reports

Generate operational and financial reports.

---

# Existing Features

The current implementation already includes:

- JWT Authentication
- User Registration/Login
- Protected Routes
- Admin Routes
- Personal Zakat Calculator
- Zakat History
- Personal Distribution Tracking
- Settings Module
- Gold/Silver Price Synchronization

These should be preserved whenever possible unless they conflict with the SRS.

---

# Target Users

Administrator

Responsible for managing the entire system.

Field Officer

Registers and verifies beneficiary information.

Donor

Contributes Zakat funds and tracks impact.

Beneficiary

Receives allocations and checks application status.

---

# Technology Stack

## Frontend

- React 19
- Vite
- Tailwind CSS v4
- React Router v7
- Shadcn UI
- Lucide Icons

## Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication

## Future Services

Optional integrations:

- Redis
- Cloudinary
- Email Notifications

---

# Design Philosophy

The project should follow these principles:

- Feature-first architecture
- Modular code
- Small reusable components
- Clean API design
- Consistent naming
- Separation of concerns
- Thin controllers
- Business logic inside services
- Database access isolated
- Scalable folder structure

---

# Constraints

This project is for a university software engineering course.

Requirements:

- Follow the supplied SRS
- Demonstrate software engineering practices
- Produce clean documentation
- Keep code modular
- Prioritize readability over cleverness
- Avoid unnecessary complexity
- Follow RESTful API conventions

---

# Refactor Goal

The current project functions primarily as a personal Zakat calculator and tracker.

The objective of Version 2.0 is to transform it into a complete Transparent Zakat Allocation System while preserving reusable components and improving overall architecture.

Every implementation decision should move the project closer to the SRS rather than adding unrelated features.

---

# AI Assistant Instructions

When making implementation decisions:

- Follow the SRS first.
- Preserve existing working functionality where reasonable.
- Prefer refactoring over rewriting.
- Do not introduce unnecessary libraries.
- Keep commits focused on a single feature.
- Maintain backward compatibility where practical.
- Always update documentation after completing a feature.
- Never implement multiple major modules in one step.
- Ask for clarification if requirements conflict with the SRS.

This document is the primary project context for AI-assisted development.