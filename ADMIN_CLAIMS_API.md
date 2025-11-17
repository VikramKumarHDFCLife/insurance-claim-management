# Admin Claims API Integration Update

## Updated Admin Claims API Response Handling

The admin claims API integration has been updated to handle the correct response format from your backend.

### **API Endpoint**
```
GET http://192.168.254.36/api/admin/claims
```

### **Request Details**
- **Method**: GET
- **Headers**: 
  ```
  Content-Type: application/json
  Authorization: Bearer {JWT_TOKEN}
  ```
- **Body**: None (GET request)

### **API Response Format**
```json
[
  {
    "id": "CLA004",
    "claimNumber": "CLA004",
    "policyNumber": null,
    "claimantName": "Soham Khochare",
    "claimAmount": 500000.0,
    "reason": "Accident",
    "fraudStatus": "Accept",
    "status": "Process",
    "createdDate": "2025-11-17T11:07:46",
    "userId": "mary@example.com",
    "userName": "MarySmith"
  }
]
```

### **Response Field Mapping**

| API Response Field | Application Field | Fallback Values | Notes |
|-------------------|-------------------|------------------|-------|
| `id` or `claimNumber` | `id` | `claim_id` | Primary identifier |
| `policyNumber` | `policy_number` | `"N/A"` | Can be null |
| `userName` or `claimantName` | `user_name` | `user_name` | User display name |
| `claimAmount` | `claim_amount` | `amount`, `0` | Claim amount |
| `createdDate` | `claim_date` | `claim_date`, `submitted_date` | Claim submission date |
| `createdDate` | `submitted_date` | `claim_date` | Same as claim_date |
| `processedDate` | `processed_date` | `null` | Processing completion date |
| `status` | `status` | `"Unknown"` | Claim processing status |
| `reason` | `reason` | `"No reason provided"` | Claim reason/description |

### **Updated Data Transformation**

The `transformClaimData` function now correctly maps your API response:

```typescript
transformClaimData: (apiData: any[]) => {
  console.log("🔄 Transforming API claim data:", apiData);
  
  const transformedData = apiData.map((item: any) => {
    const transformed = {
      id: item.id || item.claimNumber || item.claim_id,
      policy_number: item.policyNumber || item.policy_number || "N/A",
      user_name: item.userName || item.claimantName || item.user_name,
      claim_amount: item.claimAmount || item.claim_amount || item.amount || 0,
      claim_date: item.createdDate || item.claim_date || item.claimDate || item.submitted_date,
      submitted_date: item.createdDate || item.submitted_date || item.claim_date,
      processed_date: item.processedDate || item.processed_date || null,
      status: item.status || "Unknown",
      reason: item.reason || item.description || "No reason provided",
    };
    
    console.log("🔄 Original claim item:", item);
    console.log("✅ Transformed claim item:", transformed);
    return transformed;
  });
  
  console.log("🎯 Final transformed claim data:", transformedData);
  return transformedData;
}
```

### **Transformation Example**

**Your API Response:**
```json
{
  "id": "CLA004",
  "claimNumber": "CLA004", 
  "policyNumber": null,
  "claimantName": "Soham Khochare",
  "claimAmount": 500000.0,
  "reason": "Accident",
  "fraudStatus": "Accept",
  "status": "Process",
  "createdDate": "2025-11-17T11:07:46",
  "userId": "mary@example.com",
  "userName": "MarySmith"
}
```

**Transforms To:**
```typescript
{
  id: "CLA004",
  policy_number: "N/A",  // null becomes "N/A"
  user_name: "MarySmith",  // userName takes precedence over claimantName
  claim_amount: 500000.0,
  claim_date: "2025-11-17T11:07:46",
  submitted_date: "2025-11-17T11:07:46",
  processed_date: null,
  status: "Process",
  reason: "Accident"
}
```

### **Special Handling**

### **1. Null Policy Numbers**
- **API**: `"policyNumber": null`
- **Application**: `"policy_number": "N/A"`
- **Display**: Shows "N/A" instead of blank

### **2. User Name Priority**
- **First choice**: `userName` 
- **Fallback**: `claimantName`
- **Final fallback**: `user_name`

### **3. Date Handling**
- **Primary**: `createdDate` for both claim_date and submitted_date
- **Fallbacks**: Various date field variations
- **Format**: ISO date string maintained

### **4. Amount Handling**
- **Primary**: `claimAmount`
- **Fallbacks**: `claim_amount`, `amount`
- **Default**: `0` if no amount found

### **Console Debugging**

When the admin dashboard loads, you'll see detailed logging:

```console
🔗 API Call: GET http://192.168.254.36/api/admin/claims
✅ API Response: [{id: "CLA004", claimNumber: "CLA004", ...}]
🔄 Transforming API claim data: [{id: "CLA004", claimNumber: "CLA004", ...}]
🔄 Original claim item: {id: "CLA004", claimNumber: "CLA004", policyNumber: null, ...}
✅ Transformed claim item: {id: "CLA004", policy_number: "N/A", user_name: "MarySmith", ...}
🎯 Final transformed claim data: [{id: "CLA004", policy_number: "N/A", ...}]
```

### **ApprovalTable Integration**

The ApprovalTable component will now correctly display:

| Column | Value | Source |
|--------|-------|--------|
| **Claim ID** | CLA004 | `id` or `claimNumber` |
| **User** | MarySmith | `userName` or `claimantName` |
| **Policy Number** | N/A | `policyNumber` (null → "N/A") |
| **Claim Amount** | ₹5,00,000 | `claimAmount` |
| **Submitted Date** | 17/11/2025 | `createdDate` |
| **Status** | Process | `status` |
| **Reason** | Accident | `reason` |
| **Actions** | Approve/Reject | Based on status |

### **Status Badge Logic**

The status from your API will be displayed with appropriate styling:
- **"Process"** → Yellow badge with "Pending" or "Process"
- **"Approved"** → Green badge with "Approved"
- **"Rejected"** → Red badge with "Rejected"

### **Action Button Logic**

```typescript
const getActionButtons = (claim: any) => {
  if (claim.status === "Process" || claim.status === "Pending") {
    return (
      <div className="flex space-x-2">
        <Button onClick={() => handleApprove(claim.id)}>Approve</Button>
        <Button onClick={() => handleReject(claim.id)}>Reject</Button>
      </div>
    );
  }
  return <span className="text-gray-500 text-sm">-</span>;
};
```

### **Data Flow**

1. **Admin Dashboard Loads** → `GET /api/admin/claims`
2. **API Response** → Your claim data with null policyNumber
3. **Data Transformation** → Converts to application format
4. **Table Rendering** → Displays in ApprovalTable with proper formatting
5. **User Actions** → Approve/Reject buttons trigger API calls

### **Error Handling**

- **Missing fields** → Sensible defaults provided
- **Null values** → Converted to "N/A" or appropriate fallbacks
- **Invalid data** → Graceful handling with logging
- **API errors** → User-friendly error messages with retry options

The admin claims table will now correctly display your backend data with proper handling of null values and field mapping! 🚀
