import * as settingsService from './settings.service.js';
import { sendSuccess } from '../../shared/response.js';

/**
 * settings.controller — HTTP transport layer for the settings module.
 *
 * Per `.ai/coding_rules.md` §Controller Rules:
 *   - Controllers parse the request, call the service, and shape the
 *     response. They must not contain business rules.
 *
 * Per `.ai/architecture.md` §API Layer:
 *   - "Validation, calculations, transactions, and database access
 *     must all happen in lower layers."
 *
 * Story 1.4 moves the previously-inline "at least one price is
 * required" check out of this file and into `settings.service.js`.
 * Response shapes and status codes are preserved.
 */

// @desc    Get current active metal settings and Nisab parameters
// @route   GET /api/settings
// @access  Public (so users can calculate without logging in)
export const getSettings = async (req, res, next) => {
  try {
    const settings = await settingsService.getActiveSettings();
    sendSuccess(res, settings, 200, 'Settings retrieved successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Update active metal settings (admin only)
// @route   PUT /api/settings
// @access  Private/Admin
//
// The 400 "no price provided" throw was previously inline here. It
// now lives in `settings.service.updateSettings`, where it belongs
// — the controller no longer makes business decisions about what
// constitutes a valid update.
export const putSettings = async (req, res, next) => {
  try {
    const updated = await settingsService.updateSettings(req.body, req.user._id);
    sendSuccess(res, updated, 200, 'Settings updated successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Sync active metal settings from external APIs
// @route   POST /api/settings/sync
// @access  Private/Admin
export const syncSettings = async (req, res, next) => {
  try {
    const updated = await settingsService.syncSettingsFromAPI(req.user._id);
    sendSuccess(res, updated, 200, 'Settings synced successfully');
  } catch (error) {
    next(error);
  }
};
