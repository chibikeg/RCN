import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { authAPI } from "../services/api";
import { TOKEN_KEYS, ROLE_HIERARCHY } from "../constants";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize — load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem(TOKEN_KEYS.USER);
    const accessToken = localStorage.getItem(TOKEN_KEYS.ACCESS);
    if (storedUser && accessToken) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem(TOKEN_KEYS.USER);
      }
    }
    setLoading(false);
  }, []);

  /* ── Proactive silent token refresh ──────────────────────────────────
     Renews the 15-minute access token 2 minutes before expiry (and on
     window focus) so API calls never hit the 401 → refresh → retry cycle. */
  useEffect(() => {
    if (!user) return undefined;

    const getExpiryMs = (token) => {
      try {
        const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
        return typeof payload.exp === 'number' ? payload.exp * 1000 : 0;
      } catch {
        return 0;
      }
    };

    let refreshTimer = null;
    let cancelled = false;

    const scheduleNext = () => {
      const accessToken = localStorage.getItem(TOKEN_KEYS.ACCESS);
      const refreshToken = localStorage.getItem(TOKEN_KEYS.REFRESH);
      if (!accessToken || !refreshToken) return;

      const expiresIn = getExpiryMs(accessToken) - Date.now();
      // Refresh 2 minutes before expiry; if less than that remains, refresh soon
      const delay = Math.max(expiresIn - 120_000, 5_000);

      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(runRefresh, delay);
    };

    const runRefresh = async () => {
      if (cancelled) return;
      const refreshToken = localStorage.getItem(TOKEN_KEYS.REFRESH);
      if (!refreshToken) return;
      try {
        const res = await authAPI.refresh(refreshToken);
        const { accessToken: newAccess, refreshToken: newRefresh } = res.data?.data || {};
        if (newAccess) {
          localStorage.setItem(TOKEN_KEYS.ACCESS, newAccess);
          if (newRefresh) localStorage.setItem(TOKEN_KEYS.REFRESH, newRefresh);
        }
      } catch {
        // Refresh token rejected — session is truly over; let the next 401
        // interceptor path handle the logout redirect.
      }
      if (!cancelled) scheduleNext();
    };

    const handleFocus = () => {
      const accessToken = localStorage.getItem(TOKEN_KEYS.ACCESS);
      if (!accessToken) return;
      const expiresIn = getExpiryMs(accessToken) - Date.now();
      if (expiresIn < 120_000) runRefresh();
    };

    scheduleNext();
    window.addEventListener('focus', handleFocus);

    return () => {
      cancelled = true;
      clearTimeout(refreshTimer);
      window.removeEventListener('focus', handleFocus);
    };
  }, [user]);

  const login = useCallback(async (email, password) => {
    setError(null);
    try {
      const response = await authAPI.login({ email, password });
      const { accessToken, refreshToken, user: userData } = response.data.data;
      localStorage.setItem(TOKEN_KEYS.ACCESS, accessToken);
      localStorage.setItem(TOKEN_KEYS.REFRESH, refreshToken);
      localStorage.setItem(TOKEN_KEYS.USER, JSON.stringify(userData));
      setUser(userData);
      return userData;
    } catch (apiErr) {
      const message =
        apiErr.response?.data?.message ||
        apiErr.message ||
        "Unable to sign in.";
      setError(message);
      throw apiErr;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authAPI.logout();
    } catch {
      // Always clear local state even if API call fails
    } finally {
      localStorage.removeItem(TOKEN_KEYS.ACCESS);
      localStorage.removeItem(TOKEN_KEYS.REFRESH);
      localStorage.removeItem(TOKEN_KEYS.USER);
      setUser(null);
    }
  }, []);

  const register = useCallback(async (data) => {
    setError(null);
    const response = await authAPI.register(data);
    return response.data;
  }, []);

  const updateUser = useCallback((updatedUser) => {
    setUser((prev) => {
      const merged = { ...prev, ...updatedUser };
      localStorage.setItem(TOKEN_KEYS.USER, JSON.stringify(merged));
      return merged;
    });
  }, []);

  const hasRole = useCallback(
    (minRole) => {
      if (!user) return false;
      const userLevel = ROLE_HIERARCHY.indexOf(user.role);
      const minLevel = ROLE_HIERARCHY.indexOf(minRole);
      return userLevel >= minLevel;
    },
    [user],
  );

  const isAuthenticated = Boolean(user);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        isAuthenticated,
        login,
        logout,
        register,
        updateUser,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
