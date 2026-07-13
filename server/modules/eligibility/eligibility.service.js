/**
 * eligibility.service — pure scoring engine for calculating beneficiary eligibility scores and priorities.
 *
 * Per `.ai/architecture.md` §Service Rules:
 *   - "Pure functions only" for Story 5.2.
 *   - No database queries, no model dependencies, no Express dependencies.
 *   - Easily unit-testable.
 */

/**
 * calculateScore — automatically determines eligibility score (0-100) and priority (low/medium/high)
 * based on socio-economic indicators and configurable weights.
 *
 * @param {Object} beneficiary - Socio-economic indicators of the beneficiary.
 * @param {Object} weights - Configuration weights.
 * @returns {Object} { score: Number, priority: String }
 */
export const calculateScore = (beneficiary, weights) => {
  // 1. Sanitize and fallback weights
  const w = {
    income: Number(weights?.income ?? 20),
    familySize: Number(weights?.familySize ?? 20),
    employment: Number(weights?.employment ?? 15),
    housing: Number(weights?.housing ?? 15),
    medical: Number(weights?.medical ?? 10),
    disability: Number(weights?.disability ?? 10),
    vulnerability: Number(weights?.vulnerability ?? 10),
  };

  // 2. Compute criteria sub-scores (0.0 to 1.0)

  // A. Income (lower income = higher need)
  const income = Number(beneficiary?.income ?? 0);
  let sIncome = 0.0;
  if (income <= 10000) {
    sIncome = 1.0;
  } else if (income <= 15000) {
    sIncome = 0.8;
  } else if (income <= 25000) {
    sIncome = 0.5;
  } else if (income <= 40000) {
    sIncome = 0.2;
  }

  // B. Family Size (larger family = higher need)
  const familySize = Number(beneficiary?.familySize ?? 1);
  let sFamilySize = 0.0;
  if (familySize >= 7) {
    sFamilySize = 1.0;
  } else if (familySize >= 5) {
    sFamilySize = 0.8;
  } else if (familySize >= 3) {
    sFamilySize = 0.5;
  } else if (familySize >= 2) {
    sFamilySize = 0.2;
  }

  // C. Employment
  const employment = (beneficiary?.employment ?? '').toLowerCase().trim();
  let sEmployment = 0.0;
  if (employment === 'unemployed') {
    sEmployment = 1.0;
  } else if (employment === 'day-laborer') {
    sEmployment = 0.8;
  } else if (employment === 'retired') {
    sEmployment = 0.6;
  } else if (employment === 'self-employed') {
    sEmployment = 0.3;
  } else if (employment === 'employed') {
    sEmployment = 0.0;
  }

  // D. Housing
  const housing = (beneficiary?.housing ?? '').toLowerCase().trim();
  let sHousing = 0.0;
  if (housing === 'homeless') {
    sHousing = 1.0;
  } else if (housing === 'temporary-shelter') {
    sHousing = 0.8;
  } else if (housing === 'slum-dwelling') {
    sHousing = 0.6;
  } else if (housing === 'rented') {
    sHousing = 0.3;
  } else if (housing === 'owned') {
    sHousing = 0.0;
  }

  // E. Medical Condition
  const medicalCondition = (beneficiary?.medicalCondition ?? '').toLowerCase().trim();
  let sMedical = 0.0;
  if (medicalCondition && medicalCondition !== 'none' && medicalCondition !== 'healthy' && medicalCondition !== 'normal' && medicalCondition !== 'n/a') {
    const isSevere = /chronic|severe|critical|cancer|kidney|heart|stroke|paralysis/i.test(medicalCondition);
    sMedical = isSevere ? 1.0 : 0.5;
  }

  // F. Disability (Boolean or string equivalent)
  const hasDisability = beneficiary?.disability === true || beneficiary?.disability === 'true';
  const sDisability = hasDisability ? 1.0 : 0.0;

  // G. Vulnerability
  const vulnerability = (beneficiary?.vulnerability ?? '').toLowerCase().trim();
  let sVulnerability = 0.0;
  if (vulnerability && vulnerability !== 'none' && vulnerability !== 'n/a') {
    const isHighVulnerability = /orphan|widow|elderly|disabled|abandoned/i.test(vulnerability);
    sVulnerability = isHighVulnerability ? 1.0 : 0.5;
  }

  // 3. Apply weights and normalize
  const weightedSum =
    w.income * sIncome +
    w.familySize * sFamilySize +
    w.employment * sEmployment +
    w.housing * sHousing +
    w.medical * sMedical +
    w.disability * sDisability +
    w.vulnerability * sVulnerability;

  const totalWeight = w.income + w.familySize + w.employment + w.housing + w.medical + w.disability + w.vulnerability;

  if (totalWeight === 0) {
    return { score: 0, priority: 'low' };
  }

  const score = Math.round((weightedSum / totalWeight) * 100);

  // 4. Determine priority
  let priority = 'low';
  if (score >= 80) {
    priority = 'high';
  } else if (score >= 60) {
    priority = 'medium';
  }

  return { score, priority };
};
