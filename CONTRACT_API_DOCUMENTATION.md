# Contract API Documentation

## Overview

The Contract API allows you to manage contracts with support for multiple commodities per contract. Each contract can have multiple commodity details with their own pricing, quantities, and quality/rebate schedules.

**Contract Number Format:** `TSCONT{YEAR}{COMPANY_ID}{SEQUENCE}`

- Example for Company 1: `TSCONT202610001`, `TSCONT202610002`
- Example for Company 2: `TSCONT202620001`, `TSCONT202620002`
- Each company has independent sequential numbering starting from 0001
- Uses atomic counter to prevent race conditions

## Role-Based Access Control (RBAC)

### Dual-Layer Permission System

**Layer 1: Company-Level Role** (determines which companies can access the contract)

- `broker` - Broker company creating contract between seller and buyer
- `seller` - Seller company creating direct contract with buyer
- `buyer` - Buyer company creating direct contract with seller

**Layer 2: User-Level Role** (determines what actions user can perform)

- `admin` / `administrator` - Full permissions
- `user` - Limited operational permissions
- `viewer` - Read-only access

### Contract Visibility Rules

1. **Broker-created contract**: Visible to broker company + seller company + buyer company
2. **Seller-created contract**: Visible to seller company + buyer company (no broker)
3. **Buyer-created contract**: Visible to buyer company + seller company (no broker)

### Permission Matrix

| Action           | Company Access Required                   | User Role Required       |
| ---------------- | ----------------------------------------- | ------------------------ |
| View Contract    | Creator, Broker, Seller, or Buyer company | Any role                 |
| Amend Contract   | Creator company OR Broker company         | Admin/Administrator      |
| Cancel Contract  | Creator company OR Broker company         | Admin                    |
| Create Invoice   | Seller company ONLY                       | Admin/Administrator/User |
| Create Loading   | Seller company ONLY                       | Admin/Administrator/User |
| Create Unloading | Buyer company ONLY                        | Admin/Administrator/User |

### Auto-Detection of Creator Role

When creating a contract, the system automatically detects the creator's role:

- If user's company = seller's company → `created_by_role = 'seller'`
- If user's company = buyer's company → `created_by_role = 'buyer'`
- If user's company ≠ seller or buyer → `created_by_role = 'broker'`

### How Multi-Company Visibility Works

Contracts are stored once in the database but visible to multiple companies through smart querying:

**Database Fields Used:**

