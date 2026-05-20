# Module & Form Access Control API Guide

## Overview
This guide covers the Module and Form management system with role-based access control, including activate/deactivate functionality.

---

## Database Schema

Run this SQL file first: **`DatabaseSchema_Modules_Forms.sql`**

This creates:
- ✅ `modules` table - Menu categories (e.g., Finance, Inventory, HR)
- ✅ `forms` table - Menu items/pages within modules (e.g., Users, Roles, Reports)
- ✅ Helper functions for activate/deactivate operations
- ✅ Views for querying access details
- ✅ Sample data for 8 ERP modules

---

## API Endpoints

### 1️⃣ Module Management (ModulesController)

#### Get All Modules (Admin)
```http
GET /api/v1/menu/modules
Authorization: Bearer {token}
Role: Admin
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "moduleId": 1,
      "moduleCode": "MOD01",
      "moduleName": "Core Multi-Tenancy",
      "moduleIcon": "fa-building",
      "moduleColor": "#4A90E2",
      "apiBasePath": "/api/v1/core",
      "sortOrder": 1,
      "isVisible": true,
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

---

#### Get Module by ID
```http
GET /api/v1/menu/modules/{moduleId}
Authorization: Bearer {token}
Role: Admin
```

---

#### Create Module
```http
POST /api/v1/menu/modules
Authorization: Bearer {token}
Role: Admin
Content-Type: application/json

{
  "moduleCode": "MOD09",
  "moduleName": "Manufacturing",
  "moduleNameLocal": "Manufacturing",
  "moduleDescription": "Production planning and control",
  "moduleIcon": "fa-industry",
  "moduleColor": "#FF4500",
  "apiBasePath": "/api/v1/manufacturing",
  "sortOrder": 9,
  "isVisible": true,
  "isActive": true
}
```

---

#### Update Module
```http
PUT /api/v1/menu/modules/{moduleId}
Authorization: Bearer {token}
Role: Admin
Content-Type: application/json

{
  "moduleName": "Updated Name",
  "moduleIcon": "fa-new-icon",
  "sortOrder": 5,
  "isVisible": true,
  "isActive": true
}
```

---

#### Delete Module (Soft Delete)
```http
DELETE /api/v1/menu/modules/{moduleId}
Authorization: Bearer {token}
Role: Admin
```

---

#### Get Visible Modules (Public)
```http
GET /api/v1/menu/modules/visible/list
Authorization: Bearer {token}
```
Returns only active and visible modules for sidebar menu.

---

### 2️⃣ Form Management (FormsController)

#### Get All Forms (Admin)
```http
GET /api/v1/menu/forms
Authorization: Bearer {token}
Role: Admin
```

---

#### Get Forms by Module
```http
GET /api/v1/menu/forms/module/{moduleId}
Authorization: Bearer {token}
```

---

#### Get Form Hierarchy (Parent-Child Structure)
```http
GET /api/v1/menu/forms/module/{moduleId}/hierarchy
Authorization: Bearer {token}
```

**Response:** Returns hierarchical menu structure with parent and sub-forms.

---

#### Get Sub-Forms
```http
GET /api/v1/menu/forms/{parentFormId}/subforms
Authorization: Bearer {token}
```

---

#### Create Form
```http
POST /api/v1/menu/forms
Authorization: Bearer {token}
Role: Admin
Content-Type: application/json

{
  "moduleId": 2,
  "parentFormId": null,
  "formCode": "FRM_PAYROLL",
  "formName": "Payroll Management",
  "formNameLocal": "Payroll",
  "formDescription": "Employee payroll processing",
  "formRoute": "/payroll",
  "apiEndpoint": "/api/v1/hr/payroll",
  "formIcon": "fa-money-check-alt",
  "sortOrder": 5,
  "isVisible": true,
  "isActive": true,
  "requiresApproval": true
}
```

---

#### Update Form
```http
PUT /api/v1/menu/forms/{formId}
Authorization: Bearer {token}
Role: Admin
Content-Type: application/json

