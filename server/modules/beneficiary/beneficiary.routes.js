import express from 'express';
import {
  createBeneficiaryHandler,
  getBeneficiaryByIdHandler,
  listBeneficiariesHandler,
  updateBeneficiaryHandler,
  archiveBeneficiaryHandler,
  verifyBeneficiaryHandler,
  approveBeneficiaryHandler,
  rejectBeneficiaryHandler,
} from './beneficiary.controller.js';
import { protect, requireRoles } from '../../middleware/auth.middleware.js';
import { validateCreateBeneficiary } from './beneficiary.validation.js';

const router = express.Router();

router.route('/')
  .post(protect, requireRoles('admin', 'fieldOfficer'), validateCreateBeneficiary, createBeneficiaryHandler)
  .get(protect, requireRoles('admin', 'fieldOfficer'), listBeneficiariesHandler);

router.route('/:id')
  .get(protect, requireRoles('admin', 'fieldOfficer'), getBeneficiaryByIdHandler)
  .put(protect, requireRoles('admin', 'fieldOfficer'), updateBeneficiaryHandler)
  .delete(protect, requireRoles('admin'), archiveBeneficiaryHandler);

router.post('/:id/verify', protect, requireRoles('admin'), verifyBeneficiaryHandler);
router.post('/:id/approve', protect, requireRoles('admin'), approveBeneficiaryHandler);
router.post('/:id/reject', protect, requireRoles('admin'), rejectBeneficiaryHandler);

export default router;
