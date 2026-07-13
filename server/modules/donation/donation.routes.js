import express from 'express';
import { protect, requireRoles } from '../../middleware/auth.middleware.js';
import {
  createDonation,
  getDonationById,
  listDonations,
  cancelDonation,
  confirmDonation,
  getDonationsSummary,
} from './donation.controller.js';

const router = express.Router();

// Mount routes - protect all endpoints
router.use(protect);

router.route('/')
  .post(requireRoles('donor', 'admin'), createDonation)
  .get(requireRoles('donor', 'admin'), listDonations);

router.route('/summary')
  .get(requireRoles('admin'), getDonationsSummary);

router.route('/:id')
  .get(requireRoles('donor', 'admin'), getDonationById);

router.route('/:id/cancel')
  .put(requireRoles('donor', 'admin'), cancelDonation);

router.route('/:id/confirm')
  .put(requireRoles('admin'), confirmDonation);

export default router;
