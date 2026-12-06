import { Navigate } from 'react-router-dom';
import permissionConfig from './permissionConfig.js';

/**
 * Guards a React Router route by authentication, allowed roles, and/or required permission.
 */
const PermissionRoute = ({
  token,
  user,
  permission = null,
  allowedRoles = null,
  isSyncing = false,
  children,
}) => {
  if (!token || !user) {
    return <Navigate to="/login" />;
  }

  if (Array.isArray(allowedRoles) && !permissionConfig.hasRole(user, allowedRoles)) {
    return <Navigate to="/" />;
  }

  if (permission) {
    if (user.role === permissionConfig.ROLES.SUPER_ADMIN) {
      return children;
    }
    if (isSyncing && !Array.isArray(user.permissions)) {
      return null;
    }
    if (!permissionConfig.hasPermission(user, permission)) {
      return <Navigate to="/" />;
    }
  }

  return children;
};

export default PermissionRoute;

