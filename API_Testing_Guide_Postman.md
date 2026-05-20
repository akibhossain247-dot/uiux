# FullERP API - Complete Postman Testing Guide

**Base URL:** `http://localhost:5274`

---

## 📋 Environment Variables for Postman

Set these in Postman Environment:
- `baseUrl` = `http://localhost:5274`
- `accessToken` = (will be set after login)
- `tenantId` = `1`
- `companyId` = `1`

---

# MODULE 01: CORE MULTI-TENANCY

## 1. TENANTS

### 1.1 Create Tenant
**Method:** `POST`  
**URL:** `{{baseUrl}}/api/v1/tenants`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "tenantCode": "DEMO001",
  "tenantName": "Demo Corporation",
  "adminEmail": "admin@demo.com",
  "adminName": "Admin User",
  "adminPhone": "+65 9123 4567",
  "tenantType": "enterprise",
  "subscriptionPlan": "professional",
  "maxUsers": 100,
  "maxCompanies": 10,
  "maxStorageGB": 50,
  "aiEnabled": false,
  "aiModel": null,
  "aiQuotaMonthly": 1000,
  "blockchainEnabled": false,
  "complianceLevel": "standard",
  "supportEmail": "support@demo.com",
  "website": "https://demo.com",
  "countryCode": "SG"
}
```

---

### 1.2 Get All Tenants
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/tenants?page=1&pageSize=50&search=Demo`

---

### 1.3 Get Tenant by ID
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}`

---

### 1.4 Update Tenant
**Method:** `PUT`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "tenantName": "Demo Corporation Updated",
  "adminEmail": "admin.updated@demo.com",
  "adminName": "Updated Admin",
  "adminPhone": "+65 9234 5678",
  "subscriptionPlan": "enterprise",
  "maxUsers": 200,
  "maxCompanies": 20,
  "maxStorageGB": 100,
  "aiEnabled": true,
  "aiModel": "GPT-4",
  "aiQuotaMonthly": 5000,
  "blockchainEnabled": true,
  "complianceLevel": "advanced",
  "supportEmail": "support.updated@demo.com",
  "website": "https://updated.demo.com",
  "webhookUrl": "https://demo.com/webhook"
}
```

---

### 1.5 Delete Tenant
**Method:** `DELETE`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}`

---

## 2. COMPANIES

### 2.1 Create Company
**Method:** `POST`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/companies`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "companyCode": "COMP001",
  "companyName": "Demo Singapore Pte Ltd",
  "legalName": "Demo Singapore Private Limited",
  "tradingName": "Demo SG",
  "uen": "202612345A",
  "gstRegistrationNumber": "GST-123456789",
  "gstRegistered": true,
  "companyType": "Private Limited",
  "incorporationDate": "2026-01-01",
  "registeredAddress": "123 Orchard Road, Singapore 238858",
  "email": "info@demo.com",
  "phone": "+65 6123 4567",
  "website": "https://www.demo.com",
  "financialYearEndMonth": 12,
  "baseCurrencyCode": "SGD"
}
```

---

### 2.2 Get All Companies
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/companies?page=1&pageSize=50&search=Demo`

---

### 2.3 Get Company by ID
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/companies/{{companyId}}`

---

### 2.4 Update Company
**Method:** `PUT`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/companies/{{companyId}}`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "companyName": "Demo Singapore Updated",
  "legalName": "Demo Singapore Private Limited Updated",
  "tradingName": "Demo SG Updated",
  "gstRegistrationNumber": "GST-987654321",
  "gstRegistered": false,
  "registeredAddress": "456 Marina Bay, Singapore 018956",
  "email": "info.updated@demo.com",
  "phone": "+65 6234 5678",
  "website": "https://www.updated.demo.com",
  "isActive": true
}
```

---

### 2.5 Delete Company
**Method:** `DELETE`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/companies/{{companyId}}`

---

## 3. SISTER COMPANIES

