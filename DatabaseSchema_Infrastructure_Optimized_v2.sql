-- ============================================================================
-- INFRASTRUCTURE: UNIVERSAL AUDIT & DYNAMIC CROSS-MODULE LINKING (v2)
-- Ultra-Optimized for 5×10^50+ daily users | Minimal RAM/CPU/Bytes
-- Enhanced with advanced security, dynamic CRUD operations, and modern features
-- ============================================================================

-- ============================================================================
-- 1. UNIVERSAL AUDIT LOG (Partitioned + BRIN Indexes)
-- ============================================================================

CREATE TABLE IF NOT EXISTS audit_logs (
    audit_id BIGSERIAL,
    tenant_id BIGINT,
    user_id BIGINT,
    user_name VARCHAR(200) NOT NULL,
    action VARCHAR(1) NOT NULL,  -- I=Insert, U=Update, D=Delete, A=Activate, X=Inactivate
    table_name VARCHAR(100) NOT NULL,
    record_id VARCHAR(50),
    old_values JSONB,
    new_values JSONB,
    changed_columns TEXT,
    ip_address INET,
    user_agent TEXT,
    endpoint VARCHAR(500),
    http_method VARCHAR(3),
    status_code SMALLINT,
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    entity_name VARCHAR(200),
    module_name VARCHAR(100),
    session_id VARCHAR(256),
    user_login_id BIGINT,
    operation_duration_ms INTEGER,
    PRIMARY KEY (audit_id, created_at)
) PARTITION BY RANGE (created_at);

-- Monthly partitions (auto-create via function)
CREATE TABLE audit_logs_y2026m04 PARTITION OF audit_logs FOR VALUES FROM ('2026-04-01') TO ('2026-05-01');

CREATE TABLE audit_logs_y2026m05 PARTITION OF audit_logs FOR VALUES FROM ('2026-05-01') TO ('2026-06-01');

CREATE TABLE audit_logs_y2026m06 PARTITION OF audit_logs FOR VALUES FROM ('2026-06-01') TO ('2026-07-01');

CREATE TABLE audit_logs_y2026m07 PARTITION OF audit_logs FOR VALUES FROM ('2026-07-01') TO ('2026-08-01');

CREATE TABLE audit_logs_y2026m08 PARTITION OF audit_logs FOR VALUES FROM ('2026-08-01') TO ('2026-09-01');

CREATE TABLE audit_logs_y2026m09 PARTITION OF audit_logs FOR VALUES FROM ('2026-09-01') TO ('2026-10-01');

CREATE TABLE audit_logs_y2026m10 PARTITION OF audit_logs FOR VALUES FROM ('2026-10-01') TO ('2026-11-01');

CREATE TABLE audit_logs_y2026m11 PARTITION OF audit_logs FOR VALUES FROM ('2026-11-01') TO ('2026-12-01');

CREATE TABLE audit_logs_y2026m12 PARTITION OF audit_logs FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');

-- BRIN indexes (10x smaller than B-tree)
CREATE INDEX idx_audit_logs_tenant ON audit_logs USING brin(tenant_id) WITH (pages_per_range = 256);

CREATE INDEX idx_audit_logs_user ON audit_logs USING brin(user_id) WITH (pages_per_range = 256);

CREATE INDEX idx_audit_logs_table ON audit_logs USING brin(table_name) WITH (pages_per_range = 128);

CREATE INDEX idx_audit_logs_time ON audit_logs USING brin(created_at) WITH (pages_per_range = 256);

CREATE INDEX idx_audit_logs_session ON audit_logs USING brin(session_id) WITH (pages_per_range = 256);

-- B-tree for exact lookups
CREATE INDEX idx_audit_logs_record ON audit_logs(table_name, record_id);

CREATE INDEX idx_audit_logs_action ON audit_logs(action, created_at DESC);

-- ============================================================================
-- 2. MASTER LINKING TABLE (Links ALL 60 modules to Module 01)
-- ============================================================================