{
  "formName": "Updated Form Name",
  "formIcon": "fa-new-icon",
  "sortOrder": 10,
  "isVisible": true,
  "isActive": true,
  "requiresApproval": false
}
```

---

#### Delete Form (Soft Delete)
```http
DELETE /api/v1/menu/forms/{formId}
Authorization: Bearer {token}
Role: Admin
```

---

#### Get Visible Forms for Module
```http
GET /api/v1/menu/forms/module/{moduleId}/visible
Authorization: Bearer {token}
```

---

#### Get Forms Requiring Approval
```http
GET /api/v1/menu/forms/approval/required
Authorization: Bearer {token}
```

---

### 3️⃣ Role Module Access (AccessController)

#### 15.4 Set Role Module Access
```http
POST /api/v1/users/tenant/{tenantId}/role/{roleId}/modules
Content-Type: application/json

{
  "moduleId": 1,
  "canView": true,
  "canCreate": true,
  "canUpdate": true,
  "canDelete": false,
  "canExport": true,
  "canImport": false,
  "canApprove": false,
  "canPrint": true
}
```

**Response:**
```json
{
  "message": "Module access updated."
}
```

---

#### Get Role Module Access
```http
GET /api/v1/users/tenant/{tenantId}/role/{roleId}/modules
```

**Response:**
```json
[
  {
    "moduleId": 1,
    "canView": true,
    "canCreate": true,
    "canUpdate": true,
    "canDelete": false,
    "canExport": true,
    "canImport": false,
    "canApprove": false,
    "canPrint": true
  }
]
```

---

#### 15.5 Activate Role Module Access ✅
```http
PUT /api/v1/users/tenant/{tenantId}/role/{roleId}/modules/{moduleId}/activate
```

**Example:**
```http
PUT /api/v1/users/tenant/1/role/5/modules/3/activate
```

**Response:**
```json
{
  "message": "Module access activated successfully."
}
```

**Use Case:** Temporarily disabled a module for a role, now re-enabling it without deleting the permissions.

---

#### 15.6 Deactivate Role Module Access ❌
```http
PUT /api/v1/users/tenant/{tenantId}/role/{roleId}/modules/{moduleId}/deactivate
```

**Example:**
```http
PUT /api/v1/users/tenant/1/role/5/modules/3/deactivate
```

**Response:**
```json
{
  "message": "Module access deactivated successfully."
}
```

**Use Case:** Temporarily revoke access to a module while preserving the permission settings for future reactivation.

---

### 4️⃣ Role Form Access (AccessController)

#### 15.7 Set Role Form Access
```http
POST /api/v1/users/tenant/{tenantId}/role/{roleId}/forms
Content-Type: application/json

{
  "formId": 10,
  "canView": true,
  "canCreate": true,
  "canUpdate": false,
  "canDelete": false,
  "canApprove": true,
  "canPrint": true,
  "canExport": false,
  "canImport": false
}
```

**Response:**
```json
{
  "message": "Form access updated."
}
```

---

#### Get Role Form Access
```http
GET /api/v1/users/tenant/{tenantId}/role/{roleId}/forms
```

**Response:**
```json
[
  {
    "formId": 10,
    "canView": true,
    "canCreate": true,
    "canUpdate": false,
    "canDelete": false,
    "canApprove": true,
    "canPrint": true,
    "canExport": false,
    "canImport": false
  }
]
```

---

#### 15.8 Activate Role Form Access ✅
```http
PUT /api/v1/users/tenant/{tenantId}/role/{roleId}/forms/{formId}/activate
```

**Example:**
```http
PUT /api/v1/users/tenant/1/role/5/forms/10/activate
```

**Response:**
```json
{
  "message": "Form access activated successfully."
}
```

**Use Case:** Reactivate a specific form/page access for a role.

---

#### 15.9 Deactivate Role Form Access ❌
```http
PUT /api/v1/users/tenant/{tenantId}/role/{roleId}/forms/{formId}/deactivate
```

**Example:**
```http
PUT /api/v1/users/tenant/1/role/5/forms/10/deactivate
```

**Response:**
```json
{
  "message": "Form access deactivated successfully."
}
```

**Use Case:** Temporarily hide a form from users with this role without deleting the permission configuration.

---

## Database Helper Functions

The schema includes these PostgreSQL functions:

### Module Functions
```sql
-- Activate a module
SELECT activate_module(1);