### 3.1 Create Sister Company
**Method:** `POST`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/sistercompanies`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "sisterCompanyCode": "SIS001",
  "sisterCompanyName": "Demo Holdings Ltd",
  "companyId": {{companyId}},
  "legalName": "Demo Holdings Limited",
  "uen": "202698765B",
  "registrationDate": "2026-01-15",
  "countryCode": "SG",
  "ownershipPercentage": 100.00,
  "relationshipType": "Subsidiary"
}
```

---

### 3.2 Get All Sister Companies
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/sistercompanies?page=1&pageSize=50&search=Holdings`

---

### 3.3 Get Sister Company by ID
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/sistercompanies/1`

---

### 3.4 Update Sister Company
**Method:** `PUT`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/sistercompanies/1`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "sisterCompanyName": "Demo Holdings Updated",
  "companyId": {{companyId}},
  "legalName": "Demo Holdings Limited Updated",
  "uen": "202698765B",
  "ownershipPercentage": 75.00,
  "relationshipType": "Associate",
  "isActive": true
}
```

---

### 3.5 Delete Sister Company
**Method:** `DELETE`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/sistercompanies/1`

---

## 4. BRANCHES

### 4.1 Create Branch
**Method:** `POST`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/branches`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "branchCode": "BR001",
  "branchName": "Main Branch Singapore",
  "companyId": {{companyId}},
  "sisterCompanyId": null,
  "branchType": "Headquarters",
  "registrationNumber": "BR-2026-001",
  "addressLine1": "456 Marina Bay Street",
  "city": "Singapore",
  "postalCode": "018956",
  "countryCode": "SG",
  "phone": "+65 6345 6789",
  "email": "mainbranch@demo.com",
  "branchManagerId": null,
  "branchManagerName": "John Manager",
  "timezone": "Asia/Singapore"
}
```

---

### 4.2 Get All Branches
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/branches?page=1&pageSize=50&search=Main`

---

### 4.3 Get Branch by ID
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/branches/1`

---

### 4.4 Update Branch
**Method:** `PUT`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/branches/1`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "branchName": "Main Branch Updated",
  "sisterCompanyId": null,
  "branchType": "Regional Office",
  "registrationNumber": "BR-2026-001-UPDATED",
  "addressLine1": "789 Updated Street",
  "city": "Singapore",
  "postalCode": "019876",
  "countryCode": "SG",
  "phone": "+65 6456 7890",
  "email": "mainbranch.updated@demo.com",
  "branchManagerId": null,
  "branchManagerName": "Jane Manager",
  "isActive": true
}
```

---

### 4.5 Delete Branch
**Method:** `DELETE`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/branches/1`

---

## 5. DEPARTMENTS

### 5.1 Create Department
**Method:** `POST`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/departments`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "departmentCode": "DEPT001",
  "departmentName": "Finance Department",
  "parentDepartmentId": null,
  "departmentLevel": 1,
  "branchId": null,
  "companyId": {{companyId}},
  "departmentType": "Corporate",
  "costCenterCode": "CC-FIN-001",
  "departmentHeadId": null,
  "departmentHeadName": "Robert CFO",
  "email": "finance@demo.com",
  "annualBudget": 500000.00,
  "budgetCurrency": "SGD"
}
```

---

### 5.2 Get All Departments
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/departments?page=1&pageSize=50&search=Finance`

---

### 5.3 Get Department by ID
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/departments/1`

---

### 5.4 Get Department Hierarchy
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/departments/hierarchy?parentDepartmentId=null`

---

### 5.5 Update Department
**Method:** `PUT`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/departments/1`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "departmentName": "Finance & Accounting Department",
  "departmentType": "Corporate Finance",
  "departmentHeadId": null,
  "departmentHeadName": "Robert CFO Updated",
  "annualBudget": 750000.00,
  "isActive": true
}
```

---

### 5.6 Delete Department
**Method:** `DELETE`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/departments/1`

---

## 6. PLANTS

