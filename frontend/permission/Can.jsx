import permissionConfig from './permissionConfig.js';

/**
 * Conditionally renders UI elements based on user role and permission.
 */
const Can = ({ user, permission = null, allowedRoles = null, fallback = null, children }) => {
  if (Array.isArray(allowedRoles) && !permissionConfig.hasRole(user, allowedRoles)) {
    return fallback;
  }
  if (!permissionConfig.hasPermission(user, permission)) {
    return fallback;
  }
  return children;
};

export default Can;

