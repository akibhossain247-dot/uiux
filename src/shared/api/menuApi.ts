/**
 * ═══════════════════════════════════════════════════════
 * MENU API SERVICE - Dynamic Sidebar Menu System
 * ═══════════════════════════════════════════════════════
 * Module-based hierarchical menu structure with role-based access
 */

export interface MenuItemData {
  id: string;
  label: string;
  icon: string;
  badge?: string;
  notifCount?: number;
  path?: string;
  children?: MenuItemData[];
  roles?: string[]; // Role-based visibility
}

export interface MenuModule {
  moduleId: string;
  moduleTitle: string;
  icon: string;
  menus: MenuItemData[];
  roles?: string[];
}

export interface MenuResponse {
  modules: MenuModule[];
  timestamp: string;
}

export const MENU_SEED_DATA: MenuModule[] = [
  // ══════════════════════════════════════════════════════
  // MODULE 1: Dashboard
  // ══════════════════════════════════════════════════════
  {
    moduleId: 'dashboard_module',
    moduleTitle: 'Navigation',
    icon: '📊',
    roles: ['Super Admin', 'Admin', 'Staff'],
    menus: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        icon: '🏠',
        children: [
          { id: 'system_dashboard', label: 'System Dashboard', icon: '🖥️', path: '/(portal)/dashboard/system' },
          { id: 'admin_dashboard', label: 'Admin Dashboard', icon: '👨‍💼', path: '/(portal)/dashboard/admin' },
          { id: 'account_dashboard', label: 'Account Dashboard', icon: '💼', path: '/(portal)/dashboard/account' },
          { id: 'hr_dashboard', label: 'HR Dashboard', icon: '👥', path: '/(portal)/dashboard/hr' },
          { id: 'payroll_dashboard', label: 'Payroll Dashboard', icon: '💰', path: '/(portal)/dashboard/payroll' },
          { id: 'asset_dashboard', label: 'Asset Dashboard', icon: '🏢', path: '/(portal)/dashboard/asset' },
          { id: 'project_dashboard', label: 'Project Dashboard', icon: '🏗️', path: '/(portal)/dashboard/project' },
        ],
      },
    ],
  },

  // ══════════════════════════════════════════════════════
  // MODULE 2: Finance & Accounts
  // ══════════════════════════════════════════════════════
  {
    moduleId: 'finance_module',
    moduleTitle: 'Finance & Accounts',
    icon: '💰',
    roles: ['Super Admin', 'Finance Manager', 'Accountant'],
    menus: [
      {
        id: 'finance',
        label: 'Accounts',
        icon: '💵',
        children: [
          { id: 'accounts_forms', label: 'Accounts Forms', icon: '📝', path: '/(portal)/finance/accounts/forms' },
          { id: 'ledger_entry', label: 'General Ledger', icon: '📖', path: '/(portal)/finance/accounts/ledger' },
          { id: 'vouchers', label: 'Vouchers & Receipts', icon: '🧾', path: '/(portal)/finance/accounts/vouchers' },
          { id: 'trial_balance', label: 'Trial Balance', icon: '⚖️', path: '/(portal)/finance/accounts/trial-balance' },
          { id: 'profit_loss', label: 'Profit & Loss', icon: '📈', path: '/(portal)/finance/accounts/pnl' },
          { id: 'balance_sheet', label: 'Balance Sheet', icon: '🏦', path: '/(portal)/finance/accounts/balance-sheet' },
        ],
      },
    ],
  },

  // ══════════════════════════════════════════════════════
  // MODULE 3: HR & Staff Management
  // ══════════════════════════════════════════════════════
  {
    moduleId: 'hr_staff_module',
    moduleTitle: 'HR & Staff Management',
    icon: '👥',
    roles: ['Super Admin', 'HR Manager'],
    menus: [
      {
        id: 'attendance_main',
        label: 'Attendance Management',
        icon: '⏱️',
        children: [
          { id: 'attendance_dashboard', label: 'Live Dashboard', icon: '📊', path: '/(portal)/hr/attendance/dashboard' },
          { id: 'attendance_live', label: 'Live Tracking', icon: '📡', path: '/(portal)/hr/attendance/live' },
          { id: 'attendance_log', label: 'Daily Logs', icon: '📅', path: '/(portal)/hr/attendance/log' },
          { id: 'attendance_timesheet', label: 'Timesheets', icon: '📝', path: '/(portal)/hr/attendance/timesheet' },
        ],
      },
      {
        id: 'leave_main',
        label: 'Leave Management',
        icon: '🌴',
        children: [
          { id: 'leave_dashboard', label: 'Leave Dashboard', icon: '📊', path: '/(portal)/hr/leave/dashboard' },
          { id: 'leave_my_leave', label: 'My Leave', icon: '🧾', path: '/(portal)/hr/leave/my-leave' },
          { id: 'leave_approvals', label: 'Approvals', icon: '✅', path: '/(portal)/hr/leave/approvals' },
          { id: 'leave_balances', label: 'Balances', icon: '⚖️', path: '/(portal)/hr/leave/balances' },
          { id: 'leave_admin', label: 'Leave Admin', icon: '🛡️', path: '/(portal)/hr/leave/admin' },
        ],
      },
      {
        id: 'staff',
        label: 'Staff Workflow',
        icon: '🔄',
        children: [
          { id: 'staff_entry', label: 'Staff Entry', icon: '➕', path: '/(portal)/hr/staff/entry' },
          { id: 'shift_roster', label: 'Shift Rostering', icon: '⏰', path: '/(portal)/hr/staff/roster' },
          { id: 'loan_advance', label: 'Loan & Advance', icon: '💸', path: '/(portal)/hr/staff/loan' },
          { id: 'allowance_deduction', label: 'Arrear & Rollover', icon: '⚖️', path: '/(portal)/hr/staff/allowance' },
          { id: 'tax_mgmt', label: 'Tax & CPF Management', icon: '🏛️', path: '/(portal)/hr/staff/tax' },
        ],
      },
      {
        id: 'staff_performance_main',
        label: 'Staff Performance',
        icon: '⭐',
        children: [
          { id: 'performance_review', label: 'Staff Performance', icon: '📈', path: '/(portal)/hr/performance/review' },
          { id: 'target_achievement', label: 'Staff Target & Achievement', icon: '🎯', path: '/(portal)/hr/targets/tracking' },
          { id: 'kpi_settings', label: 'KPI Settings', icon: '⚙️', path: '/(portal)/hr/performance/kpi' },
        ],
      },
      {
        id: 'recruitment',
        label: 'Recruitment',
        icon: '🔍',
        children: [
          { id: 'job_post', label: 'Job Post', icon: '📢', path: '/(portal)/hr/recruitment/job-posting' },
          { id: 'applicants', label: 'Applicants', icon: '📬', path: '/(portal)/hr/recruitment/applications' },
          { id: 'interview_flow', label: 'Interview Flow', icon: '🤝', path: '/(portal)/hr/recruitment/interview' },
          { id: 'onboarding', label: 'Onboarding Flow', icon: '🚀', path: '/(portal)/hr/recruitment/onboarding' },
        ],
      },
      {
        id: 'training',
        label: 'Training',
        icon: '🎓',
        children: [
          { id: 'training_flow', label: 'Training Full Flow', icon: '📚', path: '/(portal)/hr/training/flow' },
          { id: 'course_mgmt', label: 'Course Management', icon: '📖', path: '/(portal)/hr/training/courses' },
          { id: 'training_calendar', label: 'Training Calendar', icon: '📅', path: '/(portal)/hr/training/calendar' },
          { id: 'skill_matrix', label: 'Skill Matrix', icon: '🏅', path: '/(portal)/hr/training/skill-matrix' },
        ],
      },
    ],
  },

  // ══════════════════════════════════════════════════════
  // MODULE 4: Payroll
  // ══════════════════════════════════════════════════════
  {
    moduleId: 'payroll_module',
    moduleTitle: 'Payroll',
    icon: '💰',
    roles: ['Super Admin', 'Payroll Manager', 'HR Manager'],
    menus: [
      {
        id: 'payroll_main',
        label: 'Payroll',
        icon: '💰',
        badge: 'NEW',
        children: [
          { id: 'payroll_premium', label: 'Payroll Dashboard', icon: '📊', path: '/(portal)/payroll', badge: 'PREMIUM' },
          { id: 'payroll_run', label: 'Run Payroll', icon: '⚡', path: '/(portal)/payroll/run', badge: 'LIVE' },
          { id: 'salary_slips', label: 'Salary Slips', icon: '📄', path: '/(portal)/payroll/slips' },
          { id: 'payroll_reports', label: 'Reports', icon: '📑', path: '/(portal)/payroll/reports' },
        ],
      },
      {
        id: 'payroll_operations',
        label: 'Payroll Operations',
        icon: '⚙️',
        children: [
          { id: 'payroll_arrears', label: 'Arrears Management', icon: '📈', path: '/(portal)/payroll/arrears' },
          { id: 'payroll_loans', label: 'Loan Recovery', icon: '💳', path: '/(portal)/payroll/loans' },
          { id: 'bank_export', label: 'Bank GIRO Export', icon: '🏦', path: '/(portal)/payroll/bank' },
        ],
      },
      {
        id: 'payroll_compliance',
        label: 'Compliance & Stats',
        icon: '📋',
        children: [
          { id: 'cpf_returns', label: 'CPF & SDL Returns', icon: '🏦', path: '/(portal)/payroll/cpf' },
          { id: 'tax_forms', label: 'Tax Forms (IR8A)', icon: '📝', path: '/(portal)/payroll/tax' },
          { id: 'year_end', label: 'Year-End Processing', icon: '🎯', path: '/(portal)/payroll/yearend' },
        ],
      },
    ],
  },
  // ══════════════════════════════════════════════════════
  // MODULE 5: Assets Management
  // ══════════════════════════════════════════════════════
  {
    moduleId: 'assets_module',
    moduleTitle: 'Assets Management',
    icon: '🏢',
    roles: ['Super Admin', 'Asset Manager'],
    menus: [
      {
        id: 'assets',
        label: 'Assets',
        icon: '🏠',
        children: [
          { id: 'asset_register', label: 'Asset Register', icon: '📋', path: '/(portal)/assets/register' },
          { id: 'asset_allocation', label: 'Asset Allocation', icon: '📌', path: '/(portal)/assets/allocation' },
          { id: 'asset_maintenance', label: 'Asset Maintenance', icon: '🔧', path: '/(portal)/assets/maintenance' },
          { id: 'asset_depreciation', label: 'Depreciation', icon: '📉', path: '/(portal)/assets/depreciation' },
          { id: 'asset_tracking', label: 'GPS Tracking', icon: '📍', path: '/(portal)/assets/tracking' },
        ],
      },
    ],
  },

  // ══════════════════════════════════════════════════════
  // MODULE 6: Procurement
  // ══════════════════════════════════════════════════════
  {
    moduleId: 'procurement_module',
    moduleTitle: 'Procurement',
    icon: '🛒',
    roles: ['Super Admin', 'Procurement Manager'],
    menus: [
      {
        id: 'procurement',
        label: 'Procurement',
        icon: '🛍️',
        children: [
          { id: 'purchase_req', label: 'Purchase Requisition', icon: '📝', path: '/(portal)/procurement/requisition' },
          { id: 'rfq_mgmt', label: 'RFQ Management', icon: '📨', path: '/(portal)/procurement/rfq' },
          { id: 'purchase_order', label: 'Purchase Order', icon: '📋', path: '/(portal)/procurement/po' },
          { id: 'vendor_mgmt', label: 'Vendor Management', icon: '🏪', path: '/(portal)/procurement/vendor' },
          { id: 'vendor_rating', label: 'Vendor Rating', icon: '⭐', path: '/(portal)/procurement/vendor-rating' },
        ],
      },
    ],
  },

  // ══════════════════════════════════════════════════════
  // MODULE 7: Inventory & Warehouse
  // ══════════════════════════════════════════════════════
  {
    moduleId: 'inventory_module',
    moduleTitle: 'Inventory & Warehouse',
    icon: '📦',
    roles: ['Super Admin', 'Warehouse Manager'],
    menus: [
      {
        id: 'inventory',
        label: 'Inventory',
        icon: '📦',
        children: [
          { id: 'stock_tracking', label: 'Stock Tracking', icon: '📊', path: '/(portal)/inventory/stock' },
          { id: 'item_master', label: 'Item Master', icon: '🏷️', path: '/(portal)/inventory/item-master' },
          { id: 'stock_adjustment', label: 'Stock Adjustment', icon: '🔄', path: '/(portal)/inventory/adjustment' },
          { id: 'inventory_valuation', label: 'Valuation', icon: '💰', path: '/(portal)/inventory/valuation' },
        ],
      },
      {
        id: 'warehouse',
        label: 'Warehouse',
        icon: '🏭',
        children: [
          { id: 'warehouse_ops', label: 'Warehouse Operations', icon: '🏗️', path: '/(portal)/warehouse/ops' },
          { id: 'bin_mgmt', label: 'Bin Management', icon: '🗑️', path: '/(portal)/warehouse/bins' },
          { id: 'goods_in_out', label: 'Goods In/Out', icon: '↕️', path: '/(portal)/warehouse/in-out' },
          { id: 'shipment_mgmt', label: 'Shipment Mgmt', icon: '🚢', path: '/(portal)/warehouse/shipments' },
        ],
      },
    ],
  },

  // ══════════════════════════════════════════════════════
  // MODULE 8: Projects Management
  // ══════════════════════════════════════════════════════
  {
    moduleId: 'projects_module',
    moduleTitle: 'Projects Management',
    icon: '🏗️',
    roles: ['Super Admin', 'Project Manager'],
    menus: [
      {
        id: 'projects',
        label: 'Project Management',
        icon: '📋',
        children: [
          { id: 'project_setup', label: 'Project Setup', icon: '🎯', path: '/(portal)/projects/setup' },
          { id: 'task_mgmt', label: 'Task Management', icon: '✓', path: '/(portal)/projects/tasks' },
          { id: 'milestone_tracking', label: 'Milestones', icon: '🏁', path: '/(portal)/projects/milestones' },
          { id: 'resource_allocation', label: 'Resource Planning', icon: '👥', path: '/(portal)/projects/resources' },
          { id: 'project_timeline', label: 'Timeline', icon: '📅', path: '/(portal)/projects/timeline' },
          { id: 'project_budget', label: 'Project Budget', icon: '💰', path: '/(portal)/projects/budget' },
        ],
      },
    ],
  },

  // ══════════════════════════════════════════════════════
  // MODULE 9: Reports & Analytics
  // ══════════════════════════════════════════════════════
  {
    moduleId: 'reports_module',
    moduleTitle: 'Reports & Analytics',
    icon: '📊',
    roles: ['Super Admin', 'Manager'],
    menus: [
      {
        id: 'reports',
        label: 'Reports',
        icon: '📄',
        children: [
          { id: 'daily_reports', label: 'Daily Activity', icon: '📝', path: '/(portal)/reports/daily' },
          { id: 'monthly_reports', label: 'Monthly Summary', icon: '📅', path: '/(portal)/reports/monthly' },
          { id: 'custom_reports', label: 'Report Builder', icon: '🛠️', path: '/(portal)/reports/custom' },
          { id: 'audit_logs', label: 'Audit Logs', icon: '🔍', path: '/(portal)/reports/audit' },
        ],
      },
      {
        id: 'analytics_main',
        label: 'Analytics',
        icon: '📈',
        children: [
          { id: 'business_intel', label: 'Business Intelligence', icon: '💡', path: '/(portal)/analytics/bi' },
          { id: 'performance_metrics', label: 'Performance Metrics', icon: '🎯', path: '/(portal)/analytics/metrics' },
          { id: 'forecasting', label: 'Predictive Analysis', icon: '🔮', path: '/(portal)/analytics/forecasting' },
        ],
      },
    ],
  },

  // ══════════════════════════════════════════════════════
  // MODULE 10: User Management
  // ══════════════════════════════════════════════════════
  {
    moduleId: 'users_module',
    moduleTitle: 'User Management',
    icon: '👤',
    roles: ['Super Admin'],
    menus: [
      {
        id: 'users',
        label: 'Users',
        icon: '👥',
        children: [
          { id: 'user_list', label: 'User List', icon: '📋', path: '/(portal)/settings/users/list' },
          { id: 'access_control', label: 'Access Control', icon: '🛡️', path: '/(portal)/settings/users/access' },
          { id: 'user_roles', label: 'Roles & Permissions', icon: '🔐', path: '/(portal)/settings/users/roles' },
          { id: 'system_config', label: 'System Config', icon: '⚙️', path: '/(portal)/settings/system/config' },
          { id: 'access_logs', label: 'Access Logs', icon: '🔑', path: '/(portal)/settings/users/logs' },
        ],
      },
    ],
  },

  // ══════════════════════════════════════════════════════
  // MODULE 11: Theme Settings
  // ══════════════════════════════════════════════════════
  {
    moduleId: 'theme_module',
    moduleTitle: 'Theme Settings',
    icon: '🎨',
    roles: ['Super Admin'],
    menus: [
      {
        id: 'theme_settings',
        label: 'Theme',
        icon: '✨',
        children: [
          { id: 'color_scheme', label: 'Color Scheme', icon: '🌈', path: '/(portal)/settings/theme/colors' },
          { id: 'typography_config', label: 'Typography', icon: '🔤', path: '/(portal)/settings/theme/typography' },
          { id: 'layout_config', label: 'Layout Config', icon: '📐', path: '/(portal)/settings/theme/layout' },
          { id: 'branding_setup', label: 'Branding', icon: '🏷️', path: '/(portal)/settings/theme/branding' },
        ],
      },
    ],
  },
];

