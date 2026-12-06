import apiRequest from '../Api/client.js';
import AuthApi from '../Api/AuthApi.js';

function getPermissions(token) {
  return apiRequest('/permissions', { token });
}

function updatePermission(payload, token) {
  return apiRequest('/permissions', {
    method: 'POST',
    body: payload,
    token,
  });
}

/**
 * Fetches the authenticated user's latest profile & permissions and syncs localStorage.
 */
async function syncCurrentUser(token) {
  if (!token) return null;
  const freshUser = await AuthApi.getMe(token);
  if (!freshUser?.id) return null;

  const nextRaw = JSON.stringify(freshUser);
  if (localStorage.getItem('user') !== nextRaw) {
    localStorage.setItem('user', nextRaw);
    window.dispatchEvent(new Event('auth-change'));
  }

  return freshUser;
}

export default {
  getPermissions,
  updatePermission,
  syncCurrentUser,
};

