import client from '../Api/client.js';
import AuthApi from '../Api/AuthApi.js';

const { API_BASE_URL, fetchWithRefresh, asyncHandler } = client;

const getPermissions = asyncHandler(async (token) =>
  fetchWithRefresh(
    () =>
      fetch(`${API_BASE_URL}/permissions`, {
        method: 'GET',
        credentials: 'include',
        headers: typeof token === 'string' && token ? { Authorization: `Bearer ${token}` } : {},
      }),
    { token }
  )
);

const updatePermission = asyncHandler(async (payload, token) =>
  fetchWithRefresh(
    () =>
      fetch(`${API_BASE_URL}/permissions`, {
        method: 'POST',
        credentials: 'include',
        headers:
          typeof token === 'string' && token
            ? {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              }
            : { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }),
    { token }
  )
);

/**
 * Fetches the authenticated user's latest profile & permissions and syncs localStorage.
 */
const syncCurrentUser = async (token) => {
  if (!token) return null;
  const freshUser = await AuthApi.getMe(token);
  if (!freshUser?.id) return null;

  const nextRaw = JSON.stringify(freshUser);
  if (localStorage.getItem('user') !== nextRaw) {
    localStorage.setItem('user', nextRaw);
    window.dispatchEvent(new Event('auth-change'));
  }

  return freshUser;
};

export default {
  getPermissions,
  updatePermission,
  syncCurrentUser,
};
