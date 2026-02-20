# Dashboard API Documentation

## Overview

The Dashboard API provides comprehensive statistics and analytics for company data, including counts of contracts, parties, loadings, unloadings, and invoices. It also provides detailed breakdowns by status and recent activity.

**RBAC Support:** Contract statistics include both owned contracts and shared contracts (where your company is seller, buyer, or broker).

## Base URL

`/api/dashboard`

**Authentication:** All endpoints require authentication token

---

## API Endpoints

### 1. Get Company Statistics (Complete Dashboard)

**GET** `/api/dashboard/stats`

**Authorization:** All authenticated users

Returns comprehensive company statistics including counts, status breakdowns, and recent records.

**Response:**

```json
{
  "summary": {
    "totalContracts": 150, // Includes owned + shared contracts (RBAC)
    "totalParties": 45, // Parties created by your company
    "totalLoadings": 120,
    "totalUnloadings": 100,
    "totalInvoices": 180
  },
  "contractsByStatus": [
    {
      "status": "active",
      "count": "80"
    },
    {
      "status": "completed",
      "count": "50"
    },
    {
      "status": "cancelled",
      "count": "20"
    }
  ],
  "unloadingsByStatus": [
    {
      "unloading_status": "pending",
      "count": "20"
    },
    {
      "unloading_status": "completed",
      "count": "70"
    },
    {
      "unloading_status": "rejected",
      "count": "10"
    }
  ],
  "recentContracts": [
    {
      "id": 1,
      "contract_number": "CNT202501001",
      "status": "active",
      "delivery_period_from": "2026-02-01T00:00:00.000Z",
      "delivery_period_to": "2026-02-15T00:00:00.000Z",
      "createdAt": "2026-01-18T10:00:00.000Z"
    }
  ],
  "recentParties": [
    {
      "id": 1,
      "party_name": "ABC Traders Pvt Ltd",
      "pan_number": "ABCTY1234D",
      "mobile": "9876543210",
      "createdAt": "2026-01-18T09:30:00.000Z"
    }
  ]
}
```

**Use Cases:**

- Main dashboard overview
- Real-time company statistics
- Quick access to recent activity
- Status distribution visualization

---

### 2. Get Contract Statistics

**GET** `/api/dashboard/contracts`

**Authorization:** All authenticated users

Returns detailed contract statistics including total counts, monthly activity, and status breakdown. Uses RBAC logic to show both owned and shared contracts.

**Response:**

```json
{
  "totalContracts": 150, // Owned + shared contracts (RBAC)
  "contractsThisMonth": 12, // Created this month
  "byStatus": [
    {
      "status": "active",
      "count": "80"
    },
    {
      "status": "completed",
      "count": "50"
    },
    {
      "status": "cancelled",
      "count": "20"
    }
  ]
}
```

**Data Points:**

- **totalContracts**: Total contracts where your company is involved (creator, seller, buyer, or broker)
- **contractsThisMonth**: Contracts created in the current month (RBAC applied)
- **byStatus**: Count of contracts grouped by status (active, completed, cancelled, etc.) with RBAC

**Use Cases:**

- Contract management dashboard (shows owned + shared contracts)
- Monthly performance tracking
- Contract status analysis with RBAC support
- Multi-company collaboration insights
- Business intelligence reports

---

### 3. Get Party Statistics

**GET** `/api/dashboard/parties`

**Authorization:** All authenticated users

Returns party statistics for parties created by your company (based on `creator_company_id`).

**Response:**

```json
{
  "totalParties": 45, // Total parties created by your company
  "partiesThisMonth": 5 // Parties created this month
}
```

**Data Points:**

- **totalParties**: Total parties created by your company
- **partiesThisMonth**: Parties created in the current month by your company

**Use Cases:**

- Party management dashboard (parties created by your company)
- Network expansion tracking
- Partner relationship monitoring
- Monthly growth analysis

---

## Data Breakdown Details

### Contract Status Values

- `active` - Contract is currently active
- `completed` - Contract has been completed
- `cancelled` - Contract has been cancelled
- `pending` - Contract is pending approval
- `draft` - Contract is in draft state

### Unloading Status Values

- `pending` - Unloading not yet started
- `pre_unloading` - Pre-unloading inspection in progress
- `interim` - Partial unloading with interim checks
- `completed` - Unloading completed successfully
- `rejected` - Consignment rejected

---

## Response Fields Reference

### Summary Object

| Field           | Type    | Description               |
| --------------- | ------- | ------------------------- |
| totalContracts  | Integer | Total number of contracts |
| totalParties    | Integer | Total number of parties   |
| totalLoadings   | Integer | Total contract loadings   |
| totalUnloadings | Integer | Total contract unloadings |
| totalInvoices   | Integer | Total invoices            |

