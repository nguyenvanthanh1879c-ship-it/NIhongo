import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, JLPTLevel } from '../types';
import { api, ApiError } from '../services/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isAuthModalOpen: boolean;
  authModalTab: 'login' | 'register';
  openAuthModal: (tab?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  login: (emailOrUsername: string, pass: string) => Promise<{ success: boolean; user?: User; message?: string }>;
  register: (username: string, email: string, pass: string, level: JLPTLevel) => Promise<{ success: boolean; user?: User; message?: string }>;
  logout: () => void;
  updateJlptLevel: (level: JLPTLevel) => Promise<void>;
  updateProfile: (payload: { username?: string; jlpt_level?: JLPTLevel; daily_goal_words?: number; avatar?: string }) => Promise<{ success: boolean; message?: string }>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; message?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => api.auth.getCurrentUser());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register'>('login');

  useEffect(() => {
    let active = true;
    api.auth.refreshUser()
      .then(current => {
        if (active) setUser(current);
      })
      .catch(err => {
        if (!active) return;
        // Chỉ đăng xuất khi server xác nhận token không hợp lệ / hết hạn (401/403)
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          api.auth.logout();
          setUser(null);
        }
      });
    return () => { active = false; };
  }, []);

  const openAuthModal = (tab: 'login' | 'register' = 'login') => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const login = async (emailOrUsername: string, pass: string) => {
    const res = await api.auth.login(emailOrUsername, pass);
    if (res.success && res.user) {
      setUser(res.user);
    }
    return res;
  };

  const register = async (username: string, email: string, pass: string, level: JLPTLevel) => {
    const res = await api.auth.register(username, email, pass, level);
    if (res.success && res.user) {
      setUser(res.user);
    }
    return res;
  };

  const logout = () => {
    api.auth.logout();
    setUser(null);
  };

  const updateJlptLevel = async (level: JLPTLevel) => {
    if (!user) return;
    await updateProfile({ jlpt_level: level });
  };

  const updateProfile = async (payload: { username?: string; jlpt_level?: JLPTLevel; daily_goal_words?: number; avatar?: string }) => {
    const res = await api.user.updateProfile(payload);
    if (res.success && res.user) {
      setUser(res.user);
    }
    return res;
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    return await api.user.changePassword(currentPassword, newPassword);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isAuthModalOpen,
        authModalTab,
        openAuthModal,
        closeAuthModal,
        login,
        register,
        logout,
        updateJlptLevel,
        updateProfile,
        changePassword
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