### 6.1 Create Plant
**Method:** `POST`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/plants`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "plantCode": "PLANT001",
  "plantName": "Manufacturing Plant A",
  "companyId": {{companyId}},
  "sisterCompanyId": null,
  "branchId": 1,
  "plantType": "Manufacturing",
  "addressLine1": "789 Industrial Park Road",
  "city": "Singapore",
  "postalCode": "628123",
  "countryCode": "SG",
  "phone": "+65 6567 8901",
  "email": "plantA@demo.com",
  "plantManagerId": null,
  "plantManagerName": "Mike Plant Manager",
  "productionCapacity": 10000.00,
  "capacityUOM": "Units/Day",
  "shiftPattern": "3 Shifts"
}
```

---

### 6.2 Get All Plants
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/plants?page=1&pageSize=50&search=Manufacturing`

---

### 6.3 Get Plant by ID
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/plants/1`

---

### 6.4 Update Plant
**Method:** `PUT`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/plants/1`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "plantName": "Manufacturing Plant A Updated",
  "sisterCompanyId": null,
  "plantType": "Advanced Manufacturing",
  "city": "Singapore",
  "postalCode": "628124",
  "phone": "+65 6678 9012",
  "email": "plantA.updated@demo.com",
  "plantManagerId": null,
  "plantManagerName": "Mike Manager Updated",
  "productionCapacity": 15000.00,
  "isActive": true
}
```

---

### 6.5 Delete Plant
**Method:** `DELETE`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/plants/1`

---

## 7. WAREHOUSES

### 7.1 Create Warehouse
**Method:** `POST`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/warehouses`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "warehouseCode": "WH001",
  "warehouseName": "Main Warehouse",
  "companyId": {{companyId}},
  "sisterCompanyId": null,
  "plantId": 1,
  "branchId": 1,
  "warehouseType": "Distribution Center",
  "addressLine1": "321 Logistics Avenue",
  "city": "Singapore",
  "postalCode": "629876",
  "countryCode": "SG",
  "phone": "+65 6678 9012",
  "email": "warehouse@demo.com",
  "warehouseManagerId": null,
  "warehouseManagerName": "Sarah Warehouse Manager",
  "totalAreaSQM": 5000.00,
  "storageCapacity": 10000.00,
  "isTemperatureControlled": false,
  "isAutomated": true,
  "hasRackingSystem": true
}
```

---

### 7.2 Get All Warehouses
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/warehouses?page=1&pageSize=50&search=Main`

---

### 7.3 Get Warehouse by ID
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/warehouses/1`

---

### 7.4 Update Warehouse
**Method:** `PUT`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/warehouses/1`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "warehouseName": "Main Warehouse Updated",
  "warehouseType": "Cold Storage",
  "addressLine1": "456 Updated Logistics",
  "city": "Singapore",
  "postalCode": "629877",
  "countryCode": "SG",
  "phone": "+65 6789 0123",
  "email": "warehouse.updated@demo.com",
  "warehouseManagerId": null,
  "warehouseManagerName": "Sarah Manager Updated",
  "totalAreaSQM": 7500.00,
  "storageCapacity": 15000.00,
  "isTemperatureControlled": true,
  "isAutomated": true,
  "hasRackingSystem": true,
  "isActive": true
}
```

---

### 7.5 Delete Warehouse
**Method:** `DELETE`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/warehouses/1`

---

## 8. CURRENCIES

### 8.1 Create Currency
**Method:** `POST`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/currencies`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "currencyCode": "SGD",
  "currencyName": "Singapore Dollar",
  "currencySymbol": "$",
  "exchangeRateToBase": 1.000000,
  "companyId": {{companyId}},
  "sisterCompanyId": null,
  "plantId": null,
  "branchId": null,
  "warehouseId": null,
  "isBaseCurrency": true
}
```

---

### 8.2 Get All Currencies
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/currencies?page=1&pageSize=50&search=Singapore`

---

### 8.3 Get Currency by ID
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/currencies/1`

---

### 8.4 Update Currency
**Method:** `PUT`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/currencies/1`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "currencyName": "Singapore Dollar Updated",
  "currencySymbol": "S$",
  "exchangeRateToBase": 1.350000,
  "lastRateUpdate": "2026-04-22T10:30:00Z",
  "isActive": true,
  "isBaseCurrency": true
}
```

---

