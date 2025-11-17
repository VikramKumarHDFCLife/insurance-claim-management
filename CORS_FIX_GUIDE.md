# 🔧 CORS Issue Fix for Browser Login

## Problem Identified
- ✅ **Insomnia works**: `http://192.168.254.36:8080/realms/intelli-claim/protocol/openid-connect/token`
- ❌ **Browser fails**: Same URL doesn't work in browser
- 🔍 **Root Cause**: CORS (Cross-Origin Resource Sharing) issue

## What's Happening
Browsers enforce CORS policy which blocks requests from `http://localhost:3000` to `http://192.168.254.36:8080` unless the server explicitly allows it. Insomnia doesn't have this restriction.

## ✅ Fix Applied
1. **Updated .env.local** with correct IP: `192.168.254.36:8080`
2. **Restarted dev server** to load new environment variables

## 🚨 Potential CORS Solutions

### Option 1: Configure Keycloak CORS (Recommended)
On your Keycloak admin console:
1. Go to **Clients** → **intelli-claim-ui**
2. Add to **Valid redirect URIs**: `http://localhost:3000/*`
3. Add to **Web origins**: `http://localhost:3000`
4. Save and restart Keycloak

### Option 2: Development Proxy (Alternative)
If CORS persists, we can add a Next.js API route as a proxy:

```javascript
// pages/api/auth-proxy.js
export default async function handler(req, res) {
  if (req.method === 'POST') {
    const response = await fetch('http://192.168.254.36:8080/realms/intelli-claim/protocol/openid-connect/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams(req.body),
    });
    
    const data = await response.json();
    res.status(response.status).json(data);
  }
}
```

## 🧪 Test Now
1. **Open**: http://localhost:3000
2. **Try login** with credentials: `john` / `password`
3. **Check browser console** for any CORS errors
4. **Expected URL**: Should call `http://192.168.254.36:8080/realms/intelli-claim/protocol/openid-connect/token`

## 🔍 Debug Console Output
Look for these logs:
- ✅ `🔗 Attempting login to: http://192.168.254.36:8080/realms/intelli-claim/protocol/openid-connect/token`
- ❌ `Access to fetch at 'http://192.168.254.36:8080...' from origin 'http://localhost:3000' has been blocked by CORS policy`
