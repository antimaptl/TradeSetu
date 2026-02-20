# Contract Unloading API Documentation

## Overview

The Contract Unloading API manages the complete unloading process with a comprehensive workflow covering pre-unloading inspection, interim quality checks, post-unloading settlement, and consignment rejection scenarios. The system uses a master-detail relationship with one main table and four detail tables.

## Database Structure

### Main Table: Contract_Unloadings

Master table tracking the overall unloading process.

### Detail Tables:

1. **Pre_Unloading_Details** - Pre-unloading inspection and claims
2. **Interim_Unloading_Quality_Reports** - Multiple interim quality checks during unloading
3. **Post_Unloading_Details** - Final settlement and deductions after unloading
4. **Rejected_Consignments** - Rejection scenarios and settlement

## Unloading Workflow Statuses

- `pending` - Unloading not yet started
- `pre_unloading` - Pre-unloading inspection in progress
- `interim` - Partial unloading with interim checks
- `completed` - Unloading completed successfully
- `rejected` - Consignment rejected

---

## API Endpoints

### Base URL: `/api/contract-unloading`

---

## 1. CONTRACT UNLOADING MAIN OPERATIONS

### Create Contract Unloading

**POST** `/api/contract-unloading/add`

**Authorization:** Admin, Manager, PowerUser

**⚠️ DUPLICATE PREVENTION:** If a contract unloading record already exists for the provided `contract_number`, the API will return the existing record instead of creating a duplicate. The response will include `isExisting: true` to indicate this.

**⚠️ IMPORTANT - Frontend Integration:**
This endpoint is typically **called automatically by the backend** when the first Pre-Unloading form is submitted. If your frontend only has forms for Pre-Unloading, Interim Quality, Post-Unloading, and Rejected Consignments (but no main "Contract Unloading" form), you should:

1. **Option A (Recommended):** Submit only the main fields to create the parent record, then use individual detail endpoints:

```json
{
  "contract_loading_id": 1,
  "contract_number": "CNT202501001",
  "contract_id": 1,
  "invoice_id": 1,
  "expected_arrival_date": "2026-01-20T10:00:00",
  "actual_arrival_date": "2026-01-20T09:45:00",
  "destination_location": "Mumbai Warehouse, Andheri East",
  "unloading_status": "pending"
}
```

2. **Option B:** Check if unloading record exists before submitting Pre-Unloading form. If not, auto-create it with minimal data.

3. **Option C (Backend modification needed):** Modify the Pre-Unloading endpoint to auto-create the parent Contract_Unloading if it doesn't exist.

---

**Full Request Body** (if creating with all details at once):

```json
{
  "contract_loading_id": 1,
  "contract_number": "CNT202501001",
  "contract_id": 1,
  "invoice_id": 1,
  "expected_arrival_date": "2026-01-20T10:00:00",
  "actual_arrival_date": "2026-01-20T09:45:00",
  "destination_location": "Mumbai Warehouse, Andheri East",
  "unloading_status": "pending",

  "pre_unloading_detail": {
    "pre_claim_quality_report": "/uploads/pre_quality_report.pdf",
    "pre_claim_weight_scale_ticket": "/uploads/pre_weight_ticket.pdf",
    "surveyor_witness_sent": "yes",
    "sampling_video": "/uploads/sampling_video.mp4",
    "accept_pre_loading_reports": "pending",
    "remarks": "Initial inspection pending"
  },

  "interim_reports": [
    {
      "interim_quality_report": "/uploads/interim_report_1.pdf",
      "stop_further_unloading": "no",
      "sampling_video": "/uploads/interim_video_1.mp4",
      "accept_interim_report": "accepted",
      "remarks": "First batch quality acceptable"
    }
  ],

  "post_unloading_detail": {
    "date_of_completion_of_unloading": "2026-01-20T16:00:00",
    "quantity_at_destination": 980.5,
    "quantity_unit": "quintals",
    "shortfall_in_quantity": 19.5,
    "shortfall_quantity_unit": "quintals",
    "total_amount_of_deduction_claimed": 15000.0,
    "final_weight_scale_ticket": "/uploads/final_weight.pdf",
    "final_quality_report": "/uploads/final_quality.pdf",
    "deduction_discount_calculation": "/uploads/deduction_calc.xlsx",
    "status_of_claim": "pending",
    "remarks": "Awaiting claim approval"
  },

  "rejected_consignments": [
    {
      "reason_for_rejection": "Quality not meeting contract specifications",
      "settlement_amount_for_non_delivery": 50000.0,
      "sampling_video": "/uploads/rejection_video.mp4",
      "quality_report": "/uploads/rejection_quality.pdf",
      "settlement_calculation": "/uploads/settlement_calc.pdf",
      "surveyor_witness_sent": "yes",
      "redeliver_the_consignment": "no",
      "pay_the_settlement_amount": "pending",
      "rejection_date": "2026-01-20T14:00:00",
      "remarks": "Consignment rejected due to moisture content"
    }
  ]
}
```