CREATE TABLE IF NOT EXISTS entity_hierarchical_context (
    context_id BIGSERIAL PRIMARY KEY,
    tenant_id BIGINT NOT NULL,
    
    -- Module identification
    module_code CHAR(2) NOT NULL,        -- 01, 02, 04, 07, 10, etc.
    table_name VARCHAR(100) NOT NULL,
    record_id BIGINT NOT NULL,
    
    -- Link to Module 01 hierarchy (all optional)
    sister_company_id BIGINT,
    company_id BIGINT,
    branch_id BIGINT,
    department_id BIGINT,
    plant_id BIGINT,
    warehouse_id BIGINT,
    
    -- Materialized path for fast queries
    hierarchy_path VARCHAR(500) NOT NULL,
    hierarchy_level SMALLINT NOT NULL DEFAULT 1,
    
    -- Status tracking
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    
    -- Display
    entity_display_name VARCHAR(500) NOT NULL,
    
    -- Audit
    created_by BIGINT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by BIGINT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    UNIQUE(module_code, table_name, record_id)
);

-- BRIN indexes for massive scale
CREATE INDEX idx_ehc_tenant ON entity_hierarchical_context USING brin(tenant_id) WITH (pages_per_range = 128);

CREATE INDEX idx_ehc_company ON entity_hierarchical_context USING brin(company_id) WITH (pages_per_range = 128);

CREATE INDEX idx_ehc_branch ON entity_hierarchical_context USING brin(branch_id) WITH (pages_per_range = 128);

CREATE INDEX idx_ehc_warehouse ON entity_hierarchical_context USING brin(warehouse_id) WITH (pages_per_range = 128);

-- B-tree for exact lookups
CREATE INDEX idx_ehc_module_table ON entity_hierarchical_context(module_code, table_name);

CREATE INDEX idx_ehc_record ON entity_hierarchical_context(module_code, table_name, record_id);

CREATE INDEX idx_ehc_active ON entity_hierarchical_context(is_active, is_deleted) WHERE is_active = TRUE AND is_deleted = FALSE;

-- ============================================================================
-- 3. ENTITY RELATIONSHIPS (Generic Many-to-Many for any entities)
-- ============================================================================

CREATE TABLE IF NOT EXISTS entity_relationships (
    relationship_id BIGSERIAL PRIMARY KEY,
    tenant_id BIGINT NOT NULL,
    
    -- Source entity
    source_entity_type VARCHAR(100) NOT NULL,
    source_entity_id BIGINT NOT NULL,
    
    -- Target entity
    target_entity_type VARCHAR(100) NOT NULL,
    target_entity_id BIGINT NOT NULL,
    
    -- Relationship type (1 char = 1 byte)
    relationship_type CHAR(1) NOT NULL,  -- P=Parent, C=Child, R=Related, D=Dependency, O=Owns
    
    -- Optional metadata
    relationship_data JSONB,
    
    -- Status tracking
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    
    -- Audit
    created_by BIGINT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by BIGINT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    UNIQUE(source_entity_type, source_entity_id, target_entity_type, target_entity_id, relationship_type)
);

-- BRIN indexes
CREATE INDEX idx_entity_rel_source ON entity_relationships USING brin(source_entity_type) WITH (pages_per_range = 128);

CREATE INDEX idx_entity_rel_target ON entity_relationships USING brin(target_entity_type) WITH (pages_per_range = 128);

-- Partial index for active relationships only
CREATE INDEX idx_entity_rel_active ON entity_relationships(source_entity_type, source_entity_id, target_entity_type, target_entity_id)
WHERE is_deleted = FALSE AND is_active = TRUE;

-- ============================================================================
-- 4. SECURITY & SESSION MANAGEMENT TABLES
-- ============================================================================

-- 4.1 JWT BLACKLIST (For token revocation)
CREATE TABLE IF NOT EXISTS jwt_blacklist (
    blacklist_id BIGSERIAL PRIMARY KEY,
    tenant_id BIGINT NOT NULL,
    token_hash VARCHAR(256) NOT NULL,
    user_id BIGINT,
    expires_at TIMESTAMPTZ NOT NULL,
    blacklisted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reason VARCHAR(100),  -- LOGOUT, SECURITY, EXPIRED, ADMIN_REVOKE
    UNIQUE(token_hash)
);

