// ═══════════════════════════════════════════════════════
// SP GROUP — ROOT STORE (Zustand 5)
// Combines all module slices
// ═══════════════════════════════════════════════════════

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { devtools } from 'zustand/middleware';

// Theme slice
interface ThemeSlice {
  isDark: boolean;
  themeMode: 'light' | 'dark' | 'system';
  setIsDark: (isDark: boolean) => void;
  setThemeMode: (mode: 'light' | 'dark' | 'system') => void;
  toggleTheme: () => void;
}

const createThemeSlice = (set: any) => ({
  isDark: false,
  themeMode: 'system' as const,
  setIsDark: (isDark: boolean) => set({ isDark }),
  setThemeMode: (themeMode: 'light' | 'dark' | 'system') => set({ themeMode }),
  toggleTheme: () => set((state: any) => ({ isDark: !state.isDark })),
});

// Auth slice
interface AuthSlice {
  isAuthenticated: boolean;
  user: any | null;
  token: string | null;
  role: string | null;
  permissions: string[];
  login: (token: string, user: any) => void;
  logout: () => void;
  setUser: (user: any) => void;
  setRole: (role: string) => void;
}

const createAuthSlice = (set: any) => ({
  isAuthenticated: false,
  user: null,
  token: null,
  role: null,
  permissions: [],
  login: (token: string, user: any) => set({ isAuthenticated: true, token, user }),
  logout: () => set({ isAuthenticated: false, user: null, token: null, role: null, permissions: [] }),
  setUser: (user: any) => set({ user }),
  setRole: (role: string) => set({ role }),
});

// Landing slice
interface LandingSlice {
  cookieBannerVisible: boolean;
  faqOpenIndex: number | null;
  selectedJob: any | null;
  setCookieBannerVisible: (visible: boolean) => void;
  setFaqOpenIndex: (index: number | null) => void;
  setSelectedJob: (job: any | null) => void;
}

const createLandingSlice = (set: any) => ({
  cookieBannerVisible: true,
  faqOpenIndex: null,
  selectedJob: null,
  setCookieBannerVisible: (visible: boolean) => set({ cookieBannerVisible: visible }),
  setFaqOpenIndex: (index: number | null) => set({ faqOpenIndex: index }),
  setSelectedJob: (job: any | null) => set({ selectedJob: job }),
});

// UI slice
interface UISlice {
  sidebarCollapsed: boolean;
  mobileMenuOpen: boolean;
  activeTab: string;
  toggleSidebar: () => void;
  setMobileMenuOpen: (open: boolean) => void;
  setActiveTab: (tab: string) => void;
}

