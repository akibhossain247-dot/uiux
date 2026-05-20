import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { MenuModule } from '@/shared/api/menuApi';

/**
 * ═══════════════════════════════════════════════════════
 * SP GROUP — PORTAL MASTER STATE v9.0
 * ═══════════════════════════════════════════════════════
 * Mirrors script.js logic and localStorage persistence
 * With Dynamic Menu System (Module-based)
 * All-version supported (Web, Android, iOS)
 */

interface PortalState {
  // Auth
  isLoggedIn: boolean;
  user: { name: string; role: string; email: string } | null;

  // Navigation
  activeTab: string;
  isSidebarCollapsed: boolean;
  isMobileMenuOpen: boolean;

  // UI Customization (Advanced Thinking)
  theme: 'light' | 'dark';
  accentColor: string;
  radius: number;
  fontSize: number;
  sidebarWidth: number;
  glowEnabled: boolean;
  animationsEnabled: boolean;
  glassIntensity: number;
  layoutDensity: 'compact' | 'relaxed';
  sidebarTheme: 'standard' | 'premium';
  topHeaderTheme: 'standard' | 'glass';

  // UI Overlays
  isAppSwitcherOpen: boolean;
  isNotifOpen: boolean;
  isThemePanelOpen: boolean;
  isUserDropOpen: boolean;

  // Dynamic Menu System
  menuItems: MenuItem[];
  menuModules: MenuModule[];
  isLoadingMenu: boolean;
  menuError: string | null;

  // Actions
  login: (username: string) => void;
  logout: () => void;
  setActiveTab: (tab: string) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setMobileMenuOpen: (open: boolean) => void;
  toggleTheme: () => void;
  setAccentColor: (color: string) => void;
  setRadius: (r: number) => void;
  setFontSize: (s: number) => void;
  setSidebarWidth: (w: number) => void;
  setThemeProperty: (key: 'glassIntensity' | 'layoutDensity' | 'sidebarTheme' | 'topHeaderTheme', val: any) => void;
  setOverlay: (key: 'isAppSwitcherOpen' | 'isNotifOpen' | 'isThemePanelOpen' | 'isUserDropOpen', val: boolean) => void;
  fetchMenuItems: () => Promise<void>;
  fetchMenuModules: () => Promise<void>;
  setMenuModules: (modules: MenuModule[]) => void;
}

export interface MenuItem {
  id: string;
  label: string;
  icon: string;
  badge?: string;
  section?: string;
  children?: MenuItem[];
}