-- BRIN index for large scale
CREATE INDEX idx_jwt_blacklist_tenant ON jwt_blacklist USING brin(tenant_id) WITH (pages_per_range = 128);
CREATE INDEX idx_jwt_blacklist_expires ON jwt_blacklist USING brin(expires_at) WITH (pages_per_range = 256);

-- 4.2 SECURITY EVENTS (Track security-related activities)
CREATE TABLE IF NOT EXISTS security_events (
    event_id BIGSERIAL,
    tenant_id BIGINT NOT NULL,
    user_id BIGINT,
    event_type VARCHAR(50) NOT NULL,  -- LOGIN_FAILED, LOGIN_SUCCESS, PASSWORD_CHANGE, TOKEN_REFRESH, SESSION_EXPIRED, SUSPICIOUS_ACTIVITY
    severity VARCHAR(20) NOT NULL,    -- LOW, MEDIUM, HIGH, CRITICAL
    ip_address INET,
    user_agent TEXT,
    event_data JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (event_id, created_at)
) PARTITION BY RANGE (created_at);

-- Monthly partitions
CREATE TABLE security_events_y2026m04 PARTITION OF security_events FOR VALUES FROM ('2026-04-01') TO ('2026-05-01');

CREATE TABLE security_events_y2026m05 PARTITION OF security_events FOR VALUES FROM ('2026-05-01') TO ('2026-06-01');

-- BRIN indexes
CREATE INDEX idx_security_events_tenant ON security_events USING brin(tenant_id) WITH (pages_per_range = 128);

CREATE INDEX idx_security_events_time ON security_events USING brin(created_at) WITH (pages_per_range = 256);

CREATE INDEX idx_security_events_type ON security_events(event_type, created_at DESC);

-- 4.3 RATE LIMITING TRACKING
CREATE TABLE IF NOT EXISTS rate_limit_tracking (
    tracking_id BIGSERIAL PRIMARY KEY,
    tenant_id BIGINT,
    user_id BIGINT,
    ip_address INET NOT NULL,
    endpoint VARCHAR(500) NOT NULL,
    request_count INTEGER NOT NULL DEFAULT 1,
    window_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    window_end TIMESTAMPTZ NOT NULL,
    is_blocked BOOLEAN NOT NULL DEFAULT FALSE
);

-- Index for rate limiting checks
CREATE INDEX idx_rate_limit_ip_endpoint ON rate_limit_tracking(ip_address, endpoint, window_start);

CREATE INDEX idx_rate_limit_user ON rate_limit_tracking(user_id, window_start) WHERE user_id IS NOT NULL;

-- ============================================================================
-- 5. FUNCTIONS FOR DYNAMIC LINKING (Simple to use)
-- ============================================================================

-- Function 1: Link ANY record to hierarchy (call after INSERT)
CREATE OR REPLACE FUNCTION link_to_hierarchy(
    p_tenant_id BIGINT,
    p_module_code CHAR(2),
    p_table_name VARCHAR,
    p_record_id BIGINT,
    p_entity_display_name VARCHAR,
    p_company_id BIGINT DEFAULT NULL,
    p_branch_id BIGINT DEFAULT NULL,
    p_plant_id BIGINT DEFAULT NULL,
    p_warehouse_id BIGINT DEFAULT NULL,
    p_department_id BIGINT DEFAULT NULL,
    p_created_by BIGINT DEFAULT NULL
)
RETURNS BIGINT AS $$
DECLARE
    v_context_id BIGINT;
    v_hierarchy_path VARCHAR(500);