**Response:**

```json
{
  "message": "Contract unloading created successfully",
  "contractUnloading": {
    "id": 1,
    "contract_loading_id": 1,
    "contract_number": "CNT202501001",
    "unloading_status": "pending",
    "destination_location": "Mumbai Warehouse, Andheri East",
    "preUnloadingDetail": {
      /* ... */
    },
    "interimReports": [
      /* ... */
    ],
    "postUnloadingDetail": {
      /* ... */
    },
    "rejectedConsignments": [
      /* ... */
    ],
    "contractLoading": {
      /* ... */
    },
    "Invoice": {
      /* ... */
    }
  }
}
```

**Response (if record already exists):**

```json
{
  "message": "Contract unloading record already exists for this contract",
  "contractUnloading": {
    "id": 1,
    "contract_loading_id": 1,
    "contract_number": "CNT202501001",
    "unloading_status": "pre_unloading",
    "destination_location": "Mumbai Warehouse, Andheri East",
    "preUnloadingDetail": {
      /* existing data */
    },
    "interimReports": [
      /* existing data */
    ],
    "postUnloadingDetail": null,
    "rejectedConsignments": [],
    "contractLoading": {
      /* ... */
    },
    "Invoice": {
      /* ... */
    }
  },
  "isExisting": true
}
```

**Frontend Handling:**

```javascript
// Check the response to determine if record was newly created or already exists
const response = await fetch("/api/contract-unloading/add", {
  method: "POST",
  body: JSON.stringify(data),
});

const result = await response.json();

if (result.isExisting) {
  // Record already exists, use the returned ID
  console.log("Using existing unloading record:", result.contractUnloading.id);
} else {
  // New record created
  console.log("Created new unloading record:", result.contractUnloading.id);
}

// In both cases, you can proceed with the returned unloading ID
const unloadingId = result.contractUnloading.id;
```

---

### Get All Contract Unloadings

**GET** `/api/contract-unloading/`

**Authorization:** All authenticated users

Retrieves all contract unloadings with all associated details.

**Response:**

```json
[
  {
    "id": 1,
    "contract_loading_id": 1,
    "contract_number": "CNT202501001",
    "unloading_status": "completed",
    "expected_arrival_date": "2026-01-20T10:00:00.000Z",
    "actual_arrival_date": "2026-01-20T09:45:00.000Z",
    "destination_location": "Mumbai Warehouse",
    "preUnloadingDetail": {
      /* ... */
    },
    "interimReports": [
      /* ... */
    ],
    "postUnloadingDetail": {
      /* ... */
    },
    "rejectedConsignments": [
      /* ... */
    ],
    "created_at": "2026-01-17T10:00:00.000Z"
  }
]
```

---

### Get Contract Unloading by ID

**GET** `/api/contract-unloading/:id`

**Authorization:** All authenticated users

**Response:** Single contract unloading object with all details.

---

### Update Contract Unloading

**PUT** `/api/contract-unloading/:id`

**Authorization:** Admin, Manager, PowerUser

Update main unloading information (status, dates, location).

**Request Body:**

```json
{
  "expected_arrival_date": "2026-01-21T10:00:00",
  "actual_arrival_date": "2026-01-21T09:30:00",
  "destination_location": "Mumbai Warehouse - Updated Address",
  "unloading_status": "pre_unloading"
}
```

---

### Delete Contract Unloading

**DELETE** `/api/contract-unloading/:id`