const createUISlice = (set: any) => ({
  sidebarCollapsed: false,
  mobileMenuOpen: false,
  activeTab: 'dashboard',
  toggleSidebar: () => set((state: any) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setMobileMenuOpen: (mobileMenuOpen: boolean) => set({ mobileMenuOpen }),
  setActiveTab: (activeTab: string) => set({ activeTab }),
});

// Portal slice
interface PortalSlice {
  currentTab: string;
  sidebarCollapsed: boolean;
  themePanelOpen: boolean;
  isDarkPortal: boolean;
  notifications: any[];
  setCurrentTab: (tab: string) => void;
  toggleSidebar: () => void;
  toggleThemePanel: () => void;
  toggleDarkPortal: () => void;
  clearNotifications: () => void;
}

const createPortalSlice = (set: any) => ({
  currentTab: 'tabDashboard',
  sidebarCollapsed: false,
  themePanelOpen: false,
  isDarkPortal: true,
  notifications: [
    { id: 1, title: 'Leave Request', message: 'Raj Kumar submitted leave request', time: '8 min ago', read: false, type: 'hr' },
    { id: 2, title: 'Payroll Generated', message: 'April 2026 payroll for 24 staff', time: '1 hour ago', read: false, type: 'finance' },
    { id: 3, title: 'Project Update', message: 'Jurong Gateway progress updated to 68%', time: '2 hours ago', read: false, type: 'ops' },
  ],
  setCurrentTab: (currentTab: string) => set({ currentTab }),
  toggleSidebar: () => set((state: any) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  toggleThemePanel: () => set((state: any) => ({ themePanelOpen: !state.themePanelOpen })),
  toggleDarkPortal: () => set((state: any) => ({ isDarkPortal: !state.isDarkPortal })),
  clearNotifications: () => set((state: any) => ({
    notifications: state.notifications.map((n: any) => ({ ...n, read: true }))
  })),
});

// Root store type
interface RootStore extends ThemeSlice, AuthSlice, LandingSlice, UISlice, PortalSlice {}

// Create store
export const useRootStore = create<RootStore>()(
  devtools(
    immer((set) => ({
      ...createThemeSlice(set),
      ...createAuthSlice(set),
      ...createLandingSlice(set),
      ...createUISlice(set),
      ...createPortalSlice(set),
    })),
    { name: 'SP Group Root Store' }
  )
);

// Convenience hooks - select individual fields to avoid infinite loops
export const useAuth = () => {
  const isAuthenticated = useRootStore((state) => state.isAuthenticated);
  const user = useRootStore((state) => state.user);
  const token = useRootStore((state) => state.token);
  const role = useRootStore((state) => state.role);
  const permissions = useRootStore((state) => state.permissions);
  const login = useRootStore((state) => state.login);
  const logout = useRootStore((state) => state.logout);
  const setUser = useRootStore((state) => state.setUser);
  const setRole = useRootStore((state) => state.setRole);
  
  return { isAuthenticated, user, token, role, permissions, login, logout, setUser, setRole };
};

export const useTheme = () => {
  const isDark = useRootStore((state) => state.isDark);
  const themeMode = useRootStore((state) => state.themeMode);
  const setIsDark = useRootStore((state) => state.setIsDark);
  const setThemeMode = useRootStore((state) => state.setThemeMode);
  const toggleTheme = useRootStore((state) => state.toggleTheme);
  
  return { isDark, themeMode, setIsDark, setThemeMode, toggleTheme };
};

export const useUI = () => {
  const sidebarCollapsed = useRootStore((state) => state.sidebarCollapsed);
  const mobileMenuOpen = useRootStore((state) => state.mobileMenuOpen);
  const activeTab = useRootStore((state) => state.activeTab);
  const toggleSidebar = useRootStore((state) => state.toggleSidebar);
  const setMobileMenuOpen = useRootStore((state) => state.setMobileMenuOpen);
  const setActiveTab = useRootStore((state) => state.setActiveTab);
  
  return { sidebarCollapsed, mobileMenuOpen, activeTab, toggleSidebar, setMobileMenuOpen, setActiveTab };
};

export const useLanding = () => {
  const cookieBannerVisible = useRootStore((state) => state.cookieBannerVisible);
  const faqOpenIndex = useRootStore((state) => state.faqOpenIndex);
  const selectedJob = useRootStore((state) => state.selectedJob);
  const setCookieBannerVisible = useRootStore((state) => state.setCookieBannerVisible);
  const setFaqOpenIndex = useRootStore((state) => state.setFaqOpenIndex);
  const setSelectedJob = useRootStore((state) => state.setSelectedJob);
  
  return { cookieBannerVisible, faqOpenIndex, selectedJob, setCookieBannerVisible, setFaqOpenIndex, setSelectedJob };
};

export const usePortal = () => {
  const currentTab = useRootStore((state) => state.currentTab);
  const sidebarCollapsed = useRootStore((state) => state.sidebarCollapsed);
  const themePanelOpen = useRootStore((state) => state.themePanelOpen);
  const isDarkPortal = useRootStore((state) => state.isDarkPortal);
  const notifications = useRootStore((state) => state.notifications);
  const setCurrentTab = useRootStore((state) => state.setCurrentTab);
  const toggleSidebar = useRootStore((state) => state.toggleSidebar);
  const toggleThemePanel = useRootStore((state) => state.toggleThemePanel);
  const toggleDarkPortal = useRootStore((state) => state.toggleDarkPortal);
  const clearNotifications = useRootStore((state) => state.clearNotifications);
  
  return { currentTab, sidebarCollapsed, themePanelOpen, isDarkPortal, notifications, setCurrentTab, toggleSidebar, toggleThemePanel, toggleDarkPortal, clearNotifications };
};