### 8.5 Delete Currency
**Method:** `DELETE`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/currencies/1`

---

## 9. FISCAL YEARS

### 9.1 Create Fiscal Year
**Method:** `POST`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/fiscalyears`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "fiscalYearCode": "FY2026",
  "fiscalYearName": "Fiscal Year 2026",
  "startDate": "2026-01-01T00:00:00",
  "endDate": "2026-12-31T23:59:59",
  "yearNumber": 2026,
  "companyId": {{companyId}},
  "isCurrent": true
}
```

---

### 9.2 Get All Fiscal Years
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/fiscalyears?page=1&pageSize=50&search=2026`

---

### 9.3 Get Fiscal Year by ID
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/fiscalyears/1`

---

### 9.4 Update Fiscal Year
**Method:** `PUT`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/fiscalyears/1`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "fiscalYearName": "Fiscal Year 2026 Updated",
  "startDate": "2026-01-01T00:00:00",
  "endDate": "2026-12-31T23:59:59",
  "yearNumber": 2026,
  "isCurrent": true,
  "isClosed": false
}
```

---

### 9.5 Delete Fiscal Year
**Method:** `DELETE`  
**URL:** `{{baseUrl}}/api/v1/tenants/{{tenantId}}/fiscalyears/1`

---

# MODULE 02: USER MANAGEMENT

## 10. AUTHENTICATION

### 10.1 Login
**Method:** `POST`  
**URL:** `{{baseUrl}}/api/v1/auth/login`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "username": "admin",
  "password": "Admin@123",
  "tenantId": {{tenantId}}
}
```

**Postman Test Script** (auto-saves token):
```javascript
var jsonData = pm.response.json();
if (jsonData.accessToken) {
    pm.environment.set("accessToken", jsonData.accessToken);
}
```

---

### 10.2 Refresh Token
**Method:** `POST`  
**URL:** `{{baseUrl}}/api/v1/auth/refresh`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "refreshToken": "your-refresh-token-here"
}
```

---

### 10.3 Logout
**Method:** `POST`  
**URL:** `{{baseUrl}}/api/v1/auth/logout`  
**Headers:** 
- `Authorization: Bearer {{accessToken}}`

---

### 10.4 Check Session Status
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/auth/session-status`  
**Headers:** 
- `Authorization: Bearer {{accessToken}}`

---

## 11. USERS (General)

### 11.1 Create User
**Method:** `POST`  
**URL:** `{{baseUrl}}/api/v1/users/users/tenant/{{tenantId}}`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "username": "john.doe",
  "email": "john.doe@demo.com",
  "password": "User@12345",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+65 9111 2222",
  "employeeId": "EMP001",
  "jobTitle": "Software Engineer",
  "departmentId": 1,
  "managerId": null,
  "isActive": true,
  "isSystem": false
}
```

---

### 11.2 Get User by ID
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/users/users/1`

---

### 11.3 Get All Users by Tenant
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/users/users/tenant/{{tenantId}}?page=1&pageSize=100`

---

### 11.4 Update User
**Method:** `PUT`  
**URL:** `{{baseUrl}}/api/v1/users/users/1`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "firstName": "John Updated",
  "lastName": "Doe Updated",
  "phone": "+65 9222 3333",
  "employeeId": "EMP001",
  "jobTitle": "Senior Software Engineer",
  "departmentId": 1,
  "managerId": null,
  "isActive": true,
  "isSystem": false
}
```

---

### 11.5 Delete User
**Method:** `DELETE`  
**URL:** `{{baseUrl}}/api/v1/users/users/1`

---

## 12. ADMIN USERS

### 12.1 Create Admin User
**Method:** `POST`  
**URL:** `{{baseUrl}}/api/v1/users/admin/tenant/{{tenantId}}`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "username": "admin.user",
  "email": "admin.user@demo.com",
  "password": "Admin@12345",
  "firstName": "Admin",
  "lastName": "User",
  "phone": "+65 9333 4444",
  "employeeId": "ADM001",
  "jobTitle": "System Administrator",
  "departmentId": 1,
  "managerId": null,
  "isActive": true,
  "isSystem": false
}
```

---

### 12.2 Get Admin User by ID
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/users/admin/1`

