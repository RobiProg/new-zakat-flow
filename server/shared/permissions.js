import { ROLES } from '../modules/auth/auth.constants.js';

export const PERMISSIONS = Object.freeze({
  // Settings Actions
  VIEW_SETTINGS: 'view_settings',
  MANAGE_SETTINGS: 'manage_settings',

  // Zakat Calculator Actions
  CALCULATE_ZAKAT: 'calculate_zakat',
  VIEW_CALCULATION_HISTORY: 'view_calculation_history',
  VIEW_ANY_CALCULATION_HISTORY: 'view_any_calculation_history',

  // Payments / Distributions Actions
  LOG_PAYMENTS: 'log_payments',
  VIEW_OWN_PAYMENTS: 'view_own_payments',
  VIEW_ANY_PAYMENTS: 'view_any_payments',

  // Beneficiaries Lifecycle (Epic 03)
  CREATE_BENEFICIARIES: 'create_beneficiaries',
  READ_BENEFICIARIES: 'read_beneficiaries',
  UPDATE_BENEFICIARIES: 'update_beneficiaries',
  DELETE_BENEFICIARIES: 'delete_beneficiaries',
  VERIFY_BENEFICIARIES: 'verify_beneficiaries',
  APPROVE_BENEFICIARIES: 'approve_beneficiaries',
});

const MATRIX = {
  [ROLES.ADMIN]: Object.values(PERMISSIONS),
  [ROLES.FIELD_OFFICER]: [
    PERMISSIONS.VIEW_SETTINGS,
    PERMISSIONS.CALCULATE_ZAKAT,
    PERMISSIONS.VIEW_CALCULATION_HISTORY,
    PERMISSIONS.LOG_PAYMENTS,
    PERMISSIONS.VIEW_OWN_PAYMENTS,
    PERMISSIONS.CREATE_BENEFICIARIES,
    PERMISSIONS.READ_BENEFICIARIES,
    PERMISSIONS.UPDATE_BENEFICIARIES,
  ],
  [ROLES.DONOR]: [
    PERMISSIONS.VIEW_SETTINGS,
    PERMISSIONS.CALCULATE_ZAKAT,
    PERMISSIONS.VIEW_CALCULATION_HISTORY,
    PERMISSIONS.LOG_PAYMENTS,
    PERMISSIONS.VIEW_OWN_PAYMENTS,
  ],
  [ROLES.BENEFICIARY]: [
    PERMISSIONS.VIEW_OWN_PAYMENTS,
  ],
};

export const hasPermission = (role, action) => {
  const rolePermissions = MATRIX[role] || [];
  return rolePermissions.includes(action);
};

export const getPermissionsForRole = (role) => {
  return MATRIX[role] || [];
};