**Authorization:** Admin, Manager, PowerUser

**Note:** Cascades to all detail tables (Pre, Interim, Post, Rejected).

---

### Search Contract Unloadings

**GET** `/api/contract-unloading/search`

**Authorization:** All authenticated users

**Query Parameters:**

- `contract_number` - Search by contract number (partial match)
- `contract_loading_id` - Filter by contract loading ID
- `unloading_status` - Filter by status (pending, pre_unloading, interim, completed, rejected)
- `destination_location` - Search by location (partial match)

**Example:**

```
GET /api/contract-unloading/search?unloading_status=completed&destination_location=Mumbai
```

---

## 2. PRE-UNLOADING DETAILS

### Add/Update Pre-Unloading Detail

**POST** `/api/contract-unloading/:id/pre-unloading`

**Authorization:** Admin, Manager, PowerUser

Records pre-unloading inspection details, quality claims, and surveyor involvement.

**⚠️ NOTE:** All fields are **optional**. You can submit this endpoint with partial data and update remaining fields later.

**Minimal Request Example:**

```json
{
  "remarks": "Pre-inspection started"
}
```

**Full Request Body Example:**

```json
{
  "pre_claim_quality_report": "/uploads/pre_quality_report.pdf",
  "pre_claim_weight_scale_ticket": "/uploads/pre_weight_ticket.pdf",
  "surveyor_witness_sent": "yes",
  "sampling_video": "/uploads/sampling_video.mp4",
  "accept_pre_loading_reports": "accepted",
  "remarks": "Pre-inspection completed successfully"
}
```

**Common Frontend Workflow:**

1. **Initial submission** - Submit with minimal/no data to create the record
2. **File uploads** - Upload documents separately, then update with file paths
3. **Final update** - Submit complete data after all documents are uploaded

**Response:**

```json
{
  "message": "Pre-unloading detail saved successfully",
  "preUnloadingDetail": {
    "id": 1,
    "contract_unloading_id": 1,
    "pre_claim_quality_report": "/uploads/pre_quality_report.pdf",
    "surveyor_witness_sent": "yes",
    "accept_pre_loading_reports": "accepted"
  }
}
```

---

### Get Pre-Unloading Detail

**GET** `/api/contract-unloading/:id/pre-unloading`

**Authorization:** All authenticated users

**Response:** Pre-unloading detail object or 404 if not found.

---

## 3. INTERIM UNLOADING QUALITY REPORTS

Multiple interim reports can be created during the unloading process.

### Add Interim Report

**POST** `/api/contract-unloading/:id/interim-report`

**Authorization:** Admin, Manager, PowerUser

**⚠️ NOTE:** All fields are **optional**. You can submit with partial data and update later.

**Request Body:**

```json
{
  "interim_quality_report": "/uploads/interim_report_1.pdf",
  "stop_further_unloading": "no",
  "sampling_video": "/uploads/interim_video_1.mp4",
  "accept_interim_report": "accepted",
  "remarks": "Quality acceptable, continue unloading"
}
```

**Field: `stop_further_unloading`**

- `yes` - Stop unloading and return the truck
- `no` - Continue unloading

**Response:**

```json
{
  "message": "Interim report added successfully",
  "interimReport": {
    "id": 1,
    "contract_unloading_id": 1,
    "interim_quality_report": "/uploads/interim_report_1.pdf",
    "stop_further_unloading": "no",
    "accept_interim_report": "accepted"
  }
}
```

---

### Get All Interim Reports

**GET** `/api/contract-unloading/:id/interim-reports`

**Authorization:** All authenticated users

**Response:**

```json
[
  {
    "id": 1,
    "contract_unloading_id": 1,
    "interim_quality_report": "/uploads/interim_report_1.pdf",
    "stop_further_unloading": "no",
    "accept_interim_report": "accepted",
    "created_at": "2026-01-20T12:00:00.000Z"
  },
  {
    "id": 2,
    "contract_unloading_id": 1,
    "interim_quality_report": "/uploads/interim_report_2.pdf",
    "stop_further_unloading": "yes",
    "accept_interim_report": "rejected",
    "remarks": "Quality deteriorated, stop unloading",
    "created_at": "2026-01-20T14:00:00.000Z"
  }
]
```

