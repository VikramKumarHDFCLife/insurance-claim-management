# API Response Mapping Update

## Updated API Response Handling

Your API response format has been successfully mapped to the application's data structure.

### **API Response Format (Received)**
```json
[
  {
    "id": 13,
    "policyNumber": "POL011",
    "policyHolderName": "Mary Smith",
    "policyType": "Health",
    "premiumAmount": 1700.0,
    "coverageAmount": 500000.0,
    "startDate": "2025-03-10",
    "endDate": "2026-03-10",
    "status": "Active",
    "userId": "mary@example.com",
    "userName": "Mary Smith"
  }
]
```

### **Application Data Structure (Expected)**
```typescript
{
  id: string;
  policy_number: string;
  policy_type: string;
  premium_amount: string;
  coverage_amount: string;
  start_date: string;
  end_date: string;
  status: string;
  created_date: string;
  user_name: string;
}
```

### **Updated Data Transformation**

The `transformPolicyData` function now correctly maps your API response:

```typescript
transformPolicyData: (apiData: any[]) => {
  console.log("🔄 Transforming API policy data:", apiData);
  
  const transformedData = apiData.map((item: any) => {
    const transformed = {
      id: item.id?.toString() || item.policy_id?.toString(),
      policy_number: item.policyNumber || item.policy_number,
      policy_type: item.policyType || item.policy_type || item.type,
      premium_amount: item.premiumAmount?.toString() || item.premium_amount?.toString() || item.premium?.toString(),
      coverage_amount: item.coverageAmount?.toString() || item.coverage_amount?.toString() || item.coverage?.toString(),
      start_date: item.startDate || item.start_date,
      end_date: item.endDate || item.end_date,
      status: item.status,
      created_date: item.createdDate || item.created_date || new Date().toISOString(),
      user_name: item.userName || item.policyHolderName || item.user_name || item.holder_name,
    };
    
    console.log("🔄 Original item:", item);
    console.log("✅ Transformed item:", transformed);
    return transformed;
  });
  
  console.log("🎯 Final transformed data:", transformedData);
  return transformedData;
}
```

### **Field Mapping**

| API Response Field    | Application Field | Notes                                    |
|-----------------------|-------------------|------------------------------------------|
| `id`                  | `id`              | Converted to string                      |
| `policyNumber`        | `policy_number`   | Direct mapping                           |
| `policyType`          | `policy_type`     | Direct mapping                           |
| `premiumAmount`       | `premium_amount`  | Converted to string                      |
| `coverageAmount`      | `coverage_amount` | Converted to string                      |
| `startDate`           | `start_date`      | Direct mapping                           |
| `endDate`             | `end_date`        | Direct mapping                           |
| `status`              | `status`          | Direct mapping                           |
| `userName` or `policyHolderName` | `user_name` | Uses userName first, fallback to policyHolderName |
| N/A                   | `created_date`    | Auto-generated if not provided           |

### **Console Debugging**

The transformation now includes comprehensive console logging:

- **🔄 Transforming API policy data**: Shows the raw API response
- **🔄 Original item**: Shows each individual policy before transformation
- **✅ Transformed item**: Shows each policy after transformation
- **🎯 Final transformed data**: Shows the complete transformed array

### **Fallback Support**

The mapping supports multiple field name variations:
- `policyNumber` → `policy_number` (primary)
- `policyType` → `policy_type` (primary) 
- `premiumAmount` → `premium_amount` → `premium` (fallback chain)
- `coverageAmount` → `coverage_amount` → `coverage` (fallback chain)
- `userName` → `policyHolderName` → `user_name` → `holder_name` (fallback chain)

### **Testing Your API Response**

When you make the API call to `http://192.168.254.36/api/user/policies`, you'll see detailed logging in the browser console:

1. **API Call Log**: `🔗 API Call: GET http://192.168.254.36/api/user/policies`
2. **API Response**: `✅ API Response: [your API data]`
3. **Transformation Process**: Individual item mappings
4. **Final Result**: Complete transformed data ready for the table

### **Expected Console Output**

```console
🔗 API Call: GET http://192.168.254.36/api/user/policies
✅ API Response: [{id: 13, policyNumber: "POL011", ...}]
🔄 Transforming API policy data: [{id: 13, policyNumber: "POL011", ...}]
🔄 Original item: {id: 13, policyNumber: "POL011", policyHolderName: "Mary Smith", ...}
✅ Transformed item: {id: "13", policy_number: "POL011", user_name: "Mary Smith", ...}
🎯 Final transformed data: [{id: "13", policy_number: "POL011", ...}]
```

### **What This Means**

Your API response will now be correctly processed and displayed in the PolicyTable component. The data transformation handles:

- ✅ **Field name conversion** (camelCase → snake_case)
- ✅ **Type conversion** (numbers → strings where needed)
- ✅ **Fallback mapping** for different field name variations
- ✅ **Debug logging** for troubleshooting
- ✅ **Missing field handling** with sensible defaults

The application is now ready to receive and display your real API data from `http://192.168.254.36/api/user/policies`! 🎉
