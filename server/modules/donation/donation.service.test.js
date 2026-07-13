import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import connectDB from '../../config/db.js';
import User from '../auth/auth.model.js'; // Ensure User model is registered
import { createDonation, confirmDonation, cancelDonation, getDonationById } from './donation.service.js';
import { DONATION_STATUS } from './donation.constants.js';
import assert from 'assert';

async function runTests() {
  console.log('Connecting to database...');
  await connectDB();

  try {
    console.log('Running donation.service database-backed tests...');

    // 1. Fetch or create a test donor user
    const UserModel = mongoose.model('User');
    let testDonor = await UserModel.findOne({ email: 'donor1@zakatflow.com' });
    if (!testDonor) {
      testDonor = await UserModel.create({
        name: 'Test Donor',
        email: 'donor1@zakatflow.com',
        password: 'Password123!',
        role: 'donor',
      });
    }

    // 2. Clear old test donations for this donor
    const Donation = mongoose.model('Donation');
    await Donation.deleteMany({ donor: testDonor._id });

    // Test Case 1: Invalid negative amount creation
    try {
      await createDonation({ amount: -100, paymentMethod: 'card', donor: testDonor._id }, testDonor._id);
      assert.fail('Should have rejected negative amount');
    } catch (error) {
      assert.strictEqual(error.message, 'Donation amount must be a positive number');
      console.log('✔ Test Case 1 Passed: Negative amount correctly rejected');
    }

    // Test Case 2: Invalid payment method
    try {
      await createDonation({ amount: 500, paymentMethod: 'monopoly-money', donor: testDonor._id }, testDonor._id);
      assert.fail('Should have rejected invalid payment method');
    } catch (error) {
      assert.ok(error.message.includes('Invalid payment method'), 'Error message mismatch');
      console.log('✔ Test Case 2 Passed: Invalid payment method correctly rejected');
    }

    // Test Case 3: Valid pending donation creation
    const donation = await createDonation({ amount: 1500, paymentMethod: 'bank-transfer', donor: testDonor._id }, testDonor._id);
    assert.strictEqual(donation.amount, 1500);
    assert.strictEqual(donation.status, DONATION_STATUS.PENDING);
    assert.strictEqual(donation.paymentMethod, 'bank-transfer');
    console.log('✔ Test Case 3 Passed: Valid pending donation created successfully');

    // Test Case 4: Confirm pending donation
    const confirmed = await confirmDonation(donation._id, testDonor._id);
    assert.strictEqual(confirmed.status, DONATION_STATUS.CONFIRMED);
    console.log('✔ Test Case 4 Passed: Pending donation confirmed successfully');

    // Test Case 5: Cancel a confirmed donation (should fail)
    try {
      await cancelDonation(donation._id, testDonor._id);
      assert.fail('Should not be able to cancel a confirmed donation');
    } catch (error) {
      assert.strictEqual(error.message, 'Cannot cancel donation in current status: confirmed');
      console.log('✔ Test Case 5 Passed: Only pending donations can be cancelled');
    }

    // Test Case 6: Confirm a confirmed donation (should be idempotent)
    const reconfirmed = await confirmDonation(donation._id, testDonor._id);
    assert.strictEqual(reconfirmed.status, DONATION_STATUS.CONFIRMED);
    console.log('✔ Test Case 6 Passed: Confirming a confirmed donation is idempotent');

    // Test Case 7: Cancel pending donation
    const secondDonation = await createDonation({ amount: 200, paymentMethod: 'cash', donor: testDonor._id }, testDonor._id);
    const cancelled = await cancelDonation(secondDonation._id, testDonor._id);
    assert.strictEqual(cancelled.status, DONATION_STATUS.CANCELLED);
    console.log('✔ Test Case 7 Passed: Pending donation cancelled successfully');

    // Cleanup
    await Donation.deleteMany({ donor: testDonor._id });
    console.log('ALL DONATION.SERVICE TESTS PASSED SUCCESSFULLY!');
  } catch (error) {
    console.error('Test execution failure:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('Database disconnected.');
  }
}

runTests();