---

### Update Interim Report

**PUT** `/api/contract-unloading/:id/interim-report/:reportId`

**Authorization:** Admin, Manager, PowerUser

**Request Body:** Same as Add Interim Report

---

### Delete Interim Report

**DELETE** `/api/contract-unloading/:id/interim-report/:reportId`

**Authorization:** Admin, Manager, PowerUser

---

## 4. POST-UNLOADING DETAILS

### Add/Update Post-Unloading Detail

**POST** `/api/contract-unloading/:id/post-unloading`

**Authorization:** Admin, Manager, PowerUser

Records final unloading completion, quantity verification, shortfalls, and deduction claims.

**⚠️ NOTE:** All fields are **optional**. You can submit with partial data and update later as documents are uploaded.

**Request Body:**

```json
{
  "date_of_completion_of_unloading": "2026-01-20T16:00:00",
  "quantity_at_destination": 980.5,
  "quantity_unit": "quintals",
  "shortfall_in_quantity": 19.5,
  "shortfall_quantity_unit": "quintals",
  "total_amount_of_deduction_claimed": 15000.0,
  "final_weight_scale_ticket": "/uploads/final_weight.pdf",
  "final_quality_report": "/uploads/final_quality.pdf",
  "deduction_discount_calculation": "/uploads/deduction_calc.xlsx",
  "status_of_claim": "pending",
  "remarks": "Awaiting buyer approval on deduction claim"
}
```

**Field: `status_of_claim`**

- `pending` - Claim submitted, awaiting decision
- `accepted` - Claim accepted by buyer
- `dispute` - Claim disputed, requires resolution

**Response:**

```json
{
  "message": "Post-unloading detail saved successfully",
  "postUnloadingDetail": {
    "id": 1,
    "contract_unloading_id": 1,
    "quantity_at_destination": "980.50",
    "shortfall_in_quantity": "19.50",
    "total_amount_of_deduction_claimed": "15000.00",
    "status_of_claim": "pending"
  }
}
```

---

### Get Post-Unloading Detail

**GET** `/api/contract-unloading/:id/post-unloading`

**Authorization:** All authenticated users

**Response:** Post-unloading detail object or 404 if not found.

---

## 5. REJECTED CONSIGNMENTS

Multiple rejection records can be created (e.g., partial rejections, different reasons).

### Add Rejected Consignment

**POST** `/api/contract-unloading/:id/rejected-consignment`

**Authorization:** Admin, Manager, PowerUser

**⚠️ NOTE:** Only `reason_for_rejection` is **required**. All other fields are optional and can be updated later.

**Minimal Request Example:**

```json
{
  "reason_for_rejection": "Quality does not meet contract specifications"
}
```

**Full Request Body Example:**

```json
{
  "reason_for_rejection": "Quality does not meet contract specifications - high moisture content",
  "settlement_amount_for_non_delivery": 50000.0,
  "sampling_video": "/uploads/rejection_video.mp4",
  "quality_report": "/uploads/rejection_quality_report.pdf",
  "settlement_calculation": "/uploads/settlement_calculation.pdf",
  "surveyor_witness_sent": "yes",
  "redeliver_the_consignment": "no",
  "pay_the_settlement_amount": "pending",
  "rejection_date": "2026-01-20T14:00:00",
  "remarks": "Buyer rejected due to moisture exceeding 14%"
}
```

**Required Field:** `reason_for_rejection` (all others optional)

**Response:**

```json
{
  "message": "Rejected consignment added successfully",
  "rejectedConsignment": {
    "id": 1,
    "contract_unloading_id": 1,
    "reason_for_rejection": "Quality does not meet contract specifications",
    "settlement_amount_for_non_delivery": "50000.00",
    "surveyor_witness_sent": "yes",
    "redeliver_the_consignment": "no",
    "pay_the_settlement_amount": "pending"
  }
}
```

---

### Get All Rejected Consignments

**GET** `/api/contract-unloading/:id/rejected-consignments`

**Authorization:** All authenticated users

**Response:**