BEGIN
    -- Build path: "Company > Branch > Warehouse"
    SELECT CONCAT(
        COALESCE(c.company_name, ''),
        CASE WHEN c.company_name IS NOT NULL AND b.branch_name IS NOT NULL THEN ' > ' ELSE '' END,
        COALESCE(b.branch_name, ''),
        CASE WHEN b.branch_name IS NOT NULL AND w.warehouse_name IS NOT NULL THEN ' > ' ELSE '' END,
        COALESCE(w.warehouse_name, '')
    ) INTO v_hierarchy_path
    FROM 
        (SELECT p_company_id as id) ci
        LEFT JOIN companies c ON ci.id = c.company_id,
        (SELECT p_branch_id as id) bi
        LEFT JOIN branches b ON bi.id = b.branch_id,
        (SELECT p_warehouse_id as id) wi
        LEFT JOIN warehouses w ON wi.id = w.warehouse_id;
    
    -- Insert link
    INSERT INTO entity_hierarchical_context (
        tenant_id, module_code, table_name, record_id,
        company_id, branch_id, plant_id, warehouse_id, department_id,
        hierarchy_path, hierarchy_level, entity_display_name, created_by, updated_by
    ) VALUES (
        p_tenant_id, p_module_code, p_table_name, p_record_id,
        p_company_id, p_branch_id, p_plant_id, p_warehouse_id, p_department_id,
        v_hierarchy_path,
        CASE 
            WHEN p_company_id IS NOT NULL THEN 1
            WHEN p_branch_id IS NOT NULL THEN 2
            WHEN p_plant_id IS NOT NULL THEN 3
            WHEN p_warehouse_id IS NOT NULL THEN 4
            ELSE 1
        END,
        p_entity_display_name, p_created_by, p_created_by
    ) RETURNING context_id INTO v_context_id;
    
    RETURN v_context_id;
END;
$$ LANGUAGE plpgsql;

-- Function 2: Create relationship between ANY two records
CREATE OR REPLACE FUNCTION link_entities(
    p_tenant_id BIGINT,
    p_source_type VARCHAR,
    p_source_id BIGINT,
    p_target_type VARCHAR,
    p_target_id BIGINT,
    p_link_type CHAR,  -- P=Parent, C=Child, R=Related, D=Dependency, O=Owns
    p_link_data JSONB DEFAULT NULL,
    p_created_by BIGINT DEFAULT NULL
)
RETURNS BIGINT AS $$
DECLARE
    v_relationship_id BIGINT;
BEGIN
    INSERT INTO entity_relationships (
        tenant_id, source_entity_type, source_entity_id,
        target_entity_type, target_entity_id,
        relationship_type, relationship_data, created_by, updated_by
    ) VALUES (
        p_tenant_id, p_source_type, p_source_id,
        p_target_type, p_target_id,
        p_link_type, p_link_data, p_created_by, p_created_by
    ) RETURNING relationship_id INTO v_relationship_id;
    
    RETURN v_relationship_id;
END;
$$ LANGUAGE plpgsql;

