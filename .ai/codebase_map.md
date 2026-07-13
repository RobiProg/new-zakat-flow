# ZakatFlow Codebase Map (v2.0)

This document provides a comprehensive technical inventory of the ZakatFlow codebase before the Version 2.0 refactor, comparing the current implementation against the target requirements defined in `.ai/srs.md` and `.ai/architecture.md`.

---

# Project Overview

### Summary of the Current Application
The current codebase is a feature-based modular **MERN** (MongoDB, Express, React, Node.js) application. Structurally, it is implemented as a **Personal Zakat Calculator and Distribution Tracker**. 
- A user can enter their assets (cash, gold, silver, investments, receivables, business assets) and liabilities (debts, bills) on the landing page, select whether they want to use a gold or silver Nisab threshold, and calculate their Zakat obligation (2.5% of net wealth if the threshold is met).
- Authenticated users can save this calculation snapshot to their history and log payments made to the 8 Quranic Asnaf categories (e.g. poor, needy, debtors) to track their personal distribution progress.
- Administrators can configure settings and trigger an automated API synchronization that pulls gold and silver market prices from an external API (`gold-api.com`), USD/BDT exchange rates from `open.er-api.com`, and converts rates to BDT per gram.

### Overall Implementation Progress
- **Estimated Completion**: **~30–35%** of the target SRS v2.0.
- The project has a solid technical foundation (auth token handling, axios clients, router guards, theme, UI primitives, and settings syncing), but it currently lacks the core business logic of an organization-managed Zakat distribution system (beneficiary management, verification workflows, eligibility scoring, corporate donation logs, allocation engines, immutable financial ledgers, and audit logging).

### Current Architecture
The application is structured into two main workspaces:
- **`server/`**: A Node.js modular backend using ES Modules and Express 5. Business capabilities are separated into four directories: `auth`, `settings`, `zakat`, and `payments`. Each domain folder contains its respective Mongoose model, Express routes, and controllers. Setting price logic is separated into a service layer, but other domains bundle database queries and business logic inside controllers.
- **`frontend/`**: A React 19 SPA bootstrapped with Vite 8 and Tailwind CSS v4. It uses `@tailwindcss/vite` for CSS compiling, `@base-ui/react` and Lucide icons for UI primitives, and React Router v7 for routing and role/auth guarding.

### Major Strengths
- **Polished UI/UX**: The frontend interface uses a premium theme ("Relate") with high-fidelity components, progress indicators, responsive sheets for mobile sidebar navigation, and clean dialog modals.
- **Automatic Metal Price Sync**: The settings module handles troy-ounce-to-gram conversions, fetches BDT currency exchange rates, and seeds standard default weights (87.48g gold, 612.36g silver) if settings are empty.
- **Unified Sidebar Shell**: The dashboard layout is well-designed, providing a mobile-friendly drawer, custom top bars, and modular views (`Overview`, `History`, `Distributions`).
- **Clean Database Models**: The current schemas (`users`, `calculations`, `payments`, `settings`) have clear field definitions, validators, and timestamps.

### Major Weaknesses
- **Domain Model Mismatch**: The codebase operates on a "User → Calculation → Personal Payment" model. The SRS requires a "Donor/Officer/Admin → Beneficiary → Verification → Donation → Allocation → Immutable Ledger" corporate model. The current "payment" is a self-reported donor payment, not an allocation.
- **Insufficient Role Enforcements**: Only `user` and `admin` roles are implemented. The SRS requires `admin`, `fieldOfficer`, `donor`, and `beneficiary`.
- **Security Vulnerabilities**: 
  - Plaintext database credentials and Atlas connections are checked into git (`server/.env`).
  - The user registration route (`POST /api/auth/register`) permits self-assigning the `admin` role by sending `"role": "admin"` in the request body.
  - JWT secret configuration has a hard-coded fallback in code (`'zakat_flow_secret_key_2026_local_dev'`).
- **Missing Core Engine Layers**: No validator layer (e.g., Zod), no repository pattern layer (all DB queries are direct Mongoose calls inside controllers), no duplicate verification, no eligibility scoring algorithm, and no append-only ledger transaction guards.
- **Testing Inadequacy**: Only a single script (`test-integration.js`) using Node's standard `assert` and `fetch` is provided. There are no unit, component, validation, or role-guard tests.

---

# Directory Structure