```json
[
  {
    "id": 1,
    "contract_unloading_id": 1,
    "reason_for_rejection": "Quality not meeting specifications",
    "settlement_amount_for_non_delivery": "50000.00",
    "surveyor_witness_sent": "yes",
    "redeliver_the_consignment": "no",
    "pay_the_settlement_amount": "yes",
    "rejection_date": "2026-01-20T14:00:00.000Z"
  }
]
```

---

### Update Rejected Consignment

**PUT** `/api/contract-unloading/:id/rejected-consignment/:rejectionId`

**Authorization:** Admin, Manager, PowerUser

**Request Body:** Same as Add Rejected Consignment

---

### Delete Rejected Consignment

**DELETE** `/api/contract-unloading/:id/rejected-consignment/:rejectionId`

**Authorization:** Admin, Manager, PowerUser

---

## Complete Workflow Examples

### Frontend Form Flow (Recommended Approach)

When your frontend has separate forms for each stage, follow this workflow:

**Step 1: User selects a Contract Loading from list and clicks "Start Unloading"**

- Frontend calls: `POST /api/contract-unloading/add`
- Send only essential fields from the Contract Loading record:

```json
POST /api/contract-unloading/add
{
  "contract_loading_id": 1,
  "contract_number": "CNT001",
  "contract_id": 1,
  "invoice_id": 1,
  "expected_arrival_date": "2026-01-20T10:00:00",
  "destination_location": "Mumbai Warehouse",
  "unloading_status": "pending"
}
// Response: { id: 1, ... }
// Store this unloading_id in your frontend state
```

**Step 2: User fills Pre-Unloading Inspection Form**

```json
POST /api/contract-unloading/1/pre-unloading
{
  "pre_claim_quality_report": "/uploads/pre_quality.pdf",
  "surveyor_witness_sent": "yes",
  "accept_pre_loading_reports": "accepted"
}
```

**Step 3: During unloading, user submits Interim Quality Check form(s)**

```json
POST /api/contract-unloading/1/interim-report
{
  "interim_quality_report": "/uploads/interim.pdf",
  "stop_further_unloading": "no",
  "accept_interim_report": "accepted"
}
// Can be called multiple times during unloading
```

**Step 4: After unloading completes, user fills Post-Unloading Form**

```json
POST /api/contract-unloading/1/post-unloading
{
  "date_of_completion_of_unloading": "2026-01-20T16:00:00",
  "quantity_at_destination": 980.50,
  "shortfall_in_quantity": 19.50,
  "total_amount_of_deduction_claimed": 15000.00,
  "status_of_claim": "pending"
}
```

**Step 5: Frontend auto-updates main status**

```json
PUT /api/contract-unloading/1
{
  "unloading_status": "completed"
}
```

---

### Alternative: Backend Auto-Creation

If you want to skip Step 1 entirely, the Pre-Unloading endpoint could be modified to check if a Contract_Unloading exists, and create it automatically if not. This requires a backend code change.

---

### Scenario 1: Successful Unloading with Deduction (API-level)

```json
// Step 1: Create Contract Unloading
POST /api/contract-unloading/add
{
  "contract_loading_id": 1,
  "contract_number": "CNT001",
  "destination_location": "Mumbai Warehouse",
  "unloading_status": "pending"
}

// Step 2: Pre-Unloading Inspection
POST /api/contract-unloading/1/pre-unloading
{
  "pre_claim_quality_report": "/uploads/pre_quality.pdf",
  "surveyor_witness_sent": "yes",
  "accept_pre_loading_reports": "accepted"
}

// Step 3: Interim Quality Check (during unloading)
POST /api/contract-unloading/1/interim-report
{
  "interim_quality_report": "/uploads/interim.pdf",
  "stop_further_unloading": "no",
  "accept_interim_report": "accepted"
}

// Step 4: Complete Unloading with Deduction
POST /api/contract-unloading/1/post-unloading
{
  "date_of_completion_of_unloading": "2026-01-20T16:00:00",
  "quantity_at_destination": 980.50,
  "shortfall_in_quantity": 19.50,
  "total_amount_of_deduction_claimed": 15000.00,
  "status_of_claim": "pending"
}

// Step 5: Update Main Status
PUT /api/contract-unloading/1
{
  "unloading_status": "completed"
}
```

---

### Scenario 2: Rejection During Interim Check

