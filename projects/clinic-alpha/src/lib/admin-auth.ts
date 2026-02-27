"use client";

import { supabase } from './supabase';
import { getEgyptDateTime } from './db';

export interface Admin {
  id: string;
  username: string;
  email?: string;
  role: "super_admin" | "admin";
  is_active: boolean;
  last_login?: string;
  created_at: string;
  updated_at: string;
  permissions?: string[];
  password?: string;
}

export interface AuthResult {
  admin_id: string | null;
  admin_username: string;
  admin_role: string | null;
  admin_email?: string;
  success: boolean;
  message: string;
}

export interface Permission {
  key: string;
  label: string;
  category: string;
  enabled: boolean;
}

const DEFAULT_PERMISSIONS: Permission[] = [
  { key: "view_dashboard", label: "عرض لوحة التحكم", category: "dashboard", enabled: true },
  { key: "view_patients", label: "عرض المصابون", category: "patients", enabled: true },
  { key: "add_patients", label: "إضافة مصاب", category: "patients", enabled: true },
  { key: "edit_patients", label: "تعديل مصاب", category: "patients", enabled: true },
  { key: "delete_patients", label: "حذف مصاب", category: "patients", enabled: true },
  { key: "view_patient_details", label: "عرض تفاصيل المصاب", category: "patients", enabled: true },
  { key: "view_rehab", label: "عرض الجلسات", category: "rehab", enabled: true },
  { key: "add_rehab", label: "إضافة جلسة", category: "rehab", enabled: true },
  { key: "edit_rehab", label: "تعديل جلسة", category: "rehab", enabled: true },
  { key: "delete_rehab", label: "حذف جلسة", category: "rehab", enabled: true },
  { key: "view_finance", label: "عرض المالية", category: "finance", enabled: true },
  { key: "add_invoice", label: "إضافة فاتورة", category: "finance", enabled: true },
  { key: "edit_invoice", label: "تعديل فاتورة", category: "finance", enabled: true },
  { key: "delete_invoice", label: "حذف فاتورة", category: "finance", enabled: true },
  { key: "view_archive", label: "عرض الأرشيف", category: "archive", enabled: true },
  { key: "manage_admins", label: "إدارة المسؤولين", category: "admin", enabled: true },
  { key: "manage_permissions", label: "إدارة الصلاحيات", category: "admin", enabled: true },
  { key: "view_reports", label: "عرض التقارير", category: "reports", enabled: true },
  { key: "export_data", label: "تصدير البيانات", category: "reports", enabled: true },
  { key: "settings", label: "الإعدادات", category: "settings", enabled: true },
];

const ADMIN_TOKEN_KEY = "admin_auth_token";
const ADMIN_DATA_KEY = "admin_data";

export const authenticateAdmin = async (
  usernameOrEmail: string,
  password: string
): Promise<AuthResult> => {
  // Initialize default admin from seed-data.json if it exists
  const initLocalStorage = async () => {
    let seedAdmin: any = null;
    try {
      // @ts-ignore - seed-data.json may not exist in the template
      const seed = await import('./seed-data.json');
      seedAdmin = seed.default;
    } catch (e) {
      // No seed data found, use default fallback
    }

    const defaultEmail = seedAdmin?.adminEmail || "admin@gmail.com";
    const defaultPassword = seedAdmin?.adminPassword || "7777777";
    const defaultUsername = seedAdmin?.projectName ? seedAdmin.projectName.replace(/\s+/g, '').toLowerCase() : "superadmin";

    const existing = localStorage.getItem('clinic_admins');
    if (!existing) {
      const defaultAdmins: Admin[] = [
        {
          id: "1",
          username: defaultUsername,
          email: defaultEmail,
          role: "super_admin",
          is_active: true,
          created_at: getEgyptDateTime(),
          updated_at: getEgyptDateTime(),
          password: defaultPassword,
          permissions: []
        }
      ];
      localStorage.setItem('clinic_admins', JSON.stringify(defaultAdmins));
      console.log('Initialized seeded admin in localStorage');
    } else {
      const admins: Admin[] = JSON.parse(existing);
      const hasDefaultAdmin = admins.some(a => a.email === defaultEmail);
      if (!hasDefaultAdmin) {
        const admin: Admin = {
          id: Date.now().toString(),
          username: defaultUsername,
          email: defaultEmail,
          role: "super_admin",
          is_active: true,
          created_at: getEgyptDateTime(),
          updated_at: getEgyptDateTime(),
          password: defaultPassword,
          permissions: []
        };
        admins.unshift(admin);
        localStorage.setItem('clinic_admins', JSON.stringify(admins));
        console.log('Added seeded admin to existing admins');
      }
    }
  };
  await initLocalStorage();

  // Fallback to localStorage
  const fallbackLogin = (): AuthResult => {
    console.log('Using localStorage fallback login');
    const stored = localStorage.getItem('clinic_admins');
    const admins: Admin[] = stored ? JSON.parse(stored) : [];
    console.log('Stored admins:', admins);
    console.log('Looking for:', usernameOrEmail, 'password:', password);

    const admin = admins.find(a =>
      (a.username === usernameOrEmail || a.email === usernameOrEmail) &&
      a.is_active
    );
    console.log('Found admin:', admin);
    console.log('Password match:', admin?.password === password);

    if (admin && admin.password === password) {
      return {
        admin_id: admin.id,
        admin_username: admin.username,
        admin_role: admin.role,
        admin_email: admin.email,
        success: true,
        message: "Login successful",
      };
    }
    return {
      admin_id: null,
      admin_username: usernameOrEmail,
      admin_role: null,
      success: false,
      message: "اسم المستخدم أو كلمة المرور غير صحيحة",
    };
  };

  try {
    // Use localStorage fallback directly for now
    return fallbackLogin();
  } catch (error: any) {
    console.log('Exception in login, using local fallback:', error);
    return fallbackLogin();
  }
};