---

### 12.3 Get All Admin Users
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/users/admin/tenant/{{tenantId}}`

---

### 12.4 Update Admin User
**Method:** `PUT`  
**URL:** `{{baseUrl}}/api/v1/users/admin/1`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "firstName": "Admin Updated",
  "lastName": "User Updated",
  "phone": "+65 9444 5555",
  "employeeId": "ADM001",
  "jobTitle": "Senior Administrator",
  "departmentId": 1,
  "managerId": null,
  "isActive": true,
  "isSystem": false
}
```

---

### 12.5 Update Admin User Status
**Method:** `PATCH`  
**URL:** `{{baseUrl}}/api/v1/users/admin/1/status?isActive=true`

---

### 12.6 Delete Admin User
**Method:** `DELETE`  
**URL:** `{{baseUrl}}/api/v1/users/admin/1`

---

## 13. SYSTEM USERS

### 13.1 Create System User
**Method:** `POST`  
**URL:** `{{baseUrl}}/api/v1/users/system/tenant/{{tenantId}}`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "username": "system.service",
  "email": "system@demo.com",
  "password": "System@12345",
  "firstName": "System",
  "lastName": "Service",
  "phone": "+65 9555 6666",
  "employeeId": "SYS001",
  "jobTitle": "System Service Account",
  "departmentId": null,
  "managerId": null,
  "isActive": true,
  "isSystem": true
}
```

---

### 13.2 Get System User by ID
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/users/system/1`

---

### 13.3 Get All System Users
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/users/system/tenant/{{tenantId}}`

---

### 13.4 Update System User
**Method:** `PUT`  
**URL:** `{{baseUrl}}/api/v1/users/system/1`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "firstName": "System Updated",
  "lastName": "Service Updated",
  "phone": "+65 9666 7777",
  "employeeId": "SYS001",
  "jobTitle": "Updated System Service",
  "departmentId": null,
  "managerId": null,
  "isActive": true,
  "isSystem": true
}
```

---

### 13.5 Update System User Status
**Method:** `PATCH`  
**URL:** `{{baseUrl}}/api/v1/users/system/1/status?isActive=true`

---

### 13.6 Delete System User
**Method:** `DELETE`  
**URL:** `{{baseUrl}}/api/v1/users/system/1`

---

## 14. ROLES

### 14.1 Create Role
**Method:** `POST`  
**URL:** `{{baseUrl}}/api/v1/users/roles/tenant/{{tenantId}}`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "roleCode": "SYSTEMADMIN",
  "roleName": "System Administrator",
  "roleDescription": "Full system access with all permissions",
  "isSystem": false,
  "isActive": true
}
```

---

### 14.2 Get Role by ID
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/users/roles/1`

---

### 14.3 Get All Roles by Tenant
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/users/roles/tenant/{{tenantId}}`

---

### 14.4 Update Role
**Method:** `PUT`  
**URL:** `{{baseUrl}}/api/v1/users/roles/1`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "roleName": "System Administrator Updated",
  "roleDescription": "Updated full system access",
  "isActive": true
}
```

---

### 14.5 Delete Role
**Method:** `DELETE`  
**URL:** `{{baseUrl}}/api/v1/users/roles/1`

---

## 15. ACCESS CONTROL

### 15.1 Assign Role to User
**Method:** `POST`  
**URL:** `{{baseUrl}}/api/v1/users/access/tenant/{{tenantId}}/user/1/role/1`

---

### 15.2 Remove Role from User
**Method:** `DELETE`  
**URL:** `{{baseUrl}}/api/v1/users/access/tenant/{{tenantId}}/user/1/role/1`

---

### 15.3 Get User Roles
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/users/access/tenant/{{tenantId}}/user/1/roles`

---

### 15.4 Set Role Module Access
**Method:** `POST`  
**URL:** `{{baseUrl}}/api/v1/users/access/tenant/{{tenantId}}/role/1/modules`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "moduleId": 1,
  "canView": true,
  "canCreate": true,
  "canUpdate": true,
  "canDelete": true,
  "canExport": true,
  "canImport": true,
  "canApprove": true,
  "canPrint": true
}
```