```json
// Step 1-2: Same as above

// Step 3: Interim Check - Quality Issue Found
POST /api/contract-unloading/1/interim-report
{
  "interim_quality_report": "/uploads/interim_failed.pdf",
  "stop_further_unloading": "yes",
  "accept_interim_report": "rejected",
  "remarks": "Quality deteriorated, stop unloading immediately"
}

// Step 4: Record Rejection
POST /api/contract-unloading/1/rejected-consignment
{
  "reason_for_rejection": "Quality deteriorated during unloading",
  "settlement_amount_for_non_delivery": 50000.00,
  "surveyor_witness_sent": "yes",
  "redeliver_the_consignment": "no",
  "pay_the_settlement_amount": "pending"
}

// Step 5: Update Status
PUT /api/contract-unloading/1
{
  "unloading_status": "rejected"
}
```

---

### Scenario 3: Partial Rejection

```json
// Complete unloading but reject portion due to quality
POST /api/contract-unloading/1/post-unloading
{
  "quantity_at_destination": 800.00,
  "shortfall_in_quantity": 200.00,
  "status_of_claim": "pending"
}

POST /api/contract-unloading/1/rejected-consignment
{
  "reason_for_rejection": "200 quintals rejected due to quality issues",
  "settlement_amount_for_non_delivery": 80000.00,
  "surveyor_witness_sent": "yes",
  "redeliver_the_consignment": "no"
}
```

---

## Field Reference

### Pre-Unloading Fields

| Field                         | Type   | Required | Options/Format                    |
| ----------------------------- | ------ | -------- | --------------------------------- |
| pre_claim_quality_report      | String | No       | File path                         |
| pre_claim_weight_scale_ticket | String | No       | File path                         |
| surveyor_witness_sent         | Enum   | No       | 'yes', 'no'                       |
| sampling_video                | String | No       | File path                         |
| accept_pre_loading_reports    | Enum   | No       | 'accepted', 'rejected', 'pending' |
| remarks                       | Text   | No       | -                                 |

### Interim Report Fields

| Field                  | Type   | Required | Options/Format                    |
| ---------------------- | ------ | -------- | --------------------------------- |
| interim_quality_report | String | No       | File path                         |
| stop_further_unloading | Enum   | No       | 'yes', 'no'                       |
| sampling_video         | String | No       | File path                         |
| accept_interim_report  | Enum   | No       | 'accepted', 'rejected', 'pending' |
| remarks                | Text   | No       | -                                 |

## Best Practices

1. **Initial Record Creation:** When user starts unloading process from frontend, create the main Contract_Unloading record first with minimal data (contract_loading_id, contract_number, destination_location, status='pending')
2. **Duplicate Prevention:** The API automatically prevents duplicate unloading records for the same contract_number. If a record exists, it returns the existing record with `isExisting: true`
3. **Workflow Order:** Follow the natural workflow: Create Main Record → Pre-Unloading → Interim (if needed) → Post-Unloading or Rejection
4. **Partial Data Submission:** All detail endpoints accept partial data. You can:
   | quantity_unit | String | No | kg, quintals, tonnes |
   | shortfall_in_quantity | Decimal | No | 15,2 |
   | shortfall_quantity_unit | String | No | kg, quintals, tonnes |
   | total_amount_of_deduction_claimed | Decimal | No | 15,2 |
   | final_weight_scale_ticket | String | No | File path |
   | final_quality_report | String | No | File path |
   | deduction_discount_calculation | String | No | File path |
   | status_of_claim | Enum | No | 'dispute', 'accepted', 'pending' |
   | remarks | Text | No | - |

### Rejected Consignment Fields

| Field                              | Type    | Required | Options/Format         |
| ---------------------------------- | ------- | -------- | ---------------------- |
| reason_for_rejection               | Text    | **Yes**  | -                      |
| settlement_amount_for_non_delivery | Decimal | No       | 15,2                   |
| sampling_video                     | String  | No       | File path              |
| quality_report                     | String  | No       | File path              |
| settlement_calculation             | String  | No       | File path              |
| surveyor_witness_sent              | Enum    | No       | 'yes', 'no'            |
| redeliver_the_consignment          | Enum    | No       | 'yes', 'no'            |
| pay_the_settlement_amount          | Enum    | No       | 'yes', 'no', 'pending' |
| rejection_date                     | Date    | No       | ISO 8601               |
| remarks                            | Text    | No       | -                      |

