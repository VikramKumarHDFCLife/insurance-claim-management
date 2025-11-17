# Protected Routes Implementation

## Overview
Implemented comprehensive route protection for the insurance claim management dashboard to prevent unauthorized access.

## Protection Layers

### 1. **Next.js Middleware** (`middleware.ts`)
- **Server-side protection** at the edge
- Checks for access tokens in cookies
- Redirects unauthorized users before page loads
- Runs on all `/dashboard/*` routes

### 2. **ProtectedRoute Component** (`src/app/(pages)/components/ProtectedRoute.tsx`)
- **Client-side protection** with loading states
- JWT token validation and expiration checking
- Role-based access control (`user` vs `admin`)
- Automatic cleanup of invalid tokens
- Loading spinner during authentication checks

### 3. **Route-specific Implementation**
- **User Dashboard**: Requires `"user"` role
- **Admin Dashboard**: Requires `"admin"` role
- **Main Dashboard**: Auto-redirects based on user role

## Key Features

### **Authentication Flow**
1. User attempts to access protected route
2. Middleware checks for access token in cookies
3. ProtectedRoute component validates JWT and roles
4. Loading spinner shown during validation
5. User redirected or content rendered based on auth status

### **Token Management**
- **Dual Storage**: Tokens stored in both localStorage and cookies
- **Automatic Cleanup**: Invalid/expired tokens removed from both storages
- **Logout Handling**: Complete token cleanup across all logout methods

### **User Experience**
- **Loading States**: Smooth "Verifying access..." spinner
- **Back Button Protection**: Prevents navigation back to login
- **Multiple Logout Options**: Header, sidebar, mobile drawer all work consistently

## Testing Direct Access

### **Without Authentication**
```
http://localhost:3000/dashboard/user-dashboard
→ Redirects to http://localhost:3000/login
```

```
http://localhost:3000/dashboard/admin-dashboard  
→ Redirects to http://localhost:3000/login
```

### **With Wrong Role**
- User with `admin` role accessing `/dashboard/user-dashboard` → Redirected to `/login`
- User with `user` role accessing `/dashboard/admin-dashboard` → Redirected to `/login`

### **With Valid Authentication**
- User with `user` role accessing `/dashboard/user-dashboard` → Access granted
- User with `admin` role accessing `/dashboard/admin-dashboard` → Access granted

## Security Considerations

### **Implemented**
✅ JWT token validation  
✅ Token expiration checking  
✅ Role-based access control  
✅ Server-side middleware protection  
✅ Client-side route guards  
✅ Automatic token cleanup  
✅ Back navigation prevention  

### **Production Recommendations**
- Add JWT signature verification in middleware
- Implement token refresh logic
- Add rate limiting for authentication attempts
- Use secure HTTP-only cookies for token storage
- Add CSRF protection

## File Structure
```
middleware.ts                           # Server-side route protection
src/app/(pages)/components/
  └── ProtectedRoute.tsx               # Client-side route guard
src/app/(pages)/dashboard/
  ├── page.tsx                        # Auto-redirect based on role
  ├── user-dashboard/page.tsx         # Protected with 'user' role
  └── admin-dashboard/page.tsx        # Protected with 'admin' role
```

## Usage
```tsx
// Protect any route with role-based access
<ProtectedRoute requiredRole="user">
  <YourComponent />
</ProtectedRoute>
```
