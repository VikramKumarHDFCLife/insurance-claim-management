import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtDecode } from 'jwt-decode';

// Define protected routes with required roles
const protectedRoutes = [
  { path: '/dashboard/user-dashboard', requiredRole: 'user' },
  { path: '/dashboard/admin-dashboard', requiredRole: 'admin' },
  { path: '/dashboard', requiredRole: null } // Will redirect based on role
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Check if the current path is a protected route
  const matchedRoute = protectedRoutes.find(route => 
    pathname.startsWith(route.path)
  );

  if (matchedRoute) {
    // Check for access token in cookies
    const accessToken = request.cookies.get('access_token')?.value;

    // If no token found, redirect to login page
    if (!accessToken) {
      const loginUrl = new URL('/login', request.url);
      return NextResponse.redirect(loginUrl);
    }

    try {
      // Decode JWT token to check roles and expiration
      const decoded: any = jwtDecode(accessToken);
      const currentTime = Date.now() / 1000;

      // Check if token is expired
      if (!decoded.exp || decoded.exp <= currentTime) {
        const loginUrl = new URL('/login', request.url);
        return NextResponse.redirect(loginUrl);
      }

      const roles = decoded.realm_access?.roles || [];

      // Handle main dashboard route - redirect based on role
      if (pathname === '/dashboard') {
        if (roles.includes('user')) {
          const userDashboard = new URL('/dashboard/user-dashboard', request.url);
          return NextResponse.redirect(userDashboard);
        } else if (roles.includes('admin')) {
          const adminDashboard = new URL('/dashboard/admin-dashboard', request.url);
          return NextResponse.redirect(adminDashboard);
        } else {
          const loginUrl = new URL('/login', request.url);
          return NextResponse.redirect(loginUrl);
        }
      }

      // Check role-specific routes
      if (matchedRoute.requiredRole) {
        if (!roles.includes(matchedRoute.requiredRole)) {
          const loginUrl = new URL('/login', request.url);
          return NextResponse.redirect(loginUrl);
        }
      }

    } catch (error) {
      // Invalid token, redirect to login
      const loginUrl = new URL('/login', request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

// Configure which paths the middleware should run on
export const config = {
  matcher: [
    '/dashboard/:path*'
  ]
};