### Status Breakdown Arrays

| Field                   | Type   | Description                        |
| ----------------------- | ------ | ---------------------------------- |
| status/unloading_status | String | Status value                       |
| count                   | String | Number of records with this status |

### Recent Records

| Field                      | Type     | Description        |
| -------------------------- | -------- | ------------------ |
| id                         | Integer  | Record ID          |
| contract_number/party_name | String   | Identifier         |
| createdAt                  | DateTime | Creation timestamp |

---

## Usage Examples

### Example 1: Dashboard Overview

```javascript
// Fetch complete dashboard data
const response = await fetch("/api/dashboard/stats", {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

const data = await response.json();

// Display summary cards
displayCard("Total Contracts", data.summary.totalContracts);
displayCard("Total Parties", data.summary.totalParties);
displayCard("Total Loadings", data.summary.totalLoadings);

// Display status charts
createPieChart("Contract Status", data.contractsByStatus);
createBarChart("Unloading Status", data.unloadingsByStatus);

// Display recent activity
displayRecentContracts(data.recentContracts);
displayRecentParties(data.recentParties);
```

---

### Example 2: Contract Analytics Dashboard

```javascript
// Fetch contract statistics
const response = await fetch("/api/dashboard/contracts", {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

const data = await response.json();

// Display KPIs (includes RBAC contracts)
console.log(`Total Contracts: ${data.totalContracts}`);
console.log(`This Month: ${data.contractsThisMonth}`);
console.log("Note: Includes owned + shared contracts (seller/buyer/broker)");

// Create visualizations
createDonutChart("Status Distribution", data.byStatus);

// Calculate growth
const growthRate = (data.contractsThisMonth / data.totalContracts) * 100;
console.log(`Monthly Growth: ${growthRate.toFixed(2)}%`);
```

---

### Example 3: Real-Time Dashboard Updates

```javascript
// Poll dashboard stats every 30 seconds
setInterval(async () => {
  const response = await fetch("/api/dashboard/stats", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  // Update UI with new counts
  updateDashboard(data);
}, 30000);
```

---

## Error Responses

### 401 Unauthorized

```json
{
  "error": "Unauthorized - Invalid or missing token"
}
```

### 500 Internal Server Error

```json
{
  "error": "Error message details"
}
```

---

## Performance Considerations

1. **Caching:** Consider implementing client-side caching for dashboard data
2. **Polling Interval:** Don't poll too frequently - 30-60 seconds is recommended
3. **Data Aggregation:** All counts are calculated in real-time from the database
4. **RBAC Queries:** Contract queries use OR conditions with entity lookups for multi-company access
5. **Company Isolation:** Parties filtered by `creator_company_id`, contracts use RBAC logic

---

## Best Practices

1. **Initial Load:** Fetch `/api/dashboard/stats` on dashboard page load for complete overview
2. **Detailed Views:** Use specific endpoints (`/contracts`, `/parties`) for dedicated pages
3. **Visualizations:** Convert count data into charts for better user experience
4. **Responsive Design:** Display different levels of detail based on screen size
5. **Loading States:** Show loading indicators while fetching dashboard data
6. **Error Handling:** Gracefully handle API errors and show user-friendly messages
7. **Auto-Refresh:** Implement periodic refresh for live data updates

---

## Integration Tips

### Frontend Dashboard Layout

```
+----------------------------------+
|         Dashboard Header          |
+--------+--------+--------+--------+
| Total  | Total  | Total  | Total  |
|Contract|Parties |Loading |Unload  |
+--------+--------+--------+--------+
|                                   |
|    Contract Status Chart          |
|                                   |
+-----------------+-----------------+
|                 |                 |
| Recent          | Recent          |
| Contracts       | Parties         |
|                 |                 |
+-----------------+-----------------+
```

### React Component Example

```jsx
function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  async function fetchDashboardStats() {
    const response = await api.get("/dashboard/stats");
    setStats(response.data);
  }

  if (!stats) return <Loading />;

  return (
    <div className="dashboard">
      <SummaryCards data={stats.summary} />
      <StatusCharts
        contracts={stats.contractsByStatus}
        unloadings={stats.unloadingsByStatus}
      />
      <RecentActivity
        contracts={stats.recentContracts}
        parties={stats.recentParties}
      />
    </div>
  );
}
```

---

## Notes

- All endpoints automatically filter data by the authenticated user's `company_id`
- Counts are returned as strings in grouped queries due to SQL aggregation
- Recent records are limited to 10 items (configurable in controller)
- Timestamp fields use ISO 8601 format
- All dates/times are in UTC