```text
Zakat-Flow/
├── .agents/                          # Agent skill configurations
│   └── skills/
│       └── sriramgandhis-skills-magic-ui-generator/
├── .ai/                              # AI Workflow & Project Blueprint
│   ├── ai_workflow.md                # Standard operating procedure for AI development
│   ├── architecture.md               # Backend/Frontend architectural guidelines
│   ├── backlog.md                    # Target development epics and stories
│   ├── coding_rules.md               # Project-wide coding standards
│   ├── current_state.md              # Living document of development progress
│   ├── decisions.md                  # Architectural Decision Records (ADR 001 - 012)
│   ├── project.md                    # Project context, objectives, and technology list
│   └── srs.md                        # Software Requirements Specification (Source of Truth)
├── docs/                             # Legacy and Technical Documentation
│   ├── refactor/
│   │   ├── gap-analysis.md           # Review of current vs. target specifications
│   │   └── migration-plan.md         # Detailed migration strategy (EPIC 01 - 14)
│   ├── api_testing_guidelines.md     # Detailed endpoints description with curl examples
│   ├── backend-architecture.md       # High-level server module mapping
│   ├── project-brief.md              # Short overview of Zakat Flow
│   └── zakat_flow_postman_collection.json # Ready-to-import Postman test suite
├── frontend/                         # React Single-Page Application
│   ├── public/                       # Static public assets
│   ├── src/
│   │   ├── assets/                   # Vector logos, images
│   │   ├── components/
│   │   │   ├── common/               # Route guards (ProtectedRoute.jsx, AdminGuard.jsx)
│   │   │   ├── dashboard/            # Layout items (Sidebar, Topbar, CalcDetailsDialog, LogDistributionDialog)
│   │   │   ├── layout/               # Navbar & Footer
│   │   │   └── ui/                   # Primitive elements (button, card, dialog, progress, etc.)
│   │   ├── context/                  # AuthContext.jsx (maintains JWT token lifecycle)
│   │   ├── hooks/                    # useAuditData.js (fetches history & payments)
│   │   ├── lib/                      # api.js client, asnaf definitions, cn utility
│   │   ├── pages/
│   │   │   ├── dashboard/            # Overview.jsx, History.jsx, Distributions.jsx
│   │   │   ├── AdminSettings.jsx     # Admin page for gold/silver overrides and syncing
│   │   │   ├── Home.jsx              # Landing calculator page
│   │   │   ├── Login.jsx             # Auth screen
│   │   │   └── Register.jsx          # Auth screen
│   │   ├── App.css                   # Custom stylesheets
│   │   ├── App.jsx                   # Router registry & layout wrapper
│   │   ├── index.css                 # CSS variables & Tailwind v4 directive
│   │   └── main.jsx                  # React application bootstrapper
│   ├── vite.config.js                # Vite build and proxy definitions
│   └── package.json                  # Frontend manifest
└── server/                           # Express Backend Server
    ├── config/                       # db.js (Mongoose DB client connection)
    ├── middleware/                   # Express filters (auth.middleware, error.middleware)
    ├── modules/                      # Domain-driven backend modules
    │   ├── auth/                     # Auth Controller, Model, Routes, Service
    │   ├── payments/                 # Payments Controller, Model, Routes
    │   ├── settings/                 # Settings Controller, Model, Routes, Service
    │   └── zakat/                    # Zakat Controller, Model, Routes, Service
    ├── .env                          # Local credentials (plaintext)
    ├── .env.example                  # Environment template
    ├── app.js                        # App setup & middleware registration
    ├── server.js                     # Main entrypoint binding Express listener
    ├── test-integration.js           # Integration test script (assert + fetch)
    └── package.json                  # Server manifest
```

### Folder Purposes
- **`.ai/`**: Configures the context, instructions, and roadmap constraints for AI agents.
- **`docs/`**: Holds API specs, developer setup instructions, and database details.
- **`frontend/src/components/ui/`**: Houses shadcn-like UI primitives (cards, dialogs, progress bars) styled with Tailwind CSS v4 and built over headless `@base-ui/react` primitives.
- **`frontend/src/context/`**: Global state providers (Authentication).
- **`frontend/src/hooks/`**: Custom hooks for fetching and deriving data.
- **`frontend/src/pages/`**: Route-level components.
- **`server/config/`**: Holds configuration code (database setup).
- **`server/middleware/`**: Cross-cutting handlers (JWT verification and error mapping).
- **`server/modules/`**: Domain folders grouping controllers, routes, and services by capability.

---

# Backend Analysis

