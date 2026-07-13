import * as donationRepository from './donation.repository.js';
import { DONATION_STATUS, PAYMENT_METHODS } from './donation.constants.js';
import { eventBus } from '../../shared/events.js';

// Helper to throw errors with status code
const throwError = (msg, statusCode = 400) => {
  const err = new Error(msg);
  err.statusCode = statusCode;
  throw err;
};

/**
 * createDonation — creates a new donation record.
 * Default status is pending.
 */
export const createDonation = async (data, createdById) => {
  const amount = Number(data.amount);
  if (isNaN(amount) || amount <= 0) {
    throwError('Donation amount must be a positive number');
  }

  const method = data.paymentMethod;
  if (!Object.values(PAYMENT_METHODS).includes(method)) {
    throwError(`Invalid payment method. Allowed values: ${Object.values(PAYMENT_METHODS).join(', ')}`);
  }

  // Ensure donor user is linked (defaults to creator if self-submitted by donor)
  const donorId = data.donor || createdById;

  return await donationRepository.create({
    ...data,
    donor: donorId,
    amount,
    status: DONATION_STATUS.PENDING,
    createdBy: createdById,
  });
};

/**
 * getDonationById — retrieves a single donation profile.
 */
export const getDonationById = async (id) => {
  const donation = await donationRepository.findById(id);
  if (!donation) {
    throwError('Donation profile not found', 404);
  }
  return donation;
};

/**
 * getDonationsForDonor — returns paginated history of a specific donor's contributions.
 */
export const getDonationsForDonor = async (donorId, { page = 1, limit = 10 } = {}) => {
  return await donationRepository.findAndCount({ donor: donorId }, { page, limit });
};

/**
 * getAllDonations — returns paginated list of all system contributions for admin.
 */
export const getAllDonations = async ({ page = 1, limit = 10, search = '', status = '' } = {}) => {
  const filter = {};
  if (status) {
    filter.status = status;
  }
  // If search is provided, we can look up transaction references or notes
  if (search) {
    filter.$or = [
      { transactionReference: { $regex: search, $options: 'i' } },
      { notes: { $regex: search, $options: 'i' } },
    ];
  }
  return await donationRepository.findAndCount(filter, { page, limit });
};

/**
 * confirmDonation — updates a pending donation status to confirmed.
 * Emits 'donationConfirmed' event.
 */
export const confirmDonation = async (id, actorId) => {
  const donation = await getDonationById(id);

  if (donation.status === DONATION_STATUS.CONFIRMED) {
    return donation; // Idempotency
  }

  if (donation.status !== DONATION_STATUS.PENDING) {
    throwError(`Cannot confirm donation in current status: ${donation.status}`);
  }

  const updated = await donationRepository.update(id, {
    status: DONATION_STATUS.CONFIRMED,
  });

  // TODO: Epic 09 (Ledger & Audit Trail) Integration
  // On donation.confirm, write a ledger entry:
  // - Debit Cash/Bank Asset Account (based on paymentMethod)
  // - Credit General Zakat Fund Liability/Equity Account

  // Emit event for ledger / allocations hooks (Story 6.5)
  eventBus.emit('donationConfirmed', updated);

  return updated;
};

/**
 * cancelDonation — updates a pending donation status to cancelled.
 */
export const cancelDonation = async (id, actorId) => {
  const donation = await getDonationById(id);

  if (donation.status === DONATION_STATUS.CANCELLED) {
    return donation; // Idempotency
  }

  if (donation.status !== DONATION_STATUS.PENDING) {
    throwError(`Cannot cancel donation in current status: ${donation.status}`);
  }

  return await donationRepository.update(id, {
    status: DONATION_STATUS.CANCELLED,
  });
};

/**
 * getDonationsSummary — compiles dashboard metrics from grouped statuses.
 */
export const getDonationsSummary = async () => {
  const stats = await donationRepository.getSummary();
  const summary = {
    totalConfirmedAmount: 0,
    totalPendingAmount: 0,
    confirmedCount: 0,
    pendingCount: 0,
  };

  stats.forEach((group) => {
    if (group._id === DONATION_STATUS.CONFIRMED) {
      summary.totalConfirmedAmount = group.totalAmount;
      summary.confirmedCount = group.count;
    } else if (group._id === DONATION_STATUS.PENDING) {
      summary.totalPendingAmount = group.totalAmount;
      summary.pendingCount = group.count;
    }
  });

  return summary;
};
