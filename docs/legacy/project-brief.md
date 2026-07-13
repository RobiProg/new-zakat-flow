# Zakat Flow - Project Brief

**Zakat Flow** is a financial platform designed to assist users in calculating, tracking, and distributing their Zakat obligations accurately and securely in accordance with Islamic guidelines.

---

## Project Objectives

1. **Accurate Calculation**: Break down assets into standard categories (Cash, Gold, Silver, Stocks/Crypto, Money Owed, and Business Assets) and liabilities, applying the 2.5% rate once the Nisab is reached.
2. **Dashboard Config**: Enable administrators to update gold and silver market prices to compute Nisab rates dynamically.
3. **Obligation History**: Securely save past calculations for authenticated users.
4. **Distribution Logs**: Track payment flows to verify the allocation of funds to specific Quranic Asnaf distribution channels (e.g., Fuqara/poor, Masakin/needy, debtors).

---

## Core Technologies

- **Backend**: Node.js, Express, MongoDB (Mongoose ODM)
- **Modularity**: Domain-driven directory organization using ES Modules
- **Authentication**: JWT token authorization
