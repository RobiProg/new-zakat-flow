import * as donationService from './donation.service.js';
import { sendSuccess } from '../../shared/response.js';
import { asyncHandler } from '../../shared/asyncHandler.js';

// Create a new donation
export const createDonation = asyncHandler(async (req, res) => {
  // If donor is not specified in body, default to the logged in user
  const donorId = req.body.donor || req.user._id;
  const donation = await donationService.createDonation(
    { ...req.body, donor: donorId },
    req.user._id
  );
  return sendSuccess(res, donation, 201, 'Donation recorded successfully as pending');
});

// Get a single donation profile
export const getDonationById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const donation = await donationService.getDonationById(id);

  // Access Control: Admins can see all. Donors can only see their own.
  if (req.user.role !== 'admin' && donation.donor._id.toString() !== req.user._id.toString()) {
    const err = new Error('Access denied: You do not have permission to view this donation profile');
    err.statusCode = 403;
    throw err;
  }

  return sendSuccess(res, donation, 200, 'Donation details retrieved successfully');
});

// List donations (donor sees own, admin sees all)
export const listDonations = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  if (req.user.role === 'admin') {
    const search = req.query.search || '';
    const status = req.query.status || '';
    const result = await donationService.getAllDonations({ page, limit, search, status });
    return sendSuccess(res, result, 200, 'All donations retrieved successfully');
  } else if (req.user.role === 'donor') {
    const result = await donationService.getDonationsForDonor(req.user._id, { page, limit });
    return sendSuccess(res, result, 200, 'Your donations retrieved successfully');
  } else {
    const err = new Error('Access denied: Unauthorized role for viewing donations');
    err.statusCode = 403;
    throw err;
  }
});

// Cancel a donation
export const cancelDonation = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const donation = await donationService.getDonationById(id);

  // Access Control: Admins can cancel any. Donors can only cancel their own.
  if (req.user.role !== 'admin' && donation.donor._id.toString() !== req.user._id.toString()) {
    const err = new Error('Access denied: You do not have permission to cancel this donation');
    err.statusCode = 403;
    throw err;
  }

  const updated = await donationService.cancelDonation(id, req.user._id);
  return sendSuccess(res, updated, 200, 'Donation cancelled successfully');
});

// Confirm a donation (Admin only)
export const confirmDonation = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updated = await donationService.confirmDonation(id, req.user._id);
  return sendSuccess(res, updated, 200, 'Donation confirmed successfully');
});

// Get donations summary metrics (Admin only)
export const getDonationsSummary = asyncHandler(async (req, res) => {
  const summary = await donationService.getDonationsSummary();
  return sendSuccess(res, summary, 200, 'Donations summary stats retrieved successfully');
});
