import express from 'express';
import { getSettings, putSettings, syncSettings } from './settings.controller.js';
import { protect, requireRoles } from '../../middleware/auth.middleware.js';

const router = express.Router();

router.route('/')
  .get(getSettings)
  .put(protect, requireRoles('admin'), putSettings);

router.route('/sync')
  .post(protect, requireRoles('admin'), syncSettings);

export default router;
