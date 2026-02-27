import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect, createContext, useContext } from "react";
import NotFound from "./pages/NotFound";
import AdminLogin from "./pages/AdminLogin";
import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import TenantManagement from "./pages/TenantManagement";
import FeatureManagement from "./pages/FeatureManagement";
import Announcements from "./pages/Announcements";
import Settings from "./pages/Settings";
import { getAdminSession, Admin } from "./lib/admin-auth";

const queryClient = new QueryClient();

interface AdminWithPermissions extends Admin {
  permissions?: string[];
}

const AdminContext = createContext<AdminWithPermissions | null>(null);

export const useAdmin = () => useContext(AdminContext);

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [admin, setAdmin] = useState<AdminWithPermissions | null>(null);

  useEffect(() => {
    const session = getAdminSession();
    if (session && session.admin.role === "super_admin") {
      setIsAuthenticated(true);
      setAdmin(session.admin as AdminWithPermissions);
    } else {
      setIsAuthenticated(false);
    }
    setIsLoading(false);
  }, []);

  if (isLoading) {
    return (
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        background: "#080C16",
        color: "#d8d2c8"
      }}>
        جاري التحميل...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <AdminContext.Provider value={admin}>{children}</AdminContext.Provider>;
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Routes>
            <Route path="/login" element={<AdminLogin />} />
            <Route path="/" element={<ProtectedRoute><SuperAdminDashboard /></ProtectedRoute>} />
            <Route path="/announcements" element={<ProtectedRoute><Announcements /></ProtectedRoute>} />
            <Route path="/tenants" element={<ProtectedRoute><TenantManagement /></ProtectedRoute>} />
            <Route path="/features" element={<ProtectedRoute><FeatureManagement /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            <Route path="*" element={<ProtectedRoute><NotFound /></ProtectedRoute>} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
