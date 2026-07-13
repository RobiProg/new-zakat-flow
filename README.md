# Zakat Flow

**Zakat Flow** is a financial platform designed to assist users in calculating, tracking, and distributing their Zakat obligations accurately and securely in accordance with Islamic guidelines.

The application features a decoupled architecture with a modular Node.js/Express backend, MongoDB/Mongoose database storage, and a modern React/Vite/Tailwind CSS v4 frontend.

---

## ⚙️ Technology Stack

### Frontend
- **Framework & Tooling**: [React 19](https://react.dev/) + [Vite 8](https://vite.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) (using `@tailwindcss/vite` plugin for build integration)
- **Routing**: [React Router v7](https://reactrouter.com/) (with customized route guards for authentication and roles)
- **State Management**: React Context (`AuthContext` for JWT state)
- **UI Components**: [Base UI](https://base-ui.com/), [Shadcn UI](https://ui.shadcn.com/), [Lucide React](https://lucide.dev/) (Icons)

### Backend
- **Runtime**: [Node.js](https://nodejs.org/) (ES Modules, `type: "module"`)
- **Server Framework**: [Express 5](https://expressjs.com/)
- **Database (ODM)**: [MongoDB](https://www.mongodb.com/) via [Mongoose](https://mongoosejs.com/)
- **Authentication**: JWT (JSON Web Tokens) with [bcryptjs](https://github.com/dcodeIO/bcrypt.js) password hashing
- **Development Tooling**: Nodemon, Dotenv, CORS middleware

---

## 📂 Project Structure

```text
Zakat-Flow/
├── docs/                             # Project specifications & api tests
│   ├── api_testing_guidelines.md     # Comprehensive guide to endpoints
│   ├── backend-architecture.md       # Backend routing and schema details
│   ├── project-brief.md              # Project objective and technology overview
│   └── zakat_flow_postman_collection.json # Ready-to-import Postman Collection
├── frontend/                         # React Frontend Application
│   ├── public/                       # Static public assets
│   ├── src/
│   │   ├── assets/                   # App logos/images
│   │   ├── components/
│   │   │   ├── common/               # ProtectedRoute & AdminGuard components
│   │   │   ├── dashboard/            # Sidebar, Topbar, CalcDetailsDialog, LogDistributionDialog
│   │   │   ├── layout/               # Navbar & Footer
│   │   │   └── ui/                   # Primitive/custom components (progress, cards)
│   │   ├── context/                  # AuthContext.jsx handles token lifecycle
│   │   ├── hooks/                    # useAuditData.js handles metrics & asnaf totals
│   │   ├── lib/                      # api.js client config, asnaf categories definitions
│   │   ├── pages/
│   │   │   ├── dashboard/            # Overview.jsx, History.jsx, Distributions.jsx
│   │   │   ├── AdminSettings.jsx     # Admin page for metal settings and market sync
│   │   │   ├── Home.jsx              # Landing page featuring step-by-step calculator
│   │   │   ├── Login.jsx             # User Login page
│   │   │   └── Register.jsx          # User Registration page
│   │   ├── App.css                   # Custom stylesheets
│   │   ├── App.jsx                   # React Router route registry
│   │   ├── index.css                 # CSS variables & Tailwind v4 directive
│   │   └── main.jsx                  # React application mount script
│   ├── vite.config.js                # Vite build config
│   └── package.json                  # Frontend manifest and scripts
├── server/                           # Express Backend API Server
│   ├── config/                       # Database connection configuration (db.js)
│   ├── middleware/                   # Global Express middlewares (auth.middleware, error.middleware)
│   ├── modules/                      # Domain-driven backend modules
│   │   ├── auth/                     # Auth Controller, Model, Routes, Service
│   │   ├── payments/                 # Payments/Distribution Controller, Model, Routes
│   │   ├── settings/                 # Nisab/Rates Controller, Model, Routes, Service
│   │   └── zakat/                    # Calculations Controller, Model, Routes, Service
│   ├── .env.example                  # Environment template
│   ├── app.js                        # App setup & middleware registration
│   ├── server.js                     # Main entrypoint spinning up listener
│   ├── test-integration.js           # Full-suite API integration test script
│   └── package.json                  # Server manifest and scripts
├── design.md                         # Theme Tokens & CSS Spec (Relate Theme)
└── README.md                         # This file
```

---

## 🛠️ Implementation Status

The application is **fully functional** and ready for production-like deployment. Here is a breakdown of what has been implemented so far:

### 1. Authentication & Security
- **Backend**:
  - `POST /api/auth/register`: Creates a standard user with the default role. Public registration never assigns privileged roles; any `role` field in the body is silently ignored.
  - `POST /api/auth/login`: Validates credentials and responds with a JWT containing the user ID and role.
  - `GET /api/auth/me`: Retrieves current user profile details (protected).
  - Built-in custom middlewares: `protect` (verifies and decodes JWT token) and `adminOnly` (protects sensitive routes like settings adjustments).
- **Frontend**:
  - Global authentication provider (`AuthContext.jsx`) stores token in localStorage and maintains reactive user states.
  - Protected route wrappers: `<ProtectedRoute>` blocks unauthenticated guests; `<AdminGuard>` restricts standard users from accessing the Admin panel.
  - Premium forms for **Login** and **Registration** with live client-side validation and toast notifications.

### 2. Zakat Calculation Engine
- **Mathematical Formula**:
  $$\text{Net Wealth} = \sum(\text{Cash} + \text{Gold} + \text{Silver} + \text{Investments} + \text{Money Owed} + \text{Business Assets}) - \sum(\text{Debts} + \text{Unpaid Bills})$$
  - Zakat Nisab thresholds are calculated dynamically:
    - **Gold Nisab**: $87.48\,\text{grams} \times \text{Current Gold Price per Gram}$
    - **Silver Nisab**: $612.36\,\text{grams} \times \text{Current Silver Price per Gram}$
  - If $\text{Net Wealth} \ge \text{Selected Nisab Threshold}$, Zakat due is calculated at **$2.5\%$** of the Net Wealth. Otherwise, Zakat due is **$0$**.
- **Backend Endpoints**:
  - `POST /api/zakat/calculate` (Public): Performs calculation on-the-fly and returns calculations with Nisab comparisons without writing to the database.
- **Frontend Interface**:
  - A step-by-step interactive **Zakat Calculator** on the home screen. It automatically fetches current metal prices to compute the Nisab threshold, lets the user toggle between Gold and Silver thresholds, and details the exact math behind the result.

### 3. Obligation Tracking & Calculation History
- **Backend Endpoints**:
  - `POST /api/zakat/history`: Calculates and stores the snapshot of assets, liabilities, Net Wealth, Nisab threshold, Nisab metal used, Zakat due, and eligibility in the database under the user's ID.
  - `GET /api/zakat/history`: Retrieves the user's calculation history ordered by date.
  - `GET /api/zakat/history/:id`: Retrieves details of a specific calculation (includes verification checking to ensure standard users can only read their own records, while admins can view any record).
- **Frontend Interface**:
  - **History View** (`/dashboard/history`): Renders a chronological table of past calculations. Users can click any row to open the details modal (`CalcDetailsDialog`) to inspect assets, liabilities, and threshold prices at the exact time of calculation.

### 4. Quranic Asnaf Distribution Tracking
- **Backend Endpoints**:
  - `POST /api/payments`: Records a payment against an active Zakat obligation calculation. Validates the amount and category against Quranic guidelines.
  - `GET /api/payments`: Retrieves the list of logged payments for the authenticated user.
- **Quranic Asnaf Categories Supported**:
  - `poor` (Al-Fuqara) - The destitute who own nothing.
  - `needy` (Al-Masakin) - Individuals experiencing hardship.
  - `collectors` (Al-Amilina 'Alayha) - Zakat administrators/collectors.
  - `reconciliation` (Al-Mu'allafati Qulubuhum) - Those sympathetic to or new to Islam.
  - `captives` (Ar-Riqab) - Freeing slaves or captives.
  - `debtors` (Al-Gharimin) - Individuals overwhelmed by debt.
  - `path_of_allah` (Fi Sabilillah) - In the path of Allah (charitable works, education, etc.).
  - `wayfarer` (Ibnu Sabil) - Stranded travelers.
- **Frontend Interface**:
  - **Distributions View** (`/dashboard/distributions`): Displays a logged payments ledger and includes an interactive modal (`LogDistributionDialog`) to allocate a payment to one of the 8 Asnaf categories.
  - **Dashboard Overview** (`/dashboard`):
    - **Obligation Snapshot**: Active Zakat due from the most recent calculation.
    - **Total Purified**: Cumulative sum of all logged distributions with a sleek progress ring.
    - **Remaining Balance**: The unpaid Zakat balance.
    - **Asnaf Allocations Breakdown**: Visual bar graphs displaying the exact amount and percentage distribution of paid funds across the 8 Asnaf categories.

### 5. Admin Settings & Live Market Rate Sync
- **Backend Endpoints**:
  - `GET /api/settings`: Fetches current prices and thresholds. Seeds initial defaults if none exist (Gold: $75/g, Silver: $0.90/g).
  - `PUT /api/settings` (Admin-only): Manually overrides gold and silver prices.
  - `POST /api/settings/sync` (Admin-only): Fetches live spot market prices of Gold (XAU) and Silver (XAG) in USD/oz from `gold-api.com`. It also fetches USD-to-BDT exchange rates from Open Exchange Rates API (`open.er-api.com`), converts troy ounces to grams, converts the currency to BDT, and saves the updated prices in the database.
- **Frontend Interface**:
  - **Admin Settings View** (`/admin/dashboard`): Displays active metal prices, manual form inputs to override values, and a "Sync Live Rates (BDT)" button that updates database values using the real-time API integrations.

---

## 🚦 API Endpoints Quick Reference

| Module | Method | Path | Access | Description |
| :--- | :---: | :--- | :---: | :--- |
| **Auth** | `POST` | `/api/auth/register` | Public | Register a new user (default role; clients cannot self-assign privileged roles) |
| **Auth** | `POST` | `/api/auth/login` | Public | Authenticate user and return JWT token |
| **Auth** | `GET` | `/api/auth/me` | Private | Fetch logged-in user details |
| **Settings** | `GET` | `/api/settings` | Public | Fetch current gold/silver prices & thresholds |
| **Settings** | `PUT` | `/api/settings` | Admin Only | Manually update market prices per gram |
| **Settings** | `POST` | `/api/settings/sync` | Admin Only | Automatically sync live prices and convert to BDT |
| **Zakat** | `POST` | `/api/zakat/calculate` | Public | Calculate Zakat values (doesn't save) |
| **Zakat** | `POST` | `/api/zakat/history` | Private | Calculate Zakat values and write to database |
| **Zakat** | `GET` | `/api/zakat/history` | Private | Fetch calculation history for user |
| **Zakat** | `GET` | `/api/zakat/history/:id` | Private | Fetch single calculation details (owns check) |
| **Payments** | `POST` | `/api/payments` | Private | Log a payment against an obligation |
| **Payments** | `GET` | `/api/payments` | Private | Fetch all logged payments |

---

## 🚀 Getting Started

### Bootstrap admin (Story 1.3)

Public registration (`POST /api/auth/register`) **never assigns the `admin` role**. To mint the initial admin account, use the operator script:

```bash
cd server
ADMIN_NAME="Admin User" \
ADMIN_EMAIL="admin@example.com" \
ADMIN_PASSWORD="choose-a-strong-password" \
node scripts/seedAdmin.js
```

The script is idempotent — it creates the user if missing, or updates the existing user's `name`/`role`/`password` if `ADMIN_EMAIL` already exists.

Production guard: if `NODE_ENV=production`, the script refuses to run unless `ALLOW_PROD_SEED=1` is also set, so a stray invocation cannot elevate an account against a live database.

### 1. Database Configuration
Copy the template and create your local environment file:
```bash
cp server/.env.example server/.env
```
Then edit `server/.env` and fill in your own values:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/zakat_flow
JWT_SECRET=your_super_secret_jwt_key_here
```

> ⚠️ `server/.env` is **gitignored** and must never be committed. Generate a strong `JWT_SECRET` with:
> ```bash
> node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
> ```

### 2. Start the Backend
```bash
cd server
npm install
npm run dev # Starts express server on http://localhost:5000 with nodemon auto-restart
```

### 3. Start the Frontend
```bash
cd frontend
npm install
npm run dev # Starts Vite server on http://localhost:5173
```

---

## 🧪 Testing

The backend includes a comprehensive integration test suite that tests settings seed, user registration/login, admin authorization, calculation logic, history storage, and payment logging.

To run the integration tests locally:
1. Ensure your local MongoDB instance is running (the test suite connects to `mongodb://127.0.0.1:27017/zakat_flow_test`).
2. Run the command:
```bash
cd server
node test-integration.js
```
All database collections in the test database are automatically cleared and re-seeded during testing.

Additionally, a preconfigured Postman collection is located at `docs/zakat_flow_postman_collection.json`. Importing this collection allows for easy manual inspection and testing of all endpoints.
