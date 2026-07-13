import express from 'express';
import { logPayment, getPayments } from './payments.controller.js';
import { protect } from '../../middleware/auth.middleware.js';

const router = express.Router();

router.route('/')
  .post(protect, logPayment)
  .get(protect, getPayments);

export default router;
