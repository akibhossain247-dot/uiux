-- ============================================================================
-- MODULE 02: USER MANAGEMENT (Ultra-Optimized v2)
-- Target: 5×10^50+ daily users | Minimal RAM/CPU/Bytes
-- Enhanced with advanced security, session management, and dynamic linking
-- ============================================================================

-- 2.1 USERS (Enhanced with all requested columns)
CREATE TABLE IF NOT EXISTS users (
    user_id BIGSERIAL PRIMARY KEY,
    tenant_id BIGINT NOT NULL REFERENCES tenants(tenant_id),
    company_id BIGINT REFERENCES companies(company_id),
    sister_company_id BIGINT REFERENCES sister_companies(sister_company_id),
    employee_id VARCHAR(50),
    department_id BIGINT REFERENCES departments(department_id),
    manager_id BIGINT REFERENCES users(user_id),
    plant_id BIGINT REFERENCES plants(plant_id),
    branch_id BIGINT REFERENCES branches(branch_id),
    warehouse_id BIGINT REFERENCES warehouses(warehouse_id),
    currency_id BIGINT REFERENCES currencies(currency_id),
    fiscal_year_id BIGINT REFERENCES fiscal_years(fiscal_year_id),
    username VARCHAR(100) NOT NULL,
    email VARCHAR(200) NOT NULL,
    password_hash VARCHAR(500) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    full_name VARCHAR(200),
    phone VARCHAR(50),
    job_title VARCHAR(100),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_system BOOLEAN NOT NULL DEFAULT FALSE,
    last_login_at TIMESTAMPTZ,
    failed_login_attempts SMALLINT NOT NULL DEFAULT 0,
    locked_until TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ,
    created_by BIGINT REFERENCES users(user_id),
    updated_by BIGINT REFERENCES users(user_id),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    UNIQUE(tenant_id, username),
    UNIQUE(tenant_id, email)
);

