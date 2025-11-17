"use client";
import AdminDashboard from "./component/AdminDashboard";
import ProtectedRoute from "../ProtectedRoute";

export default function AdminDashboardPage() {
  const handleLogout = () => {
    // Clear localStorage
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    
    // Clear cookies
    document.cookie = "access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";
    document.cookie = "refresh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";
    
    window.location.replace("/login");
  };

  return (
    <ProtectedRoute requiredRole="admin">
      <AdminDashboard onLogout={handleLogout} />
    </ProtectedRoute>
  );
}