---

## Error Responses

```json
// 400 - Bad Request
{
  "error": "Missing required fields: contract_loading_id, contract_number"
}

// 400 - Contract Loading Mismatch
{
  "error": "Contract loading does not belong to the specified contract"
}

// 404 - Not Found
{
  "error": "Contract loading not found"
}

// 404 - Not Found
{
  "error": "Contract unloading not found"
}
```

---

## Cross-Company Access Notes

**Important:** The unloading process involves cross-company data access:

1. **Contract Loading Records:** Created by the **seller company** with their `company_id`
2. **Contract Unloading Records:** Created by the **buyer company** with their `company_id`
3. **Cross-Access Requirement:** The buyer company needs to access seller's loading records to create unloading entries

**How it works:**

- When buyer creates an unloading record using `contract_loading_id`, the system validates:
  - The contract loading exists (regardless of company_id)
  - The loading belongs to the same contract as specified in `contract_id`
  - The user has buyer company permissions for the contract
- This allows buyers to link their unloading records to seller's loading records without company_id restrictions

**Security:** Permission checks ensure only authorized buyer companies can create unloading records for their contracts.

---

## Best Practices

1. **Initial Record Creation:** When user starts unloading process from frontend, create the main Contract_Unloading record first with minimal data (contract_loading_id, contract_number, destination_location, status='pending')
2. **Workflow Order:** Follow the natural workflow: Create Main Record → Pre-Unloading → Interim (if needed) → Post-Unloading or Rejection
3. **Partial Data Submission:** All detail endpoints accept partial data. You can:
   - Submit initial record with minimal/no data
   - Upload files separately to your file server
   - Call the same endpoint again with updated data including file paths
4. **Status Updates:** Automatically update `unloading_status` after each stage completion (pending → pre_unloading → interim → completed/rejected)
5. **Document Uploads:**
   - Upload files to your file storage first
   - Get the file paths/URLs
   - Call the API endpoint with the file paths in the request body
   - You can update the same record multiple times as documents become available
6. **Multiple Interim Reports:** Create separate interim reports at different unloading stages to track quality progression
7. **Surveyor Involvement:** Set `surveyor_witness_sent` to 'yes' for disputed/critical situations
8. **Settlement Documentation:** Always upload `settlement_calculation` for rejected consignments
9. **Frontend State Management:** Store the `contract_unloading_id` in your frontend state after creating the main record, then use it for all subsequent detail form submissions
10. **Update Pattern:** The same POST endpoints work for both creating and updating detail records - the backend automatically detects if a record exists and updates it, or creates a new one if it doesn't exist

11. **Initial Record Creation:** When user starts unloading process from frontend, create the main Contract_Unloading record first with minimal data (contract_loading_id, contract_number, destination_location, status='pending')
12. **Workflow Order:** Follow the natural workflow: Create Main Record → Pre-Unloading → Interim (if needed) → Post-Unloading or Rejection
13. **Status Updates:** Automatically update `unloading_status` after each stage completion (pending → pre_unloading → interim → completed/rejected)
14. **Document Uploads:** Upload files first, then store their paths in the API calls
15. **Multiple Interim Reports:** Create separate interim reports at different unloading stages to track quality progression
16. **Surveyor Involvement:** Set `surveyor_witness_sent` to 'yes' for disputed/critical situations
17. **Settlement Documentation:** Always upload `settlement_calculation` for rejected consignments
18. **Frontend State Management:** Store the `contract_unloading_id` in your frontend state after creating the main record, then use it for all subsequent detail form submissions

---

## Database Relationships

```

Contract_Unloadings (1) → (1) Pre_Unloading_Details
Contract_Unloadings (1) → (0..n) Interim_Unloading_Quality_Reports
Contract_Unloadings (1) → (1) Post_Unloading_Details
Contract_Unloadings (1) → (0..n) Rejected_Consignments
Contract_Unloadings (n) → (1) Contract_Loadings

```

**CASCADE DELETE:** Deleting a Contract_Unloading will automatically delete all associated detail records.

```

```
