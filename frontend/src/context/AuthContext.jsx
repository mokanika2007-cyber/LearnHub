
import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

// Live Render backend URL
const API_URL =
  import.meta.env.VITE_API_URL ||
  'https://learnhub-1-qyek.onrender.com';

const apiUrl = (url) => `${API_URL}${url}`;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('learnhub_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [accessToken, setAccessToken] = useState(
    () => localStorage.getItem('learnhub_accessToken') || ''
  );

  const [refreshToken, setRefreshToken] = useState(
    () => localStorage.getItem('learnhub_refreshToken') || ''
  );

  const [loading, setLoading] = useState(false);

  const saveSession = (nextUser, nextAccess, nextRefresh) => {
    setUser(nextUser);
    setAccessToken(nextAccess);
    setRefreshToken(nextRefresh);

    localStorage.setItem('learnhub_user', JSON.stringify(nextUser));
    localStorage.setItem('learnhub_accessToken', nextAccess);
    localStorage.setItem('learnhub_refreshToken', nextRefresh);
  };

  const clearSession = () => {
    setUser(null);
    setAccessToken('');
    setRefreshToken('');

    localStorage.removeItem('learnhub_user');
    localStorage.removeItem('learnhub_accessToken');
    localStorage.removeItem('learnhub_refreshToken');
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');

      saveSession(data.user, data.accessToken, data.refreshToken);
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password, role) => {
    setLoading(true);
    try {
      const res = await fetch(apiUrl('/api/auth/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed');

      saveSession(data.user, data.accessToken, data.refreshToken);
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      if (accessToken) {
        await fetch(apiUrl('/api/auth/logout'), {
          method: 'POST',
          headers: { Authorization: `Bearer ${accessToken}` },
        });
      }
    } catch {
      // Ignore network errors on logout
    } finally {
      clearSession();
    }
  };

  const authFetch = async (url, options = {}) => {
    const makeRequest = (token) =>
      fetch(apiUrl(url), {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

    let res = await makeRequest(accessToken);

    if (res.status === 401 && refreshToken) {
      const refreshRes = await fetch(apiUrl('/api/auth/refresh'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (refreshRes.ok) {
        const refreshData = await refreshRes.json();

        setAccessToken(refreshData.accessToken);
        setRefreshToken(refreshData.refreshToken);

        localStorage.setItem('learnhub_accessToken', refreshData.accessToken);
        localStorage.setItem('learnhub_refreshToken', refreshData.refreshToken);

        res = await makeRequest(refreshData.accessToken);
      } else {
        clearSession();
      }
    }

    return res;
  };

  useEffect(() => {
    if (!accessToken && user) {
      clearSession();
    }
  }, [accessToken, user]);

  return (
    <AuthContext.Provider
      value={{ user, accessToken, loading, login, register, logout, authFetch }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
