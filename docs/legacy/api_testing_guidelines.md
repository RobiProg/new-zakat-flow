# Zakat Flow - API Testing Guideline

This document serves as an intensive, step-by-step guideline for testing the **Zakat Flow** API endpoints. It covers database setup troubleshooting, server boot instructions, Postman import directions, and fully documented details (including request and response payloads) for all endpoints.

A pre-configured Postman Collection is available at [docs/zakat_flow_postman_collection.json](file:///c:/zakat-flow/docs/zakat_flow_postman_collection.json). You can import it directly to Postman.

---

## 1. Quick Start & Server Setup

### 1.1 Local Database Troubleshooting
If you encounter database connection errors (e.g., `Error connecting to MongoDB: bad auth`), make sure your `.env` is configured properly. For a local development environment, you should copy the configuration from `.env.example` into `.env`.

Open [server/.env](file:///c:/zakat-flow/server/.env) and ensure it points to your local MongoDB instance or a valid MongoDB Atlas cluster:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/zakat_flow
JWT_SECRET=your_super_secret_jwt_key_here
```

### 1.2 Start the Server
Navigate to the `server/` directory and run:
```bash
npm install
npm run dev
```
The server will boot by default on port `5000` (e.g., `http://localhost:5000`).

### 1.3 Seeded Users for Testing
To quickly seed users with various roles for testing, run the seeding script from the `server/` directory:
```bash
npm run seed
```
This will seed the following 5 accounts into your database. All accounts share the same password: `Password123!`.

| Name | Email | Role |
| :--- | :--- | :--- |
| Admin User | `admin@zakatflow.com` | `admin` |
| Field Officer User | `officer@zakatflow.com` | `fieldOfficer` |
| Donor User One | `donor1@zakatflow.com` | `donor` |
| Donor User Two | `donor2@zakatflow.com` | `donor` |
| Beneficiary User | `beneficiary@zakatflow.com` | `beneficiary` |

---

## 2. Importing & Configuring Postman

### 2.1 Import the Collection
1. Open Postman.
2. Click **Import** in the top left corner.
3. Select or drag the [docs/zakat_flow_postman_collection.json](file:///c:/zakat-flow/docs/zakat_flow_postman_collection.json) file.
4. Click **Import** to add the collection to your workspace.

### 2.2 Collection Variables
The collection contains variables that act as environment configurations. To edit or view these, click on the **Zakat Flow API** collection folder, navigate to the **Variables** tab, and configure:

| Variable | Default Value | Description |
| :--- | :--- | :--- |
| `baseUrl` | `http://localhost:5000` | The base URL of the running API server. |
| `userToken` | *(Auto-generated)* | JWT authentication token for a standard user. |
| `adminToken` | *(Auto-generated)* | JWT authentication token for an admin user. |
| `lastCalculationId` | *(Auto-generated)* | MongoDB ID of the last saved Zakat calculation (used in GET calculation by ID and distribution logging). |
| `lastPaymentId` | *(Auto-generated)* | MongoDB ID of the last logged payment. |

> [!NOTE]
> The Postman Collection contains automated **Tests** scripts in the authentication and log requests that will capture and update `userToken`, `adminToken`, `lastCalculationId`, and `lastPaymentId` automatically. You do **not** need to manually copy-paste them!

---

## 3. Endpoints Reference

### 3.0 Base / Status Check

#### `GET` [Base URL]/
- **Access Level**: Public
- **Description**: Verifies if the Zakat Flow API is running and connected to MongoDB successfully.
- **Request Headers**: None
- **Request Body**: None (GET request)
- **Response Example (200 OK)**:
  ```json
  {
    "message": "Zakat Flow API is running and healthy"
  }
  ```

---

### 3.1 Authentication Module (`/api/auth`)

#### `POST` /api/auth/register
- **Access Level**: Public
- **Description**: Registers a new user. You can register standard users or admin users by setting the `role` parameter.
- **Headers**: `Content-Type: application/json`
- **Request Body Example**:
  ```json
  {
    "name": "Regular User",
    "email": "user@zakatflow.com",
    "password": "password123",
    "role": "user"
  }
  ```
- **Response Example (201 Created)**:
  ```json
  {
    "_id": "6688f01bcf35e9821817cf12",
    "name": "Regular User",
    "email": "user@zakatflow.com",
    "role": "user",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```
- **Common Errors**:
  - `400 Bad Request`: Mandatory fields missing or email already exists.
    ```json
    { "message": "User already exists with this email" }
    ```

#### `POST` /api/auth/login
- **Access Level**: Public
- **Description**: Authenticates user credentials and returns a JWT token.
- **Headers**: `Content-Type: application/json`
- **Post-Request Script**: Automatically stores the returned token to `userToken` (if standard user logging in) or `adminToken` (if admin logging in).
- **Request Body Example**:
  ```json
  {
    "email": "user@zakatflow.com",
    "password": "password123"
  }
  ```
- **Response Example (200 OK)**:
  ```json
  {
    "_id": "6688f01bcf35e9821817cf12",
    "name": "Regular User",
    "email": "user@zakatflow.com",
    "role": "user",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```
- **Common Errors**:
  - `401 Unauthorized`: Invalid password or email.
    ```json
    { "message": "Invalid email or password" }
    ```

#### `GET` /api/auth/me
- **Access Level**: Private (Authenticated User / Admin)
- **Description**: Retrieves the profile details of the logged-in user (excludes the password hash).
- **Headers**:
  - `Authorization: Bearer {{userToken}}`
- **Request Body**: None
- **Response Example (200 OK)**:
  ```json
  {
    "_id": "6688f01bcf35e9821817cf12",
    "name": "Regular User",
    "email": "user@zakatflow.com",
    "role": "user",
    "createdAt": "2026-07-06T02:38:09.123Z",
    "updatedAt": "2026-07-06T02:38:09.123Z"
  }
  ```
- **Common Errors**:
  - `401 Unauthorized`: No token provided or token expired/invalid.
    ```json
    { "message": "Not authorized, token failed" }
    ```

---

### 3.2 System Settings Module (`/api/settings`)

#### `GET` /api/settings
- **Access Level**: Public
- **Description**: Fetches current gold and silver market prices alongside Nisab weight thresholds. (Useful for guest calculators).
- **Headers**: None
- **Request Body**: None
- **Response Example (200 OK)**:
  ```json
  {
    "_id": "6688f01acf35e9821817cf10",
    "goldPricePerGram": 75,
    "silverPricePerGram": 0.9,
    "nisabGoldGrams": 87.48,
    "nisabSilverGrams": 612.36,
    "createdAt": "2026-07-06T02:38:00.000Z",
    "updatedAt": "2026-07-06T02:38:00.000Z"
  }
  ```

#### `PUT` /api/settings
- **Access Level**: Private (Admin Only)
- **Description**: Updates the gold and/or silver price per gram in the database.
- **Headers**:
  - `Authorization: Bearer {{adminToken}}`
  - `Content-Type: application/json`
- **Request Body Example**:
  ```json
  {
    "goldPricePerGram": 82.50,
    "silverPricePerGram": 1.15
  }
  ```
- **Response Example (200 OK)**:
  ```json
  {
    "_id": "6688f01acf35e9821817cf10",
    "goldPricePerGram": 82.5,
    "silverPricePerGram": 1.15,
    "nisabGoldGrams": 87.48,
    "nisabSilverGrams": 612.36,
    "updatedBy": "6688f01acf35e9821817cf08",
    "createdAt": "2026-07-06T02:38:00.000Z",
    "updatedAt": "2026-07-06T02:38:15.542Z"
  }
  ```
- **Common Errors**:
  - `400 Bad Request`: Payload does not contain any of `goldPricePerGram` or `silverPricePerGram`.
  - `403 Forbidden`: Authenticated user is not an administrator.
    ```json
    { "message": "Access denied: Admins only" }
    ```

---

### 3.3 Zakat Calculations Module (`/api/zakat`)

#### `POST` /api/zakat/calculate
- **Access Level**: Public (Guest Calculation)
- **Description**: Performs an ad-hoc calculations engine request. Results are **not** persisted in the database.
- **Headers**: `Content-Type: application/json`
- **Request Body Example**:
  ```json
  {
    "assets": {
      "cash": 25000.00,
      "gold": 5400.00,
      "silver": 800.00,
      "investments": 12500.00,
      "receivables": 1500.00,
      "businessAssets": 0.00
    },
    "liabilities": {
      "debts": 4500.00,
      "bills": 1200.00
    },
    "nisabMetal": "silver"
  }
  ```
- **Response Example (200 OK)**:
  ```json
  {
    "assets": {
      "cash": 25000,
      "gold": 5400,
      "silver": 800,
      "investments": 12500,
      "receivables": 1500,
      "businessAssets": 0
    },
    "liabilities": {
      "debts": 4500,
      "bills": 1200
    },
    "netWealth": 39500,
    "nisabThreshold": 704.214,
    "nisabMetalUsed": "silver",
    "zakatDue": 987.5,
    "isEligible": true,
    "metalPricesUsed": {
      "goldPrice": 82.5,
      "silverPrice": 1.15
    }
  }
  ```

#### `POST` /api/zakat/history
- **Access Level**: Private (Authenticated User / Admin)
- **Description**: Calculates Zakat eligibility and saves the result to the user's historical records.
- **Headers**:
  - `Authorization: Bearer {{userToken}}`
  - `Content-Type: application/json`
- **Post-Request Script**: Automatically stores the returned calculation `_id` into `lastCalculationId`.
- **Request Body Example**:
  ```json
  {
    "assets": {
      "cash": 15000.00,
      "gold": 3200.00,
      "silver": 450.00,
      "investments": 6000.00,
      "receivables": 500.00,
      "businessAssets": 2500.00
    },
    "liabilities": {
      "debts": 3000.00,
      "bills": 800.00
    },
    "nisabMetal": "silver"
  }
  ```
- **Response Example (201 Created)**:
  ```json
  {
    "_id": "6688f07bcf35e9821817cf22",
    "userId": "6688f01bcf35e9821817cf12",
    "calculationDate": "2026-07-06T02:39:23.000Z",
    "assets": {
      "cash": 15000,
      "gold": 3200,
      "silver": 450,
      "investments": 6000,
      "receivables": 500,
      "businessAssets": 2500
    },
    "liabilities": {
      "debts": 3000,
      "bills": 800
    },
    "netWealth": 23850,
    "nisabThreshold": 704.214,
    "nisabMetalUsed": "silver",
    "zakatDue": 596.25,
    "isEligible": true,
    "createdAt": "2026-07-06T02:39:23.115Z",
    "updatedAt": "2026-07-06T02:39:23.115Z"
  }
  ```

#### `GET` /api/zakat/history
- **Access Level**: Private (Authenticated User / Admin)
- **Description**: Returns all historical calculations logged by the authenticated user, sorted in descending chronological order.
- **Headers**:
  - `Authorization: Bearer {{userToken}}`
- **Request Body**: None
- **Response Example (200 OK)**:
  ```json
  [
    {
      "_id": "6688f07bcf35e9821817cf22",
      "userId": "6688f01bcf35e9821817cf12",
      "calculationDate": "2026-07-06T02:39:23.000Z",
      "assets": {
        "cash": 15000,
        "gold": 3200,
        "silver": 450,
        "investments": 6000,
        "receivables": 500,
        "businessAssets": 2500
      },
      "liabilities": {
        "debts": 3000,
        "bills": 800
      },
      "netWealth": 23850,
      "nisabThreshold": 704.214,
      "nisabMetalUsed": "silver",
      "zakatDue": 596.25,
      "isEligible": true,
      "createdAt": "2026-07-06T02:39:23.115Z"
    }
  ]
  ```

#### `GET` /api/zakat/history/:id
- **Access Level**: Private (Calculation Owner or Admin)
- **Description**: Retrieves a single historical Zakat calculation by ID.
- **Headers**:
  - `Authorization: Bearer {{userToken}}`
- **Request Body**: None
- **Response Example (200 OK)**:
  ```json
  {
    "_id": "6688f07bcf35e9821817cf22",
    "userId": "6688f01bcf35e9821817cf12",
    "calculationDate": "2026-07-06T02:39:23.000Z",
    "assets": { ... },
    "liabilities": { ... },
    "netWealth": 23850,
    "nisabThreshold": 704.214,
    "nisabMetalUsed": "silver",
    "zakatDue": 596.25,
    "isEligible": true,
    "createdAt": "2026-07-06T02:39:23.115Z"
  }
  ```
- **Common Errors**:
  - `404 Not Found`: Record ID not in database.
    ```json
    { "message": "Calculation record not found" }
    ```
  - `403 Forbidden`: Requesting user is not the owner of the calculation record and is not an admin.
    ```json
    { "message": "Access denied: You do not own this calculation record" }
    ```

---

### 3.4 Zakat Distributions / Payments Module (`/api/payments`)

#### `POST` /api/payments
- **Access Level**: Private (Authenticated User / Admin)
- **Description**: Logs a payment or distribution of Zakat funds.
- **Headers**:
  - `Authorization: Bearer {{userToken}}`
  - `Content-Type: application/json`
- **Post-Request Script**: Automatically stores the returned payment `_id` into `lastPaymentId`.
- **Request Body Example**:
  ```json
  {
    "calculationId": "{{lastCalculationId}}",
    "amount": 350.00,
    "category": "poor",
    "recipientDetails": "Ansar Refugee Center",
    "notes": "Direct distribution to refugee aid programs",
    "paymentDate": "2026-07-06T02:38:00.000Z"
  }
  ```
- **Validation Rules**:
  - `amount` must be greater than zero.
  - `category` must map to one of the 8 canonical Quranic Asnaf categories:
    * `poor` (Al-Fuqara)
    * `needy` (Al-Masakin)
    * `administrators` (Al-Amilina 'Alayha)
    * `reconciliation` (Al-Mu'allafah Qulubuhum)
    * `slaves` (Fir-Riqab)
    * `debtors` (Al-Gharimin)
    * `cause-of-allah` (Fi-Sabilillah)
    * `wayfarer` (Ibnus-Sabil)
- **Response Example (201 Created)**:
  ```json
  {
    "_id": "6688f0a2cf35e9821817cf36",
    "userId": "6688f01bcf35e9821817cf12",
    "calculationId": "6688f07bcf35e9821817cf22",
    "amount": 350,
    "category": "poor",
    "recipientDetails": "Ansar Refugee Center",
    "notes": "Direct distribution to refugee aid programs",
    "paymentDate": "2026-07-06T02:38:00.000Z",
    "createdAt": "2026-07-06T02:39:55.123Z",
    "updatedAt": "2026-07-06T02:39:55.123Z"
  }
  ```
- **Common Errors**:
  - `400 Bad Request`: If invalid Asnaf category is supplied.
    ```json
    { "message": "ZakatPayment validation failed: category: invalid_category is not a valid Asnaf category" }
    ```

#### `GET` /api/payments
- **Access Level**: Private (Authenticated User / Admin)
- **Description**: Returns all historical distributions logged by the user, ordered by date (newest first).
- **Headers**:
  - `Authorization: Bearer {{userToken}}`
- **Request Body**: None
- **Response Example (200 OK)**:
  ```json
  [
    {
      "_id": "6688f0a2cf35e9821817cf36",
      "userId": "6688f01bcf35e9821817cf12",
      "calculationId": "6688f07bcf35e9821817cf22",
      "amount": 350,
      "category": "poor",
      "recipientDetails": "Ansar Refugee Center",
      "notes": "Direct distribution to refugee aid programs",
      "paymentDate": "2026-07-06T02:38:00.000Z",
      "createdAt": "2026-07-06T02:39:55.123Z"
    }
  ]
  ```

---

## 4. End-to-End Test Sequence (Recommended)

To fully verify application behavior in Postman, run the endpoints in this order:

1. **`GET` Get API Status**: Ensure server is running.
2. **`POST` Register (User)**: Create a test user credentials.
3. **`POST` Register (Admin)**: Create a test admin credentials.
4. **`POST` Login (Admin)**: Retrieve and store administrative permissions (`adminToken`).
5. **`PUT` Update Settings (Admin Only)**: Modify current gold & silver price structures.
6. **`POST` Login (User)**: Retrieve and store user permissions (`userToken`).
7. **`GET` Get Settings**: Verify the updated settings are visible publicly.
8. **`POST` Calculate Zakat (Public)**: Confirm mathematical calculations without logging.
9. **`POST` Save Zakat Calculation**: Save a calculation to history (saves `lastCalculationId`).
10. **`GET` Get Zakat Calculation History**: Confirm the calculation is recorded.
11. **`POST` Log Zakat Payment / Distribution**: Log payment allocated towards an Asnaf category.
12. **`GET` Get Zakat Payments History**: Confirm distribution logs exist in user profile.