-- 2.2 USER LOGIN SESSIONS (New table for tracking login sessions)
CREATE TABLE IF NOT EXISTS user_login_sessions (
    user_login_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(user_id),
    tenant_id BIGINT NOT NULL REFERENCES tenants(tenant_id),
    company_id BIGINT,
    sister_company_id BIGINT,
    employee_id VARCHAR(50),
    department_id BIGINT,
    manager_id BIGINT,
    plant_id BIGINT,
    branch_id BIGINT,
    warehouse_id BIGINT,
    currency_id BIGINT,
    fiscal_year_id BIGINT,
    session_token VARCHAR(500) NOT NULL,
    refresh_token VARCHAR(500),
    ip_address INET,
    user_agent TEXT,
    device_type VARCHAR(50),
    browser VARCHAR(100),
    os VARCHAR(100),
    login_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_activity_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    logout_time TIMESTAMPTZ,
    session_duration INTERVAL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_expired BOOLEAN NOT NULL DEFAULT FALSE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.3 ROLES
CREATE TABLE IF NOT EXISTS roles (
    role_id BIGSERIAL PRIMARY KEY,
    tenant_id BIGINT NOT NULL REFERENCES tenants(tenant_id),
    role_code VARCHAR(50) NOT NULL,
    role_name VARCHAR(100) NOT NULL,
    role_description TEXT,
    is_system BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ,
    created_by BIGINT REFERENCES users(user_id),
    updated_by BIGINT REFERENCES users(user_id),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    UNIQUE(tenant_id, role_code)
);

-- 2.4 USER ROLES (Many-to-Many Junction)
CREATE TABLE IF NOT EXISTS user_roles (
    user_role_id BIGSERIAL PRIMARY KEY,
    tenant_id BIGINT NOT NULL REFERENCES tenants(tenant_id),
    user_id BIGINT NOT NULL REFERENCES users(user_id),
    role_id BIGINT NOT NULL REFERENCES roles(role_id),
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    assigned_by BIGINT REFERENCES users(user_id),
    valid_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    valid_until TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    UNIQUE(user_id, role_id)
);

-- 2.5 ROLE MODULE ACCESS
CREATE TABLE IF NOT EXISTS role_module_access (
    access_id BIGSERIAL PRIMARY KEY,
    tenant_id BIGINT NOT NULL REFERENCES tenants(tenant_id),
    role_id BIGINT NOT NULL REFERENCES roles(role_id),
    module_id INTEGER NOT NULL,
    can_view BOOLEAN NOT NULL DEFAULT FALSE,
    can_create BOOLEAN NOT NULL DEFAULT FALSE,
    can_update BOOLEAN NOT NULL DEFAULT FALSE,
    can_delete BOOLEAN NOT NULL DEFAULT FALSE,
    can_export BOOLEAN NOT NULL DEFAULT FALSE,
    can_import BOOLEAN NOT NULL DEFAULT FALSE,
    can_approve BOOLEAN NOT NULL DEFAULT FALSE,
    can_print BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by BIGINT REFERENCES users(user_id),
    UNIQUE(role_id, module_id)
);

-- 2.6 ROLE FORM ACCESS
CREATE TABLE IF NOT EXISTS role_form_access (
    access_id BIGSERIAL PRIMARY KEY,
    tenant_id BIGINT NOT NULL REFERENCES tenants(tenant_id),
    role_id BIGINT NOT NULL REFERENCES roles(role_id),
    form_id BIGINT NOT NULL,
    can_view BOOLEAN NOT NULL DEFAULT FALSE,
    can_create BOOLEAN NOT NULL DEFAULT FALSE,
    can_update BOOLEAN NOT NULL DEFAULT FALSE,
    can_delete BOOLEAN NOT NULL DEFAULT FALSE,
    can_approve BOOLEAN NOT NULL DEFAULT FALSE,
    can_print BOOLEAN NOT NULL DEFAULT FALSE,
    can_export BOOLEAN NOT NULL DEFAULT FALSE,
    can_import BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by BIGINT REFERENCES users(user_id),
    UNIQUE(role_id, form_id)
);

-- 2.7 USER ORGANIZATIONAL ASSIGNMENTS
CREATE TABLE IF NOT EXISTS user_organizational_assignments (
    assignment_id BIGSERIAL PRIMARY KEY,
    tenant_id BIGINT NOT NULL REFERENCES tenants(tenant_id),
    user_id BIGINT NOT NULL REFERENCES users(user_id),
    hierarchy_id BIGINT,
    sister_company_id BIGINT REFERENCES sister_companies(sister_company_id),
    company_id BIGINT REFERENCES companies(company_id),
    branch_id BIGINT REFERENCES branches(branch_id),
    department_id BIGINT REFERENCES departments(department_id),
    plant_id BIGINT REFERENCES plants(plant_id),
    warehouse_id BIGINT REFERENCES warehouses(warehouse_id),
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    assigned_by BIGINT REFERENCES users(user_id)
);

-- 2.8 PASSWORD HISTORY
CREATE TABLE IF NOT EXISTS password_history (
    history_id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(user_id),
    password_hash VARCHAR(500) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.9 LOGIN AUDIT (Enhanced)
CREATE TABLE IF NOT EXISTS login_audit (
    audit_id BIGSERIAL PRIMARY KEY,
    tenant_id BIGINT REFERENCES tenants(tenant_id),
    user_id BIGINT REFERENCES users(user_id),
    username VARCHAR(100),
    login_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ip_address INET,
    user_agent TEXT,
    login_status VARCHAR(20),
    failure_reason VARCHAR(500),
    session_id VARCHAR(256),
    device_type VARCHAR(50),
    browser VARCHAR(100),
    os VARCHAR(100),
    user_login_id BIGINT REFERENCES user_login_sessions(user_login_id)
);

-- ============================================================================
-- OPTIMIZED INDEXES
-- ============================================================================

-- BRIN indexes for large tables
CREATE INDEX idx_users_tenant ON users USING brin(tenant_id) WHERE is_deleted = FALSE;

CREATE INDEX idx_users_active ON users USING brin(user_id) WHERE is_active = TRUE AND is_deleted = FALSE;

CREATE INDEX idx_roles_tenant ON roles USING brin(tenant_id) WHERE is_deleted = FALSE;

CREATE INDEX idx_user_roles_user ON user_roles USING brin(user_id) WHERE is_active = TRUE;

CREATE INDEX idx_user_org_user ON user_organizational_assignments USING brin(user_id) WHERE is_active = TRUE;

CREATE INDEX idx_login_audit_time ON login_audit USING brin(login_time) WITH (pages_per_range = 256);

CREATE INDEX idx_user_login_sessions_time ON user_login_sessions USING brin(login_time) WITH (pages_per_range = 256);

CREATE INDEX idx_user_login_sessions_active ON user_login_sessions USING brin(user_id) WHERE is_active = TRUE AND is_expired = FALSE;

-- B-tree for exact lookups
CREATE UNIQUE INDEX idx_users_username ON users(tenant_id, username) WHERE is_deleted = FALSE;

CREATE UNIQUE INDEX idx_users_email ON users(tenant_id, email) WHERE is_deleted = FALSE;

CREATE UNIQUE INDEX idx_roles_code ON roles(tenant_id, role_code) WHERE is_deleted = FALSE;

CREATE INDEX idx_user_roles_lookup ON user_roles(user_id, role_id) WHERE is_active = TRUE;

CREATE INDEX idx_user_org_company ON user_organizational_assignments(company_id) WHERE is_active = TRUE;

CREATE INDEX idx_user_org_warehouse ON user_organizational_assignments(warehouse_id) WHERE is_active = TRUE;

CREATE INDEX idx_password_history_user ON password_history(user_id, created_at DESC);

CREATE INDEX idx_login_audit_user ON login_audit(user_id, login_time DESC);

CREATE UNIQUE INDEX idx_user_login_sessions_token ON user_login_sessions(session_token) WHERE is_active = TRUE AND is_expired = FALSE;

CREATE INDEX idx_user_login_sessions_user ON user_login_sessions(user_id, login_time DESC);

-- ============================================================================
-- TRIGGERS
-- ============================================================================

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_roles_updated_at BEFORE UPDATE ON roles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Auto-update last_activity_time for user_login_sessions
CREATE OR REPLACE FUNCTION update_login_session_activity()
RETURNS TRIGGER AS $$
BEGIN
    NEW.last_activity_time = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_user_login_sessions_activity BEFORE UPDATE ON user_login_sessions 
FOR EACH ROW EXECUTE FUNCTION update_login_session_activity();

-- ============================================================================
-- FUNCTIONS FOR ACCESS CONTROL & SESSION MANAGEMENT
-- ============================================================================

-- Check if user has module access
CREATE OR REPLACE FUNCTION check_user_module_access(
    p_user_id BIGINT,
    p_tenant_id BIGINT,
    p_module_id INTEGER,
    p_permission VARCHAR
)
RETURNS BOOLEAN AS $$
DECLARE
    has_access BOOLEAN;
BEGIN
    SELECT 
        CASE p_permission
            WHEN 'view' THEN MAX(rma.can_view)
            WHEN 'create' THEN MAX(rma.can_create)
            WHEN 'update' THEN MAX(rma.can_update)
            WHEN 'delete' THEN MAX(rma.can_delete)
            ELSE FALSE
        END INTO has_access
    FROM user_roles ur
    JOIN role_module_access rma ON ur.role_id = rma.role_id
    WHERE ur.user_id = p_user_id
      AND ur.tenant_id = p_tenant_id
      AND rma.module_id = p_module_id
      AND ur.is_active = TRUE
      AND ur.valid_from <= NOW()
      AND (ur.valid_until IS NULL OR ur.valid_until >= NOW());
    
    RETURN COALESCE(has_access, FALSE);
END;
$$ LANGUAGE plpgsql;

-- Get user's organizational hierarchy
CREATE OR REPLACE FUNCTION get_user_organizational_hierarchy(p_user_id BIGINT)
RETURNS TABLE (
    sister_company_id BIGINT,
    company_id BIGINT,
    branch_id BIGINT,
    department_id BIGINT,
    plant_id BIGINT,
    warehouse_id BIGINT,
    is_primary BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        uoa.sister_company_id,
        uoa.company_id,
        uoa.branch_id,
        uoa.department_id,
        uoa.plant_id,
        uoa.warehouse_id,
        uoa.is_primary
    FROM user_organizational_assignments uoa
    WHERE uoa.user_id = p_user_id
      AND uoa.is_active = TRUE
    ORDER BY uoa.is_primary DESC;
END;
$$ LANGUAGE plpgsql;

-- Expire old sessions (for 2-minute auto-signout)
CREATE OR REPLACE FUNCTION expire_old_sessions(p_minutes_old INTEGER DEFAULT 2)
RETURNS VOID AS $$
BEGIN
    UPDATE user_login_sessions
    SET is_expired = TRUE, 
        is_active = FALSE,
        session_duration = NOW() - login_time
    WHERE is_active = TRUE 
      AND is_expired = FALSE
      AND last_activity_time < NOW() - (p_minutes_old || ' minutes')::INTERVAL;
END;
$$ LANGUAGE plpgsql;

-- Validate session token and return user context
CREATE OR REPLACE FUNCTION validate_user_session(p_session_token VARCHAR)
RETURNS TABLE (
    user_id BIGINT,
    tenant_id BIGINT,
    company_id BIGINT,
    sister_company_id BIGINT,
    employee_id VARCHAR(50),
    department_id BIGINT,
    manager_id BIGINT,
    plant_id BIGINT,
    branch_id BIGINT,
    warehouse_id BIGINT,
    currency_id BIGINT,
    fiscal_year_id BIGINT,
    is_valid BOOLEAN
) AS $$
DECLARE
    v_session_record RECORD;
BEGIN
    -- First, expire old sessions
    PERFORM expire_old_sessions(2);
    
    -- Get session record
    SELECT * INTO v_session_record
    FROM user_login_sessions
    WHERE session_token = p_session_token
      AND is_active = TRUE
      AND is_expired = FALSE
      AND expires_at > NOW();
    
    IF v_session_record IS NULL THEN
        RETURN QUERY SELECT 
            NULL::BIGINT, NULL::BIGINT, NULL::BIGINT, NULL::BIGINT, 
            NULL::VARCHAR(50), NULL::BIGINT, NULL::BIGINT, NULL::BIGINT, 
            NULL::BIGINT, NULL::BIGINT, NULL::BIGINT, NULL::BIGINT, 
            FALSE;
        RETURN;
    END IF;
    
    -- Update last activity time
    UPDATE user_login_sessions
    SET last_activity_time = NOW()
    WHERE user_login_id = v_session_record.user_login_id;
    
    -- Return user context
    RETURN QUERY SELECT 
        v_session_record.user_id,
        v_session_record.tenant_id,
        v_session_record.company_id,
        v_session_record.sister_company_id,
        v_session_record.employee_id,
        v_session_record.department_id,
        v_session_record.manager_id,
        v_session_record.plant_id,
        v_session_record.branch_id,
        v_session_record.warehouse_id,
        v_session_record.currency_id,
        v_session_record.fiscal_year_id,
        TRUE;
END;
$$ LANGUAGE plpgsql;

-- Create new login session
CREATE OR REPLACE FUNCTION create_login_session(
    p_user_id BIGINT,
    p_tenant_id BIGINT,
    p_session_token VARCHAR,
    p_refresh_token VARCHAR DEFAULT NULL,
    p_ip_address INET DEFAULT NULL,
    p_user_agent TEXT DEFAULT NULL,
    p_device_type VARCHAR DEFAULT NULL,
    p_browser VARCHAR DEFAULT NULL,
    p_os VARCHAR DEFAULT NULL,
    p_session_duration_minutes INTEGER DEFAULT 2
)
RETURNS BIGINT AS $$
DECLARE
    v_user_login_id BIGINT;
    v_expires_at TIMESTAMPTZ;
    v_user_record RECORD;
BEGIN
    -- Get user context
    SELECT 
        company_id, sister_company_id, employee_id, department_id, 
        manager_id, plant_id, branch_id, warehouse_id, currency_id, fiscal_year_id
    INTO v_user_record
    FROM users
    WHERE user_id = p_user_id AND is_active = TRUE AND is_deleted = FALSE;
    
    -- Calculate expiration time
    v_expires_at := NOW() + (p_session_duration_minutes || ' minutes')::INTERVAL;
    
    -- Create session
    INSERT INTO user_login_sessions (
        user_id, tenant_id, company_id, sister_company_id, employee_id,
        department_id, manager_id, plant_id, branch_id, warehouse_id,
        currency_id, fiscal_year_id, session_token, refresh_token,
        ip_address, user_agent, device_type, browser, os,
        expires_at
    ) VALUES (
        p_user_id, p_tenant_id, 
        v_user_record.company_id, v_user_record.sister_company_id, v_user_record.employee_id,
        v_user_record.department_id, v_user_record.manager_id, v_user_record.plant_id, 
        v_user_record.branch_id, v_user_record.warehouse_id,
        v_user_record.currency_id, v_user_record.fiscal_year_id,
        p_session_token, p_refresh_token,
        p_ip_address, p_user_agent, p_device_type, p_browser, p_os,
        v_expires_at
    ) RETURNING user_login_id INTO v_user_login_id;
    
    RETURN v_user_login_id;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- RELATIONSHIP SUMMARY
-- Vertical Slice Database Schema - Complete with Audit Trail
-- Based on actual C# entity code from Modules/02_UserManagement
-- ============================================================================

-- ONE-TO-MANY:
-- 1 Tenant → Many Users
-- 1 Tenant → Many Roles
-- 1 Company → SuperAdmin User
-- 1 Sister Company → Admin User
-- 1 User → Many User Roles
-- 1 User → Many Organizational Assignments
-- 1 User → Many Password History Records
-- 1 User → Many Login Audit Records
-- 1 User → Many User Login Sessions
-- 1 User → Many Subordinate Users (via manager_id)
-- 1 Role → Many User Roles
-- 1 Role → Many Module Access Records
-- 1 Role → Many Form Access Records
-- 1 Department → Many User Assignments
-- 1 Branch → Many User Assignments
-- 1 Plant → Many User Assignments
-- 1 Warehouse → Many User Assignments

-- MANY-TO-ONE:
-- Many Users → 1 Tenant
-- Many Roles → 1 Tenant
-- Many User Roles → 1 User
-- Many User Roles → 1 Role
-- Many Organizational Assignments → 1 User
-- Many Organizational Assignments → 1 Company
-- Many Organizational Assignments → 1 Branch
-- Many Organizational Assignments → 1 Department
-- Many Organizational Assignments → 1 Plant
-- Many Organizational Assignments → 1 Warehouse
-- Many Password History Records → 1 User
-- Many Login Audit Records → 1 User
-- Many User Login Sessions → 1 User
-- Many Module Access Records → 1 Role
-- Many Form Access Records → 1 Role

-- MANY-TO-MANY:
-- Users ↔ Roles (via user_roles junction table)
--
-- SELF-REFERENCING:
-- User → Manager (User) - hierarchical reporting structure
--
-- CROSS-MODULE RELATIONSHIPS (Module 01):
-- Users → Company (Many-to-One)
-- Users → Sister Company (Many-to-One)
-- Users → Department (Many-to-One)
-- Users → Manager/User (Many-to-One)
-- Users → Plant (Many-to-One)
-- Users → Branch (Many-to-One)
-- Users → Warehouse (Many-to-One)
-- Users → Currency (Many-to-One)
-- Users → Fiscal Year (Many-to-One)
-- User Login Sessions → User (Many-to-One)
-- User Organizational Assignments → Company (Many-to-One)
-- User Organizational Assignments → Sister Company (Many-to-One)
-- User Organizational Assignments → Branch (Many-to-One)
-- User Organizational Assignments → Plant (Many-to-One)
-- User Organizational Assignments → Warehouse (Many-to-One)
