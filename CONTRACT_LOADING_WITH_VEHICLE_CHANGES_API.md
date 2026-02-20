# Contract Loading API with Vehicle Change Details

## Overview

The Contract Loading API now supports vehicle change tracking through a master-detail relationship, similar to the Quality Rebate Schedule structure. Each Contract Loading can have multiple Vehicle Change Details to track when cargo is transferred between vehicles during transportation.

## Table Structure

### Contract_Loadings (Master Table)

Main contract loading information with original vehicle details.

### Vehicle_Changed_Details (Detail Table)

Records of vehicle changes during transportation with fields:

- `contract_loading_id` - Reference to Contract Loading
- `truck_no` - New truck number after change
- `driver_name` - New driver name
- `driver_mobile_no` - New driver mobile number
- `quantity_shifted` - Quantity transferred to new vehicle
- `reason_for_change` - Reason for vehicle change
- `place_of_change` - Location where change occurred
- `date_of_change` - Date and time of change

## API Endpoints

### 1. Create Contract Loading (with optional vehicle changes)

**POST** `/api/contract-loading/add`

**Authorization:** Admin, Manager, PowerUser

**Request Body:**

```json
{
  "contract_number": "CNT202501001",
  "contract_id": 1,
  "invoice_id": 1,
  "date_of_loading": "2026-01-15T10:00:00",
  "truck_no": "MH12AB1234",
  "driver_name": "John Doe",
  "driver_mobile_no": "9876543210",
  "loaded_quantity": 1000.5,
  "invoice_number": "INV001",
  "bilti": "/uploads/bilti.pdf",
  "weight_scale_ticket": "/uploads/weight.pdf",
  "quality_report": "/uploads/quality.pdf",
  "mandi_noc": "/uploads/noc.pdf",
  "e_way_bill": "/uploads/eway.pdf",
  "insurance": "/uploads/insurance.pdf",
  "other_documents": "/uploads/other.pdf",
  "vehicle_changes": [
    {
      "truck_no": "MH14CD5678",
      "driver_name": "Jane Smith",
      "driver_mobile_no": "9876543211",
      "quantity_shifted": 500.25,
      "reason_for_change": "Vehicle breakdown",
      "place_of_change": "Mumbai Highway Toll Plaza",
      "date_of_change": "2026-01-15T15:30:00"
    },
    {
      "truck_no": "MH16EF9012",
      "driver_name": "Mike Johnson",
      "driver_mobile_no": "9876543212",
      "quantity_shifted": 500.25,
      "reason_for_change": "Weight redistribution",
      "place_of_change": "Pune Station",
      "date_of_change": "2026-01-15T18:00:00"
    }
  ]
}
```

**Response:**

```json
{
  "message": "Contract loading created successfully",
  "contractLoading": {
    "id": 1,
    "contract_number": "CNT202501001",
    "truck_no": "MH12AB1234",
    "loaded_quantity": "1000.50",
    "vehicleChanges": [
      {
        "id": 1,
        "truck_no": "MH14CD5678",
        "quantity_shifted": "500.25",
        "reason_for_change": "Vehicle breakdown",
        "place_of_change": "Mumbai Highway Toll Plaza",
        "date_of_change": "2026-01-15T15:30:00.000Z"
      },
      {
        "id": 2,
        "truck_no": "MH16EF9012",
        "quantity_shifted": "500.25",
        "reason_for_change": "Weight redistribution",
        "place_of_change": "Pune Station",
        "date_of_change": "2026-01-15T18:00:00.000Z"
      }
    ]
  }
}
```

### 2. Get All Contract Loadings (with vehicle changes)

**GET** `/api/contract-loading/`

**Authorization:** All authenticated users

**Response:**

```json
[
  {
    "id": 1,
    "contract_number": "CNT202501001",
    "truck_no": "MH12AB1234",
    "loaded_quantity": "1000.50",
    "vehicleChanges": [
      {
        "id": 1,
        "truck_no": "MH14CD5678",
        "quantity_shifted": "500.25",
        "reason_for_change": "Vehicle breakdown",
        "place_of_change": "Mumbai Highway Toll Plaza",
        "date_of_change": "2026-01-15T15:30:00.000Z"
      }
    ],
    "Invoice": {
      "id": 1,
      "invoice_no": "INV001",
      "type_of_invoice": "Purchase",
      "invoiced_amount": "50000.00"
    }
  }
]
```

### 3. Get Contract Loading by ID

**GET** `/api/contract-loading/:id`

**Authorization:** All authenticated users

**Response:** Single contract loading object with vehicle changes

### 4. Update Contract Loading (with vehicle changes)

**PUT** `/api/contract-loading/:id`

**Authorization:** Admin, Manager, PowerUser

**Request Body:**

```json
{
  "contract_number": "CNT202501001",
  "truck_no": "MH12AB1234",
  "loaded_quantity": 1200.0,
  "vehicle_changes": [
    {
      "truck_no": "MH14CD5678",
      "driver_name": "Jane Smith",
      "driver_mobile_no": "9876543211",
      "quantity_shifted": 600.0,
      "reason_for_change": "Vehicle breakdown",
      "place_of_change": "Mumbai Highway Toll Plaza",
      "date_of_change": "2026-01-15T15:30:00"
    }
  ]
}
```

**Note:** Providing `vehicle_changes` array will replace all existing vehicle changes. Omit this field to keep existing vehicle changes unchanged.

