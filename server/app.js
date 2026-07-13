import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environmental variables
dotenv.config();

// Import middlewares
import { errorHandler, notFound } from './middleware/error.middleware.js';

// Import module barrels (Story 1.2 — modules expose { router, Model, service })
import { router as authRoutes } from './modules/auth/index.js';
import { router as settingsRoutes } from './modules/settings/index.js';
import { router as zakatRoutes } from './modules/zakat/index.js';
import { router as paymentsRoutes } from './modules/payments/index.js';
import { router as beneficiaryRoutes } from './modules/beneficiary/index.js';
import { router as donationRoutes } from './modules/donation/index.js';

const app = express();

// Enable Cross-Origin Resource Sharing
app.use(cors());

// Parse incoming request JSON payloads
app.use(express.json());

// Base Route to check API Status
app.get('/', (req, res) => {
  res.json({ message: 'Zakat Flow API is running and healthy' });
});

// Register modular routes
app.use('/api/auth', authRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/zakat', zakatRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/beneficiaries', beneficiaryRoutes);
app.use('/api/donations', donationRoutes);

// Catch 404 router routes
app.use(notFound);

// Custom error handling middleware
app.use(errorHandler);

export default app;
