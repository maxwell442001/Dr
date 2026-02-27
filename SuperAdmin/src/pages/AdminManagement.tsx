"use client";

import React, { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import {
  getAdmins,
  createAdmin,
  changeAdminPassword,
  deactivateAdmin,
  activateAdmin,
  getCurrentAdmin,
  isSuperAdmin,
  updateAdminPermissions,
  Admin,
  updatePermission,
  addPermission,
  deletePermission,
  Permission,
  getPermissionsList,
} from "@/lib/admin-auth";
import { Users, Plus, Lock, Power, Check, X, Shield } from "lucide-react";
import { Input } from "@/components/ui/input";
import { showSuccess, showError } from "@/utils/toast";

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

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Tajawal:wght@400;500;700&display=swap');

  :root{--bg:#0B1426;--surface:#142442;--surface2:#1B3158;--surface3:#264174;--border:rgba(255,255,255,0.08);--border2:rgba(255,255,255,0.12);--gold:#5D8B37;--gold-b:#5D8B37;--gold-dim:rgba(93,139,55,0.15);--blue:#5D8B37;--teal:#5D8B37;--danger:#EF4444;--warning:#FBBF24;--success:#5D8B37;--info:#5D8B37;--text:#FFFFFF;--text-muted:rgba(255,255,255,0.6);--font-d:'Cairo',sans-serif;--font-b:'Tajawal',sans-serif;--r:16px;--r-sm:10px;--r-xs:7px;}

  .rp-root { font-family: var(--rp-font-b); color: var(--rp-text); direction: rtl; }
  .rp-card-hover { transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease; }
  .rp-card-hover:hover { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(0,0,0,.35); border-color: var(--rp-border2) !important; }
  .rp-row-hover { transition: background .15s, border-color .15s; }
  .rp-row-hover:hover { background: var(--rp-surface3) !important; border-color: rgba(216,210,200,.18) !important; }
`;

const AdminManagement = () => {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showPermissionsForm, setShowPermissionsForm] = useState(false);
  const [showPermissionConfigForm, setShowPermissionConfigForm] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [permissionsList, setPermissionsList] = useState<Permission[]>([]);
  const [newPermission, setNewPermission] = useState({ key: "", label: "", category: "patients" });

  const currentAdmin = getCurrentAdmin();
  const isSuperAdminUser = isSuperAdmin();

  // Create form state
  const [newAdminData, setNewAdminData] = useState({
    username: "",
    password: "",
    email: "",
    role: "admin",
  });

  // Password change form state
  const [passwordData, setPasswordData] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    loadAdmins();
    loadPermissions();
  }, []);

  const loadPermissions = async () => {
    const perms = await getPermissionsList();
    setPermissionsList(perms);
  };

  const loadAdmins = async () => {
    setLoading(true);
    try {
      const data = await getAdmins();
      setAdmins(data);
    } catch (err) {
      showError("Failed to load admins");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isSuperAdminUser) {
      showError("Only super admin can create new admins");
      return;
    }

    if (newAdminData.password.length < 6) {
      showError("Password must be at least 6 characters");
      return;
    }

    try {
      const result = await createAdmin(
        newAdminData.username,
        newAdminData.password,
        newAdminData.email,
        newAdminData.role as "admin" | "super_admin"
      );

      if (result.success) {
        showSuccess("Admin created successfully");
        setNewAdminData({ username: "", password: "", email: "", role: "admin" });
        setShowCreateForm(false);
        loadAdmins();
      } else {
        showError(result.message);
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to create admin");
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isSuperAdminUser || !selectedAdmin || !currentAdmin) {
      showError("Unauthorized");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showError("Passwords do not match");
      return;
    }

    if (passwordData.newPassword.length < 6) {
      showError("Password must be at least 6 characters");
      return;
    }

    try {
      const result = await changeAdminPassword(
        selectedAdmin.id,
        passwordData.newPassword,
        currentAdmin.id
      );

      if (result.success) {
        showSuccess("Password changed successfully");
        setPasswordData({ newPassword: "", confirmPassword: "" });
        setShowPasswordForm(false);
        setSelectedAdmin(null);
      } else {
        showError(result.message);
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to change password");
    }
  };

  const handleToggleStatus = async (admin: Admin) => {
    if (!isSuperAdminUser) {
      showError("Only super admin can change admin status");
      return;
    }

    try {
      const result = admin.is_active
        ? await deactivateAdmin(admin.id)
        : await activateAdmin(admin.id);

      if (result.success) {
        showSuccess(result.message);
        loadAdmins();
      } else {
        showError(result.message);
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to update admin status");
    }
  };

  const handleOpenPermissions = (admin: Admin) => {
    setSelectedAdmin(admin);
    setSelectedPermissions(admin.permissions || []);
    setShowPermissionsForm(true);
  };

  const handleTogglePermission = (permKey: string) => {
    setSelectedPermissions(prev => 
      prev.includes(permKey)
        ? prev.filter(p => p !== permKey)
        : [...prev, permKey]
    );
  };

  const handleUpdatePermissions = async () => {
    if (!selectedAdmin || !isSuperAdminUser) return;

    try {
      const result = await updateAdminPermissions(selectedAdmin.id, selectedPermissions);
      if (result.success) {
        showSuccess("تم تحديث الصلاحيات بنجاح");
        setShowPermissionsForm(false);
        loadAdmins();
      } else {
        showError(result.message);
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to update permissions");
    }
  };

  const handleTogglePermissionEnabled = async (key: string, enabled: boolean) => {
    try {
      const result = await updatePermission(key, { enabled });
      if (result.success) {
        await loadPermissions();
        showSuccess(result.message);
      } else {
        showError(result.message);
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to update permission");
    }
  };

  const handleAddPermission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPermission.key || !newPermission.label) {
      showError("يرجى إدخال اسم ومعرف الصلاحية");
      return;
    }

    try {
      const result = await addPermission(newPermission.key, newPermission.label, newPermission.category);
      if (result.success) {
        await loadPermissions();
        setNewPermission({ key: "", label: "", category: "patients" });
        showSuccess(result.message);
      } else {
        showError(result.message);
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to add permission");
    }
  };

  const handleDeletePermission = async (key: string) => {
    try {
      const result = await deletePermission(key);
      if (result.success) {
        await loadPermissions();
        showSuccess(result.message);
      } else {
        showError(result.message);
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to delete permission");
    }
  };

  return (
    <Layout>
      <style>{CSS}</style>
      <div className="rp-root" style={{ background: "var(--rp-bg)", minHeight: "100vh", padding: "32px" }}>
        {!isSuperAdminUser && (
          <div
            style={{
              background: "rgba(248, 113, 113, 0.1)",
              border: "1px solid rgba(248, 113, 113, 0.3)",
              borderRadius: "var(--rp-r)",
              padding: "20px",
              marginBottom: "32px",
              color: "#F87171",
              fontFamily: "var(--rp-font-b)",
            }}
          >
            ⚠️ صلاحية محدودة: أنت مدير عادي. يمكن فقط لمسؤول النظام تغيير كلمات المرور والقيام بإدارة
            المسؤولين.
          </div>
        )}

        {/* Header */}
        <div style={{ marginBottom: "32px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: "rgba(216,210,200,0.15)",
                  border: "1px solid rgba(216,210,200,0.3)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--rp-gold)",
                }}
              >
                <Users size={20} />
              </div>
              <div>
                <h1 style={{ fontSize: 32, fontWeight: 900, fontFamily: "var(--rp-font-d)", margin: 0, color: '#FFFFFF' }}>
                  إدارة المسؤولين
                </h1>
                <p style={{ color: '#FFFFFF', fontSize: 14, fontFamily: "var(--rp-font-b)", margin: "4px 0 0" }}>
                  إدارة حسابات المسؤولين وكلمات المرور
                </p>
              </div>
            </div>

            {isSuperAdminUser && (
              <button
                onClick={() => setShowCreateForm(!showCreateForm)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  background: "linear-gradient(135deg, #d8d2c8, #d8d2c8)",
                  border: "none",
                  borderRadius: 10,
                  padding: "10px 16px",
                  fontFamily: "var(--rp-font-b)",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#1a1a1a",
                  cursor: "pointer",
                }}
              >
              <Plus size={16} />
                مسؤول جديد
              </button>
            )}
            {isSuperAdminUser && (
              <button
                onClick={() => setShowPermissionConfigForm(!showPermissionConfigForm)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  background: "linear-gradient(135deg, #4F46E5, #6366F1)",
                  border: "none",
                  borderRadius: 10,
                  padding: "10px 16px",
                  fontFamily: "var(--rp-font-b)",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#fff",
                  cursor: "pointer",
                }}
              >
                <Shield size={16} />
                إدارة الصلاحيات
              </button>
            )}
          </div>
        </div>

        {/* Create Admin Form */}
        {showCreateForm && isSuperAdminUser && (
          <div
            className="rp-card-hover"
            style={{
              background: "#1B3158",
              border: "1px solid rgba(11,31,58,0.12)",
              borderRadius: "var(--rp-r)",
              padding: "24px",
              marginBottom: "32px",
            }}
          >
            <form onSubmit={handleCreateAdmin}>
              <h3 style={{ color: '#FFFFFF', marginBottom: "20px" }}>إضافة مسؤول جديد</h3>
              
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                <Input
                  placeholder="اسم المستخدم"
                  value={newAdminData.username}
                  onChange={(e) => setNewAdminData({ ...newAdminData, username: e.target.value })}
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: "1px solid rgba(11,31,58,0.18)",
                    borderRadius: "10px",
                    color: '#FFFFFF',
                  }}
                />
                <Input
                  type="email"
                  placeholder="البريد الإلكتروني"
                  value={newAdminData.email}
                  onChange={(e) => setNewAdminData({ ...newAdminData, email: e.target.value })}
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: "1px solid rgba(11,31,58,0.18)",
                    borderRadius: "10px",
                    color: '#FFFFFF',
                  }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                <Input
                  type="password"
                  placeholder="كلمة المرور"
                  value={newAdminData.password}
                  onChange={(e) => setNewAdminData({ ...newAdminData, password: e.target.value })}
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: "1px solid rgba(11,31,58,0.18)",
                    borderRadius: "10px",
                    color: '#FFFFFF',
                  }}
                />
                <select
                  value={newAdminData.role}
                  onChange={(e) => setNewAdminData({ ...newAdminData, role: e.target.value })}
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: "1px solid rgba(11,31,58,0.18)",
                    borderRadius: "10px",
                    color: '#FFFFFF',
                    padding: "8px 12px",
                    fontFamily: "var(--rp-font-b)",
                  }}
                >
                  <option value="admin">مسؤول عادي</option>
                  <option value="super_admin">مسؤول النظام</option>
                </select>
              </div>

              <div style={{ display: "flex", gap: "12px" }}>
                <button
                  type="submit"
                  style={{
                    background: "linear-gradient(135deg, #d8d2c8, #d8d2c8)",
                    border: "none",
                    borderRadius: "10px",
                    padding: "10px 20px",
                    color: "#1a1a1a",
                    fontFamily: "var(--rp-font-b)",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  إضافة
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: "1px solid rgba(11,31,58,0.18)",
                    borderRadius: "10px",
                    padding: "10px 20px",
                    color: '#FFFFFF',
                    fontFamily: "var(--rp-font-b)",
                    cursor: "pointer",
                  }}
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Permission Configuration Form */}
        {showPermissionConfigForm && isSuperAdminUser && (
          <div
            className="rp-card-hover"
            style={{
              background: "#1B3158",
              border: "1px solid rgba(11,31,58,0.12)",
              borderRadius: "var(--rp-r)",
              padding: "24px",
              marginBottom: "32px",
            }}
          >
            <h3 style={{ color: '#FFFFFF', marginBottom: "20px" }}>
              إعداد الصلاحيات المتاحة للنظام
            </h3>
            
            {/* Add new permission form */}
            <div style={{ 
              background: 'rgba(255,255,255,0.05)', 
              borderRadius: 12, 
              padding: 20, 
              marginBottom: 24 
            }}>
              <p style={{ color: '#FFFFFF', fontSize: 12, marginBottom: 16 }}>
                إضافة صلاحية جديدة للنظام
              </p>
              <form onSubmit={handleAddPermission}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: "12px", alignItems: "end" }}>
                  <div>
                    <label style={{ display: "block", color: '#FFFFFF', fontSize: 11, marginBottom: 6 }}>معرف الصلاحية</label>
                    <Input
                      placeholder="view_custom"
                      value={newPermission.key}
                      onChange={(e) => setNewPermission({ ...newPermission, key: e.target.value })}
                      style={{
                        background: "#1B3158",
                        border: "1px solid rgba(11,31,58,0.12)",
                        borderRadius: 8,
                        color: '#FFFFFF',
                        fontSize: 13,
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", color: '#FFFFFF', fontSize: 11, marginBottom: 6 }}>اسم الصلاحية</label>
                    <Input
                      placeholder="عرض مخصص"
                      value={newPermission.label}
                      onChange={(e) => setNewPermission({ ...newPermission, label: e.target.value })}
                      style={{
                        background: "#1B3158",
                        border: "1px solid rgba(11,31,58,0.12)",
                        borderRadius: 8,
                        color: '#FFFFFF',
                        fontSize: 13,
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", color: '#FFFFFF', fontSize: 11, marginBottom: 6 }}>الفئة</label>
                    <select
                      value={newPermission.category}
                      onChange={(e) => setNewPermission({ ...newPermission, category: e.target.value })}
                      style={{
                        background: "#1B3158",
                        border: "1px solid rgba(11,31,58,0.12)",
                        borderRadius: 8,
                        color: '#FFFFFF',
                        padding: "10px 12px",
                        fontFamily: "var(--rp-font-b)",
                        fontSize: 13,
                        width: "100%",
                      }}
                    >
                      <option value="dashboard">لوحة التحكم</option>
                      <option value="patients">المصابون</option>
                      <option value="rehab">الجلسات</option>
                      <option value="finance">المالية</option>
                      <option value="archive">الأرشيف</option>
                      <option value="admin">إدارة المسؤولين</option>
                      <option value="reports">التقارير</option>
                      <option value="settings">الإعدادات</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    style={{
                      background: "linear-gradient(135deg, #34D399, #d8d2c8)",
                      border: "none",
                      borderRadius: 8,
                      padding: "10px 20px",
                      color: "#1a1a1a",
                      fontFamily: "var(--rp-font-b)",
                      fontWeight: 700,
                      fontSize: 13,
                      cursor: "pointer",
                      height: "40px",
                    }}
                  >
                    + إضافة
                  </button>
                </div>
              </form>
            </div>

            {/* Permissions by Category */}
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {Object.entries(
                permissionsList.reduce((acc, perm) => {
                  if (!acc[perm.category]) acc[perm.category] = [];
                  acc[perm.category].push(perm);
                  return acc;
                }, {} as Record<string, typeof permissionsList>)
              ).map(([category, perms]) => (
                <div key={category} style={{
                  background: 'rgba(255,255,255,0.05)',
                  borderRadius: 12,
                  padding: 16,
                }}>
                  <div style={{ 
                    display: "flex", 
                    alignItems: "center", 
                    justifyContent: "space-between",
                    marginBottom: 16,
                    paddingBottom: 12,
                    borderBottom: "1px solid var(--rp-border)"
                  }}>
                    <h4 style={{ 
                      color: '#FFFFFF', 
                      fontSize: 14, 
                      fontWeight: 700, 
                      margin: 0,
                      display: "flex",
                      alignItems: "center",
                      gap: 8
                    }}>
                      <span style={{
                        width: 8, height: 8, borderRadius: "50%",
                        background: perms.every(p => p.enabled) ? "var(--rp-success)" : "var(--rp-gold)"
                      }} />
                      {getCategoryLabel(category)}
                      <span style={{
                        fontSize: 11, color: '#FFFFFF', fontWeight: 400
                      }}>
                        ({perms.length} صلاحية)
                      </span>
                    </h4>
                    <button
                      onClick={() => {
                        const allEnabled = perms.every(p => p.enabled);
                        perms.forEach(p => handleTogglePermissionEnabled(p.key, !allEnabled));
                      }}
                      style={{
                        background: "transparent",
                        border: "1px solid rgba(11,31,58,0.12)",
                        borderRadius: 6,
                        padding: "4px 10px",
                        color: '#FFFFFF',
                        fontSize: 11,
                        cursor: "pointer",
                      }}
                    >
                      {perms.every(p => p.enabled) ? "تعطيل الكل" : "تفعيل الكل"}
                    </button>
                  </div>
                  
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 10 }}>
                    {perms.map((perm) => (
                      <div
                        key={perm.key}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "10px 14px",
                          background: perm.enabled ? "rgba(52, 211, 153, 0.08)" : "var(--rp-surface)",
                          border: `1px solid ${perm.enabled ? "rgba(52, 211, 153, 0.2)" : "var(--rp-border)"}`,
                          borderRadius: 8,
                        }}
                      >
                        <label style={{ 
                          display: "flex", 
                          alignItems: "center", 
                          gap: 10, 
                          cursor: "pointer",
                          flex: 1
                        }}>
                          <input
                            type="checkbox"
                            checked={perm.enabled}
                            onChange={(e) => handleTogglePermissionEnabled(perm.key, e.target.checked)}
                            style={{ width: "16px", height: "16px", accentColor: "#34D399" }}
                          />
                          <div>
                            <div style={{ color: '#FFFFFF', fontSize: 12, fontWeight: 600 }}>{perm.label}</div>
                            <div style={{ color: '#FFFFFF', fontSize: 10 }}>{perm.key}</div>
                          </div>
                        </label>
                        <button
                          onClick={() => handleDeletePermission(perm.key)}
                          style={{
                            background: "rgba(248, 113, 113, 0.1)",
                            border: "none",
                            borderRadius: 4,
                            padding: "4px 8px",
                            color: "var(--rp-danger)",
                            cursor: "pointer",
                            fontSize: 10,
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: "24px", display: "flex", justifyContent: "flex-end" }}>
              <button
                type="button"
                onClick={() => setShowPermissionConfigForm(false)}
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: "1px solid rgba(11,31,58,0.18)",
                  borderRadius: "10px",
                  padding: "10px 20px",
                  color: '#FFFFFF',
                  fontFamily: "var(--rp-font-b)",
                  cursor: "pointer",
                }}
              >
                إغلاق
              </button>
            </div>
          </div>
        )}

        {/* Password Change Form */}
        {showPasswordForm && selectedAdmin && isSuperAdminUser && (
          <div
            className="rp-card-hover"
            style={{
              background: "#1B3158",
              border: "1px solid rgba(11,31,58,0.12)",
              borderRadius: "var(--rp-r)",
              padding: "24px",
              marginBottom: "32px",
            }}
          >
            <form onSubmit={handleChangePassword}>
              <h3 style={{ color: '#FFFFFF', marginBottom: "20px" }}>
                تغيير كلمة المرور: {selectedAdmin.username}
              </h3>

              <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "16px" }}>
                <Input
                  type="password"
                  placeholder="كلمة المرور الجديدة"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: "1px solid rgba(11,31,58,0.18)",
                    borderRadius: "10px",
                    color: '#FFFFFF',
                  }}
                />
                <Input
                  type="password"
                  placeholder="تأكيد كلمة المرور"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: "1px solid rgba(11,31,58,0.18)",
                    borderRadius: "10px",
                    color: '#FFFFFF',
                  }}
                />
              </div>

              <div style={{ display: "flex", gap: "12px" }}>
                <button
                  type="submit"
                  style={{
                    background: "linear-gradient(135deg, #34D399, #d8d2c8)",
                    border: "none",
                    borderRadius: "10px",
                    padding: "10px 20px",
                    color: "#1a1a1a",
                    fontFamily: "var(--rp-font-b)",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  تحديث كلمة المرور
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordForm(false);
                    setSelectedAdmin(null);
                    setPasswordData({ newPassword: "", confirmPassword: "" });
                  }}
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: "1px solid rgba(11,31,58,0.18)",
                    borderRadius: "10px",
                    padding: "10px 20px",
                    color: '#FFFFFF',
                    fontFamily: "var(--rp-font-b)",
                    cursor: "pointer",
                  }}
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Permissions Form */}
        {showPermissionsForm && selectedAdmin && isSuperAdminUser && (
          <div
            className="rp-card-hover"
            style={{
              background: "#1B3158",
              border: "1px solid rgba(11,31,58,0.12)",
              borderRadius: "var(--rp-r)",
              padding: "24px",
              marginBottom: "32px",
            }}
          >
            <h3 style={{ color: '#FFFFFF', marginBottom: "20px" }}>
              إدارة الصلاحيات: {selectedAdmin.username}
            </h3>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "12px", marginBottom: "20px" }}>
              {permissionsList.filter(p => p.enabled).map(perm => (
                <label
                  key={perm.key}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "12px 16px",
                    background: selectedPermissions.includes(perm.key) ? "rgba(216,210,200,0.15)" : "var(--rp-surface2)",
                    border: `1px solid ${selectedPermissions.includes(perm.key) ? "rgba(216,210,200,0.4)" : "var(--rp-border2)"}`,
                    borderRadius: "10px",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={selectedPermissions.includes(perm.key)}
                    onChange={() => handleTogglePermission(perm.key)}
                    style={{ width: "18px", height: "18px", accentcolor: '#FFFFFF' }}
                  />
                  <span style={{ color: '#FFFFFF', fontSize: 13 }}>{perm.label}</span>
                </label>
              ))}
            </div>

            <div style={{ display: "flex", gap: "12px" }}>
              <button
                onClick={handleUpdatePermissions}
                style={{
                  background: "linear-gradient(135deg, #34D399, #d8d2c8)",
                  border: "none",
                  borderRadius: "10px",
                  padding: "10px 20px",
                  color: "#1a1a1a",
                  fontFamily: "var(--rp-font-b)",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                حفظ الصلاحيات
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPermissionsForm(false);
                  setSelectedAdmin(null);
                  setSelectedPermissions([]);
                }}
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: "1px solid rgba(11,31,58,0.18)",
                  borderRadius: "10px",
                  padding: "10px 20px",
                  color: '#FFFFFF',
                  fontFamily: "var(--rp-font-b)",
                  cursor: "pointer",
                }}
              >
                إلغاء
              </button>
            </div>
          </div>
        )}

        {/* Admins Table */}
        <div
          className="rp-card-hover"
          style={{
            background: "#1B3158",
            border: "1px solid rgba(11,31,58,0.12)",
            borderRadius: "var(--rp-r)",
            overflow: "hidden",
          }}
        >
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    borderBottom: "1px solid var(--rp-border2)",
                  }}
                >
                  <th style={{ padding: "16px 20px", textAlign: "right", fontSize: 12, fontWeight: 700, color: '#FFFFFF' }}>
                    اسم المستخدم
                  </th>
                  <th style={{ padding: "16px 20px", textAlign: "right", fontSize: 12, fontWeight: 700, color: '#FFFFFF' }}>
                    البريد الإلكتروني
                  </th>
                  <th style={{ padding: "16px 20px", textAlign: "right", fontSize: 12, fontWeight: 700, color: '#FFFFFF' }}>
                    الدور
                  </th>
                  <th style={{ padding: "16px 20px", textAlign: "right", fontSize: 12, fontWeight: 700, color: '#FFFFFF' }}>
                    الحالة
                  </th>
                  <th style={{ padding: "16px 20px", textAlign: "center", fontSize: 12, fontWeight: 700, color: '#FFFFFF' }}>
                    الإجراءات
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} style={{ padding: "48px 20px", textAlign: "center", color: '#FFFFFF' }}>
                      جاري التحميل...
                    </td>
                  </tr>
                ) : admins.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: "48px 20px", textAlign: "center", color: '#FFFFFF' }}>
                      لا توجد حسابات مسؤولين
                    </td>
                  </tr>
                ) : (
                  admins.map((admin) => (
                    <tr
                      key={admin.id}
                      className="rp-row-hover"
                      style={{ borderTop: "1px solid var(--rp-border)" }}
                    >
                      <td style={{ padding: "16px 20px", fontSize: 13, fontWeight: 600, color: '#FFFFFF' }}>
                        {admin.username}
                      </td>
                      <td style={{ padding: "16px 20px", fontSize: 13, color: '#FFFFFF' }}>
                        {admin.email || "-"}
                      </td>
                      <td style={{ padding: "16px 20px", fontSize: 13, color: '#FFFFFF' }}>
                        <span
                          style={{
                            background: admin.role === "super_admin" ? "rgba(216,210,200,0.2)" : "rgba(75,192,247,0.2)",
                            color: admin.role === "super_admin" ? "var(--rp-gold)" : "var(--rp-blue)",
                            padding: "4px 12px",
                            borderRadius: "20px",
                            fontSize: 11,
                            fontWeight: 700,
                          }}
                        >
                          {admin.role === "super_admin" ? "مسؤول النظام" : "مسؤول عادي"}
                        </span>
                      </td>
                      <td style={{ padding: "16px 20px", fontSize: 13, color: '#FFFFFF' }}>
                        <span
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            color: admin.is_active ? "var(--rp-success)" : "var(--rp-danger)",
                          }}
                        >
                          {admin.is_active ? <Check size={16} /> : <X size={16} />}
                          {admin.is_active ? "نشط" : "معطل"}
                        </span>
                      </td>
                      <td style={{ padding: "16px 20px", textAlign: "center" }}>
                        <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
                          {isSuperAdminUser && (
                            <>
                              <button
                                onClick={() => {
                                  setSelectedAdmin(admin);
                                  setShowPasswordForm(true);
                                }}
                                style={{
                                  background: "rgba(216,210,200,0.15)",
                                  border: "1px solid rgba(216,210,200,0.3)",
                                  borderRadius: "8px",
                                  padding: "6px 12px",
                                  color: "var(--rp-gold)",
                                  cursor: "pointer",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "4px",
                                  fontSize: 11,
                                }}
                              >
                                <Lock size={14} />
                                كلمة المرور
                              </button>
                              <button
                                onClick={() => handleOpenPermissions(admin)}
                                style={{
                                  background: "rgba(216, 210, 200, 0.15)",
                                  border: "1px solid rgba(216, 210, 200, 0.3)",
                                  borderRadius: "8px",
                                  padding: "6px 12px",
                                  color: "var(--rp-blue)",
                                  cursor: "pointer",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "4px",
                                  fontSize: 11,
                                }}
                              >
                                <Shield size={14} />
                                الصلاحيات
                              </button>
                              <button
                                onClick={() => handleToggleStatus(admin)}
                                style={{
                                  background: admin.is_active ? "rgba(248,113,113,0.15)" : "rgba(52,211,153,0.15)",
                                  border: admin.is_active ? "1px solid rgba(248,113,113,0.3)" : "1px solid rgba(52,211,153,0.3)",
                                  borderRadius: "8px",
                                  padding: "6px 12px",
                                  color: admin.is_active ? "var(--rp-danger)" : "var(--rp-success)",
                                  cursor: "pointer",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "4px",
                                  fontSize: 11,
                                }}
                              >
                                <Power size={14} />
                                {admin.is_active ? "تعطيل" : "تفعيل"}
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminManagement;