/**
 * API Service Class
 */
export class MenuApiService {
  /**
   * Get menu data - Simulates API call
   * In production, replace with actual API endpoint
   */
  static async getMenuData(userRole: string = 'Super Admin'): Promise<MenuResponse> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Filter modules and menus by user role
    const filteredModules = MENU_SEED_DATA.filter(module => {
      if (!module.roles) return true; // If no role restriction, include
      return module.roles.includes(userRole);
    }).map(module => ({
      ...module,
      menus: module.menus.filter(menu => {
        if (!menu.roles) return true; // If no role restriction, include
        return menu.roles.includes(userRole);
      }),
    }));

    return {
      modules: filteredModules,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Get single module menu
   */
  static async getModuleMenu(moduleId: string): Promise<MenuModule | null> {
    await new Promise(resolve => setTimeout(resolve, 300));

    const module = MENU_SEED_DATA.find(m => m.moduleId === moduleId);
    return module || null;
  }

  /**
   * Get nested menu item by path
   */
  static async getMenuItemByPath(path: string): Promise<MenuItemData | null> {
    await new Promise(resolve => setTimeout(resolve, 200));

    for (const module of MENU_SEED_DATA) {
      for (const menu of module.menus) {
        if (menu.path === path) return menu;
        if (menu.children) {
          const found = menu.children.find(child => child.path === path);
          if (found) return found;
        }
      }
    }
    return null;
  }

  /**
   * Search menus by keyword
   */
  static async searchMenus(keyword: string, userRole: string = 'Super Admin'): Promise<MenuItemData[]> {
    await new Promise(resolve => setTimeout(resolve, 300));

    const results: MenuItemData[] = [];
    const lowerKeyword = keyword.toLowerCase();

    const allMenus = MENU_SEED_DATA
      .filter(m => !m.roles || m.roles.includes(userRole))
      .flatMap(m => m.menus);

    const searchInMenu = (menu: MenuItemData): MenuItemData[] => {
      const matches: MenuItemData[] = [];
      if (menu.label.toLowerCase().includes(lowerKeyword)) {
        matches.push(menu);
      }
      if (menu.children) {
        menu.children.forEach(child => {
          matches.push(...searchInMenu(child));
        });
      }
      return matches;
    };

    allMenus.forEach(menu => {
      results.push(...searchInMenu(menu));
    });

    return results;
  }
}
