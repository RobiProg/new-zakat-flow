import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { CURRENT_ROLES, DEFAULT_ROLE } from './auth.constants.js';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a name'],
    },
    email: {
      type: String,
      required: [true, 'Please add an email'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, 'Please add a password'],
    },
    role: {
      type: String,
      enum: CURRENT_ROLES,
      default: DEFAULT_ROLE,
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save hook to hash password if it's new or modified
userSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Schema helper method to compare entered password with hashed DB password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;
