# 🔧 Policy API Configuration Fix

## Issue Identified
Your curl command shows the policy API is running on port `8083`:
```bash
curl --request GET \
  --url http://192.168.254.36:8083/api/user/policies \
```

But the `.env.local` was missing the port number:
```bash
# Before (WRONG)
NEXT_PUBLIC_API_BASE_URL=http://192.168.254.36

# After (FIXED)
NEXT_PUBLIC_API_BASE_URL=http://192.168.254.36:8083
```

## ✅ Fix Applied

### 1. **Updated Environment Variable**
```bash
NEXT_PUBLIC_API_BASE_URL=http://192.168.254.36:8083
```

### 2. **Restarted Development Server**
- Server restarted to pick up new environment variables
- Environment variables loaded correctly

### 3. **Current API Configuration**
Now your policy API calls will go to:
```
http://192.168.254.36:8083/api/user/policies
```

## 🎯 Different Ports Summary

### Authentication (Keycloak)
- **Port**: `8080`
- **URL**: `http://192.168.254.36:8080/realms/intelli-claim/protocol/openid-connect/token`
- **Used for**: Login authentication

### Insurance APIs
- **Port**: `8083`  
- **URLs**: 
  - `http://192.168.254.36:8083/api/user/policies`
  - `http://192.168.254.36:8083/api/admin/claims`
  - `http://192.168.254.36:8083/api/user/claims/{policyNumber}`

## 🧪 Test Policy Fetching

1. **Login first** with credentials: `john` / `password`
2. **Navigate to User Dashboard**
3. **Check browser console** for:
   - `🔗 API Call: GET http://192.168.254.36:8083/api/user/policies`
   - Should show policy data being fetched

## 🔍 Debug Output Expected

```javascript
// Console logs you should see:
🔗 API Call: GET http://192.168.254.36:8083/api/user/policies
✅ API Response: [policy data array]
🔄 Transforming API policy data: [raw data]
🎯 Final transformed data: [transformed data]
```

## ✅ Status
- ✅ Environment variable updated with correct port
- ✅ Development server restarted  
- ✅ API service configured to use environment variable
- ✅ Ready for testing policy fetching

**The policy API should now work correctly in both VS Code browser and Chrome!** 🎯
