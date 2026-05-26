import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiClient } from '@/shared/api/apiClient';
import { usePortalStore } from '@portal/context/PortalState';

const AUTH_KEY = '@sp_portal_auth';

interface AuthUser {
  userId: number;
  tenantId: number;
  username: string;
  name: string;
  role: string;
  orgContext?: any;
}

interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;        // true while checking stored session
  user: AuthUser | null;
  token: string | null;
}

interface AuthContextType {
  authState: AuthState;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  register: (userData: any) => Promise<void>;
  resetPassword: (username: string) => Promise<void>;
  sendOtp: (email: string, type?: string) => Promise<void>;
  verifyOTP: (email: string, code: string) => Promise<void>;
  resendOtp: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    isLoading: true,          // start as loading until storage is checked
    user: null,
    token: null,
  });

  const router = useRouter();
  const portalStore = usePortalStore();

  // ── On mount: restore session from AsyncStorage ──────────────────────────
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const stored = await AsyncStorage.getItem(AUTH_KEY);
        if (stored) {
          const { user, token } = JSON.parse(stored);
          await apiClient.setToken(token);
          setAuthState({ isAuthenticated: true, isLoading: false, user, token });
        } else {
          setAuthState(s => ({ ...s, isLoading: false }));
        }
      } catch {
        setAuthState(s => ({ ...s, isLoading: false }));
      }
    };
    restoreSession();
  }, []);

  // ── Login ────────────────────────────────────────────────────────────────
  const login = async (username: string, password: string) => {
    try {
      const response = await apiClient.post('/api/auth/login', {
        username,
        password,
        deviceType: 'Mobile'
      });

      const data = response.data;
      const { accessToken, userId, tenantId, username: uname, fullName, roles, ...orgContext } = data;

      const user: AuthUser = { 
        userId, 
        tenantId, 
        username: uname, 
        name: fullName || uname, 
        role: roles[0] || 'User',
        orgContext
      };

      await apiClient.setToken(accessToken);
      await AsyncStorage.setItem(AUTH_KEY, JSON.stringify({ user, token: accessToken }));

      setAuthState({ isAuthenticated: true, isLoading: false, user, token: accessToken });

      // Fetch dynamic menu after successful login
      await portalStore.fetchMenuModules(userId, tenantId, accessToken);

      // Navigate to portal dashboard
      router.replace('/(portal)/dashboard');
    } catch (error: any) {
      console.error('Login failed:', error);
      throw new Error(error.message || 'Login failed');
    }
  };

  // ── Logout ───────────────────────────────────────────────────────────────
  const logout = async () => {
    try {
      await apiClient.post('/api/auth/logout');
    } catch (e) {
      console.warn('Logout API failed');
    }
    await apiClient.clearToken();
    await AsyncStorage.removeItem(AUTH_KEY);
    setAuthState({ isAuthenticated: false, isLoading: false, user: null, token: null });
    router.replace('/login');
  };

  // ── Register ─────────────────────────────────────────────────────────────
  const register = async (userData: any) => {
    try {
      await apiClient.post('/api/auth/register', userData);
      router.replace('/login');
    } catch (error: any) {
      console.error('Registration failed:', error);
      throw new Error(error.message || 'Registration failed');
    }
  };

  // ── Reset Password ───────────────────────────────────────────────────────
  const resetPassword = async (username: string) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    if (username) {
      router.replace('/login');
    }
  };

  // ── Send OTP ─────────────────────────────────────────────────────────────
  const sendOtp = async (email: string, type: string = 'Registration') => {
    try {
      await apiClient.post('/api/auth/send-otp', { email, type });
    } catch (error: any) {
      console.error('Failed to send OTP:', error);
      throw new Error(error.message || 'Failed to send verification code');
    }
  };

  // ── Verify OTP ───────────────────────────────────────────────────────────
  const verifyOTP = async (email: string, code: string) => {
    try {
      await apiClient.post('/api/auth/verify-otp', { email, code });
    } catch (error: any) {
      console.error('OTP Verification failed:', error);
      throw new Error(error.message || 'Verification failed');
    }
  };

  // ── Resend OTP ───────────────────────────────────────────────────────────
  const resendOtp = async (email: string) => {
    try {
      await apiClient.post('/api/auth/resend-otp', { email });
    } catch (error: any) {
      console.error('Failed to resend OTP:', error);
      throw new Error(error.message || 'Failed to resend code');
    }
  };

  return (
    <AuthContext.Provider value={{ authState, login, logout, register, resetPassword, sendOtp, verifyOTP, resendOtp }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
