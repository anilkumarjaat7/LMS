import { useCallback, useEffect, useState } from 'react';
import { AuthContext } from './authContextObject';
import {
  getMe,
  loginUser,
  logoutAllSessions,
  logoutUser,
  refreshAccessToken,
  registerUser,
  verifyEmail as verifyEmailApi,
} from '../api/authApi';
import {
  clearAccessToken,
  clearPendingVerificationEmail,
  getAccessToken,
  setAccessToken,
  setPendingVerificationEmail,
} from '../utils/tokenStorage';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const loadCurrentUser = useCallback(async () => {
    const profile = await getMe();
    setUser(profile);
    return profile;
  }, []);

  useEffect(() => {
    let active = true;

    async function initAuth() {
      const existingToken = getAccessToken();
      try {
        if (existingToken) {
          const profile = await getMe();
          if (active) setUser(profile);
        } else {
          // Attempt silent refresh using HttpOnly refreshToken cookie
          const refreshed = await refreshAccessToken();
          if (refreshed?.accessToken) {
            setAccessToken(refreshed.accessToken);
            const profile = await getMe();
            if (active) setUser(profile);
          }
        }
      } catch {
        clearAccessToken();
        if (active) setUser(null);
      } finally {
        if (active) setIsInitializing(false);
      }
    }

    initAuth();

    const handleSessionExpired = () => {
      clearAccessToken();
      setUser(null);
    };

    window.addEventListener('auth:session-expired', handleSessionExpired);
    return () => {
      active = false;
      window.removeEventListener('auth:session-expired', handleSessionExpired);
    };
  }, []);

  const register = useCallback(async (payload) => {
    const data = await registerUser(payload);
    if (payload.email) {
      setPendingVerificationEmail(payload.email);
    }
    return data;
  }, []);

  const verifyEmail = useCallback(async (payload) => {
    const data = await verifyEmailApi(payload);
    clearPendingVerificationEmail();
    if (data?.user) {
      setUser((prev) => (prev ? { ...prev, ...data.user } : prev));
    }
    return data;
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await loginUser(credentials);
    if (data?.accessToken) {
      setAccessToken(data.accessToken);
    }
    if (data?.user) {
      setUser(data.user);
    } else {
      await loadCurrentUser();
    }
    return data;
  }, [loadCurrentUser]);

  const refreshSession = useCallback(async () => {
    const data = await refreshAccessToken();
    if (data?.accessToken) {
      setAccessToken(data.accessToken);
    }
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      clearAccessToken();
      setUser(null);
    }
  }, []);

  const logoutAll = useCallback(async () => {
    try {
      await logoutAllSessions();
    } finally {
      clearAccessToken();
      setUser(null);
    }
  }, []);

  const value = {
    user,
    isAuthenticated: Boolean(user && getAccessToken()),
    isInitializing,
    register,
    verifyEmail,
    login,
    refreshUser: loadCurrentUser,
    refreshSession,
    logout,
    logoutAll,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
