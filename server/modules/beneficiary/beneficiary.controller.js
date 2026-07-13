import * as beneficiaryService from './beneficiary.service.js';
import { sendSuccess } from '../../shared/response.js';

// @desc    Register a new beneficiary
// @route   POST /api/beneficiaries
// @access  Private (Admin, Field Officer)
export const createBeneficiaryHandler = async (req, res, next) => {
  try {
    const beneficiary = await beneficiaryService.createBeneficiary(req.body, req.user._id);
    sendSuccess(res, beneficiary, 201, 'Beneficiary registered successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Get single beneficiary details
// @route   GET /api/beneficiaries/:id
// @access  Private (Admin, Field Officer)
export const getBeneficiaryByIdHandler = async (req, res, next) => {
  try {
    const beneficiary = await beneficiaryService.getBeneficiaryById(req.params.id);
    sendSuccess(res, beneficiary, 200, 'Beneficiary retrieved successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    List beneficiaries with filters & pagination
// @route   GET /api/beneficiaries
// @access  Private (Admin, Field Officer)
export const listBeneficiariesHandler = async (req, res, next) => {
  try {
    const { page, limit, search, status, location, priority, mine, createdBy } = req.query;
    const filterCreatedBy = mine === 'true' && req.user.role === 'fieldOfficer'
      ? req.user._id
      : createdBy;

    const result = await beneficiaryService.listBeneficiaries({
      page,
      limit,
      search,
      status,
      location,
      priority,
      createdBy: filterCreatedBy,
    });
    sendSuccess(res, result, 200, 'Beneficiaries list retrieved successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Update beneficiary profile
// @route   PUT /api/beneficiaries/:id
// @access  Private (Admin, Field Officer)
export const updateBeneficiaryHandler = async (req, res, next) => {
  try {
    const beneficiary = await beneficiaryService.updateBeneficiary(req.params.id, req.body);
    sendSuccess(res, beneficiary, 200, 'Beneficiary updated successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Soft-delete / Archive beneficiary
// @route   DELETE /api/beneficiaries/:id
// @access  Private (Admin Only)
export const archiveBeneficiaryHandler = async (req, res, next) => {
  try {
    const beneficiary = await beneficiaryService.archiveBeneficiary(req.params.id);
    sendSuccess(res, beneficiary, 200, 'Beneficiary archived successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Verify a beneficiary profile
// @route   POST /api/beneficiaries/:id/verify
// @access  Private (Admin Only)
export const verifyBeneficiaryHandler = async (req, res, next) => {
  try {
    const beneficiary = await beneficiaryService.verifyBeneficiary(req.params.id, req.user._id);
    sendSuccess(res, beneficiary, 200, 'Beneficiary verified successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Approve a beneficiary profile
// @route   POST /api/beneficiaries/:id/approve
// @access  Private (Admin Only)
export const approveBeneficiaryHandler = async (req, res, next) => {
  try {
    const beneficiary = await beneficiaryService.approveBeneficiary(req.params.id, req.user._id);
    sendSuccess(res, beneficiary, 200, 'Beneficiary approved successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Reject a beneficiary profile
// @route   POST /api/beneficiaries/:id/reject
// @access  Private (Admin Only)
export const rejectBeneficiaryHandler = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const beneficiary = await beneficiaryService.rejectBeneficiary(req.params.id, req.user._id, reason);
    sendSuccess(res, beneficiary, 200, 'Beneficiary rejected successfully');
  } catch (error) {
    next(error);
  }
};
