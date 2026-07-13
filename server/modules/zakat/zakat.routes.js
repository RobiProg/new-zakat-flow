import express from 'express';
import { calculateZakat, saveZakatCalculation, getZakatHistory, getZakatCalculationById } from './zakat.controller.js';
import { protect } from '../../middleware/auth.middleware.js';

const router = express.Router();

// Public calculation endpoint (does not require login/save)
router.post('/calculate', calculateZakat);

// Account-specific history routes (private)
router.route('/history')
  .post(protect, saveZakatCalculation)
  .get(protect, getZakatHistory);

router.route('/history/:id')
  .get(protect, getZakatCalculationById);

export default router;