export const usePortalStore = create<PortalState>()(
  persist(
    (set, get) => ({
      // Initial State
      isLoggedIn: false,
      user: null,
      activeTab: 'dashboard',
      isSidebarCollapsed: false,
      isMobileMenuOpen: false,

      theme: 'dark',
      accentColor: '#C9A227',
      radius: 14,
      fontSize: 16,
      sidebarWidth: 272,
      glowEnabled: true,
      animationsEnabled: true,
      glassIntensity: 0.8,
      layoutDensity: 'relaxed',
      sidebarTheme: 'premium',
      topHeaderTheme: 'glass',

      isAppSwitcherOpen: false,
      isNotifOpen: false,
      isThemePanelOpen: false,
      isUserDropOpen: false,

      // Dynamic Menu
      menuItems: [],
      menuModules: [],
      isLoadingMenu: false,
      menuError: null,

      // Actions
      login: (username) => set({
        isLoggedIn: true,
        user: { name: username, role: 'Super Admin', email: 'admin@spgroup.sg' }
      }),
      logout: () => set({ isLoggedIn: false, user: null, activeTab: 'dashboard' }),
      setActiveTab: (tab) => set({ activeTab: tab, isMobileMenuOpen: false }),
      toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
      setSidebarCollapsed: (collapsed) => set({ isSidebarCollapsed: collapsed }),
      setMobileMenuOpen: (open) => set({ isMobileMenuOpen: open }),
      toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
      setAccentColor: (color) => set({ accentColor: color }),
      setRadius: (r) => set({ radius: r }),
      setFontSize: (s) => set({ fontSize: s }),
      setSidebarWidth: (w) => set({ sidebarWidth: w }),
      setThemeProperty: (key, val) => set({ [key]: val } as any),
      setOverlay: (key, val) => set({ [key]: val } as any),
      setMenuModules: (modules: MenuModule[]) => set({ menuModules: modules, menuError: null }),

      // ════════════════════════════════════════════════════════
      // FETCH MENU MODULES (NEW - Dynamic Menu System)
      // ════════════════════════════════════════════════════════
      fetchMenuModules: async () => {
        try {
          set({ isLoadingMenu: true, menuError: null });
          
          const userRole = get().user?.role || 'Super Admin';
          
          // Import MenuApiService
          const { MenuApiService } = await import('@/shared/api/menuApi');
          
          // Fetch menu data from API service
          const response = await MenuApiService.getMenuData(userRole);
          
          set({
            menuModules: response.modules,
            isLoadingMenu: false,
            menuError: null,
          });
        } catch (error) {
          set({
            isLoadingMenu: false,
            menuError: error instanceof Error ? error.message : 'Failed to load menu',
          });
          console.error('Menu fetch error:', error);
        }
      },

      // Legacy method for backward compatibility
      fetchMenuItems: async () => {
        const userRole = get().user?.role || 'Super Admin';
        
        const demoData: MenuItem[] = [
          { id: 'dashboard', label: 'Dashboard', icon: '📊', section: 'MAIN MENU' },
          { id: 'switcher', label: 'App Switcher', icon: '📱' },
          { id: 'notifs', label: 'Notifications', icon: '🔔' },
          
          { id: 'hr', label: 'HR & Operations', icon: '👥', section: 'HR & OPERATIONS', children: [
            { id: 'staff', label: 'Staff Directory', icon: '👥' },
            { id: 'recruitment', label: 'Recruitment', icon: '🎯' },
            { id: 'leave', label: 'Leave Management', icon: '🌴', badge: 'NEW' },
            { id: 'attendance', label: 'Attendance', icon: '📅' },
            { id: 'training', label: 'Training & Dev', icon: '🎓' },
          ]},
          
          { id: 'finance_group', label: 'Finance & Assets', icon: '💰', section: 'FINANCE & ASSETS', children: [
            { id: 'finance', label: 'Finance & Accounts', icon: '💵' },
            { id: 'payroll', label: 'Payroll & CPF', icon: '💳', badge: 'HOT' },
            { id: 'assets', label: 'Asset Management', icon: '🏢' },
            { id: 'procurement', label: 'Procurement', icon: '🛒' },
          ]},
        ];

        if (userRole === 'Super Admin') {
          demoData.push(
            { id: 'logistics', label: 'Warehouse & Logistics', icon: '🏭', section: 'WAREHOUSE & LOGISTICS', children: [
              { id: 'warehouse', label: 'Plant & Warehouse', icon: '🏭' },
              { id: 'inventory', label: 'Inventory', icon: '📦' },
            ]},
            { id: 'technical', label: 'Technical & Projects', icon: '🏗️', section: 'TECHNICAL & PROJECTS', children: [
              { id: 'projects', label: 'Project Management', icon: '🏗️', badge: 'NEW' },
            ]},
            { id: 'reports', label: 'General Reports', icon: '📊', section: 'REPORTS & ANALYTICS', children: [
              { id: 'daily_report', label: 'Daily Activity', icon: '📝' },
              { id: 'monthly_report', label: 'Monthly Summary', icon: '📅' },
              { id: 'audit_logs', label: 'Audit Logs', icon: '🔍' },
            ]},
            { id: 'users_group', label: 'Settings', icon: '⚙️', section: 'SETTINGS', children: [
              { id: 'users', label: 'User Management', icon: '👤' },
              { id: 'roles', label: 'Roles & Permissions', icon: '🔐' },
              { id: 'system_config', label: 'System Config', icon: '⚙️' },
            ]}
          );
        }
        
        await new Promise(r => setTimeout(r, 800));
        set({ menuItems: demoData });
      }
    }),
    {
      name: 'sp-portal-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
