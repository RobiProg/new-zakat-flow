import * as beneficiaryRepository from './beneficiary.repository.js';
import { BENEFICIARY_STATUS, BENEFICIARY_PRIORITY } from './beneficiary.constants.js';
import { service as settingsService } from '../settings/index.js';
import { service as eligibilityService } from '../eligibility/index.js';
import { eventBus } from '../../shared/events.js';

// Calculate eligibility score and priority based on input parameters and dynamic settings weights
export const calculateEligibility = async (data) => {
  const settings = await settingsService.getActiveSettings();
  const weights = settings.eligibilityWeights;
  return eligibilityService.calculateScore(data, weights);
};

// Create a new beneficiary profile
export const createBeneficiary = async (data, createdById) => {
  const existingByNid = await beneficiaryRepository.findOne({ nid: data.nid });
  if (existingByNid) {
    const error = new Error('A beneficiary with this National ID (NID) already exists');
    error.statusCode = 400;
    throw error;
  }

  const { score, priority } = await calculateEligibility(data);

  return await beneficiaryRepository.create({
    ...data,
    eligibilityScore: score,
    priority,
    createdBy: createdById,
    status: BENEFICIARY_STATUS.PENDING,
  });
};

// Get single beneficiary by ID
export const getBeneficiaryById = async (id) => {
  const beneficiary = await beneficiaryRepository.findById(id);
  if (!beneficiary) {
    const error = new Error('Beneficiary not found');
    error.statusCode = 404;
    throw error;
  }
  return beneficiary;
};

// List beneficiaries with paginated search/filter params
export const listBeneficiaries = async ({
  page = 1,
  limit = 10,
  search,
  status,
  location,
  priority,
  createdBy,
} = {}) => {
  const filter = {};

  // Exclude soft-deleted/archived unless explicitly asked for archived
  if (status === BENEFICIARY_STATUS.ARCHIVED) {
    filter.status = BENEFICIARY_STATUS.ARCHIVED;
  } else {
    filter.status = status ? status : { $ne: BENEFICIARY_STATUS.ARCHIVED };
  }

  if (createdBy) {
    filter.createdBy = createdBy;
  }

  if (location) {
    filter.location = { $regex: location, $options: 'i' };
  }

  if (priority) {
    filter.priority = priority;
  }

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { nid: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ];
  }

  return await beneficiaryRepository.findAndCount(filter, {
    page: Number(page) || 1,
    limit: Number(limit) || 10,
  });
};

// Update beneficiary profile
export const updateBeneficiary = async (id, updateData) => {
  const beneficiary = await getBeneficiaryById(id);

  if (beneficiary.status === BENEFICIARY_STATUS.ARCHIVED) {
    const error = new Error('Cannot update an archived beneficiary');
    error.statusCode = 400;
    throw error;
  }

  if (updateData.nid && updateData.nid !== beneficiary.nid) {
    const existingByNid = await beneficiaryRepository.findOne({ nid: updateData.nid });
    if (existingByNid) {
      const error = new Error('A beneficiary with this National ID (NID) already exists');
      error.statusCode = 400;
      throw error;
    }
  }

  // Recalculate eligibility if parameters changed
  const scoringParamsChanged =
    updateData.income !== undefined ||
    updateData.familySize !== undefined ||
    updateData.employment !== undefined ||
    updateData.housing !== undefined ||
    updateData.medicalCondition !== undefined ||
    updateData.disability !== undefined ||
    updateData.vulnerability !== undefined;

  let score = beneficiary.eligibilityScore;
  let priority = beneficiary.priority;

  if (scoringParamsChanged) {
    const mergedData = {
      income: updateData.income !== undefined ? updateData.income : beneficiary.income,
      familySize: updateData.familySize !== undefined ? updateData.familySize : beneficiary.familySize,
      employment: updateData.employment !== undefined ? updateData.employment : beneficiary.employment,
      housing: updateData.housing !== undefined ? updateData.housing : beneficiary.housing,
      medicalCondition: updateData.medicalCondition !== undefined ? updateData.medicalCondition : beneficiary.medicalCondition,
      disability: updateData.disability !== undefined ? updateData.disability : beneficiary.disability,
      vulnerability: updateData.vulnerability !== undefined ? updateData.vulnerability : beneficiary.vulnerability,
    };
    const scoringResult = await calculateEligibility(mergedData);
    score = scoringResult.score;
    priority = scoringResult.priority;
  }

  return await beneficiaryRepository.update(id, {
    ...updateData,
    eligibilityScore: score,
    priority,
  });
};

