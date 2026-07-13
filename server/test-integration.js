import assert from 'assert';
import mongoose from 'mongoose';
import app from './app.js';
import User from './modules/auth/auth.model.js';
import Settings from './modules/settings/settings.model.js';
import ZakatCalculation from './modules/zakat/zakat.model.js';
import ZakatPayment from './modules/payments/payments.model.js';
import { DEFAULT_ROLE } from './modules/auth/auth.constants.js';
import { seedAdmin } from './scripts/seedAdmin.js';

const PORT = 5055;
const TEST_MONGO_URI = 'mongodb://127.0.0.1:27017/zakat_flow_test';

let server;
const base = `http://localhost:${PORT}`;

async function runTests() {
  console.log('Connecting to test database...');
  try {
    await mongoose.connect(TEST_MONGO_URI);
    console.log('Database connected successfully.');
  } catch (err) {
    console.error('\nERROR: Could not connect to local MongoDB. Please make sure MongoDB is running.');
    console.error(err.message);
    process.exit(1);
  }

  // Clear test DB
  await User.deleteMany({});
  await Settings.deleteMany({});
  await ZakatCalculation.deleteMany({});
  await ZakatPayment.deleteMany({});
  console.log('Cleared test database collections.');

  // Start Express server
  server = app.listen(PORT, () => {
    console.log(`Test server running on port ${PORT}`);
  });

  try {
    // 1. Verify GET / Settings initializes defaults
    console.log('\n--- Test 1: Settings Initialization ---');
    const settingsRes = await fetch(`${base}/api/settings`);
    assert.strictEqual(settingsRes.status, 200, 'Settings endpoint should return 200');
    const { data: settings } = await settingsRes.json();
    assert.strictEqual(settings.goldPricePerGram, 75, 'Default gold price should be 75');
    assert.strictEqual(settings.silverPricePerGram, 0.90, 'Default silver price should be 0.90');
    console.log('✔ Passed: Default settings successfully fetched and seeded.');

    // 2. Register users (public) + bootstrap admin (operator script)
    //
    // Story 1.3 removes self-service admin assignment from
    // POST /api/auth/register. The HTTP endpoint always assigns
    // DEFAULT_ROLE; admin accounts are minted only via
    // `server/scripts/seedAdmin.js` (imported here as `seedAdmin`).
    console.log('\n--- Test 2: User Registration (no self-service admin) ---');

    // 2a. Public registration WITHOUT a `role` field — gets DEFAULT_ROLE.
    const userRegRes = await fetch(`${base}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Regular User',
        email: 'user@zakatflow.com',
        password: 'password123'
      })
    });
    assert.strictEqual(userRegRes.status, 201);
    const { data: userData } = await userRegRes.json();
    assert.strictEqual(userData.role, DEFAULT_ROLE, 'Public registration must yield DEFAULT_ROLE');
    const userToken = userData.token;

    // 2b. Public registration WITH a `role: 'admin'` body — server
    //     must still respond 201 and assign DEFAULT_ROLE. This is the
    //     regression test for the Story 1.3 fix.
    const sneakyRegRes = await fetch(`${base}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Sneaky Pete',
        email: 'pete@zakatflow.com',
        password: 'password123',
        role: 'admin'
      })
    });
    assert.strictEqual(sneakyRegRes.status, 201, 'Body role must be ignored, not rejected');
    const { data: sneakyData } = await sneakyRegRes.json();
    assert.strictEqual(
      sneakyData.role,
      DEFAULT_ROLE,
      `body.role=${sneakyData.role} must be ignored; expected ${DEFAULT_ROLE}`
    );

    // 2c. Bootstrap an admin directly through the operator path.
    //     This is the only way to mint an admin after Story 1.3.
    const admin = await seedAdmin({
      name: 'Admin User',
      email: 'admin@zakatflow.com',
      password: 'password123',
    });
    assert.strictEqual(admin.role, 'admin', 'seedAdmin must produce an admin user');

    // Log in to obtain a JWT for downstream tests.
    const adminLoginRes = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@zakatflow.com', password: 'password123' })
    });
    assert.strictEqual(adminLoginRes.status, 200);
    const { data: adminLoginData } = await adminLoginRes.json();
    assert.strictEqual(adminLoginData.role, 'admin');
    const adminToken = adminLoginData.token;

    console.log('✔ Passed: Public registration ignores body.role; admin bootstrapped via script.');

    // 3. Verify Admin Authorization (PUT Settings)
    console.log('\n--- Test 3: Admin Role Protection ---');
    const unauthorizedPutSettingsRes = await fetch(`${base}/api/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userToken}`
      },
      body: JSON.stringify({ goldPricePerGram: 80.0 })
    });
    assert.strictEqual(unauthorizedPutSettingsRes.status, 403, 'Regular user should get 403 Forbidden');

    const authorizedPutSettingsRes = await fetch(`${base}/api/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        goldPricePerGram: 80.0,
        silverPricePerGram: 1.00
      })
    });
    assert.strictEqual(authorizedPutSettingsRes.status, 200, 'Admin should update settings');
    const { data: updatedSettings } = await authorizedPutSettingsRes.json();
    assert.strictEqual(updatedSettings.goldPricePerGram, 80);
    assert.strictEqual(updatedSettings.silverPricePerGram, 1);
    console.log('✔ Passed: Settings endpoints enforce admin role restrictions correctly.');

    // 4. Test Calculation logic (Public Endpoint)
    console.log('\n--- Test 4: Zakat Public Calculation Logic ---');
    // Silver Nisab: 1.00 * 612.36 = 612.36
    // Net wealth under Nisab
    const calcUnderRes = await fetch(`${base}/api/zakat/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        assets: { cash: 500, gold: 0, silver: 0 },
        liabilities: { debts: 0 },
        nisabMetal: 'silver'
      })
    });
    const { data: calcUnder } = await calcUnderRes.json();
    assert.strictEqual(calcUnder.isEligible, false);
    assert.strictEqual(calcUnder.zakatDue, 0);

    // Net wealth over Nisab
    const calcOverRes = await fetch(`${base}/api/zakat/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        assets: { cash: 1000, gold: 0, silver: 0 },
        liabilities: { debts: 200 },
        nisabMetal: 'silver'
      })
    });
    const { data: calcOver } = await calcOverRes.json();
    assert.strictEqual(calcOver.isEligible, true, 'Net Wealth 800 is above Nisab 612.36');
    assert.strictEqual(calcOver.zakatDue, 20, '2.5% of 800 is 20');
    console.log('✔ Passed: Zakat eligibility and values computed accurately.');

    // 5. Test Calculation History storage (Private Endpoint)
    console.log('\n--- Test 5: Calculation Storage and History ---');
    const saveCalcRes = await fetch(`${base}/api/zakat/history`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userToken}`
      },
      body: JSON.stringify({
        assets: { cash: 10000 },
        liabilities: { debts: 2000 },
        nisabMetal: 'gold' // Gold Nisab: 80 * 87.48 = 6998.4. Net wealth = 8000. Eligible.
      })
    });
    assert.strictEqual(saveCalcRes.status, 201);
    const { data: savedCalc } = await saveCalcRes.json();
    assert.strictEqual(savedCalc.isEligible, true);
    assert.strictEqual(savedCalc.zakatDue, 200); // 8000 * 0.025 = 200

    const getHistoryRes = await fetch(`${base}/api/zakat/history`, {
      headers: { 'Authorization': `Bearer ${userToken}` }
    });
    assert.strictEqual(getHistoryRes.status, 200);
    const { data: history } = await getHistoryRes.json();
    assert.strictEqual(history.length, 1);
    assert.strictEqual(history[0]._id, savedCalc._id);
    console.log('✔ Passed: Zakat history saved and retrieved securely.');

    // 6. Test Zakat Payments / Flow Logging
    console.log('\n--- Test 6: Payments / Distribution Logging ---');
    const logPaymentRes = await fetch(`${base}/api/payments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userToken}`
      },
      body: JSON.stringify({
        calculationId: savedCalc._id,
        amount: 150.00,
        category: 'poor',
        recipientDetails: 'Local Zakat Charity Organisation',
        notes: 'Partial payment of calculated Zakat obligation'
      })
    });
    assert.strictEqual(logPaymentRes.status, 201);
    const { data: payment } = await logPaymentRes.json();
    assert.strictEqual(payment.amount, 150);
    assert.strictEqual(payment.category, 'poor');

    const getPaymentsRes = await fetch(`${base}/api/payments`, {
      headers: { 'Authorization': `Bearer ${userToken}` }
    });
    assert.strictEqual(getPaymentsRes.status, 200);
    const { data: paymentsList } = await getPaymentsRes.json();
    assert.strictEqual(paymentsList.length, 1);
    assert.strictEqual(paymentsList[0]._id, payment._id);
    console.log('✔ Passed: Zakat distribution logging and retrieval working.');

    console.log('\n=====================================');
    console.log('ALL INTEGRATION TESTS PASSED SUCCESSFULLY!');
    console.log('=====================================');

  } catch (error) {
    console.error('\n❌ TEST SUITE FAILURE:');
    console.error(error);
    process.exit(1);
  } finally {
    if (server) {
      server.close();
    }
    await mongoose.connection.close();
  }
}

runTests();
