import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect, createContext, useContext } from "react";
import Index from "./pages/Index";
import Patients from "./pages/Patients";
import PatientDetail from "./pages/PatientDetail";
import AddPatient from "./pages/AddPatient";
import Rehab from "./pages/Rehab";
import Finance from "./pages/Finance";
import Archive from "./pages/Archive";
import NotFound from "./pages/NotFound";
import AdminLogin from "./pages/AdminLogin";
import AdminManagement from "./pages/AdminManagement";
import Settings from "./pages/Settings";
import ActiveSessions from "./pages/ActiveSessions";
import PatientSessionsLog from "./pages/PatientSessionsLog";
import PatientProfile from "./pages/PatientProfile";
import { getAdminSession, isSuperAdmin, Admin, clearAdminSession, Permission } from "./lib/admin-auth";

const queryClient = new QueryClient();

export const getPermissionsConfig = async (): Promise<Record<string, { label: string;[key: string]: string }>> => {
  const { getPermissionsFromStorage } = await import("./lib/admin-auth");
  const stored = await getPermissionsFromStorage();
  const config: Record<string, { label: string;[key: string]: string }> = {};

  stored.filter((p: Permission) => p.enabled).forEach((perm: Permission) => {
    if (!config[perm.category]) {
      config[perm.category] = { label: getCategoryLabel(perm.category) };
    }
    const action = perm.key.replace(`${perm.category}_`, "");
    config[perm.category][action] = perm.key;
  });

  return config;
};

const getCategoryLabel = (category: string): string => {
  const labels: Record<string, string> = {
    dashboard: "لوحة التحكم",
    patients: "المصابون",
    rehab: "الجلسات",
    finance: "المالية",
    archive: "الأرشيف",
    admin: "إدارة المسؤولين",
    reports: "التقارير",
    settings: "الإعدادات",
  };
  return labels[category] || category;
};

export let PERMISSIONS: Record<string, { label: string;[key: string]: string }> = {};

getPermissionsConfig().then(config => {
  PERMISSIONS = config;
});

export const getAllPermissionKeys = async (): Promise<string[]> => {
  const { getPermissionKeys } = await import("./lib/admin-auth");
  return getPermissionKeys();
};

export const getPermissionsList = async (): Promise<Permission[]> => {
  const { getPermissionsFromStorage } = await import("./lib/admin-auth");
  return getPermissionsFromStorage();
};

export const hasPermission = (permission: string): boolean => {
  const session = getAdminSession();
  if (!session) return false;
  const admin = session.admin;
  if (admin.role === "super_admin") return true;

  const perms = (admin as AdminWithPermissions).permissions || [];
  return perms.includes(permission);
};

interface AdminWithPermissions extends Admin {
  permissions?: string[];
}

const AdminContext = createContext<AdminWithPermissions | null>(null);

export const useAdmin = () => useContext(AdminContext);

const ProtectedRoute = ({ children, requiredPermission }: { children: React.ReactNode; requiredPermission?: string }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [admin, setAdmin] = useState<AdminWithPermissions | null>(null);

  useEffect(() => {
    const session = getAdminSession();
    if (session) {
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

  if (requiredPermission && admin?.role !== "super_admin") {
    const perms = admin?.permissions || [];
    if (!perms.includes(requiredPermission)) {
      return (
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          background: "#080C16",
          color: "#F87171",
          flexDirection: "column",
          gap: "16px"
        }}>
          <p>ليس لديك صلاحية للوصول لهذه الصفحة</p>
          <a href="/" style={{ color: "#d8d2c8", textDecoration: "underline" }}>
            العودة للرئيسية
          </a>
        </div>
      );
    }
  }

  return <AdminContext.Provider value={admin}>{children}</AdminContext.Provider>;
};

import { syncWithSupabase } from '@/lib/db';

const App = () => {
  const [, forceRender] = useState({});
  useEffect(() => {
    syncWithSupabase();
    const handleSync = () => forceRender({});
    window.addEventListener('db_synced', handleSync);
    return () => window.removeEventListener('db_synced', handleSync);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Routes>
            <Route path="/login" element={<AdminLogin />} />
            <Route path="/" element={<ProtectedRoute><Index /></ProtectedRoute>} />
            <Route path="/patients" element={<ProtectedRoute requiredPermission="view_patients"><Patients /></ProtectedRoute>} />
            <Route path="/patients/add" element={<ProtectedRoute requiredPermission="add_patients"><AddPatient /></ProtectedRoute>} />
            <Route path="/patient/:id" element={<ProtectedRoute requiredPermission="view_patients"><PatientDetail /></ProtectedRoute>} />
            <Route path="/patient/:id/sessions" element={<ProtectedRoute requiredPermission="view_patients"><PatientSessionsLog /></ProtectedRoute>} />
            <Route path="/patient/:id/profile" element={<ProtectedRoute requiredPermission="view_patients"><PatientProfile /></ProtectedRoute>} />
            <Route path="/rehab" element={<ProtectedRoute requiredPermission="view_rehab"><Rehab /></ProtectedRoute>} />
            <Route path="/rehab/daily" element={<ProtectedRoute requiredPermission="add_rehab"><ActiveSessions /></ProtectedRoute>} />
            <Route path="/finance" element={<ProtectedRoute requiredPermission="view_finance"><Finance /></ProtectedRoute>} />
            <Route path="/archive" element={<ProtectedRoute requiredPermission="view_archive"><Archive /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute requiredPermission="manage_admins"><AdminManagement /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