// Soft-delete/archiving
export const archiveBeneficiary = async (id) => {
  const beneficiary = await getBeneficiaryById(id);
  if (beneficiary.status === BENEFICIARY_STATUS.ARCHIVED) {
    return beneficiary;
  }

  return await beneficiaryRepository.update(id, {
    status: BENEFICIARY_STATUS.ARCHIVED,
  });
};

// Verify a beneficiary profile (Pending -> Verified)
export const verifyBeneficiary = async (id, actorId) => {
  const beneficiary = await getBeneficiaryById(id);

  if (beneficiary.status === BENEFICIARY_STATUS.VERIFIED) {
    return beneficiary; // Idempotency
  }

  if (beneficiary.status !== BENEFICIARY_STATUS.PENDING) {
    const error = new Error(`Cannot verify beneficiary in current status: ${beneficiary.status}`);
    error.statusCode = 400;
    throw error;
  }

  const updatedHistory = [
    ...beneficiary.verificationHistory,
    {
      from: beneficiary.status,
      to: BENEFICIARY_STATUS.VERIFIED,
      actor: actorId,
      note: 'Profile verified by evaluator',
    },
  ];

  return await beneficiaryRepository.update(id, {
    status: BENEFICIARY_STATUS.VERIFIED,
    verifiedBy: actorId,
    verifiedAt: new Date(),
    verificationHistory: updatedHistory,
  });
};

// Approve a verified beneficiary (Verified -> Approved)
export const approveBeneficiary = async (id, actorId) => {
  const beneficiary = await getBeneficiaryById(id);

  if (beneficiary.status === BENEFICIARY_STATUS.APPROVED) {
    return beneficiary; // Idempotency
  }

  if (beneficiary.status !== BENEFICIARY_STATUS.VERIFIED) {
    const error = new Error(`Cannot approve beneficiary in current status: ${beneficiary.status}`);
    error.statusCode = 400;
    throw error;
  }

  const updatedHistory = [
    ...beneficiary.verificationHistory,
    {
      from: beneficiary.status,
      to: BENEFICIARY_STATUS.APPROVED,
      actor: actorId,
      note: 'Profile approved for allocation',
    },
  ];

  const scoringResult = await calculateEligibility(beneficiary);

  return await beneficiaryRepository.update(id, {
    status: BENEFICIARY_STATUS.APPROVED,
    approvedBy: actorId,
    approvedAt: new Date(),
    verificationHistory: updatedHistory,
    eligibilityScore: scoringResult.score,
    priority: scoringResult.priority,
  });
};

// Reject a pending/verified beneficiary (Pending/Verified -> Rejected)
export const rejectBeneficiary = async (id, actorId, reason) => {
  const beneficiary = await getBeneficiaryById(id);

  if (beneficiary.status === BENEFICIARY_STATUS.REJECTED) {
    return beneficiary; // Idempotency
  }

  if (
    beneficiary.status !== BENEFICIARY_STATUS.PENDING &&
    beneficiary.status !== BENEFICIARY_STATUS.VERIFIED
  ) {
    const error = new Error(`Cannot reject beneficiary in current status: ${beneficiary.status}`);
    error.statusCode = 400;
    throw error;
  }

  const updatedHistory = [
    ...beneficiary.verificationHistory,
    {
      from: beneficiary.status,
      to: BENEFICIARY_STATUS.REJECTED,
      actor: actorId,
      note: reason || 'Profile rejected during evaluation',
    },
  ];

  return await beneficiaryRepository.update(id, {
    status: BENEFICIARY_STATUS.REJECTED,
    verificationHistory: updatedHistory,
  });
};

// Recalculate scores for all active (non-archived) beneficiaries using given weights (or latest weights from settings)
export const recalculateAllScores = async (weights) => {
  let activeWeights = weights;
  if (!activeWeights) {
    const settings = await settingsService.getActiveSettings();
    activeWeights = settings.eligibilityWeights;
  }
  const list = await beneficiaryRepository.findMany({ status: { $ne: BENEFICIARY_STATUS.ARCHIVED } });
  for (const b of list) {
    const { score, priority } = eligibilityService.calculateScore(b, activeWeights);
    await beneficiaryRepository.update(b._id, {
      eligibilityScore: score,
      priority,
    });
  }
};

// Listen to configuration updates on eligibilityWeights
eventBus.on('weightsUpdated', async (weights) => {
  try {
    await recalculateAllScores(weights);
  } catch (error) {
    console.error('Failed to recalculate scores on weights update:', error.message);
  }
});
