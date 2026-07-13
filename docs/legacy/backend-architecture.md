# Zakat Flow - Backend Architecture

The Zakat Flow backend is constructed as a modular **Node.js & Express** application using **ES Modules** and **Mongoose** (MongoDB ODM).

---

## Directory Structure

The server is structured by domain concerns:

```text
server/
├── config/              # Server configurations (db.js)
├── middleware/          # Express global middlewares (auth, error)
├── modules/             # Domain modules
│   ├── auth/            # Users & Authentication
│   ├── settings/        # Metal prices & Nisab settings
│   ├── zakat/           # Calculations & History
│   └── payments/        # Payments & Distribution (Flow)
├── app.js               # Express application settings
├── server.js            # Node listener entry point
└── test-integration.js  # API Endpoint Integration tests
```

---

## Data Models

1. **User**: Handles authentication and holds security roles (`user` or `admin`).
2. **Settings**: Stored parameters for Nisab threshold calculations. Gold and silver prices are manually entered by the admin.
3. **ZakatCalculation**: Snapshots of user-conducted Zakat calculations.
4. **ZakatPayment**: Distribution logs representing charity flow allocated to the Quranic Asnaf categories (the poor, the needy, etc.).

---

## Calculations

The calculation engine uses the following logic:
1. **Net Wealth**:
   $$\text{Net Wealth} = \sum(\text{Cash} + \text{Gold Value} + \text{Silver Value} + \text{Investments} + \text{Receivables} + \text{Business Assets}) - \sum(\text{Debts} + \text{Bills Due})$$
2. **Nisab Threshold**: Gold threshold is gram weight ($87.48\,\text{g}$) $\times$ price per gram. Silver threshold is gram weight ($612.36\,\text{g}$) $\times$ price per gram.
3. **Zakat Due**: If $\text{Net Wealth} \ge \text{Nisab Threshold}$, then $\text{Zakat Due} = \text{Net Wealth} \times 2.5\%$, otherwise $\text{Zakat Due} = 0$.
