import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    goldPricePerGram: {
      type: Number,
      required: [true, 'Please specify the current gold price per gram'],
    },
    silverPricePerGram: {
      type: Number,
      required: [true, 'Please specify the current silver price per gram'],
    },
    nisabGoldGrams: {
      type: Number,
      default: 87.48, // Standard Gold Nisab weight (87.48 grams)
    },
    nisabSilverGrams: {
      type: Number,
      default: 612.36, // Standard Silver Nisab weight (612.36 grams)
    },
    eligibilityWeights: {
      income: {
        type: Number,
        default: 20,
      },
      familySize: {
        type: Number,
        default: 20,
      },
      employment: {
        type: Number,
        default: 15,
      },
      housing: {
        type: Number,
        default: 15,
      },
      medical: {
        type: Number,
        default: 10,
      },
      disability: {
        type: Number,
        default: 10,
      },
      vulnerability: {
        type: Number,
        default: 10,
      },
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

const Settings = mongoose.model('Settings', settingsSchema);
export default Settings;