-- Deactivate a module
SELECT deactivate_module(1);
```

### Form Functions
```sql
-- Activate a form
SELECT activate_form(10);

-- Deactivate a form
SELECT deactivate_form(10);
```

### Role Access Functions
```sql
-- Activate role module access
SELECT activate_role_module_access(1, 5, 3);

-- Deactivate role module access
SELECT deactivate_role_module_access(1, 5, 3);

-- Activate role form access
SELECT activate_role_form_access(1, 5, 10);

-- Deactivate role form access
SELECT deactivate_role_form_access(1, 5, 10);
```

---

## Useful Views

### View Active Modules with Form Count
```sql
SELECT * FROM v_active_modules_with_forms;
```

### View Role Module Access Details
```sql
SELECT * FROM v_role_module_access_details
WHERE role_id = 5 AND tenant_id = 1;
```

### View Role Form Access Details
```sql
SELECT * FROM v_role_form_access_details
WHERE role_id = 5 AND tenant_id = 1;
```

---

## Common Workflows

### Workflow 1: Grant Module Access to Role
```http
1. POST /api/v1/users/tenant/1/role/5/modules
   Body: { "moduleId": 3, "canView": true, "canCreate": true, ... }

2. POST /api/v1/users/tenant/1/role/5/forms
   Body: { "formId": 15, "canView": true, "canCreate": true, ... }
```

### Workflow 2: Temporarily Revoke Access
```http
1. PUT /api/v1/users/tenant/1/role/5/modules/3/deactivate
   (User loses access to module 3)

2. Later: PUT /api/v1/users/tenant/1/role/5/modules/3/activate
   (User regains access with all previous permissions intact)
```

### Workflow 3: Create Custom Module & Forms
```http
1. POST /api/v1/menu/modules
   Body: { "moduleCode": "MOD10", "moduleName": "Custom Module", ... }

2. POST /api/v1/menu/forms
   Body: { "moduleId": 10, "formCode": "FRM_CUSTOM1", ... }

3. POST /api/v1/users/tenant/1/role/5/modules
   Body: { "moduleId": 10, "canView": true, ... }
```

---

## Notes

✅ **Soft Deletes:** Modules and forms use `is_active` and `is_deleted` flags instead of hard deletes.

✅ **Cache Invalidation:** Activate/deactivate operations automatically clear relevant cache entries.

✅ **Hierarchical Forms:** Forms support parent-child relationships via `parent_form_id` for nested menus.

✅ **Approval Workflow:** Forms can be marked with `requires_approval = true` for audit compliance.

✅ **Multi-Tenancy:** All role access is scoped by `tenant_id` for data isolation.

✅ **Nullable assigned_by:** Role assignments can track who made the change (optional).

---

## Testing with Postman

1. Import endpoints into Postman
2. Set up JWT token in Authorization header
3. Use environment variables for `{tenantId}`, `{roleId}`, `{moduleId}`, `{formId}`
4. Test activate/deactivate workflows to verify access control

---

## Next Steps

- [ ] Implement proper JWT authentication to replace `currentUserId = null`
- [ ] Add audit logging for activate/deactivate operations
- [ ] Create bulk activate/deactivate endpoints
- [ ] Add role access templates for quick setup
- [ ] Implement access preview for admins before applying
