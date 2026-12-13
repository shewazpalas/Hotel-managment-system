import client from '../Api/client.js';
import AuthApi from '../Api/AuthApi.js';

const { API_BASE_URL, refreshAccessToken, asyncHandler } = client;

const getPermissions = asyncHandler(async (token) => {
  const res = await fetch(`${API_BASE_URL}/permissions`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if ((res.status === 401 || res.status === 403) && token) {
      await refreshAccessToken();
    }
    const detail =
      data?.message && data?.error && data.message !== data.error
        ? `${data.message}: ${data.error}`
        : data?.message || data?.error || `Request failed with status ${res.status}`;
    throw new Error(detail);
  }

  return data;
});

const updatePermission = asyncHandler(async (payload, token) => {
  const res = await fetch(`${API_BASE_URL}/permissions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if ((res.status === 401 || res.status === 403) && token) {
      await refreshAccessToken();
    }
    const detail =
      data?.message && data?.error && data.message !== data.error
        ? `${data.message}: ${data.error}`
        : data?.message || data?.error || `Request failed with status ${res.status}`;
    throw new Error(detail);
  }

  return data;
});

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
