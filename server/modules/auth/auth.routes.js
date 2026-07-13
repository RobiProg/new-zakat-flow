import express from 'express';
import { registerUser, loginUser, getUserProfile, logoutUser } from './auth.controller.js';
import { protect } from '../../middleware/auth.middleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getUserProfile);
router.post('/logout', logoutUser);

export default router;
