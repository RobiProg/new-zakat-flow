import assert from 'assert';
import { calculateScore } from './eligibility.service.js';

function runTests() {
  console.log('Running eligibility.service unit tests...');

  // Test Case 1: Maximum need (all sub-scores 1.0)
  const maxBeneficiary = {
    income: 5000,
    familySize: 10,
    employment: 'unemployed',
    housing: 'homeless',
    medicalCondition: 'chronic kidney disease',
    disability: true,
    vulnerability: 'orphan child',
  };
  const standardWeights = {
    income: 20,
    familySize: 20,
    employment: 15,
    housing: 15,
    medical: 10,
    disability: 10,
    vulnerability: 10,
  };
  const res1 = calculateScore(maxBeneficiary, standardWeights);
  assert.strictEqual(res1.score, 100, 'Max beneficiary should score 100');
  assert.strictEqual(res1.priority, 'high', 'Max beneficiary should have high priority');
  console.log('✔ Test Case 1 Passed: Maximum need scores 100');

  // Test Case 2: Minimum need (all sub-scores 0.0)
  const minBeneficiary = {
    income: 60000,
    familySize: 1,
    employment: 'employed',
    housing: 'owned',
    medicalCondition: 'none',
    disability: false,
    vulnerability: 'none',
  };
  const res2 = calculateScore(minBeneficiary, standardWeights);
  assert.strictEqual(res2.score, 0, 'Min beneficiary should score 0');
  assert.strictEqual(res2.priority, 'low', 'Min beneficiary should have low priority');
  console.log('✔ Test Case 2 Passed: Minimum need scores 0');

  // Test Case 3: Zero weights safe path
  const zeroWeights = {
    income: 0,
    familySize: 0,
    employment: 0,
    housing: 0,
    medical: 0,
    disability: 0,
    vulnerability: 0,
  };
  const res3 = calculateScore(maxBeneficiary, zeroWeights);
  assert.strictEqual(res3.score, 0, 'Zero weights should default score to 0');
  assert.strictEqual(res3.priority, 'low', 'Zero weights should have low priority');
  console.log('✔ Test Case 3 Passed: Zero weights handled safely');

  // Test Case 4: Custom weights scaling
  // If only disability has weight, and the beneficiary has disability, the score must be 100.
  const customWeights = {
    income: 0,
    familySize: 0,
    employment: 0,
    housing: 0,
    medical: 0,
    disability: 50,
    vulnerability: 0,
  };
  const res4 = calculateScore({ disability: true }, customWeights);
  assert.strictEqual(res4.score, 100, 'Custom weights scaling check failed');
  assert.strictEqual(res4.priority, 'high', 'Custom weights priority check failed');
  console.log('✔ Test Case 4 Passed: Custom weights scaling works');

  // Test Case 5: Partial need inputs
  const partialBeneficiary = {
    income: 20000, // sIncome = 0.5
    familySize: 4,  // sFamilySize = 0.5
    employment: 'day-laborer', // sEmployment = 0.8
    housing: 'rented', // sHousing = 0.3
    medicalCondition: 'minor fever', // sMedical = 0.5
    disability: false, // sDisability = 0.0
    vulnerability: 'none', // sVulnerability = 0.0
  };
  // Weighted sum:
  // 20*0.5 + 20*0.5 + 15*0.8 + 15*0.3 + 10*0.5 + 10*0 + 10*0
  // = 10 + 10 + 12 + 4.5 + 5 + 0 + 0 = 41.5
  // Total weight: 100
  // Normalized score: 41.5 / 100 * 100 = 41.5 -> Rounded: 42
  const res5 = calculateScore(partialBeneficiary, standardWeights);
  assert.strictEqual(res5.score, 42, 'Partial need score calculation check failed');
  assert.strictEqual(res5.priority, 'low', 'Partial need priority check failed');
  console.log('✔ Test Case 5 Passed: Partial need calculation matches expected math');

  console.log('ALL ELIGIBILITY.SERVICE UNIT TESTS PASSED SUCCESSFULLY!');
}

runTests();