export const createAdminSession = async (
  admin_id: string,
  token: string,
  ip_address?: string,
  user_agent?: string,
  duration_minutes: number = 480
): Promise<string | null> => {
  return token;
};

export const getAdmins = async (): Promise<Admin[]> => {
  const getLocalAdmins = (): Admin[] => {
    const stored = localStorage.getItem('clinic_admins');
    const admins = stored ? JSON.parse(stored) : [];
    console.log('Local admins:', admins);
    return admins;
  };

  try {
    const { data, error } = await supabase
      .from('admins')
      .select('*')
      .order('created_at', { ascending: false });

    // If error or empty data, use localStorage
    if (error || !data || data.length === 0) {
      console.log('Using localStorage for admins');
      return getLocalAdmins();
    }

    return data.map(admin => ({
      ...admin,
      permissions: admin.permissions || []
    }));
  } catch (error) {
    console.log('Using local admins fallback');
    return getLocalAdmins();
  }
};

export const createAdmin = async (
  username: string,
  password: string,
  email: string,
  role: "admin" | "super_admin" = "admin"
): Promise<{ success: boolean; message: string; admin?: Admin }> => {
  // LocalStorage fallback
  const localCreateAdmin = (): { success: boolean; message: string; admin?: Admin } => {
    const stored = localStorage.getItem('clinic_admins');
    const admins: Admin[] = stored ? JSON.parse(stored) : [];

    if (admins.some(a => a.username === username)) {
      return { success: false, message: "اسم المستخدم موجود بالفعل" };
    }

    const newAdmin: Admin = {
      id: Date.now().toString(),
      username,
      email,
      role,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      password,
      permissions: []
    };

    admins.push(newAdmin);
    localStorage.setItem('clinic_admins', JSON.stringify(admins));

    const { password: _, ...adminWithoutPassword } = newAdmin;
    return { success: true, message: "تم إنشاء المسؤول بنجاح", admin: adminWithoutPassword };
  };

  try {
    const { data, error } = await supabase.rpc('signup_admin', {
      p_username: username,
      p_password: password,
      p_email: email,
      p_role: role
    });

    if (error) throw error;

    if (data && data.success) {
      return {
        success: true,
        message: data.message,
        admin: {
          id: data.admin_id,
          username,
          email,
          role,
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          permissions: []
        }
      };
    } else {
      return localCreateAdmin();
    }
  } catch (error: any) {
    console.log('Using local create admin fallback');
    return localCreateAdmin();
  }
};

export const changeAdminPassword = async (
  target_admin_id: string,
  new_password: string,
  changer_admin_id: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const { data, error } = await supabase
      .from('admins')
      .update({ password_hash: new_password, updated_at: new Date().toISOString() })
      .eq('id', target_admin_id)
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      message: "تم تغيير كلمة المرور بنجاح",
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message || "فشل في تغيير كلمة المرور",
    };
  }
};

export const deactivateAdmin = async (
  admin_id: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const { error } = await supabase
      .from('admins')
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq('id', admin_id);

    if (error) throw error;

    return {
      success: true,
      message: "تم تعطيل المسؤول بنجاح",
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message || "فشل في تعطيل المسؤول",
    };
  }
};