- `company_id` - Creator's company
- `created_by_role` - Auto-detected role (broker/seller/buyer)
- `broker_company_id` - Broker's company (if broker created contract)
- `seller_id` → Entity → `company_id` (seller's company)
- `buyer_id` → Entity → `company_id` (buyer's company)

**Query Filter Logic:**
All GET endpoints automatically filter contracts where user's company matches:

- Creator company (`company_id`), OR
- Seller's company (`seller.company_id`), OR
- Buyer's company (`buyer.company_id`), OR
- Broker's company (`broker_company_id`)

**Example:**

- Broker (Company 1) creates contract for Seller (Company 2) and Buyer (Company 3)
- Contract stored with: `company_id=1`, `broker_company_id=1`, `created_by_role='broker'`
- All three companies (1, 2, 3) can view the same contract
- No data duplication - single source of truth

## Base URL

```
/api/contract
```

## Authentication

All endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

---

## Endpoints

### 1. Create Contract

Create a new contract with one or more commodity details.

**Endpoint:** `POST /api/contract/createcontract`

**Roles:** admin, manager, poweruser

**Request Body:**

```json
{
  "broker_for": "seller",
  "transportation_by": "sea",
  "seller_id": 5,
  "seller_representative_id": 12,
  "seller_broker_id": 3,
  "seller_broker_representative_id": 8,
  "seller_brokerage_amount": 500.0,
  "seller_brokerage_amount_unit": "USD",
  "buyer_id": 10,
  "buyer_representative_id": 15,
  "buyer_broker_id": 4,
  "buyer_broker_representative_id": 9,
  "buyer_brokerage_amount": 600.0,
  "buyer_brokerage_amount_unit": "USD",
  "incoterm": "FOB",
  "origin": "Mumbai, India",
  "destination": "Shanghai, China",
  "delivery_period_from": "2025-01-15",
  "delivery_period_to": "2025-02-15",
  "delivery_basis": "Container",
  "quantity_quality_final_at": "Loading Port",
  "payment_term": "LC at sight",
  "free_time": 10,
  "free_time_unit": "days",
  "demurrage": 100.0,
  "demurrage_unit": "USD/day",
  "others_terms": "Additional terms and conditions here",
  "entity_id": 7,
  "commodityDetails": [
    {
      "commodity_id": 1,
      "commodity_subcategory_id": 2,
      "commodity_variety_id": 3,
      "quality_rebate_schedule_type": "QualityAndRebateScheduleList",
      "quality_rebate_schedule_id": 5,
      "price": 1500.0,
      "price_unit": "USD/MT",
      "quantity": 100.0,
      "quantity_unit": "MT",
      "quantity_tolerance": "±5%"
    },
    {
      "commodity_id": 2,
      "commodity_subcategory_id": 4,
      "commodity_variety_id": 6,
      "quality_rebate_schedule_type": "manual",
      "file_path": "/uploads/rebate_schedule_123.pdf",
      "price": 2000.0,
      "price_unit": "USD/MT",
      "quantity": 50.0,
      "quantity_unit": "MT",
      "quantity_tolerance": "±3%"
    }
  ]
}
```

**Field Descriptions:**

| Field                             | Type    | Required | Description                                                                                |
| --------------------------------- | ------- | -------- | ------------------------------------------------------------------------------------------ |
| `broker_for`                      | String  | No       | Who the broker represents (e.g., "seller", "buyer")                                        |
| `transportation_by`               | String  | No       | Mode of transportation (e.g., "sea", "air", "land")                                        |
| `seller_id`                       | Integer | No       | ID of the seller party                                                                     |
| `seller_representative_id`        | Integer | No       | ID of seller's representative                                                              |
| `seller_broker_id`                | Integer | No       | ID of seller's broker                                                                      |
| `seller_broker_representative_id` | Integer | No       | ID of seller's broker representative                                                       |
| `seller_brokerage_amount`         | Decimal | No       | Seller's brokerage amount                                                                  |
| `seller_brokerage_amount_unit`    | String  | No       | Unit for seller's brokerage (e.g., "USD", "EUR")                                           |
| `buyer_id`                        | Integer | No       | ID of the buyer party                                                                      |
| `buyer_representative_id`         | Integer | No       | ID of buyer's representative                                                               |
| `buyer_broker_id`                 | Integer | No       | ID of buyer's broker                                                                       |
| `buyer_broker_representative_id`  | Integer | No       | ID of buyer's broker representative                                                        |
| `buyer_brokerage_amount`          | Decimal | No       | Buyer's brokerage amount                                                                   |
| `buyer_brokerage_amount_unit`     | String  | No       | Unit for buyer's brokerage                                                                 |
| `incoterm`                        | String  | No       | International Commercial Terms (e.g., "FOB", "CIF", "CFR")                                 |
| `origin`                          | String  | No       | Place of origin                                                                            |
| `destination`                     | String  | No       | Destination location                                                                       |
| `delivery_period_from`            | Date    | No       | Start date of delivery period (YYYY-MM-DD)                                                 |
| `delivery_period_to`              | Date    | No       | End date of delivery period (YYYY-MM-DD)                                                   |
| `delivery_basis`                  | String  | No       | Basis of delivery                                                                          |
| `quantity_quality_final_at`       | String  | No       | Where quantity/quality is finalized                                                        |
| `payment_term`                    | String  | No       | Payment terms                                                                              |
| `payment_responsibility`          | Enum    | No       | Who is responsible for payment: "seller" or "buyer". Used for cancellation invoice routing |
| `free_time`                       | Integer | No       | Free time duration                                                                         |
| `free_time_unit`                  | String  | No       | Unit for free time (e.g., "days", "hours")                                                 |
| `demurrage`                       | Decimal | No       | Demurrage charges                                                                          |
| `demurrage_unit`                  | String  | No       | Unit for demurrage (e.g., "USD/day")                                                       |
| `others_terms`                    | String  | No       | Additional terms and conditions                                                            |
| `entity_id`                       | Integer | No       | ID of the associated entity                                                                |
| `commodityDetails`                | Array   | **Yes**  | Array of commodity details (at least one required)                                         |

**Commodity Details Fields:**

| Field                          | Type    | Required | Description                                                                                               |
| ------------------------------ | ------- | -------- | --------------------------------------------------------------------------------------------------------- |
| `commodity_id`                 | Integer | No       | ID of the commodity                                                                                       |
| `commodity_subcategory_id`     | Integer | No       | ID of the commodity subcategory                                                                           |
| `commodity_variety_id`         | Integer | No       | ID of the commodity variety                                                                               |
| `quality_rebate_schedule_type` | Enum    | No       | Type of quality/rebate schedule. Values: "As is where is basis", "QualityAndRebateScheduleList", "manual" |
| `quality_rebate_schedule_id`   | Integer | No       | ID of the quality/rebate schedule (required if type is "QualityAndRebateScheduleList")                    |
| `file_path`                    | String  | No       | Path to uploaded rebate schedule file (used when type is "manual")                                        |
| `price`                        | Decimal | No       | Price per unit                                                                                            |
| `price_unit`                   | String  | No       | Unit for price (e.g., "USD/MT", "EUR/KG")                                                                 |
| `quantity`                     | Decimal | No       | Quantity amount                                                                                           |
| `quantity_unit`                | String  | No       | Unit for quantity (e.g., "MT", "KG", "Tons")                                                              |
| `quantity_tolerance`           | String  | No       | Tolerance for quantity (e.g., "±5%", "±10MT")                                                             |

**Success Response:**

```json
{
  "message": "Contract created successfully",
  "contract": {
    "id": 1,
    "contract_number": "TSCONT202610001",
    "broker_for": "seller",
    "transportation_by": "sea",
    "seller_id": 5,
    "seller_representative_id": 12,
    "seller_broker_id": 3,
    "seller_broker_representative_id": 8,
    "seller_brokerage_amount": "500.00",
    "seller_brokerage_amount_unit": "USD",
    "buyer_id": 10,
    "buyer_representative_id": 15,
    "buyer_broker_id": 4,
    "buyer_broker_representative_id": 9,
    "buyer_brokerage_amount": "600.00",
    "buyer_brokerage_amount_unit": "USD",
    "incoterm": "FOB",
    "origin": "Mumbai, India",
    "destination": "Shanghai, China",
    "delivery_period_from": "2025-01-15T00:00:00.000Z",
    "delivery_period_to": "2025-02-15T00:00:00.000Z",
    "delivery_basis": "Container",
    "quantity_quality_final_at": "Loading Port",
    "payment_term": "LC at sight",
    "free_time": 10,
    "free_time_unit": "days",
    "demurrage": "100.00",
    "demurrage_unit": "USD/day",
    "others_terms": "Additional terms and conditions here",
    "status": "active",
    "company_id": 1,
    "entity_id": 7,
    "created_by": 1,
    "created_by_role": "broker",
    "broker_company_id": 1,
    "payment_responsibility": "buyer",
    "updated_by": 1,
    "createdAt": "2025-12-16T10:30:00.000Z",
    "updatedAt": "2025-12-16T10:30:00.000Z",
    "commodityDetails": [
      {
        "id": 1,
        "contract_id": 1,
        "commodity_id": 1,
        "commodity_subcategory_id": 2,
        "commodity_variety_id": 3,
        "quality_rebate_schedule_type": "QualityAndRebateScheduleList",
        "quality_rebate_schedule_id": 5,
        "file_path": null,
        "price": "1500.00",
        "price_unit": "USD/MT",
        "quantity": "100.00",
        "quantity_unit": "MT",
        "quantity_tolerance": "±5%",
        "created_by": 1,
        "updated_by": 1,
        "created_at": "2025-12-16T10:30:00.000Z",
        "updated_at": "2025-12-16T10:30:00.000Z"
      },
      {
        "id": 2,
        "contract_id": 1,
        "commodity_id": 2,
        "commodity_subcategory_id": 4,
        "commodity_variety_id": 6,
        "quality_rebate_schedule_type": "manual",
        "quality_rebate_schedule_id": null,
        "file_path": "/uploads/rebate_schedule_123.pdf",
        "price": "2000.00",
        "price_unit": "USD/MT",
        "quantity": "50.00",
        "quantity_unit": "MT",
        "quantity_tolerance": "±3%",
        "created_by": 1,
        "updated_by": 1,
        "created_at": "2025-12-16T10:30:00.000Z",
        "updated_at": "2025-12-16T10:30:00.000Z"
      }
    ]
  },
  "access_info": {
    "created_by_role": "broker",
    "accessible_to_companies": [1, 2, 3],
    "visible_to": ["Broker company", "Seller company", "Buyer company"]
  }
}
```

**Response Field Descriptions:**

- `created_by_role`: Auto-detected role - "broker", "seller", or "buyer"
- `broker_company_id`: Company ID of broker (only set if broker creates contract)
- `payment_responsibility`: Who pays - "seller" or "buyer" (determines cancellation invoice routing)
- `access_info.accessible_to_companies`: List of company IDs that can access this contract
- `access_info.visible_to`: Human-readable list of who can see the contract

**Error Responses:**

_400 Bad Request - Missing required fields:_

```json
{
  "message": "Seller and buyer are required"
}
```

_400 Bad Request - Invalid entities:_

```json
{
  "error": "Invalid seller or buyer entity"
}
```

_400 Bad Request - Missing commodity details:_

```json
{
  "message": "At least one commodity detail is required"
}
```

_500 Internal Server Error:_

```json
{
  "error": "Error message details"
}
```

---

### 2. Amend Contract

Update an existing contract and optionally its commodity details.

**Endpoint:** `PUT /api/contract/amendcontract/:id`

**Permission Required:**

- **Company Access:** Creator company OR Broker company
- **User Role:** Admin or Administrator

**URL Parameters:**

- `id` (required): The contract ID

**Request Body:**

```json
{
  "broker_for": "buyer",
  "transportation_by": "air",
  "seller_id": 5,
  "buyer_id": 10,
  "incoterm": "CIF",
  "origin": "Chennai, India",
  "destination": "Tokyo, Japan",
  "payment_term": "LC 90 days",
  "commodityDetails": [
    {
      "commodity_id": 1,
      "commodity_subcategory_id": 2,
      "commodity_variety_id": 3,
      "quality_rebate_schedule_type": "As is where is basis",
      "price": 1600.0,
      "price_unit": "USD/MT",
      "quantity": 120.0,
      "quantity_unit": "MT",
      "quantity_tolerance": "±7%"
    }
  ]
}
```

**Notes:**

- Only include fields you want to update
- If `commodityDetails` is provided, all existing commodity details will be replaced with the new ones
- If `commodityDetails` is omitted, existing commodity details remain unchanged
- Contract number cannot be changed (auto-generated)
- Company ID cannot be changed (inherited from user)

**Success Response:**

```json
{
  "message": "Contract amended successfully",
  "contract": {
    "id": 1,
    "contract_number": "TSCONT202501",
    "broker_for": "buyer",
    "transportation_by": "air",
    "seller_id": 5,
    "buyer_id": 10,
    "incoterm": "CIF",
    "origin": "Chennai, India",
    "destination": "Tokyo, Japan",
    "payment_term": "LC 90 days",
    "status": "active",
    "company_id": 1,
    "created_by": 1,
    "updated_by": 1,
    "createdAt": "2025-12-16T10:30:00.000Z",
    "updatedAt": "2025-12-16T11:45:00.000Z",
    "commodityDetails": [
      {
        "id": 3,
        "contract_id": 1,
        "commodity_id": 1,
        "commodity_subcategory_id": 2,
        "commodity_variety_id": 3,
        "quality_rebate_schedule_type": "As is where is basis",
        "quality_rebate_schedule_id": null,
        "file_path": null,
        "price": "1600.00",
        "price_unit": "USD/MT",
        "quantity": "120.00",
        "quantity_unit": "MT",
        "quantity_tolerance": "±7%",
        "created_by": 1,
        "updated_by": 1,
        "created_at": "2025-12-16T11:45:00.000Z",
        "updated_at": "2025-12-16T11:45:00.000Z"
      }
    ]
  }
}
```

**Error Responses:**

_403 Permission Denied:_

```json
{
  "error": "Permission Denied",
  "message": "Your company does not have access to perform this action on this contract",
  "details": {
    "action": "amend",
    "contract_id": 1,
    "contract_number": "TSCONT202610001",
    "your_company_id": 4,
    "your_role": "admin",
    "required_company_role": "Contract creator or Broker company",
    "required_user_role": "Admin or Administrator"
  }
}
```

_404 Not Found:_

```json
{
  "message": "Contract not found"
}
```

_400 Bad Request - Cannot amend cancelled contract:_

```json
{
  "message": "Cannot amend a cancelled contract"
}
```

_500 Internal Server Error:_

```json
{
  "error": "Error message details"
}
```

---

### 3. Cancel Contract

Mark a contract as cancelled.

**Endpoint:** `PUT /api/contract/cancelcontract/:id`

**Permission Required:**

- **Company Access:** Creator company OR Broker company
- **User Role:** Admin

**URL Parameters:**

- `id` (required): The contract ID

**Request Body:**
None required

**Note on Cancellation Invoices:**

- If `payment_responsibility = 'seller'`: Buyer company creates cancellation invoice
- If `payment_responsibility = 'buyer'`: Seller company creates cancellation invoice

**Success Response:**

```json
{
  "message": "Contract cancelled successfully",
  "contract": {
    "id": 1,
    "contract_number": "TSCONT202501",
    "status": "cancelled",
    "updated_by": 1,
    "updatedAt": "2025-12-16T12:00:00.000Z"
  }
}
```

**Error Responses:**

_403 Permission Denied:_

```json
{
  "error": "Permission Denied",
  "message": "Your company does not have access to perform this action on this contract",
  "details": {
    "action": "cancel",
    "required_company_role": "Contract creator or Broker company",
    "required_user_role": "Admin or Administrator"
  }
}
```

_404 Not Found:_

```json
{
  "message": "Contract not found"
}
```

_400 Bad Request - Already cancelled:_

```json
{
  "message": "Contract is already cancelled"
}
```

_500 Internal Server Error:_

```json
{
  "error": "Error message details"
}
```

---

### 4. Get All Contracts

Retrieve all contracts accessible to the authenticated user's company.

**Endpoint:** `GET /api/contract/`

**Multi-Company Access:** Returns contracts where user's company is:

- ✅ Creator company (`company_id`), OR
- ✅ Broker company (`broker_company_id`), OR
- ✅ Seller's company (via `seller.company_id`), OR
- ✅ Buyer's company (via `buyer.company_id`)

**Query Parameters:**
None

**Success Response:**

```json
[
  {
    "id": 2,
    "contract_number": "TSCONT202502",
    "broker_for": "seller",
    "transportation_by": "sea",
    "seller_id": 8,
    "buyer_id": 12,
    "incoterm": "FOB",
    "status": "active",
    "company_id": 1,
    "created_by": 1,
    "updated_by": 1,
    "createdAt": "2025-12-16T14:00:00.000Z",
    "updatedAt": "2025-12-16T14:00:00.000Z",
    "commodityDetails": [
      {
        "id": 4,
        "contract_id": 2,
        "commodity_id": 3,
        "quality_rebate_schedule_type": "QualityAndRebateScheduleList",
        "quality_rebate_schedule_id": 8,
        "price": "1800.00",
        "price_unit": "USD/MT",
        "quantity": "200.00",
        "quantity_unit": "MT",
        "created_at": "2025-12-16T14:00:00.000Z",
        "updated_at": "2025-12-16T14:00:00.000Z"
      }
    ]
  },
  {
    "id": 1,
    "contract_number": "TSCONT202501",
    "broker_for": "buyer",
    "status": "cancelled",
    "company_id": 1,
    "created_by": 1,
    "updated_by": 1,
    "createdAt": "2025-12-16T10:30:00.000Z",
    "updatedAt": "2025-12-16T12:00:00.000Z",
    "commodityDetails": [...]
  }
]
```

**Notes:**

- Returns contracts ordered by creation date (newest first)
- Only returns contracts belonging to the authenticated user's company
- Includes all commodity details for each contract

**Error Responses:**

_500 Internal Server Error:_

```json
{
  "error": "Error message details"
}
```

---

### 5. Get Contract By ID

Retrieve a specific contract by its ID.

**Endpoint:** `GET /api/contract/:id`

**Multi-Company Access:** Returns contract if user's company is creator, broker, seller, or buyer company.

**URL Parameters:**

- `id` (required): The contract ID

**Success Response:**

```json
{
  "id": 1,
  "contract_number": "TSCONT202501",
  "broker_for": "seller",
  "transportation_by": "sea",
  "seller_id": 5,
  "seller_representative_id": 12,
  "seller_broker_id": 3,
  "seller_broker_representative_id": 8,
  "seller_brokerage_amount": "500.00",
  "seller_brokerage_amount_unit": "USD",
  "buyer_id": 10,
  "buyer_representative_id": 15,
  "buyer_broker_id": 4,
  "buyer_broker_representative_id": 9,
  "buyer_brokerage_amount": "600.00",
  "buyer_brokerage_amount_unit": "USD",
  "incoterm": "FOB",
  "origin": "Mumbai, India",
  "destination": "Shanghai, China",
  "delivery_period_from": "2025-01-15T00:00:00.000Z",
  "delivery_period_to": "2025-02-15T00:00:00.000Z",
  "delivery_basis": "Container",
  "quantity_quality_final_at": "Loading Port",
  "payment_term": "LC at sight",
  "free_time": 10,
  "free_time_unit": "days",
  "demurrage": "100.00",
  "demurrage_unit": "USD/day",
  "others_terms": "Additional terms and conditions here",
  "status": "active",
  "company_id": 1,
  "entity_id": 7,
  "created_by": 1,
  "updated_by": 1,
  "createdAt": "2025-12-16T10:30:00.000Z",
  "updatedAt": "2025-12-16T10:30:00.000Z",
  "commodityDetails": [
    {
      "id": 1,
      "contract_id": 1,
      "commodity_id": 1,
      "commodity_subcategory_id": 2,
      "commodity_variety_id": 3,
      "quality_rebate_schedule_type": "QualityAndRebateScheduleList",
      "quality_rebate_schedule_id": 5,
      "file_path": null,
      "price": "1500.00",
      "price_unit": "USD/MT",
      "quantity": "100.00",
      "quantity_unit": "MT",
      "quantity_tolerance": "±5%",
      "created_by": 1,
      "updated_by": 1,
      "created_at": "2025-12-16T10:30:00.000Z",
      "updated_at": "2025-12-16T10:30:00.000Z"
    },
    {
      "id": 2,
      "contract_id": 1,
      "commodity_id": 2,
      "commodity_subcategory_id": 4,
      "commodity_variety_id": 6,
      "quality_rebate_schedule_type": "manual",
      "quality_rebate_schedule_id": null,
      "file_path": "/uploads/rebate_schedule_123.pdf",
      "price": "2000.00",
      "price_unit": "USD/MT",
      "quantity": "50.00",
      "quantity_unit": "MT",
      "quantity_tolerance": "±3%",
      "created_by": 1,
      "updated_by": 1,
      "created_at": "2025-12-16T10:30:00.000Z",
      "updated_at": "2025-12-16T10:30:00.000Z"
    }
  ]
}
```

**Error Responses:**

_404 Not Found:_

```json
{
  "message": "Contract not found"
}
```

_500 Internal Server Error:_

```json
{
  "error": "Error message details"
}
```

---

## Contract Number Format

Contract numbers are auto-generated with the following format:

```
TSCONT{YEAR}{NUMBER}
```

Example: `TSCONT202501`, `TSCONT202502`, etc.

- `TSCONT`: Fixed prefix for TradeSetu Contracts
- `{YEAR}`: Current year (4 digits)
- `{NUMBER}`: Sequential number padded to 2 digits (starts at 01 each year)

---

## Data Validation Rules

1. **Commodity Details**: At least one commodity detail is required when creating a contract
2. **Quality Rebate Schedule Type**: Must be one of:
   - `"As is where is basis"`
   - `"QualityAndRebateScheduleList"`
   - `"manual"`
3. **Status**: Can only be `"active"` or `"cancelled"`
4. **Cancelled Contracts**: Cannot be amended once cancelled
5. **Company Isolation**: Users can only access contracts from their own company

---

## Common Use Cases

### Example 1: Create a simple contract with one commodity

```json
POST /api/contract/createcontract
{
  "seller_id": 5,
  "buyer_id": 10,
  "incoterm": "FOB",
  "payment_term": "LC at sight",
  "commodityDetails": [
    {
      "commodity_id": 1,
      "quality_rebate_schedule_type": "As is where is basis",
      "price": 1500.00,
      "quantity": 100.00
    }
  ]
}
```

### Example 2: Create a contract with multiple commodities

```json
POST /api/contract/createcontract
{
  "seller_id": 5,
  "buyer_id": 10,
  "incoterm": "CIF",
  "commodityDetails": [
    {
      "commodity_id": 1,
      "quality_rebate_schedule_type": "QualityAndRebateScheduleList",
      "quality_rebate_schedule_id": 3,
      "price": 1500.00,
      "quantity": 100.00
    },
    {
      "commodity_id": 2,
      "quality_rebate_schedule_type": "manual",
      "file_path": "/uploads/schedule.pdf",
      "price": 2000.00,
      "quantity": 50.00
    },
    {
      "commodity_id": 3,
      "quality_rebate_schedule_type": "As is where is basis",
      "price": 1800.00,
      "quantity": 75.00
    }
  ]
}
```

### Example 3: Update contract details without changing commodities

```json
PUT /api/contract/amendcontract/1
{
  "payment_term": "LC 90 days",
  "delivery_period_from": "2025-02-01",
  "delivery_period_to": "2025-03-01"
}
```

### Example 4: Replace all commodity details

```json
PUT /api/contract/amendcontract/1
{
  "commodityDetails": [
    {
      "commodity_id": 5,
      "quality_rebate_schedule_type": "QualityAndRebateScheduleList",
      "quality_rebate_schedule_id": 10,
      "price": 1700.00,
      "quantity": 150.00
    }
  ]
}
```

---

## 6. Search Contracts

Search and filter contracts by various criteria. Returns only non-cancelled contracts.

**Endpoint:** `GET /api/contract/search`

**Multi-Company Access:** Returns contracts accessible to user's company (creator/broker/seller/buyer).

**Query Parameters:**

All parameters are optional. You can use any combination of them:

| Parameter             | Type    | Description                                          | Example        |
| --------------------- | ------- | ---------------------------------------------------- | -------------- |
| `contract_number`     | string  | Partial or full contract number                      | `TSCONT202501` |
| `seller_name`         | string  | Partial or full seller entity name                   | `HCL`          |
| `buyer_name`          | string  | Partial or full buyer entity name                    | `Buyer Entity` |
| `commodity`           | string  | Partial or full commodity category name              | `Bajra`        |
| `delivery_start_date` | date    | Contracts with delivery starting from this date (>=) | `2025-01-01`   |
| `delivery_end_date`   | date    | Contracts with delivery ending by this date (<=)     | `2025-03-31`   |
| `price`               | decimal | Exact price match in commodity details               | `1850.00`      |

**Example Requests:**

```
GET /api/contract/search?seller_name=HCL
GET /api/contract/search?commodity=Bajra&price=1850.00
GET /api/contract/search?delivery_start_date=2025-01-01&delivery_end_date=2025-03-31
GET /api/contract/search?contract_number=TSCONT2025
GET /api/contract/search?buyer_name=Buyer&commodity=Wheat
```

**Response:**

Returns an array of contracts with the same structure as "Get All Contracts with Details" endpoint (dual ID+name fields).

```json
[
  {
    "id": 8,
    "contract_number": "TSCONT202501",
    "company_id": 2,
    "entity_id": 22,
    "entity_name": "HCL_ENTITY_01",
    "broker_for": "seller",
    "seller_id": 22,
    "seller_name": "HCL_ENTITY_01",
    "buyer_id": 24,
    "buyer_name": "Buyer Entity B",
    "delivery_period_from": "2025-01-15",
    "delivery_period_to": "2025-02-15",
    "status": "active",
    "commodityDetails": [
      {
        "id": 15,
        "commodity_id": 5,
        "commodity_name": "Bajra",
        "price": "1850.00",
        "quantity": "100.00"
      }
    ]
  }
]
```

**Notes:**

- Returns empty array `[]` if no contracts match the search criteria
- All searches are case-insensitive and support partial matching (LIKE)
- Price search requires exact match
- Date searches use >= for start date and <= for end date
- Automatically excludes contracts with `status = 'cancelled'`
- Returns same dual ID+name field structure as detail endpoints
- Multiple search parameters are combined with AND logic
- Results are ordered by creation date (newest first)

---

## 7. Get All Contracts with Details

Fetch all contracts with mapped entity names, user names, commodity names, and quality rebate schedule details.

**Endpoint:** `GET /api/contract/details/all`

**Multi-Company Access:** Returns contracts accessible to user's company (creator/broker/seller/buyer).

**Query Parameters:** None

**Response:**

```json
[
  {
    "id": 8,
    "company_id": 2,
    "entity_id": 22,
    "entity_name": "HCL_ENTITY_01",
    "broker_for": "seller",
    "seller_id": 22,
    "seller_name": "HCL_ENTITY_01",
    "seller_representative_id": 8,
    "seller_representative_name": "John Doe",
    "seller_broker_id": 23,
    "seller_broker_name": "Broker Entity A",
    "seller_broker_representative_id": 9,
    "seller_broker_representative_name": "Jane Smith",
    "seller_brokerage_amount": "500.00",
    "seller_brokerage_amount_unit": "USD",
    "buyer_id": 24,
    "buyer_name": "Buyer Entity B",
    "buyer_representative_id": 10,
    "buyer_representative_name": "Bob Johnson",
    "buyer_broker_id": 25,
    "buyer_broker_name": "Broker Entity C",
    "buyer_broker_representative_id": 11,
    "buyer_broker_representative_name": "Alice Williams",
    "buyer_brokerage_amount": "600.00",
    "buyer_brokerage_amount_unit": "USD",
    "payment_term": "LC 60 days",
    "delivery_period_from": "2025-01-15",
    "delivery_period_to": "2025-02-15",
    "transportation_by": "road",
    "additional_comments": "Contract notes here",
    "created_by": 8,
    "updated_by": 8,
    "createdAt": "2025-12-17T10:30:00.000Z",
    "updatedAt": "2025-12-17T10:30:00.000Z",
    "commodityDetails": [
      {
        "id": 15,
        "contract_id": 8,
        "commodity_id": 5,
        "commodity_name": "Bajra",
        "commodity_subcategory_id": 8,
        "commodity_subcategory_name": "HHB-67",
        "commodity_variety_id": 12,
        "commodity_variety_name": "Premium Grade",
        "quality_rebate_schedule_type": "QualityAndRebateScheduleList",
        "quality_rebate_schedule_id": 42,
        "quality_rebate_schedule_name": "Bajra Quality Schedule 2025",
        "quality_rebate_details": [
          {
            "description": "Moisture Content",
            "parameters_limit": "Max 14%",
            "rebate_schedule": "Rs 50/qtl for every 1% excess"
          },
          {
            "description": "Foreign Matter",
            "parameters_limit": "Max 2%",
            "rebate_schedule": "Rs 30/qtl for every 0.5% excess"
          }
        ],
        "price": "1850.00",
        "quantity": "100.00",
        "price_unit": "Rs/Qtl",
        "quantity_unit": "Qtl",
        "created_by": 8,
        "updated_by": 8,
        "created_at": "2025-12-17T10:30:00.000Z",
        "updated_at": "2025-12-17T10:30:00.000Z"
      },
      {
        "id": 16,
        "contract_id": 8,
        "commodity_id": 6,
        "commodity_name": "Wheat",
        "commodity_subcategory_id": null,
        "commodity_subcategory_name": null,
        "commodity_variety_id": null,
        "commodity_variety_name": null,
        "quality_rebate_schedule_type": "upload",
        "quality_rebate_schedule_id": 45,
        "quality_rebate_schedule_name": "Wheat Schedule Upload",
        "quality_rebate_file_path": "/uploads/schedules/wheat_2025.pdf",
        "price": "2100.00",
        "quantity": "200.00",
        "price_unit": "Rs/Qtl",
        "quantity_unit": "Qtl",
        "created_by": 8,
        "updated_by": 8,
        "created_at": "2025-12-17T10:30:00.000Z",
        "updated_at": "2025-12-17T10:30:00.000Z"
      }
    ]
  }
]
```

**Notes:**

- Returns all contracts for the authenticated user's company
- Each contract includes:
  - **Original ID fields**: Used for updates, deletions, and form submissions
  - **Added name fields**: Human-readable values for display purposes
- Entity fields: `seller_id` + `seller_name`, `buyer_id` + `buyer_name`, etc.
- User fields: `seller_representative_id` + `seller_representative_name`, etc.
- Commodity fields: `commodity_id` + `commodity_name`, `commodity_subcategory_id` + `commodity_subcategory_name`, etc.
- Quality rebate schedule fields:
  - `quality_rebate_schedule_id` + `quality_rebate_schedule_name` (always present)
  - If `quality_rebate_schedule_type` is `"upload"`: `quality_rebate_file_path` is included
  - If `quality_rebate_schedule_type` is `"manual"`: `quality_rebate_details` array is included with all detail entries
- Returns empty array `[]` if no contracts exist

---

## 8. Get Single Contract with Details

Fetch a specific contract by ID with all mapped entity names, user names, commodity names, and quality rebate schedule details.

**Endpoint:** `GET /api/contract/details/:id`

**Multi-Company Access:** Returns contract if user's company is creator, broker, seller, or buyer company.

**URL Parameters:**

- `id` (required): The contract ID

**Response:**

Same structure as the individual contract object in "Get All Contracts with Details" endpoint.

**Error Responses:**

```json
{
  "error": "Contract not found"
}
```

**Notes:**

- Returns 404 if contract doesn't exist or doesn't belong to user's company
- Same dual ID+name field structure as the "all contracts" endpoint
- Useful for viewing full contract details with human-readable values

---

## 9. Get All Contracts with Details, Invoices, and Loadings

Fetch all contracts with complete details including invoices and contract loadings.

**Endpoint:** `GET /api/contract/details-with-invoices-loading/all`

**Multi-Company Access:** Returns contracts accessible to user's company (creator/broker/seller/buyer).

**Response:**

Same structure as "Get All Contracts with Details" endpoint, plus:

```json
[
  {
    "id": 8,
    "contract_number": "TSCONT202501",
    "seller_name": "ABC Corp",
    "buyer_name": "XYZ Ltd",
    "commodityDetails": [...],
    "invoices": [
      {
        "id": 5,
        "invoice_no": "INV-2025-005",
        "type_of_invoice": "Final Invoice",
        "invoiced_amount": "50000.00",
        "invoice_date": "2025-12-20T00:00:00.000Z",
        "payment_due_date": "2026-01-20T00:00:00.000Z",
        "upload_invoice": "/uploads/invoices/inv_005.pdf",
        "createdAt": "2025-12-20T10:30:00.000Z"
      }
    ],
    "loadings": [
      {
        "id": 1,
        "contract_number": "TSCONT202501",
        "invoice_id": 5,
        "date_of_loading": "2025-12-22T00:00:00.000Z",
        "truck_no": "MH12AB1234",
        "driver_mobile_no": "9876543210",
        "driver_name": "Ramesh Kumar",
        "loaded_quantity": "100.50",
        "previous_truck_numbers": [
          {
            "truck_no": "GJ01XY9999",
            "changed_at": "2025-12-21T14:30:00.000Z",
            "changed_by": 8
          }
        ],
        "created_at": "2025-12-22T10:00:00.000Z"
      }
    ]
  }
]
```

**Notes:**

- Includes all contract details plus related invoices and contract loadings
- `invoices` array contains all invoices linked to the contract via `contract_id`
- `loadings` array contains all loading records linked via `contract_number`
- Loading records include `previous_truck_numbers` array showing truck change history
- Returns empty arrays for `invoices` and `loadings` if none exist
- This is the standard version - may be slower for large datasets

---

## 10. Get All Contracts with Details, Invoices, and Loadings (Optimized)

Optimized version using bulk queries for better performance.

**Endpoint:** `GET /api/contract/details-with-invoices-loading/all/optimized`

**Multi-Company Access:** Returns contracts accessible to user's company (creator/broker/seller/buyer).

**Response:**

Identical to endpoint #9, but optimized for performance:

- Uses bulk fetch for quality rebate schedules (single query vs N queries)
- HashMap-based lookup for O(1) access
- 10-50x faster performance for large datasets

**Notes:**

- Recommended for production use
- Same response structure as the standard version
- Significantly faster when fetching many contracts with quality schedules

---

## Notes

- All monetary amounts are stored as DECIMAL(15, 2)
- All quantity values are stored as DECIMAL(15, 2)
- Dates should be in ISO 8601 format (YYYY-MM-DD)
- When updating commodity details, the old details are deleted and new ones are created
- Deleting a contract will CASCADE delete all associated commodity details
- **Multi-Company Visibility:** All GET endpoints automatically return contracts accessible to the user's company (as creator, broker, seller, or buyer)
- **Single Source of Truth:** Contracts are stored once but visible to multiple companies through smart query filtering
- **No Data Duplication:** The same contract record is shared across broker, seller, and buyer companies
- **Detail endpoints** (`/details/all` and `/details/:id`) provide both ID and name fields:
  - ID fields are unchanged and should be used for CRUD operations
  - Name fields are added for display purposes and user convenience
  - This dual approach provides maximum flexibility for frontend development
- **Endpoints with invoices and loadings**:
  - `/details-with-invoices-loading/all` - Standard version with full data
  - `/details-with-invoices-loading/all/optimized` - Optimized version (recommended)
  - Both include complete contract details, invoices, and loading records
  - Loading records include truck change history in `previous_truck_numbers`
