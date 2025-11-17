
"use client";
import { useEffect } from "react";

const DashboardPage = () => {
  useEffect(() => {
    // This route should redirect to specific dashboards
    // Check authentication and redirect accordingly
    const token = localStorage.getItem("access_token");
    
    if (!token) {
      // No token, redirect to login
      window.location.replace("/login");
      return;
    }

    try {
      const { jwtDecode } = require("jwt-decode");
      const decoded = jwtDecode(token);
      const currentTime = Date.now() / 1000;
      
      // Check if token is expired
      if (!decoded.exp || decoded.exp <= currentTime) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        window.location.replace("/login");
        return;
      }

      const roles = decoded.realm_access?.roles || [];
      
      // Redirect to appropriate dashboard based on role
      if (roles.includes("user")) {
        window.location.replace("/dashboard/user-dashboard");
      } else if (roles.includes("admin")) {
        window.location.replace("/dashboard/admin-dashboard");
      } else {
        // No valid role, redirect to login
        window.location.replace("/login");
      }
    } catch (error) {
      // Invalid token
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      window.location.replace("/login");
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Redirecting to your dashboard...</p>
      </div>
    </div>
  );
}

export default DashboardPage