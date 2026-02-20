# Contract API Endpoints Documentation

## Overview

The Contract API provides comprehensive endpoints for managing trade contracts with commodity details, quality rebate schedules, and relationships with sellers, buyers, and brokers.

**Base URL:** `/api/contract`  
**Authentication:** Required (JWT Bearer Token)  
**Authorization:** All endpoints are scoped to user's `company_id`

---

## Table of Contents

1. [Create Contract](#1-create-contract)
2. [Amend Contract](#2-amend-contract)
3. [Cancel Contract](#3-cancel-contract)
4. [Get All Contracts](#4-get-all-contracts)
5. [Get Contract by ID](#5-get-contract-by-id)
6. [Get Contract by ID with Details](#6-get-contract-by-id-with-details)
7. [Get Contracts with Details](#7-get-contracts-with-details)
8. [Get Contracts with Details (Optimized)](#8-get-contracts-with-details-optimized)
9. [Get Contracts with Details and Invoices](#9-get-contracts-with-details-and-invoices)
10. [Get Contracts with Details and Invoices (Optimized)](#10-get-contracts-with-details-and-invoices-optimized)
11. [Get Contracts with Details, Invoices, and Loadings](#11-get-contracts-with-details-invoices-and-loadings)
12. [Get Contracts with Details, Invoices, and Loadings (Optimized)](#12-get-contracts-with-details-invoices-and-loadings-optimized)
13. [Search Contracts](#13-search-contracts)

---

## Endpoints

### 1. Create Contract

Creates a new contract with commodity details. Auto-generates contract number using atomic counter in format: `TSCONT{YEAR}{NNNN}` (e.g., `TSCONT20260001`, `TSCONT20260002`). Contract numbers are sequential per company per year and guaranteed unique even under concurrent load.

**Endpoint:** `POST /api/contract/createcontract`

**Request Body:**

```json
{
  "broker_for": "seller|buyer|both",
  "transportation_by": "seller|buyer",
  "seller_id": 1,
  "seller_representative_id": 2,
  "seller_broker_id": 3,
  "seller_broker_representative_id": 4,
  "seller_brokerage_amount": 100.5,
  "seller_brokerage_amount_unit": "MT",
  "buyer_id": 5,
  "buyer_representative_id": 6,
  "buyer_broker_id": 7,
  "buyer_broker_representative_id": 8,
  "buyer_brokerage_amount": 150.0,
  "buyer_brokerage_amount_unit": "Quintal",
  "incoterm": "FOB",
  "origin": "Mumbai Port",
  "origin_latitude": 18.922,
  "origin_longitude": 72.8347,
  "destination": "Delhi Warehouse",
  "destination_latitude": 28.7041,
  "destination_longitude": 77.1025,
  "delivery_period_from": "2026-02-01",
  "delivery_period_to": "2026-02-28",
  "delivery_basis": "Ex-Works",
  "quantity_quality_final_at": "Origin",
  "payment_term": "30 days from BL date",
  "free_time": 5,
  "free_time_unit": "days",
  "demurrage": 500,
  "demurrage_unit": "INR per day",
  "others_terms": "As per standard trade terms",
  "entity_id": 10,
  "commodityDetails": [
    {
      "commodity_id": 1,
      "commodity_subcategory_id": 2,
      "commodity_variety_id": 3,
      "quantity": 1000,
      "quantity_unit": "MT",
      "price": 45000.0,
      "price_unit": "INR per MT",
      "tolerance": 5,
      "tolerance_type": "percentage",
      "quality_rebate_schedule_id": "QRS2026001",
      "notes": "Grade A quality required"
    }
  ]
}
```

**Required Fields:**

- `commodityDetails` (array, min 1 item) - Contract must have at least one commodity

**Response:** `201 Created`

```json
{
  "message": "Contract created successfully",
  "contract": {
    "id": 1,
    "contract_number": "TSCONT20260001",
    "broker_for": "both",
    "transportation_by": "seller",
    "seller_id": 1,
    "buyer_id": 5,
    "incoterm": "FOB",
    "origin": "Mumbai Port",
    "destination": "Delhi Warehouse",
    "delivery_period_from": "2026-02-01T00:00:00.000Z",
    "delivery_period_to": "2026-02-28T00:00:00.000Z",
    "status": "active",
    "company_id": 100,
    "entity_id": 10,
    "created_by": 50,
    "updated_by": 50,
    "created_at": "2026-01-23T10:30:00.000Z",
    "updated_at": "2026-01-23T10:30:00.000Z",
    "commodityDetails": [
      {
        "id": 1,
        "contract_id": 1,
        "commodity_id": 1,
        "quantity": 1000,
        "price": 45000.0,
        "created_at": "2026-01-23T10:30:00.000Z"
      }
    ]
  }
}
```

---

### 2. Amend Contract

Updates an existing contract. Cannot amend cancelled contracts.

**Endpoint:** `PUT /api/contract/amendcontract/:id`

**URL Parameters:**

- `id` - Contract ID

**Request Body:** Same as Create Contract (all fields optional except `commodityDetails` if provided)

**Response:** `200 OK`

```json
{
  "message": "Contract amended successfully",
  "contract": {
    /* updated contract object */
  }
}
```

**Error Responses:**

- `404` - Contract not found
- `400` - Cannot amend a cancelled contract

---

### 3. Cancel Contract

Marks a contract as cancelled with optional cancellation payment details. Cannot cancel already cancelled contracts.

**Endpoint:** `PUT /api/contract/cancelcontract/:id`

**URL Parameters:**

- `id` - Contract ID

**Request Body (Optional):**

```json
{
  "cancellation_payable": "Yes",
  "cancellation_amount": 50000.0,
  "payable_by": 1
}
```

**Request Fields:**

| Field                  | Type          | Required    | Description                                                                                         |
| ---------------------- | ------------- | ----------- | --------------------------------------------------------------------------------------------------- |
| `cancellation_payable` | String (Enum) | No          | Whether cancellation payment applies: `Yes` or `No`. If omitted, no cancel details recorded.        |
| `cancellation_amount`  | Decimal(10,2) | Conditional | Amount payable for cancellation. **Required if `cancellation_payable` is `Yes`**.                   |
| `payable_by`           | Integer       | Conditional | Entity ID (seller or buyer) who pays cancellation. **Required if `cancellation_payable` is `Yes`**. |

**Cancellation Logic:**

1. **If `cancellation_payable` = `Yes`:**
   - Creates a record in `contract_cancel_details` table
   - `cancellation_amount` and `payable_by` are **required**
   - Records who pays and how much

2. **If `cancellation_payable` = `No`:**
   - Creates a record in `contract_cancel_details` with `cancellation_payable = No`
   - `cancellation_amount` and `payable_by` are ignored (stored as NULL)

3. **If `cancellation_payable` is not provided:**
   - Contract status changes to `cancelled`
   - No record created in `contract_cancel_details`

**Response:** `200 OK`

```json
{
  "message": "Contract cancelled successfully",
  "contract": {
    "id": 1,
    "contract_number": "TSCONT20260001",
    "status": "cancelled",
    "updated_by": 50,
    "updated_at": "2026-01-23T11:00:00.000Z"
  }
}
```

**Error Responses:**

- `404` - Contract not found
- `400` - Contract is already cancelled
- `400` - Missing `cancellation_amount` or `payable_by` when `cancellation_payable` is `Yes`

**Example Requests:**

**1. Cancel with payment:**

```json
PUT /api/contract/cancelcontract/1
{
  "cancellation_payable": "Yes",
  "cancellation_amount": 50000.00,
  "payable_by": 5
}
```

**2. Cancel without payment:**

```json
PUT /api/contract/cancelcontract/1
{
  "cancellation_payable": "No"
}
```

**3. Cancel without recording payment details:**

```json
PUT /api/contract/cancelcontract/1
{}
```

---

### 4. Get All Contracts

Retrieves all contracts for the authenticated user's company, including commodity details.

**Endpoint:** `GET /api/contract/`

**Response:** `200 OK`

```json
[
  {
    "id": 1,
    "contract_number": "TSCONT20260001",
    "broker_for": "both",
    "seller_id": 1,
    "buyer_id": 5,
    "status": "active",
    "company_id": 100,
    "created_at": "2026-01-23T10:30:00.000Z",
    "commodityDetails": [
      {
        "id": 1,
        "commodity_id": 1,
        "quantity": 1000,
        "price": 45000.0
      }
    ]
  }
]
```

---

### 5. Get Contract by ID

Retrieves a single contract with commodity details.

**Endpoint:** `GET /api/contract/:id`

**URL Parameters:**

- `id` - Contract ID

**Response:** `200 OK` - Single contract object (same structure as Get All Contracts)

**Error Responses:**

- `404` - Contract not found

---

### 6. Get Contract by ID with Details

Retrieves a single contract with full details including entity names, user names, commodity names, and quality rebate schedule information.

**Endpoint:** `GET /api/contract/details/:id`

**URL Parameters:**

- `id` - Contract ID

**Response:** `200 OK`

```json
{
  "id": 1,
  "contract_number": "TSCONT20260001",
  "broker_for": "both",
  "seller_id": 1,
  "seller_name": "ABC Trading Company",
  "seller_representative_id": 2,
  "seller_representative_name": "John Doe",
  "buyer_id": 5,
  "buyer_name": "XYZ Industries",
  "buyer_representative_id": 6,
  "buyer_representative_name": "Jane Smith",
  "entity_id": 10,
  "entity_name": "TradeSetu Entity",
  "status": "active",
  "commodityDetails": [
    {
      "id": 1,
      "commodity_id": 1,
      "commodity_name": "Wheat",
      "commodity_subcategory_id": 2,
      "commodity_subcategory_name": "Hard Wheat",
      "commodity_variety_id": 3,
      "commodity_variety_name": "Durum",
      "quantity": 1000,
      "price": 45000.0,
      "quality_rebate_schedule_id": "QRS2026001",
      "quality_rebate_schedule_name": "Standard Wheat Quality Schedule",
      "quality_rebate_details": [
        {
          "description": "Moisture Content",
          "parameters_limit": "Max 12%",
          "rebate_schedule": "Rs 50/MT for every 0.5% excess"
        }
      ]
    }
  ]
}
```

**Features:**

- Includes entity/user names alongside IDs
- Includes commodity hierarchy names (category → subcategory → variety)
- Includes quality rebate schedule details:
  - If `upload_type` is 'upload': Shows `quality_rebate_file_path`
  - If `upload_type` is 'manual': Shows `quality_rebate_details` array

**Error Responses:**

- `404` - Contract not found

---

### 7. Get Contracts with Details

Retrieves all contracts with full details (entity names, commodity names, quality schedules).

**Endpoint:** `GET /api/contract/details/all`

**Response:** `200 OK` - Array of contracts with same structure as "Get Contract by ID with Details"

**Performance Note:** This is the standard version. For better performance with large datasets, use the optimized version (endpoint #8).

---

### 8. Get Contracts with Details (Optimized)

**⚡ Performance-optimized version** that uses bulk fetching to reduce database queries from O(N) to O(1) for quality rebate schedules.

**Endpoint:** `GET /api/contract/details/all/optimized`

**Response:** `200 OK` - Same structure as endpoint #7

**Performance Improvements:**

- Collects all quality rebate schedule IDs upfront
- Fetches all schedules in ONE query instead of N queries
- Uses Map-based lookup for O(1) access
- **Recommended for production use with large datasets**

---

### 9. Get Contracts with Details and Invoices

Retrieves all contracts with full details plus associated invoices.

**Endpoint:** `GET /api/contract/details-with-invoices/all`

**Response:** `200 OK`

```json
[
  {
    "id": 1,
    "contract_number": "TSCONT20260001",
    "seller_name": "ABC Trading Company",
    "buyer_name": "XYZ Industries",
    "commodityDetails": [
      /* as above */
    ],
    "invoices": [
      {
        "id": 10,
        "invoice_no": "INV2026001",
        "type_of_invoice": "Proforma",
        "invoiced_amount": 4500000.0,
        "invoice_date": "2026-01-20",
        "payment_due_date": "2026-02-20",
        "upload_invoice": "path/to/invoice.pdf",
        "createdAt": "2026-01-20T08:00:00.000Z"
      }
    ]
  }
]
```

---

### 10. Get Contracts with Details and Invoices (Optimized)

**⚡ Performance-optimized version** with bulk quality schedule fetching.

**Endpoint:** `GET /api/contract/details-with-invoices/all/optimized`

**Response:** `200 OK` - Same structure as endpoint #9

**Recommended for production use.**

---

### 11. Get Contracts with Details, Invoices, and Loadings

Retrieves contracts with full details, invoices, AND contract loadings.

**Endpoint:** `GET /api/contract/details-with-invoices-loading/all`

**Response:** `200 OK`

```json
[
  {
    "id": 1,
    "contract_number": "TSCONT20260001",
    "seller_name": "ABC Trading Company",
    "commodityDetails": [
      /* as above */
    ],
    "invoices": [
      /* as above */
    ],
    "loadings": [
      {
        "id": 5,
        "contract_number": "TSCONT20260001",
        "invoice_id": 10,
        "date_of_loading": "2026-01-22",
        "truck_no": "MH12AB1234",
        "driver_mobile_no": "9876543210",
        "driver_name": "Ramesh Kumar",
        "loaded_quantity": 250,
        "created_at": "2026-01-22T14:30:00.000Z"
      }
    ]
  }
]
```

---

### 12. Get Contracts with Details, Invoices, and Loadings (Optimized)

**⚡ Performance-optimized version** with bulk quality schedule fetching.

**Endpoint:** `GET /api/contract/details-with-invoices-loading/all/optimized`

**Response:** `200 OK` - Same structure as endpoint #11

**Recommended for production use.**

---

### 13. Search Contracts

Search/filter contracts by multiple criteria.

**Endpoint:** `GET /api/contract/search`

**Query Parameters:**

- `contract_number` (string) - Partial match on contract number
- `seller_name` (string) - Partial match on seller entity name
- `buyer_name` (string) - Partial match on buyer entity name
- `commodity` (string) - Partial match on commodity category name
- `delivery_start_date` (date) - Contracts with delivery_period_from >= this date
- `delivery_end_date` (date) - Contracts with delivery_period_to <= this date
- `price` (number) - Exact match on commodity price

**Example Request:**

```
GET /api/contract/search?seller_name=ABC&commodity=Wheat&delivery_start_date=2026-02-01
```

**Response:** `200 OK` - Array of contracts matching criteria (same structure as "Get Contracts with Details")

**Search Behavior:**

- Multiple criteria are combined with AND logic
- String searches are case-insensitive partial matches
- Cancelled contracts are excluded from results
- Results are ordered by `created_at DESC`

---

## Common Field Descriptions

### Contract Fields

| Field                             | Type          | Description                                                                            |
| --------------------------------- | ------------- | -------------------------------------------------------------------------------------- |
| `id`                              | Integer       | Unique contract ID                                                                     |
| `contract_number`                 | String        | Auto-generated: `TSCONT{YEAR}{NNNN}` (4-digit sequential number, e.g., TSCONT20260001) |
| `broker_for`                      | String        | Who broker represents: `seller`, `buyer`, `both`                                       |
| `transportation_by`               | String        | Who handles transport: `seller`, `buyer`                                               |
| `seller_id`                       | Integer       | Seller entity ID (references `entities` table)                                         |
| `seller_representative_id`        | Integer       | Seller's rep user ID (references `users` table)                                        |
| `seller_broker_id`                | Integer       | Seller's broker entity ID                                                              |
| `seller_broker_representative_id` | Integer       | Seller broker's rep user ID                                                            |
| `seller_brokerage_amount`         | Decimal(10,2) | Brokerage amount for seller side                                                       |
| `seller_brokerage_amount_unit`    | String        | Unit: `MT`, `Quintal`, `Kg`, etc.                                                      |
| `buyer_id`                        | Integer       | Buyer entity ID                                                                        |
| `buyer_representative_id`         | Integer       | Buyer's rep user ID                                                                    |
| `buyer_broker_id`                 | Integer       | Buyer's broker entity ID                                                               |
| `buyer_broker_representative_id`  | Integer       | Buyer broker's rep user ID                                                             |
| `buyer_brokerage_amount`          | Decimal(10,2) | Brokerage amount for buyer side                                                        |
| `buyer_brokerage_amount_unit`     | String        | Unit: `MT`, `Quintal`, `Kg`, etc.                                                      |
| `incoterm`                        | String        | Incoterm: `FOB`, `CIF`, `CFR`, etc.                                                    |
| `origin`                          | String        | Origin location name                                                                   |
| `origin_latitude`                 | Decimal(10,8) | Origin GPS latitude                                                                    |
| `origin_longitude`                | Decimal(11,8) | Origin GPS longitude                                                                   |
| `destination`                     | String        | Destination location name                                                              |
| `destination_latitude`            | Decimal(10,8) | Destination GPS latitude                                                               |
| `destination_longitude`           | Decimal(11,8) | Destination GPS longitude                                                              |
| `delivery_period_from`            | Date          | Delivery period start date                                                             |
| `delivery_period_to`              | Date          | Delivery period end date                                                               |
| `delivery_basis`                  | String        | Delivery basis terms                                                                   |
| `quantity_quality_final_at`       | String        | Where quantity/quality finalized: `Origin`, `Destination`                              |
| `payment_term`                    | String        | Payment terms text                                                                     |
| `free_time`                       | Integer       | Free time allowed (number)                                                             |
| `free_time_unit`                  | String        | Free time unit: `days`, `hours`                                                        |
| `demurrage`                       | Decimal(10,2) | Demurrage charge amount                                                                |
| `demurrage_unit`                  | String        | Demurrage unit: `INR per day`, etc.                                                    |
| `others_terms`                    | Text          | Additional terms and conditions                                                        |
| `status`                          | String        | Contract status: `active`, `cancelled`                                                 |
| `company_id`                      | Integer       | Company that owns the contract                                                         |
| `entity_id`                       | Integer       | Main entity for this contract                                                          |
| `created_by`                      | Integer       | User ID who created the contract                                                       |
| `updated_by`                      | Integer       | User ID who last updated                                                               |
| `created_at`                      | Timestamp     | Creation timestamp                                                                     |
| `updated_at`                      | Timestamp     | Last update timestamp                                                                  |

### Commodity Detail Fields

| Field                        | Type          | Description                                          |
| ---------------------------- | ------------- | ---------------------------------------------------- |
| `id`                         | Integer       | Commodity detail ID                                  |
| `contract_id`                | Integer       | Parent contract ID                                   |
| `commodity_id`               | Integer       | Category ID (from `user_commodity_categories`)       |
| `commodity_subcategory_id`   | Integer       | Subcategory ID (from `user_commodity_subcategories`) |
| `commodity_variety_id`       | Integer       | Variety ID (from `user_commodity_varieties`)         |
| `quantity`                   | Decimal(10,2) | Contracted quantity                                  |
| `quantity_unit`              | String        | Unit: `MT`, `Quintal`, `Kg`, `Litre`                 |
| `price`                      | Decimal(10,2) | Price per unit                                       |
| `price_unit`                 | String        | Price unit: `INR per MT`, etc.                       |
| `tolerance`                  | Decimal(5,2)  | Tolerance percentage or absolute                     |
| `tolerance_type`             | String        | `percentage` or `absolute`                           |
| `quality_rebate_schedule_id` | String        | Quality rebate schedule ID                           |
| `notes`                      | Text          | Additional notes                                     |
| `created_by`                 | Integer       | User ID who created                                  |
| `updated_by`                 | Integer       | User ID who last updated                             |

---

## Performance Recommendations

### For Large Datasets

1. **Use Optimized Endpoints:**
   - `/api/contract/details/all/optimized` instead of `/api/contract/details/all`
   - `/api/contract/details-with-invoices/all/optimized` instead of `/api/contract/details-with-invoices/all`
   - `/api/contract/details-with-invoices-loading/all/optimized` instead of `/api/contract/details-with-invoices-loading/all`

2. **Why Optimized Versions are Faster:**
   - Standard: Makes N+1 database queries (one per quality rebate schedule)
   - Optimized: Makes 2 queries total (contracts + bulk quality schedules)
   - For 100 contracts with quality schedules: Standard ~101 queries vs Optimized ~2 queries

### Search vs List All

- Use `/api/contract/search` with filters instead of fetching all contracts and filtering client-side
- Search endpoint has indexed lookups on common fields

---

## Error Codes

| Code  | Description                          |
| ----- | ------------------------------------ |
| `200` | Success                              |
| `201` | Created successfully                 |
| `400` | Bad request (validation error)       |
| `401` | Unauthorized (missing/invalid token) |
| `404` | Contract not found                   |
| `500` | Server error                         |

---

## Data Relationships

```
Contract
  ├── Entity (entity_id) → Main entity
  ├── Entity (seller_id) → Seller
  ├── Entity (buyer_id) → Buyer
  ├── Entity (seller_broker_id) → Seller's broker
  ├── Entity (buyer_broker_id) → Buyer's broker
  ├── User (seller_representative_id) → Seller's rep
  ├── User (buyer_representative_id) → Buyer's rep
  ├── User (seller_broker_representative_id) → Seller broker's rep
  ├── User (buyer_broker_representative_id) → Buyer broker's rep
  ├── User (created_by) → Creator
  ├── User (updated_by) → Last updater
  ├── CommodityDetails[] (1:N)
  │   ├── UserCommodityCategory (commodity_id)
  │   ├── UserCommoditySubcategory (commodity_subcategory_id)
  │   ├── UserCommodityVariety (commodity_variety_id)
  │   └── QualityRebateSchedule (quality_rebate_schedule_id)
  │       └── QualityRebateScheduleDetail[] (1:N)
  ├── Invoices[] (1:N)
  └── ContractLoadings[] (1:N)
```

---

## Example Workflows

### 1. Create a Complete Contract

```bash
POST /api/contract/createcontract
Authorization: Bearer {token}

{
  "broker_for": "both",
  "seller_id": 1,
  "buyer_id": 2,
  "incoterm": "FOB",
  "origin": "Mumbai",
  "destination": "Delhi",
  "delivery_period_from": "2026-02-01",
  "delivery_period_to": "2026-02-28",
  "payment_term": "30 days",
  "commodityDetails": [
    {
      "commodity_id": 1,
      "quantity": 1000,
      "quantity_unit": "MT",
      "price": 45000,
      "price_unit": "INR per MT"
    }
  ]
}
```

### 2. Search and Display Contracts

```bash
# Search by seller name
GET /api/contract/search?seller_name=ABC
Authorization: Bearer {token}

# Search by commodity and date range
GET /api/contract/search?commodity=Wheat&delivery_start_date=2026-02-01
Authorization: Bearer {token}
```

### 3. Get Contract Full Details with Invoices and Loadings

```bash
GET /api/contract/details-with-invoices-loading/all/optimized
Authorization: Bearer {token}
```

---

## Notes

1. **Auto-Generated Fields:**
   - `contract_number` is auto-generated (do not send in request)
   - `company_id`, `created_by`, `updated_by` are derived from JWT token
   - `status` defaults to 'active'

2. **Cascading Operations:**
   - Amending a contract with `commodityDetails` will **replace all** existing commodity details
   - To preserve existing commodities, fetch current details first and include them in amendment

3. **Quality Rebate Schedules:**
   - Can be referenced by `schedule_id` (string) or database `id` (integer)
   - Details endpoints automatically fetch and include schedule information

4. **Optimized Endpoints:**
   - Always prefer optimized endpoints in production
   - Standard endpoints maintained for compatibility

---

**Last Updated:** January 23, 2026  
**API Version:** v3  
**Maintainer:** TradeSetu Development Team
