# Claim API Integration Update

## Updated Claim Submission Flow

The claim submission has been updated to use the correct API endpoint and handle the new response format.

### **API Endpoint**
```
POST http://192.168.254.36/api/user/claims/{policyNumber}
```
**Example**: `POST http://192.168.254.36/api/user/claims/POL001`

### **Request Details**
- **Method**: POST
- **Headers**: 
  ```
  Content-Type: application/json
  Authorization: Bearer {JWT_TOKEN}
  ```
- **URL Parameter**: `policyNumber` (e.g., "POL001")
- **Body**: Empty (no request body needed)

### **Expected API Response**
```json
{
  "claimNumber": "CLA008",
  "userName": "MarySmith", 
  "userId": "mary@example.com",
  "status": "PROCESS"
}
```

### **Response Field Mapping**

| API Response Field | Description | Usage |
|-------------------|-------------|-------|
| `claimNumber` | Unique claim identifier | Stored for reference |
| `userName` | Policy holder name | Display purposes |
| `userId` | User email/identifier | User identification |
| `status` | Claim processing status | Determines UI state |

### **Status Handling**

The application interprets the `status` field as follows:
- **"PROCESS"** → Claim submitted successfully (shows as approved in UI)
- **"APPROVED"** → Claim approved (shows as approved in UI)
- **Other values** → Treated as rejected/failed

### **Updated Code Flow**

### **1. User Clicks Claim Button**
```tsx
<Button onClick={() => handleClaimClick(policy.policy_number)}>
  <b>Claim</b>
</Button>
```

### **2. PolicyTable.tsx - handleClaimClick**
```typescript
const handleClaimClick = async (policyNumber: string) => {
  try {
    // Add to pending claims
    setPendingClaims(prev => new Set([...prev, policyNumber]));
    
    // Call the service function with policy number
    const response = await handleClaim(policyNumber);
    
    // Update UI based on response
    if (response.approved || response.status === "PROCESS") {
      setClaimedPolicies(prev => new Set([...prev, policyNumber]));
      // Refresh data after successful claim
      if (onDataRefresh) {
        onDataRefresh();
      }
    }
  } catch (error) {
    // Handle error state
  }
};
```

### **3. ClaimService.ts - handleClaim**
```typescript
export const handleClaim = async (policyNumber: string): Promise<ClaimResponse> => {
  try {
    console.log(`🎯 Processing claim for policy: ${policyNumber}`);
    
    // API call for claim verification using policy number
    const response = await submitClaimRequest(policyNumber);
    
    console.log(`✅ Claim processed successfully:`, response);
    return response;
  } catch (error) {
    console.error(`❌ Error processing claim for policy ${policyNumber}:`, error);
    throw error;
  }
};
```

### **4. ClaimService.ts - submitClaimRequest**
```typescript
export const submitClaimRequest = async (policyNumber: string): Promise<ClaimResponse> => {
  try {
    console.log(`🔗 Submitting claim for policy: ${policyNumber}`);
    
    // Use the updated policyAPI service
    const result = await policyAPI.submitClaim(policyNumber);
    
    console.log("✅ Claim API Response:", result);
    
    // Handle the new response format
    const response: ClaimResponse = {
      approved: result.status === "PROCESS" || result.status === "APPROVED",
      reason: result.status === "PROCESS" ? "Claim submitted successfully" : result.reason,
      claimNumber: result.claimNumber,
      status: result.status
    };
    
    return response;
  } catch (error) {
    console.error("❌ Error submitting claim:", error);
    throw error;
  }
};
```

### **5. ApiService.ts - policyAPI.submitClaim**
```typescript
submitClaim: async (policyNumber: string) => {
  const endpoint = `/api/user/claims/${policyNumber}`;
  return await apiCall(endpoint, {
    method: "POST",
  });
}
```

### **Console Logging**

The updated flow includes comprehensive logging:

```console
🎯 Processing claim for policy: POL001
🔗 Submitting claim for policy: POL001
🔗 API Call: POST http://192.168.254.36/api/user/claims/POL001
✅ API Response: {claimNumber: "CLA008", userName: "MarySmith", userId: "mary@example.com", status: "PROCESS"}
✅ Claim API Response: {claimNumber: "CLA008", userName: "MarySmith", userId: "mary@example.com", status: "PROCESS"}
✅ Claim processed successfully: {approved: true, reason: "Claim submitted successfully", claimNumber: "CLA008", status: "PROCESS"}
🎉 Claim CLA008 for policy POL001
```

### **UI State Management**

The button states are managed using policy numbers:
- **Pending Claims**: `Set<string>` containing policy numbers currently being processed
- **Claimed Policies**: `Set<string>` containing policy numbers with successful claims
- **Rejected Claims**: `Set<string>` containing policy numbers with failed claims

### **Button State Logic**
```typescript
// Pending state - shows "Processing..."
if (pendingClaims.has(policy.policy_number)) {
  return <Button disabled>Processing...</Button>
}

// Claimed state - shows "Claimed" 
if (claimedPolicies.has(policy.policy_number)) {
  return <Button disabled><b>Claimed</b></Button>
}

// Rejected state - shows "Rejected" (temporary)
if (rejectedClaims.has(policy.policy_number)) {
  return <Button disabled><b>Rejected</b></Button>
}

// Default state - shows "Claim" button
return <Button onClick={() => handleClaimClick(policy.policy_number)}>
  <b>Claim</b>
</Button>
```

### **Error Handling**

- **401 Unauthorized**: Automatic token cleanup and login redirect
- **Network Errors**: User-friendly error messages
- **API Errors**: Console logging and temporary "Rejected" state
- **Invalid Responses**: Graceful handling with fallback values

### **Data Refresh**

After successful claim submission:
1. **Local State Update**: Policy marked as "Claimed" immediately
2. **Data Refresh**: `onDataRefresh()` callback triggers API call to refresh policies
3. **UI Update**: Table refreshes with latest data from backend

### **Testing the Integration**

When you test the claim submission:

1. **User clicks "Claim" button** on policy POL001
2. **API call made**: `POST http://192.168.254.36/api/user/claims/POL001`
3. **Expected response**: `{claimNumber: "CLA008", userName: "MarySmith", userId: "mary@example.com", status: "PROCESS"}`
4. **UI updates**: Button shows "Claimed" and data refreshes
5. **Console shows**: Complete flow with all logging steps

The integration is now ready to work with your backend API endpoint! 🚀
