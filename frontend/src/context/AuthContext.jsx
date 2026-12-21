import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, TOKEN_STORAGE_KEY } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ postsCount: 0, likesReceived: 0, commentsReceived: 0 });
  const [authLoading, setAuthLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setUser(null);
      setStats({ postsCount: 0, likesReceived: 0, commentsReceived: 0 });
      return null;
    }

    const { data } = await authAPI.getMe();
    setUser(data.user);
    if (data.stats) setStats(data.stats);
    return data;
  }, []);

  // Restore session from localStorage JWT on initial app mount
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!token) {
        setAuthLoading(false);
        return;
      }

      try {
        await refreshProfile();
      } catch {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };

    restoreSession();
  }, [refreshProfile]);

  const login = useCallback(
    async (email, password) => {
      const { data } = await authAPI.login({ email, password });
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      setUser(data.user);
      refreshProfile().catch(() => {});
      return data.user;
    },
    [refreshProfile]
  );

  const signup = useCallback(async (username, email, password) => {
    const { data } = await authAPI.signup({ username, email, password });
    localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    setUser(data.user);
    setStats({ postsCount: 0, likesReceived: 0, commentsReceived: 0 });
    return data.user;
  }, []);

  const updateProfile = useCallback(async (username) => {
    const { data } = await authAPI.updateProfile({ username });
    setUser(data.user);
    if (data.stats) setStats(data.stats);
    return data;
  }, []);

  const changePassword = useCallback(async (currentPassword, newPassword) => {
    const { data } = await authAPI.changePassword({ currentPassword, newPassword });
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
    setStats({ postsCount: 0, likesReceived: 0, commentsReceived: 0 });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        stats,
        authLoading,
        login,
        signup,
        logout,
        refreshProfile,
        updateProfile,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