-- Function 3: Get all records for a company (across ALL modules)
CREATE OR REPLACE FUNCTION get_company_records(p_company_id BIGINT)
RETURNS TABLE (
    module_code CHAR(2),
    table_name VARCHAR,
    record_id BIGINT,
    entity_display_name VARCHAR,
    created_at TIMESTAMPTZ
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ehc.module_code,
        ehc.table_name,
        ehc.record_id,
        ehc.entity_display_name,
        ehc.created_at
    FROM entity_hierarchical_context ehc
    WHERE ehc.company_id = p_company_id
      AND ehc.is_active = TRUE
      AND ehc.is_deleted = FALSE
    ORDER BY ehc.module_code, ehc.created_at DESC;
END;
$$ LANGUAGE plpgsql;

-- Function 4: Get all related records
CREATE OR REPLACE FUNCTION get_related_records(
    p_entity_type VARCHAR,
    p_entity_id BIGINT
)
RETURNS TABLE (
    relationship_type CHAR,
    target_type VARCHAR,
    target_id BIGINT,
    link_data JSONB
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        er.relationship_type,
        er.target_entity_type,
        er.target_entity_id,
        er.relationship_data
    FROM entity_relationships er
    WHERE er.source_entity_type = p_entity_type
      AND er.source_entity_id = p_entity_id
      AND er.is_deleted = FALSE
      AND er.is_active = TRUE;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 6. ADVANCED SECURITY FUNCTIONS
-- ============================================================================

-- Check if token is blacklisted
CREATE OR REPLACE FUNCTION is_token_blacklisted(p_token_hash VARCHAR)
RETURNS BOOLEAN AS $$
DECLARE
    is_blacklisted BOOLEAN;
BEGIN
    SELECT EXISTS(
        SELECT 1 FROM jwt_blacklist 
        WHERE token_hash = p_token_hash 
        AND expires_at > NOW()
    ) INTO is_blacklisted;
    
    RETURN is_blacklisted;
END;
$$ LANGUAGE plpgsql;

-- Blacklist a token (for logout/security)
CREATE OR REPLACE FUNCTION blacklist_token(
    p_tenant_id BIGINT,
    p_token_hash VARCHAR,
    p_expires_at TIMESTAMPTZ,
    p_user_id BIGINT DEFAULT NULL,
    p_reason VARCHAR DEFAULT 'LOGOUT'
)
RETURNS BIGINT AS $$
DECLARE
    v_blacklist_id BIGINT;
BEGIN
    INSERT INTO jwt_blacklist (tenant_id, token_hash, user_id, expires_at, reason)
    VALUES (p_tenant_id, p_token_hash, p_user_id, p_expires_at, p_reason)
    RETURNING blacklist_id INTO v_blacklist_id;
    
    RETURN v_blacklist_id;
END;
$$ LANGUAGE plpgsql;

-- Log security event
CREATE OR REPLACE FUNCTION log_security_event(
    p_tenant_id BIGINT,
    p_event_type VARCHAR,
    p_severity VARCHAR,
    p_user_id BIGINT DEFAULT NULL,
    p_ip_address INET DEFAULT NULL,
    p_user_agent TEXT DEFAULT NULL,
    p_event_data JSONB DEFAULT NULL
)
RETURNS BIGINT AS $$
DECLARE
    v_event_id BIGINT;
BEGIN
    INSERT INTO security_events (tenant_id, user_id, event_type, severity, ip_address, user_agent, event_data)
    VALUES (p_tenant_id, p_user_id, p_event_type, p_severity, p_ip_address, p_user_agent, p_event_data)
    RETURNING event_id INTO v_event_id;
    
    RETURN v_event_id;
END;
$$ LANGUAGE plpgsql;

-- Check rate limit for endpoint
CREATE OR REPLACE FUNCTION check_rate_limit(
    p_ip_address INET,
    p_endpoint VARCHAR,
    p_user_id BIGINT DEFAULT NULL,
    p_max_requests INTEGER DEFAULT 100,
    p_window_minutes INTEGER DEFAULT 1
)
RETURNS TABLE (
    is_allowed BOOLEAN,
    current_count INTEGER,
    window_end TIMESTAMPTZ
) AS $$
DECLARE
    v_window_end TIMESTAMPTZ;
    v_current_count INTEGER;
BEGIN
    v_window_end := NOW() + (p_window_minutes || ' minutes')::INTERVAL;
    
    -- Get current count in window
    SELECT COALESCE(SUM(request_count), 0) INTO v_current_count
    FROM rate_limit_tracking
    WHERE ip_address = p_ip_address
      AND endpoint = p_endpoint
      AND window_end > NOW();
    
    -- Check if limit exceeded
    IF v_current_count >= p_max_requests THEN
        RETURN QUERY SELECT FALSE, v_current_count, v_window_end;
    ELSE
        -- Update tracking
        INSERT INTO rate_limit_tracking (ip_address, endpoint, user_id, request_count, window_end)
        VALUES (p_ip_address, p_endpoint, p_user_id, 1, v_window_end)
        ON CONFLICT (ip_address, endpoint, window_start)
        DO UPDATE SET request_count = rate_limit_tracking.request_count + 1;
        
        RETURN QUERY SELECT TRUE, v_current_count + 1, v_window_end;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 7. AUTOMATION FUNCTIONS
-- ============================================================================

-- Auto-create audit partition
CREATE OR REPLACE FUNCTION create_audit_partition(
    p_year INTEGER,
    p_month INTEGER
)
RETURNS VOID AS $$
DECLARE
    v_table_name TEXT;
    v_start_date DATE;
    v_end_date DATE;
BEGIN
    v_table_name := 'audit_logs_y' || p_year || 'm' || lpad(p_month::text, 2, '0');
    v_start_date := make_date(p_year, p_month, 1);
    v_end_date := v_start_date + INTERVAL '1 month';
    
    EXECUTE format(
        'CREATE TABLE IF NOT EXISTS %I PARTITION OF audit_logs FOR VALUES FROM (%L) TO (%L)',
        v_table_name, v_start_date, v_end_date
    );
END;
$$ LANGUAGE plpgsql;

-- Auto-create security events partition
CREATE OR REPLACE FUNCTION create_security_partition(
    p_year INTEGER,
    p_month INTEGER
)
RETURNS VOID AS $$
DECLARE
    v_table_name TEXT;
    v_start_date DATE;
    v_end_date DATE;
BEGIN
    v_table_name := 'security_events_y' || p_year || 'm' || lpad(p_month::text, 2, '0');
    v_start_date := make_date(p_year, p_month, 1);
    v_end_date := v_start_date + INTERVAL '1 month';
    
    EXECUTE format(
        'CREATE TABLE IF NOT EXISTS %I PARTITION OF security_events FOR VALUES FROM (%L) TO (%L)',
        v_table_name, v_start_date, v_end_date
    );
END;
$$ LANGUAGE plpgsql;

-- Cleanup expired tokens and sessions
CREATE OR REPLACE FUNCTION cleanup_expired_data()
RETURNS VOID AS $$
BEGIN
    -- Remove expired blacklist entries
    DELETE FROM jwt_blacklist WHERE expires_at < NOW() - INTERVAL '1 day';
    
    -- Remove old rate limit tracking
    DELETE FROM rate_limit_tracking WHERE window_end < NOW() - INTERVAL '1 hour';
    
    -- Update entity hierarchical context for deleted records
    UPDATE entity_hierarchical_context 
    SET is_active = FALSE 
    WHERE is_deleted = TRUE AND is_active = TRUE;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- RELATIONSHIP SUMMARY
-- Vertical Slice Database Schema - Complete with Audit Trail
-- Based on actual C# entity code from Infrastructure folder
-- ============================================================================

-- AUDIT LOGS:
-- ONE-TO-MANY:
-- 1 Audit Log → Many Audit Log Columns (if tracking column-level)
-- 1 User → Many Audit Logs (all actions by user)
-- 1 Tenant → Many Audit Logs (all actions in tenant)
-- 1 User Login Session → Many Audit Logs
--
-- MANY-TO-ONE:
-- Many Audit Logs → 1 User
-- Many Audit Logs → 1 Tenant
-- Many Audit Logs → 1 User Login Session

-- ENTITY HIERARCHICAL CONTEXT (MASTER LINKING TABLE):
-- ONE-TO-MANY:
-- 1 Company → Many Entities (across ALL 60 modules)
-- 1 Branch → Many Entities (across ALL 60 modules)
-- 1 Plant → Many Entities (across ALL 60 modules)
-- 1 Warehouse → Many Entities (across ALL 60 modules)
--
-- MANY-TO-ONE:
-- Many Invoices → 1 Company (Module 04)
-- Many Employees → 1 Department (Module 06)
-- Many Products → 1 Warehouse (Module 07)
-- Many Sales Orders → 1 Branch (Module 10)
-- ANY Module Record → 1 Company/Branch/Plant/Warehouse

-- ENTITY RELATIONSHIPS (GENERIC MANY-TO-MANY):
-- MANY-TO-MANY:
-- Sales Order ↔ Customer
-- Production Order ↔ Raw Materials
-- Invoice ↔ Purchase Orders
-- ANY Entity ↔ ANY Entity
--
-- ONE-TO-ONE:
-- Sales Order → Customer
--
-- ONE-TO-MANY:
-- Production Order → Many Raw Materials
--
-- MANY-TO-ONE:
-- Many Raw Materials → 1 Production Order

-- SECURITY TABLES:
-- ONE-TO-MANY:
-- 1 User → Many Security Events
-- 1 User → Many Blacklisted Tokens
-- 1 IP Address → Many Rate Limit Records
--
-- MANY-TO-ONE:
-- Many Security Events → 1 User
-- Many Blacklisted Tokens → 1 User
-- Many Rate Limit Records → 1 IP Address
