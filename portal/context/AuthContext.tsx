import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTH_KEY = '@sp_portal_auth';

interface AuthUser {
  username: string;
  name: string;
  role: string;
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
  verifyOTP: (code: string) => Promise<void>;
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

  // ── On mount: restore session from AsyncStorage ──────────────────────────
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const stored = await AsyncStorage.getItem(AUTH_KEY);
        if (stored) {
          const { user, token } = JSON.parse(stored);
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
    await new Promise(resolve => setTimeout(resolve, 500));

    // Credentials match SP_Group_Portal.html: admin / 123
    if (username.toLowerCase() === 'admin' && password === '123') {
      const user: AuthUser = { username: 'admin', name: 'Administrator', role: 'Super Admin' };
      const token = 'sp-mock-jwt-token';

      await AsyncStorage.setItem(AUTH_KEY, JSON.stringify({ user, token }));

      setAuthState({ isAuthenticated: true, isLoading: false, user, token });

      // Navigate to portal dashboard
      router.replace('/(portal)/dashboard');
    } else {
      throw new Error('Invalid credentials');
    }
  };

  // ── Logout ───────────────────────────────────────────────────────────────
  const logout = async () => {
    await AsyncStorage.removeItem(AUTH_KEY);
    setAuthState({ isAuthenticated: false, isLoading: false, user: null, token: null });
    router.replace('/login');
  };

  // ── Register ─────────────────────────────────────────────────────────────
  const register = async (userData: any) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    if (userData.email && userData.password) {
      router.replace('/login');
    }
  };

  // ── Reset Password ───────────────────────────────────────────────────────
  const resetPassword = async (username: string) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    if (username) {
      router.replace('/login');
    }
  };

  // ── Verify OTP ───────────────────────────────────────────────────────────
  const verifyOTP = async (code: string) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    if (code.length === 6) {
      router.replace('/(portal)/dashboard');
    }
  };

  return (
    <AuthContext.Provider value={{ authState, login, logout, register, resetPassword, verifyOTP }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};