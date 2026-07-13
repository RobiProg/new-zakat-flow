import mongoose from 'mongoose';
import { DONATION_STATUS, PAYMENT_METHODS } from './donation.constants.js';

const donationSchema = new mongoose.Schema(
  {
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Please associate a donor User account'],
      index: true,
    },
    amount: {
      type: Number,
      required: [true, 'Please specify a donation amount'],
      min: [1, 'Donation amount must be at least 1 BDT'],
    },
    date: {
      type: Date,
      default: Date.now,
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: Object.values(PAYMENT_METHODS),
      required: [true, 'Please specify payment method'],
    },
    transactionReference: {
      type: String,
      trim: true,
      default: '',
    },
    currency: {
      type: String,
      default: 'BDT',
    },
    status: {
      type: String,
      enum: Object.values(DONATION_STATUS),
      default: DONATION_STATUS.PENDING,
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Donation = mongoose.model('Donation', donationSchema);
export default Donation;