export const activateAdmin = async (
  admin_id: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const { error } = await supabase
      .from('admins')
      .update({ is_active: true, updated_at: new Date().toISOString() })
      .eq('id', admin_id);

    if (error) throw error;

    return {
      success: true,
      message: "تم تفعيل المسؤول بنجاح",
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message || "فشل في تفعيل المسؤول",
    };
  }
};

export const updateAdminPermissions = async (
  admin_id: string,
  permissions: string[]
): Promise<{ success: boolean; message: string }> => {
  try {
    const { error } = await supabase
      .from('admins')
      .update({ permissions: JSON.stringify(permissions), updated_at: new Date().toISOString() })
      .eq('id', admin_id);

    if (error) throw error;

    return {
      success: true,
      message: "تم تحديث الصلاحيات بنجاح",
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message || "فشل في تحديث الصلاحيات",
    };
  }
};

export const logAdminAction = async (
  admin_id: string,
  action: string,
  description: string,
  affected_user_id?: string,
  old_values?: unknown,
  new_values?: unknown
): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('admin_audit_logs')
      .insert({
        admin_id,
        action,
        description,
        affected_user_id,
        old_values: JSON.stringify(old_values),
        new_values: JSON.stringify(new_values)
      });

    return !error;
  } catch {
    return false;
  }
};

export const saveAdminSession = (token: string, admin: Admin) => {
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
  const { password, ...adminWithoutPassword } = admin;
  localStorage.setItem(ADMIN_DATA_KEY, JSON.stringify(adminWithoutPassword));
};

export const getAdminSession = (): { token: string; admin: Admin } | null => {
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  const admin = localStorage.getItem(ADMIN_DATA_KEY);

  if (token && admin) {
    return {
      token,
      admin: JSON.parse(admin),
    };
  }

  return null;
};

export const clearAdminSession = () => {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  localStorage.removeItem(ADMIN_DATA_KEY);
};

export const isAdminLoggedIn = (): boolean => {
  return getAdminSession() !== null;
};

export const getCurrentAdmin = (): Admin | null => {
  const session = getAdminSession();
  return session ? session.admin : null;
};

export const isSuperAdmin = (): boolean => {
  const admin = getCurrentAdmin();
  return admin?.role === "super_admin";
};

export const getPermissionsFromStorage = async (): Promise<Permission[]> => {
  try {
    const { data, error } = await supabase
      .from('admin_permissions')
      .select('*')
      .order('category', { ascending: true });

    if (error) throw error;
    return data || DEFAULT_PERMISSIONS;
  } catch (error) {
    console.error('Error fetching permissions:', error);
    return DEFAULT_PERMISSIONS;
  }
};

export const savePermissionsToStorage = async (permissions: Permission[]) => {
  for (const perm of permissions) {
    await supabase
      .from('admin_permissions')
      .upsert({
        key: perm.key,
        label: perm.label,
        category: perm.category,
        enabled: perm.enabled,
        updated_at: getEgyptDateTime()
      }, { onConflict: 'key' });
  }
};

export const getAvailablePermissions = async (): Promise<Permission[]> => {
  return getPermissionsFromStorage();
};

export const updatePermission = async (
  key: string,
  updates: Partial<Permission>
): Promise<{ success: boolean; message: string }> => {
  try {
    const { error } = await supabase
      .from('admin_permissions')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('key', key);

    if (error) throw error;

    return { success: true, message: "تم تحديث الصلاحية بنجاح" };
  } catch (error: any) {
    return { success: false, message: error.message || "فشل في تحديث الصلاحية" };
  }
};

export const addPermission = async (
  key: string,
  label: string,
  category: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const { error } = await supabase
      .from('admin_permissions')
      .insert({
        key,
        label,
        category,
        enabled: true
      });

    if (error) throw error;

    return { success: true, message: "تمت إضافة الصلاحية بنجاح" };
  } catch (error: any) {
    return { success: false, message: error.message || "فشل في إضافة الصلاحية" };
  }
};

export const deletePermission = async (
  key: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const { error } = await supabase
      .from('admin_permissions')
      .delete()
      .eq('key', key);

    if (error) throw error;

    return { success: true, message: "تم حذف الصلاحية بنجاح" };
  } catch (error: any) {
    return { success: false, message: error.message || "فشل في حذف الصلاحية" };
  }
};

export const getPermissionKeys = async (): Promise<string[]> => {
  const permissions = await getPermissionsFromStorage();
  return permissions.filter(p => p.enabled).map(p => p.key);
};

export const getPermissionsList = async (): Promise<Permission[]> => {
  return getPermissionsFromStorage();
};

export const ADMINS_KEY = "clinic_admins";
export const PERMISSIONS_KEY = "clinic_permissions";
