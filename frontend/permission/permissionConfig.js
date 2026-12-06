const ROLES = {
  USER: 'USER',
  SUPER_ADMIN: 'SUPER_ADMIN',
  MANAGER: 'MANAGER',
  WAITER: 'WAITER',
  CHEF: 'CHEF',
  CASHIER: 'CASHIER',
};

const EDITABLE_ROLES = [ROLES.MANAGER, ROLES.WAITER, ROLES.CHEF, ROLES.CASHIER];
const ADMIN_ROLES = [ROLES.SUPER_ADMIN, ROLES.MANAGER];
const EMPLOYEE_ROLES = [ROLES.WAITER, ROLES.CHEF, ROLES.CASHIER];

const ALL_PERMISSIONS = [
  'MANAGE_EMPLOYEES',
  'MANAGE_MENU',
  'MANAGE_ROOMS',
  'VIEW_SALES',
  'MANAGE_PERMISSIONS',
  'MANAGE_BOOKINGS',
  'MANAGE_CUSTOMERS',
  'MANAGE_HOUSEKEEPING',
  'MANAGE_INVENTORY',
  'MANAGE_INVOICES',
  'MANAGE_MESSAGES',
];

/**
 * Checks whether the user holds one of the specified roles.
 */
function hasRole(user, allowedRoles = []) {
  return Boolean(user?.role && allowedRoles.includes(user.role));
}

function isAdminUser(user) {
  return hasRole(user, ADMIN_ROLES);
}

function isEmployeeUser(user) {
  return hasRole(user, EMPLOYEE_ROLES);
}

/**
 * Checks whether the user is allowed to perform a given permission.
 * SUPER_ADMIN implicitly holds all permissions; a falsy permission requires no check.
 */
function hasPermission(user, permission) {
  if (!permission) return true;
  if (!user) return false;
  if (user.role === ROLES.SUPER_ADMIN) return true;
  return Array.isArray(user.permissions) && user.permissions.includes(permission);
}

function formatPermissionLabel(permission) {
  return String(permission || '')
    .replace('MANAGE_', '')
    .replace(/_/g, ' ');
}

export default {
  ROLES,
  EDITABLE_ROLES,
  ADMIN_ROLES,
  EMPLOYEE_ROLES,
  ALL_PERMISSIONS,
  hasRole,
  isAdminUser,
  isEmployeeUser,
  hasPermission,
  formatPermissionLabel,
};