### 5. Add Vehicle Change to Existing Contract Loading

**POST** `/api/contract-loading/:id/vehicle-change`

**Authorization:** Admin, Manager, PowerUser

**Request Body:**

```json
{
  "truck_no": "MH14CD5678",
  "driver_name": "Jane Smith",
  "driver_mobile_no": "9876543211",
  "quantity_shifted": 500.25,
  "reason_for_change": "Vehicle breakdown",
  "place_of_change": "Mumbai Highway Toll Plaza",
  "date_of_change": "2026-01-15T15:30:00"
}
```

**Response:**

```json
{
  "message": "Vehicle change added successfully",
  "vehicleChange": {
    "id": 3,
    "contract_loading_id": 1,
    "truck_no": "MH14CD5678",
    "driver_name": "Jane Smith",
    "quantity_shifted": "500.25",
    "reason_for_change": "Vehicle breakdown",
    "place_of_change": "Mumbai Highway Toll Plaza",
    "date_of_change": "2026-01-15T15:30:00.000Z"
  }
}
```

### 6. Get Vehicle Changes for a Contract Loading

**GET** `/api/contract-loading/:id/vehicle-changes`

**Authorization:** All authenticated users

**Response:**

```json
[
  {
    "id": 1,
    "contract_loading_id": 1,
    "truck_no": "MH14CD5678",
    "driver_name": "Jane Smith",
    "driver_mobile_no": "9876543211",
    "quantity_shifted": "500.25",
    "reason_for_change": "Vehicle breakdown",
    "place_of_change": "Mumbai Highway Toll Plaza",
    "date_of_change": "2026-01-15T15:30:00.000Z",
    "created_at": "2026-01-15T10:00:00.000Z",
    "updated_at": "2026-01-15T10:00:00.000Z"
  }
]
```

### 7. Delete Vehicle Change

**DELETE** `/api/contract-loading/:id/vehicle-change/:changeId`

**Authorization:** Admin, Manager, PowerUser

**Response:**

```json
{
  "message": "Vehicle change deleted successfully"
}
```

### 8. Search Contract Loadings

**GET** `/api/contract-loading/search?contract_number=CNT&truck_no=MH12&date_of_loading_from=2026-01-01&date_of_loading_to=2026-01-31&invoice_id=1`

**Authorization:** All authenticated users

**Query Parameters:**

- `contract_number` - Search by contract number (partial match)
- `truck_no` - Search by truck number (partial match)
- `date_of_loading_from` - Start date filter
- `date_of_loading_to` - End date filter
- `invoice_id` - Filter by invoice ID

### 9. Get Contract Loadings by Contract Number

**GET** `/api/contract-loading/contract/:contract_number`

**Authorization:** All authenticated users

### 10. Delete Contract Loading

**DELETE** `/api/contract-loading/:id`

**Authorization:** Admin, Manager, PowerUser

**Note:** Deleting a contract loading will automatically delete all associated vehicle changes (CASCADE).

## Field Validations

### Contract Loading (Required Fields)

- `contract_number` - String, required
- `date_of_loading` - Date, required
- `truck_no` - String, required
- `loaded_quantity` - Decimal, required

### Vehicle Change Detail (Required Fields)

- `truck_no` - String, required
- `quantity_shifted` - Decimal, required
- `reason_for_change` - Text, required
- `place_of_change` - String, required
- `date_of_change` - Date, required

## Use Cases

### Scenario 1: Simple Loading (No Vehicle Change)

```json
POST /api/contract-loading/add
{
  "contract_number": "CNT001",
  "date_of_loading": "2026-01-15T10:00:00",
  "truck_no": "MH12AB1234",
  "loaded_quantity": 1000
}
```

### Scenario 2: Loading with Vehicle Breakdown

```json
POST /api/contract-loading/add
{
  "contract_number": "CNT001",
  "date_of_loading": "2026-01-15T10:00:00",
  "truck_no": "MH12AB1234",
  "loaded_quantity": 1000,
  "vehicle_changes": [
    {
      "truck_no": "MH14CD5678",
      "quantity_shifted": 1000,
      "reason_for_change": "Original truck broke down",
      "place_of_change": "Highway Service Station",
      "date_of_change": "2026-01-15T14:00:00"
    }
  ]
}
```

### Scenario 3: Partial Load Transfer

```json
{
  "vehicle_changes": [
    {
      "truck_no": "MH14CD5678",
      "quantity_shifted": 500,
      "reason_for_change": "Weight limit exceeded",
      "place_of_change": "Toll Plaza",
      "date_of_change": "2026-01-15T12:00:00"
    },
    {
      "truck_no": "MH16EF9012",
      "quantity_shifted": 500,
      "reason_for_change": "Weight redistribution",
      "place_of_change": "Toll Plaza",
      "date_of_change": "2026-01-15T12:30:00"
    }
  ]
}
```

## Database Migration

Run the migration to create the Vehicle_Changed_Details table:

```bash
npm run migrate
```

This will execute: `20260116000000-create-vehicle-changed-details.js`

## Benefits of This Structure

1. **Complete Audit Trail** - Track every vehicle change during transportation
2. **Flexible** - Support single or multiple vehicle changes per loading
3. **Optional** - Vehicle changes are optional; simple loadings don't require them
4. **Organized** - Similar pattern to Quality Rebate Schedule for consistency
5. **Cascade Delete** - Deleting a contract loading automatically removes vehicle changes
