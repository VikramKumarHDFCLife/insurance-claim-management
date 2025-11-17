# Admin Claims API Configuration

## Final API Configuration

### Admin Claims Endpoint
- **URL**: `http://192.168.254.36/api/admin/claims`
- **Method**: GET
- **Authentication**: Bearer token required

### API Service Implementation
The `claimsAPI.getAdminClaims()` function correctly calls:
```typescript
getAdminClaims: async () => {
  return await apiCall(API_CONFIG.ENDPOINTS.ADMIN_CLAIMS);
}
```

This uses:
- Base URL: `http://192.168.254.36` (from `API_CONFIG.BASE_URL`)
- Endpoint: `/api/admin/claims` (from `API_CONFIG.ENDPOINTS.ADMIN_CLAIMS`)
- Final URL: `http://192.168.254.36/api/admin/claims` ✅

### Expected API Response Format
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

### Data Transformation
The `transformClaimData()` function handles the API response format:
- `id` → `id` 
- `claimNumber` → `id` (fallback)
- `policyNumber` → `policy_number` (with "N/A" for null values)
- `claimantName` → `user_name`
- `userName` → `user_name` (fallback)
- `claimAmount` → `claim_amount`
- `createdDate` → `claim_date` and `submitted_date`
- `status` → `status`
- `reason` → `reason`

### Build Status
✅ Project builds successfully with no TypeScript errors
✅ All API configurations validated
✅ Ready for production use with correct admin claims endpoint

### Usage in Components
The admin dashboard components should call:
```typescript
import { claimsAPI, dataTransforms } from './services/apiService';

const fetchAdminClaims = async () => {
  try {
    const rawData = await claimsAPI.getAdminClaims();
    const transformedData = dataTransforms.transformClaimData(rawData);
    setClaimsData(transformedData);
  } catch (error) {
    console.error('Failed to fetch admin claims:', error);
  }
};
```