---

### 15.5 Get Role Module Access
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/users/access/tenant/{{tenantId}}/role/1/modules`

---

### 15.6 Set Role Form Access
**Method:** `POST`  
**URL:** `{{baseUrl}}/api/v1/users/access/tenant/{{tenantId}}/role/1/forms`  
**Headers:** `Content-Type: application/json`

**Body (JSON):**
```json
{
  "formId": 1,
  "canView": true,
  "canCreate": true,
  "canUpdate": true,
  "canDelete": true,
  "canApprove": true,
  "canPrint": true,
  "canExport": true,
  "canImport": true
}
```

---

### 15.7 Get Role Form Access
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/users/access/tenant/{{tenantId}}/role/1/forms`

---

# INFRASTRUCTURE

## 16. AUDIT LOGS

### 16.1 Get All Audit Logs
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/audit?page=1&pageSize=50&tenantId={{tenantId}}&action=I&tableName=departments`  
**Headers:** 
- `Authorization: Bearer {{accessToken}}`

---

### 16.2 Get Audit Log by ID
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/audit/1`  
**Headers:** 
- `Authorization: Bearer {{accessToken}}`

---

### 16.3 Get Audit Logs by Table
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/audit/table/departments?page=1&pageSize=50`  
**Headers:** 
- `Authorization: Bearer {{accessToken}}`

---

### 16.4 Get Audit Logs by User
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/audit/user/1?page=1&pageSize=50`  
**Headers:** 
- `Authorization: Bearer {{accessToken}}`

---

### 16.5 Get Audit Logs by Date Range
**Method:** `GET`  
**URL:** `{{baseUrl}}/api/v1/audit?startDate=2026-04-01&endDate=2026-04-30&page=1&pageSize=50`  
**Headers:** 
- `Authorization: Bearer {{accessToken}}`

---

# 📌 TESTING SEQUENCE (IMPORTANT!)

Follow this exact order to avoid foreign key constraint errors:

1. ✅ **1.1 Create Tenant** → Returns Tenant ID (use as `{{tenantId}}`)
2. ✅ **2.1 Create Company** → Returns Company ID (use as `{{companyId}}`)
3. ✅ **3.1 Create Sister Company** (Optional)
4. ✅ **4.1 Create Branch** → Uses `{{companyId}}`
5. ✅ **5.1 Create Department** → Uses `{{companyId}}`, `branchId: null` or `1`
6. ✅ **6.1 Create Plant** → Uses `{{companyId}}`, `branchId: 1`
7. ✅ **7.1 Create Warehouse** → Uses `{{companyId}}`, `plantId: 1`, `branchId: 1`
8. ✅ **8.1 Create Currency** → Uses `{{companyId}}`
9. ✅ **9.1 Create Fiscal Year** → Uses `{{companyId}}`
10. ✅ **11.1 Create User** → Uses `departmentId: 1`
11. ✅ **14.1 Create Role**
12. ✅ **15.1 Assign Role to User**
13. ✅ **10.1 Login** → Save `{{accessToken}}`
14. ✅ **Test authenticated endpoints**

---

# 🔑 Common Headers

For all POST/PUT requests:
```
Content-Type: application/json
```

For authenticated requests:
```
Authorization: Bearer {{accessToken}}
```

---

# 📊 Response Format

All responses follow this pattern:
```json
{
  "success": true,
  "data": { ... }
}
```

Error responses:
```json
{
  "success": false,
  "message": "Error description"
}
```

---

# 💡 Tips

1. **Always create Tenant first** before any other entity
2. **Company depends on Tenant**
3. **Branch depends on Company**
4. **Department depends on Company and optionally Branch**
5. **Plant depends on Company and optionally Branch**
6. **Warehouse depends on Company, Plant, and optionally Branch**
7. **User depends on Department**
8. **Use `null` for optional foreign keys if the referenced entity doesn't exist**
9. **Save IDs from responses to use in subsequent requests**
10. **Use Postman Environment variables to store IDs dynamically**
