import mongoose from 'mongoose';

import { NISAB_METALS, DEFAULT_NISAB_METAL } from './zakat.constants.js';

const zakatCalculationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null, // Allow null for guest calculations
    },
    calculationDate: {
      type: Date,
      default: Date.now,
    },
    assets: {
      cash: { type: Number, default: 0 },
      gold: { type: Number, default: 0 },         // Currency value of gold assets
      silver: { type: Number, default: 0 },       // Currency value of silver assets
      investments: { type: Number, default: 0 },  // Stocks, crypto, retirement funds
      receivables: { type: Number, default: 0 },  // Loans given, cash owed to user
      businessAssets: { type: Number, default: 0 } // Business cash and inventory
    },
    liabilities: {
      debts: { type: Number, default: 0 },        // Short-term/immediate loans outstanding
      bills: { type: Number, default: 0 }         // Utilities or business expenses due
    },
    netWealth: {
      type: Number,
      required: true,
    },
    nisabThreshold: {
      type: Number,
      required: true,
    },
    nisabMetalUsed: {
      type: String,
      enum: NISAB_METALS,
      default: DEFAULT_NISAB_METAL,
    },
    zakatDue: {
      type: Number,
      required: true,
    },
    isEligible: {
      type: Boolean,
      required: true, // true if netWealth >= nisabThreshold
    },
  },
  {
    timestamps: true,
  }
);

const ZakatCalculation = mongoose.model('ZakatCalculation', zakatCalculationSchema);
export default ZakatCalculation;
