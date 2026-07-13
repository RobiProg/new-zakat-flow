import mongoose from 'mongoose';

import { ASNAF_VALUES } from '../../shared/constants/asnaf.constants.js';

const zakatPaymentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Payment must be associated with a user'],
    },
    calculationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ZakatCalculation',
      default: null, // Optional connection to a specific calculation
    },
    amount: {
      type: Number,
      required: [true, 'Please specify the distribution amount'],
      min: [0.01, 'Amount must be greater than zero'],
    },
    paymentDate: {
      type: Date,
      default: Date.now,
    },
    category: {
      type: String,
      required: [true, 'Please specify the distribution category (asnaf)'],
      enum: {
        values: ASNAF_VALUES,
        message: '{VALUE} is not a valid Asnaf category',
      },
    },
    recipientDetails: {
      type: String,
      required: [true, 'Please specify recipient details (e.g. name or charity organisation)'],
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const ZakatPayment = mongoose.model('ZakatPayment', zakatPaymentSchema);
export default ZakatPayment;
