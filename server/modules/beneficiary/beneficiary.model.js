import mongoose from 'mongoose';
import { BENEFICIARY_STATUS, BENEFICIARY_PRIORITY } from './beneficiary.constants.js';

const verificationHistorySchema = new mongoose.Schema(
  {
    from: {
      type: String,
      required: true,
    },
    to: {
      type: String,
      required: true,
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    note: {
      type: String,
      default: '',
      trim: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: false,
  }
);

const beneficiarySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a beneficiary name'],
      trim: true,
    },
    nid: {
      type: String,
      required: [true, 'Please add a National ID (NID)'],
      unique: true,
      trim: true,
      index: true,
    },
    phone: {
      type: String,
      required: [true, 'Please add a contact phone number'],
      trim: true,
      index: true,
    },
    income: {
      type: Number,
      required: [true, 'Please add family monthly income'],
      default: 0,
    },
    familySize: {
      type: Number,
      required: [true, 'Please add family size'],
      default: 1,
    },
    employment: {
      type: String,
      required: [true, 'Please specify employment status'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Please specify address details'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Please specify geographic location/district'],
      trim: true,
    },
    housing: {
      type: String,
      required: [true, 'Please specify housing status (e.g. rented, owned)'],
      trim: true,
    },
    medicalCondition: {
      type: String,
      default: 'none',
      trim: true,
    },
    disability: {
      type: Boolean,
      default: false,
    },
    vulnerability: {
      type: String,
      default: 'none',
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(BENEFICIARY_STATUS),
      default: BENEFICIARY_STATUS.PENDING,
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    verifiedAt: {
      type: Date,
    },
    approvedAt: {
      type: Date,
    },
    eligibilityScore: {
      type: Number,
      default: 0,
      index: true,
    },
    priority: {
      type: String,
      enum: Object.values(BENEFICIARY_PRIORITY),
      default: BENEFICIARY_PRIORITY.LOW,
    },
    verificationHistory: {
      type: [verificationHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const Beneficiary = mongoose.model('Beneficiary', beneficiarySchema);
export default Beneficiary;
