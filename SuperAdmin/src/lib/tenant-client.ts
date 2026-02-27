/**
 * Tenant Client — Multi-tenant CRUD operations
 * Manages tenants (projects/clinics) in Supabase
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// ─────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────

export interface Tenant {
    id: string;
    name: string;
    slug: string;
    owner_email: string | null;
    logo_url: string | null;
    status: 'active' | 'suspended' | 'deleted';
    plan: string;
    features: string[];
    max_patients: number;
    max_admins: number;
    subscription_start: string | null;
    subscription_end: string | null;
    settings: Record<string, any>;
    created_at: string;
    updated_at: string;
}

export interface PlatformFeature {
    id: string;
    key: string;
    name: string;
    description: string | null;
    category: string;
    is_default: boolean;
    created_at: string;
}

export interface TenantAdmin {
    id: string;
    tenant_id: string;
    admin_id: string;
    role: string;
    created_at: string;
}

export interface TenantStats {
    patientCount: number;
    sessionCount: number;
    adminCount: number;
    totalRevenue: number;
    pendingRevenue: number;
}

// ─────────────────────────────────────────────────────────────────
// Tenant CRUD
// ─────────────────────────────────────────────────────────────────

export async function listTenants(): Promise<Tenant[]> {
    const { data, error } = await supabase
        .from('tenants')
        .select('*')
        .neq('status', 'deleted')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching tenants:', error);
        return [];
    }
    return data || [];
}

export async function getTenantById(tenantId: string): Promise<Tenant | null> {
    const { data, error } = await supabase
        .from('tenants')
        .select('*')
        .eq('id', tenantId)
        .single();

    if (error) {
        console.error('Error fetching tenant:', error);
        return null;
    }
    return data;
}

export async function createTenant(tenantData: {
    name: string;
    slug: string;
    owner_email?: string;
    plan?: string;
    features?: string[];
    max_patients?: number;
    max_admins?: number;
}): Promise<Tenant | null> {
    // Get default features
    const { data: defaultFeatures } = await supabase
        .from('platform_features')
        .select('key')
        .eq('is_default', true);

    const features = tenantData.features || defaultFeatures?.map(f => f.key) || [];

    const { data, error } = await supabase
        .from('tenants')
        .insert({
            name: tenantData.name,
            slug: tenantData.slug,
            owner_email: tenantData.owner_email || null,
            plan: tenantData.plan || 'basic',
            features,
            max_patients: tenantData.max_patients || 100,
            max_admins: tenantData.max_admins || 3,
            status: 'active',
        })
        .select()
        .single();

    if (error) {
        console.error('Error creating tenant:', error);
        return null;
    }
    return data;
}

export async function updateTenant(tenantId: string, updates: Partial<Tenant>): Promise<Tenant | null> {
    const { data, error } = await supabase
        .from('tenants')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', tenantId)
        .select()
        .single();

    if (error) {
        console.error('Error updating tenant:', error);
        return null;
    }
    return data;
}

export async function deleteTenant(tenantId: string): Promise<boolean> {
    // Delete all tenant data in order (respecting foreign keys)
    const tables = [
        'attendance', 'payments', 'patient_exercises', 'clinical_metrics',
        'assessment_reports', 'patient_documents', 'rehab_sessions',
        'treatment_plans', 'invoices', 'patients'
    ];

    for (const table of tables) {
        await supabase.from(table).delete().eq('tenant_id', tenantId);
    }

    // Remove tenant admin mappings
    await supabase.from('tenant_admins').delete().eq('tenant_id', tenantId);

    // Remove tenant-specific admins (not super_admin)
    await supabase.from('admins').delete().eq('tenant_id', tenantId).neq('role', 'super_admin');

    // Soft-delete the tenant
    const { error } = await supabase
        .from('tenants')
        .update({ status: 'deleted', updated_at: new Date().toISOString() })
        .eq('id', tenantId);

    if (error) {
        console.error('Error deleting tenant:', error);
        return false;
    }
    return true;
}

export async function suspendTenant(tenantId: string): Promise<boolean> {
    return !!(await updateTenant(tenantId, { status: 'suspended' } as any));
}

export async function activateTenant(tenantId: string): Promise<boolean> {
    return !!(await updateTenant(tenantId, { status: 'active' } as any));
}

// ─────────────────────────────────────────────────────────────────
// Tenant Stats
// ─────────────────────────────────────────────────────────────────

export async function getTenantStats(tenantId: string): Promise<TenantStats> {
    const [patients, sessions, admins, invoices] = await Promise.all([
        supabase.from('patients').select('*', { count: 'exact', head: true }).eq('tenant_id', tenantId),
        supabase.from('rehab_sessions').select('*', { count: 'exact', head: true }).eq('tenant_id', tenantId),
        supabase.from('tenant_admins').select('*', { count: 'exact', head: true }).eq('tenant_id', tenantId),
        supabase.from('invoices').select('amount, paid_amount, paid').eq('tenant_id', tenantId),
    ]);

    const totalRevenue = invoices.data?.reduce((sum, inv) => sum + (Number(inv.paid_amount) || 0), 0) || 0;
    const pendingRevenue = invoices.data?.filter(inv => !inv.paid).reduce((sum, inv) => sum + ((Number(inv.amount) || 0) - (Number(inv.paid_amount) || 0)), 0) || 0;

    return {
        patientCount: patients.count || 0,
        sessionCount: sessions.count || 0,
        adminCount: admins.count || 0,
        totalRevenue,
        pendingRevenue,
    };
}

export async function getAllTenantsStats(): Promise<{
    totalTenants: number;
    activeTenants: number;
    totalPatients: number;
    totalRevenue: number;
}> {
    const [tenants, activeTenants, patients, invoices] = await Promise.all([
        supabase.from('tenants').select('*', { count: 'exact', head: true }).neq('status', 'deleted'),
        supabase.from('tenants').select('*', { count: 'exact', head: true }).eq('status', 'active'),
        supabase.from('patients').select('*', { count: 'exact', head: true }),
        supabase.from('invoices').select('paid_amount'),
    ]);

    return {
        totalTenants: tenants.count || 0,
        activeTenants: activeTenants.count || 0,
        totalPatients: patients.count || 0,
        totalRevenue: invoices.data?.reduce((sum, inv) => sum + (Number(inv.paid_amount) || 0), 0) || 0,
    };
}

// ─────────────────────────────────────────────────────────────────
// Platform Features
// ─────────────────────────────────────────────────────────────────

export async function listPlatformFeatures(): Promise<PlatformFeature[]> {
    const { data, error } = await supabase
        .from('platform_features')
        .select('*')
        .order('category', { ascending: true });

    if (error) {
        console.error('Error fetching features:', error);
        return [];
    }
    return data || [];
}

export async function addPlatformFeature(feature: {
    key: string;
    name: string;
    description?: string;
    category: string;
    is_default?: boolean;
}): Promise<PlatformFeature | null> {
    const { data, error } = await supabase
        .from('platform_features')
        .insert(feature)
        .select()
        .single();

    if (error) {
        console.error('Error adding feature:', error);
        return null;
    }
    return data;
}

export async function deletePlatformFeature(featureId: string): Promise<boolean> {
    const { error } = await supabase
        .from('platform_features')
        .delete()
        .eq('id', featureId);

    return !error;
}

export async function toggleTenantFeature(tenantId: string, featureKey: string, enabled: boolean): Promise<boolean> {
    const tenant = await getTenantById(tenantId);
    if (!tenant) return false;

    let features = [...(tenant.features || [])];
    if (enabled && !features.includes(featureKey)) {
        features.push(featureKey);
    } else if (!enabled) {
        features = features.filter(f => f !== featureKey);
    }

    return !!(await updateTenant(tenantId, { features } as any));
}

// ─────────────────────────────────────────────────────────────────
// Tenant Admin Management
// ─────────────────────────────────────────────────────────────────

export async function getTenantAdmins(tenantId: string): Promise<any[]> {
    const { data, error } = await supabase
        .from('tenant_admins')
        .select(`
      id,
      role,
      created_at,
      admin:admins(id, username, email, role, is_active, last_login)
    `)
        .eq('tenant_id', tenantId);

    if (error) {
        console.error('Error fetching tenant admins:', error);
        return [];
    }
    return data || [];
}

export async function addAdminToTenant(tenantId: string, adminId: string, role: string = 'admin'): Promise<boolean> {
    const { error } = await supabase
        .from('tenant_admins')
        .insert({ tenant_id: tenantId, admin_id: adminId, role });

    // Also update the admin's tenant_id
    await supabase.from('admins').update({ tenant_id: tenantId }).eq('id', adminId);

    return !error;
}

export async function removeAdminFromTenant(tenantId: string, adminId: string): Promise<boolean> {
    const { error } = await supabase
        .from('tenant_admins')
        .delete()
        .eq('tenant_id', tenantId)
        .eq('admin_id', adminId);

    return !error;
}