### 1. Auth Module (`server/modules/auth`)
- **Purpose**: Registration, login, and profile fetching.
- **Files**:
  - [auth.model.js](file:///f:/ClientProject/Zakat-Flow/server/modules/auth/auth.model.js) (Mongoose User Schema)
  - [auth.controller.js](file:///f:/ClientProject/Zakat-Flow/server/modules/auth/auth.controller.js) (Express handlers)
  - [auth.routes.js](file:///f:/ClientProject/Zakat-Flow/server/modules/auth/auth.routes.js) (Route endpoints)
  - [auth.service.js](file:///f:/ClientProject/Zakat-Flow/server/modules/auth/auth.service.js) (JWT signing function)
- **Controller**: `registerUser`, `loginUser`, `getUserProfile`.
- **Service**: Extracted JWT signing (`generateToken`).
- **Model**: `User` Schema (name, email, password, role).
- **Routes**:
  - `POST /register`
  - `POST /login`
  - `GET /me` (protected)
- **Validation**: None (inline parameter checking inside controllers).
- **Middleware Used**: `protect` (JWT validation).
- **Dependencies**: `bcryptjs`, `jsonwebtoken`, `mongoose`.
- **Current Quality**: Fair. Password hashing is safely implemented using Mongoose pre-save hooks, but body validations are string-checked inline. Role validation is flawed: standard users can register as admins.
- **Reusability**: High. Hashing, model helpers, and schema structure should be preserved.
- **Recommended Action**: **Refactor**
  - Fix self-assigned admin vulnerability.
  - Expand the role enum to: `admin`, `fieldOfficer`, `donor`, `beneficiary`.
  - Validate parameters using a schema validator.

### 2. Settings Module (`server/modules/settings`)
- **Purpose**: Stores Nisab thresholds (Gold/Silver gram weights) and handles live market price syncing.
- **Files**:
  - [settings.model.js](file:///f:/ClientProject/Zakat-Flow/server/modules/settings/settings.model.js) (Mongoose Settings Schema)
  - [settings.controller.js](file:///f:/ClientProject/Zakat-Flow/server/modules/settings/settings.controller.js) (Express handlers)
  - [settings.routes.js](file:///f:/ClientProject/Zakat-Flow/server/modules/settings/settings.routes.js) (Route endpoints)
  - [settings.service.js](file:///f:/ClientProject/Zakat-Flow/server/modules/settings/settings.service.js) (Database operations & API syncing)
- **Controller**: `getSettings`, `putSettings`, `syncSettings`.
- **Service**: `getActiveSettings`, `updateSettings`, `syncSettingsFromAPI` (orchestrates `gold-api.com` and `open.er-api.com` fetch calls, performs Troy Ounce to Gram and USD to BDT conversions).
- **Model**: `Settings` Schema.
- **Routes**:
  - `GET /` (public)
  - `PUT /` (admin only)
  - `POST /sync` (admin only)
- **Validation**: None (basic presence checks inside controllers/services).
- **Middleware Used**: `protect`, `adminOnly`.
- **Dependencies**: `mongoose`, Native Fetch.
- **Current Quality**: Excellent. The service cleanly abstracts metal pricing conversions.
- **Reusability**: High.
- **Recommended Action**: **Refactor**
  - Add request body validation.
  - Expand the Settings schema to store configurable **Eligibility Weights** (income, family size, housing, etc.) for EPIC 05.

### 3. Zakat Module (`server/modules/zakat`)
- **Purpose**: Zakat eligibility calculations (guest and saved history).
- **Files**:
  - [zakat.model.js](file:///f:/ClientProject/Zakat-Flow/server/modules/zakat/zakat.model.js) (Mongoose Calculation Schema)
  - [zakat.controller.js](file:///f:/ClientProject/Zakat-Flow/server/modules/zakat/zakat.controller.js) (Express handlers)
  - [zakat.routes.js](file:///f:/ClientProject/Zakat-Flow/server/modules/zakat/zakat.routes.js) (Route endpoints)
  - [zakat.service.js](file:///f:/ClientProject/Zakat-Flow/server/modules/zakat/zakat.service.js) (Raw math calculator)
- **Controller**: `calculateZakat`, `saveZakatCalculation`, `getZakatHistory`, `getZakatCalculationById`.
- **Service**: `calculateZakatRaw` (calculates total assets, subtracts liabilities, evaluates against gold/silver Nisab threshold, determines eligibility, and computes 2.5% Zakat due).
- **Model**: `ZakatCalculation` Schema.
- **Routes**:
  - `POST /calculate` (public)
  - `POST /history` (private)
  - `GET /history` (private)
  - `GET /history/:id` (private)
- **Validation**: None (coerces fields to Number, falls back to 0).
- **Middleware Used**: `protect`.
- **Dependencies**: `mongoose`.
- **Current Quality**: Good. Calculation math is correct. Single calculation retrieval includes an ownership security check.
- **Reusability**: Keep the calculation algorithm as a utility for the **Donor experience (Calculate My Zakat)**.
- **Recommended Action**: **Refactor**
  - Move the public `POST /calculate` endpoint into a utility helper or donor pre-check route.
  - Add formal input validations.

### 4. Payments Module (`server/modules/payments`)
- **Purpose**: Logs personal distributions against active calculations.
- **Files**:
  - [payments.model.js](file:///f:/ClientProject/Zakat-Flow/server/modules/payments/payments.model.js) (Mongoose ZakatPayment Schema)
  - [payments.controller.js](file:///f:/ClientProject/Zakat-Flow/server/modules/payments/payments.controller.js) (Express handlers)
  - [payments.routes.js](file:///f:/ClientProject/Zakat-Flow/server/modules/payments/payments.routes.js) (Route endpoints)
- **Controller**: `logPayment`, `getPayments`.
- **Service**: None (database operations are inline in the controller).
- **Model**: `ZakatPayment` Schema.
- **Routes**:
  - `POST /` (private)
  - `GET /` (private)
- **Validation**: Basic inline checks.
- **Middleware Used**: `protect`.
- **Dependencies**: `mongoose`.
- **Current Quality**: Poor/Fair. Lacks a service layer (breaks architecture.md).
- **Reusability**: Semantics clash with the SRS. The SRS defines "Payments" as **corporate allocations to approved beneficiaries**, whereas this module tracks **personal charity outflows**.
- **Recommended Action**: **Replace** (or deprecate)
  - Rename to `distributions` to preserve backward compatibility as a personal log tool.
  - Replace the organizational distribution logic with the new **Donation** and **Allocation** modules.

---

# Database Models

### 1. `users` Collection (Model: `User`)
- **Purpose**: Credentials, profiles, and roles.
- **Fields**:
  - `name` (String, required)
  - `email` (String, required, unique, lowercase, trimmed)
  - `password` (String, required, hashed via bcrypt)
  - `role` (String, enum: `['user', 'admin']`, default: `'user'`)
  - `timestamps` (createdAt, updatedAt)
- **Indexes**: `email` (implicit unique index).
- **Relationships**: Parent to `ZakatCalculation` (`userId`), `ZakatPayment` (`userId`), and `Settings` (`updatedBy`).
- **Current Usage**: Stores user registration and login state.
- **Problems**: Only supports two roles. Standard users can supply a `role` during registration and become admins.
- **Recommendation**: Write a database migration script to expand the role enum: `admin`, `fieldOfficer`, `donor`, `beneficiary` (mapping legacy `user` to `donor`). Force new registrations to the `donor` role.

### 2. `settings` Collection (Model: `Settings`)
- **Purpose**: System pricing parameters (gold, silver) and Nisab weights.
- **Fields**:
  - `goldPricePerGram` (Number, required)
  - `silverPricePerGram` (Number, required)
  - `nisabGoldGrams` (Number, default: `87.48`)
  - `nisabSilverGrams` (Number, default: `612.36`)
  - `updatedBy` (ObjectId → User)
  - `timestamps` (createdAt, updatedAt)
- **Indexes**: None.
- **Relationships**: References `User` (`updatedBy`).
- **Current Usage**: Polled by the frontend calculator and dashboard metrics to establish active Nisab thresholds.
- **Problems**: Limited to metal prices. Does not support configurable criteria scoring weights.
- **Recommendation**: Add a new sub-document field `eligibilityWeights` with default weights for scoring criteria (income, family size, housing, etc.) for EPIC 05.

### 3. `calculations` Collection (Model: `ZakatCalculation`)
- **Purpose**: Saved history snapshots of user calculations.
- **Fields**:
  - `userId` (ObjectId → User, nullable)
  - `calculationDate` (Date, default: `Date.now`)
  - `assets` (Object containing cash, gold, silver, investments, receivables, businessAssets)
  - `liabilities` (Object containing debts, bills)
  - `netWealth` (Number, required)
  - `nisabThreshold` (Number, required)
  - `nisabMetalUsed` (String, enum: `['gold', 'silver']`)
  - `zakatDue` (Number, required)
  - `isEligible` (Boolean, required)
  - `timestamps` (createdAt, updatedAt)
- **Indexes**: None.
- **Relationships**: References `User` (`userId`), parent to `ZakatPayment` (`calculationId`).
- **Current Usage**: Fetched by history views and overview dashboard to identify outstanding obligations.
- **Problems**: Calculations are treated as perpetual obligations. There is no concept of a "settled" calculation.
- **Recommendation**: Retain the collection for personal history tracking, but separate its queries from the organizational dashboard statistics.

### 4. `payments` Collection (Model: `ZakatPayment`)
- **Purpose**: Records distributions made by a user toward their calculated Zakat obligation.
- **Fields**:
  - `userId` (ObjectId → User, required)
  - `calculationId` (ObjectId → ZakatCalculation, nullable)
  - `amount` (Number, required, min: 0.01)
  - `paymentDate` (Date, default: `Date.now`)
  - `category` (String, enum: poor, needy, administrators, reconciliation, slaves, debtors, cause-of-allah, wayfarer)
  - `recipientDetails` (String, required)
  - `notes` (String)
  - `timestamps` (createdAt, updatedAt)
- **Indexes**: None.
- **Relationships**: References `User` (`userId`) and `ZakatCalculation` (`calculationId`).
- **Current Usage**: Aggregated by dashboard widgets to show remaining obligations.
- **Problems**: Represent personal actions rather than organizational distributions.
- **Recommendation**: Keep the collection, but rename the files and routing domain to `distributions` to avoid naming conflicts with the incoming organization-level **Allocation** schema.

---

# API Inventory

| Method | Route | Auth | Authz | Controller | Purpose | Request Body | Response | Current Status | Missing Validation | Technical Debt |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | None | `registerUser` | User Registration | `{name, email, password, role}` | User profile + JWT token | Implemented | Validations on fields, checks for duplicate email. | Accept role parameter from body without verification. |
| `POST` | `/api/auth/login` | Public | None | `loginUser` | Authenticate & Sign Token | `{email, password}` | User profile + JWT token | Implemented | Input parameter checks. | Authentication errors are handled inside the controller instead of service. |
| `GET` | `/api/auth/me` | Private | User/Admin | `getUserProfile` | Fetch current user details | None | User profile object | Implemented | None. | Retrieves data directly from `req.user` populated by middleware. |
| `GET` | `/api/settings` | Public | None | `getSettings` | Retrieve active prices | None | Settings pricing document | Implemented | None. | None. |
| `PUT` | `/api/settings` | Private | Admin Only | `putSettings` | Manually update settings | `{goldPricePerGram, silverPricePerGram}` | Updated Settings document | Implemented | Body validations. | Controller writes directly to settings database document. |
| `POST` | `/api/settings/sync` | Private | Admin Only | `syncSettings` | Live sync rates | None | Sync-updated settings | Implemented | None. | Heavy dependency on external APIs; lacks robust fallbacks. |
| `POST` | `/api/zakat/calculate` | Public | None | `calculateZakat` | In-memory math calculations | `{assets: {}, liabilities: {}, nisabMetal}` | Zakat calculation details | Implemented | Validation for numeric values. | Calculation logic resides in helper file. |
| `POST` | `/api/zakat/history` | Private | User/Admin | `saveZakatCalculation` | Save snapshot to database | `{assets: {}, liabilities: {}, nisabMetal}` | Saved Calculation document | Implemented | Body validations. | Queries are direct Mongoose calls inside controller. |
| `GET` | `/api/zakat/history` | Private | User/Admin | `getZakatHistory` | Fetch user history | None | Array of calculations | Implemented | None. | List is not paginated or filtered. |
| `GET` | `/api/zakat/history/:id` | Private | Owner/Admin | `getZakatCalculationById` | Fetch calculation details | None | Single Calculation details | Implemented | Param ObjectId validation. | Direct Mongoose query in controller. |
| `POST` | `/api/payments` | Private | User/Admin | `logPayment` | Log personal payment | `{calculationId, amount, category, recipientDetails, notes}` | Saved Payment document | Implemented | Category enum validation. | No service file exists; queries are inline in controller. |
| `GET` | `/api/payments` | Private | User/Admin | `getPayments` | Fetch user payments | None | Array of payments | Implemented | None. | Lacks pagination. |

---

# Authentication

### Authentication Flow
1. **Credentials verification**: The user provides an email and password to `POST /api/auth/login`.
2. **Hash Comparison**: The controller queries the `User` model, fetches the hashed password, and calls `user.matchPassword()`.
3. **Token Issuance**: If the password matches, the server generates a JWT containing the user ID and role, signed using the `JWT_SECRET`.
4. **Client State**: The frontend stores the token in `localStorage`, attaches it to subsequent requests via an Axios request interceptor (`Authorization: Bearer <token>`), and updates the React context.

### JWT Handling
- Access tokens are signed using `jsonwebtoken`.
- Expiration is set to 30 days (`30d`).
- The frontend interceptor captures `401 Unauthorized` responses, clears local storage, and fires a global `auth-logout` custom window event.

### Role System
- Controlled via the `role` field on the `User` schema.
- Current permitted roles: `user` and `admin`.

### Middleware
- [auth.middleware.js](file:///f:/ClientProject/Zakat-Flow/server/middleware/auth.middleware.js) defines:
  - `protect`: Verifies the token in the Authorization header, decodes the payload, queries the database for the User (`.findById(decoded.id).select('-password')`), and attaches the user document to `req.user`.
  - `adminOnly`: Rejects requests with `403 Forbidden` if `req.user.role !== 'admin'`.

### Security Observations
- **Plaint-Text Fallback**: If `process.env.JWT_SECRET` is missing, the code falls back to a development key. In production, this fallback could expose the system to unauthorized access.
- **Admin Assignment Flaw**: `POST /api/auth/register` reads `role` from the body and registers the user with that role, allowing any user to become an admin.
- **Credential Leak**: The database connection string containing remote credentials is committed to git inside `server/.env`.

### Recommended Improvements
- Remove the JWT secret fallback in production and throw a fatal error.
- Remove the `role` field from the registration endpoint and force all registrations to the `donor` role. Create a seed script (`scripts/seedAdmin.js`) to bootstrap the first administrator.
- Add `server/.env` to `.gitignore` and rotate database passwords immediately.

---

# Frontend Analysis

### 1. Landing Page (`Home.jsx`)
- **Purpose**: Public marketing page containing the interactive Zakat Calculator.
- **Route**: `/`
- **Components Used**: `Navbar`, `Footer`, custom calculator form tabs, live obligation progress bar, and card components.
- **API Calls**:
  - `GET /api/settings` on mount to fetch gold and silver gram rates.
  - `POST /api/zakat/history` (if authenticated) when clicking "Save Calculations".
- **Current Quality**: Good. It is responsive and recalculations are debounced (400ms).
- **Recommended Action**: **Keep/Refactor** (Move to `/calculator` or `/donor/calculate` as part of the Donor Experience).

### 2. Login Page (`Login.jsx`)
- **Purpose**: Authenticates credentials and stores JWT tokens.
- **Route**: `/login`
- **Components Used**: Forms, cards, buttons, input primitives, and toast messages.
- **API Calls**: `POST /api/auth/login`.
- **Current Quality**: Good. Features proper loading states and redirection rules.
- **Recommended Action**: **Keep** (Update redirection path rules for new roles).

### 3. Register Page (`Register.jsx`)
- **Purpose**: Form to register a new account.
- **Route**: `/register`
- **Components Used**: Form and input primitives, cards, and buttons.
- **API Calls**: `POST /api/auth/register`.
- **Current Quality**: Good.
- **Recommended Action**: **Keep** (Ensure the registration payload does not send roles).

### 4. Admin Settings Page (`AdminSettings.jsx`)
- **Purpose**: Lets administrators modify Nisab settings and sync live rates.
- **Route**: `/admin/dashboard`
- **Components Used**: Dashboard layout wrappers, cards, text inputs, buttons, and custom alerts.
- **API Calls**:
  - `GET /api/settings` on mount.
  - `PUT /api/settings` to save manual updates.
  - `POST /api/settings/sync` to trigger live pricing synchronization.
- **Current Quality**: Good.
- **Recommended Action**: **Refactor** (Incorporate configurable eligibility weights configuration options).

### 5. Dashboard Overview Page (`Overview.jsx`)
- **Purpose**: Displays obligation summaries, distribution progress, and Asnaf breakdowns.
- **Route**: `/dashboard`
- **Components Used**: `DashboardLayout`, `Card`, `Progress`, `PageHeader`, `CalcDetailsDialog`.
- **API Calls**: `GET /api/zakat/history/:id` (via details modal).
- **Current Quality**: Good, but mixes personal calculations with organizational indicators.
- **Recommended Action**: **Refactor** (Redesign as a routing shell that serves different views based on roles).

### 6. Calculation History Page (`History.jsx`)
- **Purpose**: Tabular log of past calculations.
- **Route**: `/dashboard/history`
- **Components Used**: `DashboardLayout`, `Table`, `CalcDetailsDialog`.
- **API Calls**: `GET /api/zakat/history/:id`.
- **Current Quality**: Good.
- **Recommended Action**: **Refactor** (Move under the `/donor` prefix).

### 7. Distributions Page (`Distributions.jsx`)
- **Purpose**: Displays the ledger of logged payments.
- **Route**: `/dashboard/distributions`
- **Components Used**: `DashboardLayout`, `Table`, `LogDistributionDialog`.
- **API Calls**: None directly (derived from global hook).
- **Current Quality**: Good.
- **Recommended Action**: **Refactor** (Rename path to `/dashboard/distributions` and update imports to reference `distributions` rather than `payments`).

---

# Components

### 1. `DashboardLayout` (`components/dashboard/DashboardLayout.jsx`)
- **Purpose**: Sidebar shell for authenticated routes.
- **Props**: None (renders children via React Router `<Outlet />`).
- **Dependencies**: `@base-ui/react` (for Sheet mobile overlays), `useAuth`, `Sidebar`, `Topbar`.
- **Reuse Potential**: High.

### 2. `Sidebar` (`components/dashboard/Sidebar.jsx`)
- **Purpose**: Side navigation panel.
- **Props**: None.
- **Dependencies**: `useLocation`, `navItems.js`, `useAuth`.
- **Reuse Potential**: High. Needs to map navigation options based on user roles.

### 3. `Topbar` (`components/dashboard/Topbar.jsx`)
- **Purpose**: Header containing logout buttons and global action triggers.
- **Props**: None.
- **Dependencies**: `useAuth`, `useLocation`, `LogDistributionDialog`, `useAuditData`.
- **Reuse Potential**: High.

### 4. `CalcDetailsDialog` (`components/dashboard/CalcDetailsDialog.jsx`)
- **Purpose**: Modal to view assets and liabilities for a past calculation.
- **Props**: `open` (Boolean), `onOpenChange` (Function), `loading` (Boolean), `calc` (Object).
- **Dependencies**: `Dialog` primitives.
- **Reuse Potential**: High (preserves detailed math layouts).

### 5. `LogDistributionDialog` (`components/dashboard/LogDistributionDialog.jsx`)
- **Purpose**: Modal form to log a payment to an Asnaf category.
- **Props**: `open`, `onOpenChange`, `history` (Array), `onSuccess` (Function).
- **Dependencies**: `Dialog`, `Select`, `Input`, `Label` primitives.
- **Reuse Potential**: High (rename context to personal distributions).

### 6. UI Primitives (`components/ui/*`)
- **Purpose**: Stylized visual building blocks (cards, buttons, dialogs, progress bars).
- **Props**: Standard HTML props, custom variants (CVA).
- **Dependencies**: `clsx`, `tailwind-merge`, `@base-ui/react`.
- **Reuse Potential**: High.

---

# Hooks

### 1. `useAuditData` (`hooks/useAuditData.js`)
- **Purpose**: Fetches calculations and payments on mount, sharing data across dashboard views.
- **Dependencies**: Axios `api`, React `useMemo`, `useCallback`.
- **Reuse Potential**: Moderate. The fetch pattern is reusable, but it should be split into role-specific data-fetching hooks (e.g., `useDonorData`, `useAdminData`).

### 2. `useAuth` (`context/AuthContext.jsx`)
- **Purpose**: Provides access to the global authentication context.
- **Dependencies**: `AuthContext`.
- **Reuse Potential**: High.

---

# Context Providers

### `AuthProvider` (`context/AuthContext.jsx`)
- **State Managed**:
  - `user` (Object/null)
  - `loading` (Boolean)
  - `error` (String/null)
- **Consumers**: `App.jsx`, `ProtectedRoute`, `AdminGuard`, `Sidebar`, `Topbar`, `Home`, `Login`, `Register`.
- **Potential Improvements**:
  - Expose a `permissions` array derived from user roles.
  - Implement a token refresh check or call `/auth/logout` on logout.

---

# Utilities

### 1. `cn` (`lib/utils.js`)
- **Purpose**: Combines Tailwind CSS classes and resolves conflicts.
- **Reuse Potential**: High.

### 2. `fmtMoney` (inline in components)
- **Purpose**: Formats numbers into currency format (e.g., `$1,200.00`).
- **Technical Debt**: Duplicated in `Overview.jsx`, `History.jsx`, and `Home.jsx`. Should be moved to a shared utility file.

### 3. `getAsnafLabel` (`lib/asnaf.js`)
- **Purpose**: Maps database category keys to readable text labels.
- **Reuse Potential**: High.

---

# Services

### Axios API Instance (`lib/api.js`)
- **API Wrappers**: Encapsulates baseUrl (`/api`) and default content headers.
- **Shared Logic**:
  - Request Interceptor: Automatically attaches the JWT token from `localStorage` if it exists.
  - Response Interceptor: Listens for `401 Unauthorized` responses, removes the expired token, and dispatches the global `auth-logout` event.
- **Problems**: Lacks structured error responses. Standard Axios error blocks are passed to pages, resulting in verbose try/catch blocks.

---

# Routing

### Public Routes
- `/` — Landing Page with calculator.
- `/login` — Login screen.
- `/register` — Registration screen.

### Protected Routes (Authenticated)
- `/dashboard` — Overview panel.
- `/dashboard/history` — Calculations table.
- `/dashboard/distributions` — Logged payments table.

### Admin Routes
- `/admin/dashboard` — Pricing settings configuration.

### Missing Routes
- `/donor/donate` — donation form.
- `/donor/donations` — donation ledger.
- `/donor/impact` — impact tracking.
- `/officer/register` — beneficiary registration.
- `/officer/beneficiaries` — beneficiary directory.
- `/admin/verifications` — verification page.
- `/admin/allocations` — allocation manager.
- `/admin/reports` — reporting module.
- `/admin/audit` — system audit viewer.

---

# State Management

- **React State**: Used for local form variables, inputs, modals, and loading states.
- **Context**: `AuthContext` holds the logged-in user profile, role, and loading state.
- **Global State**: No state libraries (Redux, Zustand) are used; local storage and Context are sufficient.
- **Current Issues**: `useAuditData` fetches all calculations and payments on mount, but does not paginate. As database size grows, fetching the complete collection will degrade performance.

---

# Existing Features

| Feature | Purpose | Completion | Quality | Reusable | Needs Refactor | Related SRS |
| :--- | :--- | :---: | :--- | :---: | :---: | :--- |
| **Authentication** | Register/Login/Profile APIs and Context. | 85% | Good | Yes | Yes | FR-001 |
| **Settings** | Seeds and manages gold/silver prices. | 90% | Excellent | Yes | Yes | FR-011 |
| **Zakat Calculator** | Real-time wealth assessment. | 95% | Good | Yes | Yes | FR-014 |
| **Distribution Logs** | Tracks personal Zakat payments. | 70% | Fair | Yes | Yes | FR-009 |

---

# Missing Features

### EPIC 02: Authentication & RBAC
- Explicit backend logout endpoint.
- RBAC permission checking matrix on backend.
- Additional roles: `fieldOfficer`, `donor`, `beneficiary`.

### EPIC 03: Beneficiary Management
- `Beneficiary` schema and CRUD service.
- Search and pagination filters.
- Frontend Registration, Search, and Edit interfaces.

### EPIC 04: Verification Workflow
- Append-only `verificationHistory` sub-document model on the Beneficiary schema.
- Transition endpoints: `/verify`, `/approve`, `/reject`.
- Admin verification queue screen.

### EPIC 05: Eligibility Engine
- Weighted scoring calculation service.
- Configuration sliders for criteria weights on the settings page.
- Score recalculation hooks.

### EPIC 06: Donation Management
- `Donation` schema and CRUD endpoints.
- Donor donation form and payment details page.

### EPIC 07: Allocation Engine
- Allocation calculation service.
- Transactional allocation executor (applies priority-based allocations against available funds).
- Admin allocation run panel.

### EPIC 08: Duplicate Detection
- NID and Phone match check on save.
- Normalised name and location matching algorithm.
- Admin duplicate resolver.

### EPIC 09: Financial Ledger
- `LedgerEntry` schema (type, direction, reference, running balance).
- Immutability database hooks.
- Admin ledger transaction table.

### EPIC 11: Reports
- Backend aggregation filters for monthly and yearly exports.
- Admin PDF/CSV export dashboard.

### EPIC 12: Audit Logging
- System actions logging schema.
- Immutability database hooks.
- Admin audit log viewer.

---

# Technical Debt

### Critical
- **Plaintext credentials committed**: The database connection string in `server/.env` is tracked in the repository history.
- **Admin registration vulnerability**: The register user endpoint accepts the `role` parameter without authorization checks.

### High
- **Hard-coded Fallback Key**: The backend falls back to a development secret if `JWT_SECRET` is missing.
- **Domain model mismatch**: The system tracks personal calculator logs instead of organization-level allocations.
- **No Validation Layer**: Request bodies are parsed directly inside controllers without validation schemas.

### Medium
- **Direct Database Queries**: Controllers interact directly with Mongoose models, breaking the service layer abstraction.
- **Lack of Pagination**: calculation history, payments, and settings pages load the entire dataset.
- **Calculations never expire**: No way to mark a Zakat obligation as completed or archived.

### Low
- **Duplicate format functions**: `fmtMoney` utility is duplicated across multiple components.
- **Styling configs**: Tailwind v4 dark mode tokens are defined but not used.

---

# Security Review

- **Missing Authorization checks**: Standard users can modify database settings because routes check role strings rather than validating permissions.
- **Self-Assigned Admin**: Any user can register as an admin by passing `"role": "admin"` to the register endpoint.
- **Plaintext database URI**: Plaintext database connection strings are checked into the repository (`server/.env`).
- **Hard-coded Fallback Key**: JWT verification falls back to a default development key if `JWT_SECRET` is missing.
- **No Input Validation**: Lacks input sanitization, exposing endpoints to potential injection attacks.

---

# Performance Review

- **Missing Database Indexes**: Only the User email field has a unique index. Searchable fields like `calculationId`, `paymentDate`, and settings timestamps lack indexes.
- **No Pagination**: Core list endpoints load entire collections.
- **Missing lean() usage**: Database read queries do not use `.lean()`, generating unnecessary Mongoose document overhead.
- **Inline Math Calculations**: Complex arithmetic operations are recalculated during component renders on the frontend.

---

# Dependency Graph

```
                       [ App.jsx ]
                            │
               ┌────────────┴────────────┐
               ▼                         ▼
        [ AuthContext ]            [ Page Views ]
               │                         │
               ▼                         ▼
         [ api client ]          [ useAuditData ]
               │                         │
               └────────────┬────────────┘
                            ▼
                     [ Express App ]
                            │
               ┌────────────┼────────────┐
               ▼            ▼            ▼
          [ Router ]  [ Middleware ] [ Modules ]
               │                         │
               └────────────┬────────────┘
                            ▼
                      [ Mongoose ]
                            │
                            ▼
                        [ MongoDB ]
```

*Note: No circular dependencies were identified in either the frontend or backend.*

---

# Refactor Opportunities

1. **Hygiene & Secrets Rotation**: Move `.env` to `.gitignore`, rotate Atlas passwords, and remove the hard-coded JWT secret.
   - *Complexity*: **Low** (🟢)
2. **Standardize Module Interfaces**: Backfill a repository layer, wrap controllers in unified success/error envelopes, and extract database calls from controllers.
   - *Complexity*: **Medium** (🟡)
3. **Refactor User Roles**: Update user roles to support v2.0 profiles, write database migrations, and replace role strings with permission middleware.
   - *Complexity*: **Medium** (🟡)
4. **Unify Import Directories**: Refactor all frontend relative paths to use `@/` aliases.
   - *Complexity*: **Low** (🟢)

---

# Migration Risks

- **Role Transition**: Changing user roles invalidates existing JWT tokens.
  - *Mitigation*: Write a startup database migration to map existing `user` roles to `donor` roles.
- **Data Inconsistency**: Separating personal calculations from organizational records could break dashboard summaries.
  - *Mitigation*: Keep the payments schema active under the `distributions` path until the allocation engine is completed, then migrate relevant data.

---

# Reusable Assets

- **Zakat Math Formula**: The calculation logic in `server/modules/zakat/zakat.service.js` is fully reusable.
- **Pricing Integration**: The settings database schema and market pricing synchronization code in `settings.service.js` can be reused directly.
- **UI System**: Shadcn primitives, layouts, and page headers are highly reusable.
- **API Client**: The Axios client (`api.js`) with request/response interceptors.

---

# Modules to Replace

- **Payments (`server/modules/payments`)**: This module maps payments to a user's personal calculation, whereas the SRS requires allocations to be managed by administrators. It will be replaced by the **Allocation** module.
- **User Roles**: The current two-role model (`user`, `admin`) will be replaced by the four-role model defined in the SRS.

---

# SRS Traceability Matrix

| Requirement | Current Status | Existing Module | Gap | Planned Epic |
| :--- | :--- | :--- | :--- | :---: |
| **FR-001: Authentication** | Partially Implemented | `auth` | Refactor registration to prevent role self-assignment; add logout endpoint. | **EPIC-02** |
| **FR-002: RBAC** | Needs Refactor | `auth` / `middleware` | Expand roles to 4 and implement middleware role checks. | **EPIC-02** |
| **FR-003: Beneficiary Reg** | Missing | None | Need Beneficiary schema, CRUD, and registration forms. | **EPIC-03** |
| **FR-004: Verification** | Missing | None | Need verification queues and timeline trackers. | **EPIC-04** |
| **FR-005: Eligibility Scoring** | Missing | None | Need scoring algorithms and settings sliders. | **EPIC-05** |
| **FR-006: Donation Mgmt** | Missing | None | Need Donation schema and donation forms. | **EPIC-06** |
| **FR-007: Allocation Engine** | Missing | None | Need allocation calculation service and running engines. | **EPIC-07** |
| **FR-008: Duplicate Detection** | Missing | None | Need NID/phone matching algorithms. | **EPIC-08** |
| **FR-009: Financial Ledger** | Partially Implemented | `payments` | Need an immutable ledger for credits and debits. | **EPIC-09** |
| **FR-010: Donor Dashboard** | Missing | None | Need donor-specific history and impact views. | **EPIC-10** |
| **FR-011: Admin Dashboard** | Missing | None | Need admin summary metrics. | **EPIC-10** |
| **FR-012: Reports** | Missing | None | Need monthly aggregation pipelines. | **EPIC-11** |
| **FR-013: Audit Logs** | Missing | None | Need immutable system action logs. | **EPIC-12** |
| **FR-014: Personal Calculator** | Implemented | `zakat` | Move landing page calculator into the Donor experience. | **Existing** |

---

# Overall Assessment

- **Overall Project Completion**: **~30-35%**
- **Backend Completion**: **~40%**
- **Frontend Completion**: **~35%**
- **Documentation Completion**: **~50%**
- **Testing Completion**: **~15%**
- **Architecture Maturity**: **Medium** (Has feature-based modules, but lacks proper layering and validation).
- **Code Quality**: **Good** (UI is clean; backend queries are readable but need separating from controllers).
- **Maintainability**: **Medium** (Requires refactoring to prevent code duplication).
- **Scalability**: **High** (Feature-based structure provides a scalable baseline).
