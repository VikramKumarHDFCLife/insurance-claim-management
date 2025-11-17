"use client";
import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole: "user" | "admin";
  redirectTo?: string;
}

export default function ProtectedRoute({ 
  children, 
  requiredRole, 
  redirectTo = "/login" 
}: ProtectedRouteProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      try {
        // Check if token exists
        const token = localStorage.getItem("access_token");
        if (!token) {
          console.log("No access token found");
          window.location.replace(redirectTo);
          return;
        }

        // Decode and validate token
        const decoded = jwtDecode(token);
        const currentTime = Date.now() / 1000;

        // Check if token is expired
        if (!decoded.exp || decoded.exp <= currentTime) {
          console.log("Token expired");
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          document.cookie = "access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";
          document.cookie = "refresh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";
          window.location.replace(redirectTo);
          return;
        }

        // Check user roles
        const roles = (decoded as any).realm_access?.roles || [];
        if (!roles.includes(requiredRole)) {
          console.log(`User doesn't have required role: ${requiredRole}`);
          window.location.replace(redirectTo);
          return;
        }

        // All checks passed
        setIsAuthorized(true);
        setIsLoading(false);
      } catch (error) {
        console.error("Token validation error:", error);
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        document.cookie = "access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";
        document.cookie = "refresh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";
        window.location.replace(redirectTo);
      }
    };

    checkAuth();

    // Prevent back navigation to login page
    const handlePopState = (event: PopStateEvent) => {
      const currentToken = localStorage.getItem("access_token");
      if (currentToken) {
        try {
          const decoded = jwtDecode(currentToken);
          const currentTime = Date.now() / 1000;
          
          if (decoded.exp && decoded.exp > currentTime) {
            // Still authenticated, stay on this page
            event.preventDefault();
            window.history.pushState(null, "", window.location.pathname);
          }
        } catch (error) {
          // Token invalid, allow navigation
        }
      }
    };

    // Add history entry to prevent back button
    window.history.pushState(null, "", window.location.pathname);
    window.addEventListener('popstate', handlePopState);
    
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [requiredRole, redirectTo]);

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Verifying access...</p>
        </div>
      </div>
    );
  }

  // Show content only if authorized
  if (isAuthorized) {
    return <>{children}</>;
  }

  // This should never render as redirect happens in useEffect
  return null;
}
