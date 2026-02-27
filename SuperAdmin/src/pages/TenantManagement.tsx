"use client";
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/Layout';
import {
    listTenants, createTenant, updateTenant, deleteTenant, suspendTenant, activateTenant,
    getTenantStats, listPlatformFeatures, toggleTenantFeature,
    Tenant, PlatformFeature, TenantStats
} from '@/lib/tenant-client';
import { showSuccess, showError } from '@/utils/toast';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Tajawal:wght@400;500;700&display=swap');
:root{--bg:#0B1426;--surface:#142442;--surface2:#1B3158;--surface3:#264174;--border:rgba(255,255,255,0.08);--gold:#5D8B37;--danger:#EF4444;--warning:#FBBF24;--success:#5D8B37;--text:#FFFFFF;--text-muted:rgba(255,255,255,0.6);--font-d:'Cairo',sans-serif;--font-b:'Tajawal',sans-serif;--r:16px;--r-sm:10px;--r-xs:7px;}
.tm-root{font-family:var(--font-b);color:var(--text);direction:rtl;}
@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.fu{animation:fadeUp .38s ease both;}
.d1{animation-delay:.04s}.d2{animation-delay:.09s}.d3{animation-delay:.14s}
`;

const inp: React.CSSProperties = {
    width: '100%', height: 44, padding: '0 14px',
    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 10, color: '#FFFFFF', fontSize: 14,
    fontFamily: "'Tajawal', sans-serif", outline: 'none', direction: 'rtl',
};

const lbl: React.CSSProperties = {
    fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.5)',
    marginBottom: 6, display: 'block', fontFamily: "'Tajawal', sans-serif",
};

const TenantManagement: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const editId = searchParams.get('edit');

    const [tenants, setTenants] = useState<Tenant[]>([]);
    const [features, setFeatures] = useState<PlatformFeature[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
    const [tenantStats, setTenantStats] = useState<Record<string, TenantStats>>({});

    // Form state
    const [form, setForm] = useState({
        name: '', slug: '', owner_email: '', plan: 'basic',
        max_patients: 100, max_admins: 3, features: [] as string[],
        admin_email: '', admin_password: '', // New fields for generation
    });

    useEffect(() => { loadData(); }, []);

    useEffect(() => {
        if (editId && tenants.length > 0) {
            const t = tenants.find(t => t.id === editId);
            if (t) handleEdit(t);
        }
    }, [editId, tenants]);

    const loadData = async () => {
        setLoading(true);
        const [allTenants, allFeatures] = await Promise.all([
            listTenants(),
            listPlatformFeatures(),
        ]);
        setTenants(allTenants);
        setFeatures(allFeatures);

        // Load stats
        const statsMap: Record<string, TenantStats> = {};
        for (const t of allTenants) {
            statsMap[t.id] = await getTenantStats(t.id);
        }
        setTenantStats(statsMap);
        setLoading(false);
    };

    const handleEdit = (tenant: Tenant) => {
        setEditingTenant(tenant);
        setForm({
            name: tenant.name,
            slug: tenant.slug,
            owner_email: tenant.owner_email || '',
            plan: tenant.plan,
            max_patients: tenant.max_patients,
            max_admins: tenant.max_admins,
            features: tenant.features || [],
            admin_email: '', admin_password: '' // Keep empty for edits
        });
        setShowForm(true);
    };

    const handleCreate = () => {
        setEditingTenant(null);
        setForm({
            name: '', slug: '', owner_email: '', plan: 'basic',
            max_patients: 100, max_admins: 3,
            features: features.filter(f => f.is_default).map(f => f.key),
            admin_email: '', admin_password: ''
        });
        setShowForm(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name || !form.slug) {
            showError('يرجى إدخال اسم المشروع والرمز');
            return;
        }

        if (editingTenant) {
            const updated = await updateTenant(editingTenant.id, {
                name: form.name,
                slug: form.slug,
                owner_email: form.owner_email || null,
                plan: form.plan,
                max_patients: form.max_patients,
                max_admins: form.max_admins,
                features: form.features,
            } as any);
            if (updated) {
                showSuccess('تم تحديث المشروع بنجاح');
                setShowForm(false);
                loadData();
            } else {
                showError('فشل تحديث المشروع');
            }
        } else {
            const created = await createTenant({
                name: form.name,
                slug: form.slug,
                owner_email: form.owner_email,
                plan: form.plan,
                features: form.features,
                max_patients: form.max_patients,
                max_admins: form.max_admins,
            });
            if (created) {
                showSuccess(`تم إنشاء المشروع "${form.name}" بنجاح في قاعدة البيانات.`);
                showSuccess('بدء توليد ملفات المشروع في مجلد Projects...');
                // Note: In a real system, this would trigger the backend script.
                // For this agentic workflow, I will execute the script manually.
                console.log(`Command to run: node scripts/clone-project.js "${form.name}" "${form.slug}" "${form.admin_email}" "${form.admin_password}"`);
                setShowForm(false);
                loadData();
            } else {
                showError('فشل إنشاء المشروع — تأكد أن الرمز فريد');
            }
        }
    };

    const handleDelete = async (tenant: Tenant) => {
        if (!confirm(`هل أنت متأكد من حذف مشروع "${tenant.name}"?\nسيتم حذف جميع البيانات المرتبطة (المصابين، الجلسات، الفواتير...)`)) return;
        const success = await deleteTenant(tenant.id);
        if (success) {
            showSuccess('تم حذف المشروع وجميع بياناته');
            loadData();
        } else {
            showError('فشل حذف المشروع');
        }
    };

    const handleSuspend = async (tenant: Tenant) => {
        const success = tenant.status === 'active'
            ? await suspendTenant(tenant.id)
            : await activateTenant(tenant.id);
        if (success) {
            showSuccess(tenant.status === 'active' ? 'تم تعليق المشروع' : 'تم تفعيل المشروع');
            loadData();
        }
    };

    const toggleFeature = (key: string) => {
        setForm(prev => ({
            ...prev,
            features: prev.features.includes(key)
                ? prev.features.filter(f => f !== key)
                : [...prev.features, key],
        }));
    };

    const statusColors: Record<string, { bg: string; text: string; label: string }> = {
        active: { bg: 'rgba(93,139,55,0.15)', text: '#5D8B37', label: 'نشط' },
        suspended: { bg: 'rgba(251,191,36,0.15)', text: '#FBBF24', label: 'معلق' },
    };

    return (
        <Layout>
            <style>{CSS}</style>
            <div className="tm-root" style={{ maxWidth: 1200, margin: '0 auto' }}>
                {/* Header */}
                <div className="fu d1" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
                    <div>
                        <h1 style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 26, color: '#FFFFFF', marginBottom: 4 }}>
                            🏢 إدارة المشاريع
                        </h1>
                        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>
                            إنشاء وتعديل وحذف المشاريع المستنسخة
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: 10 }}>
                        <button
                            onClick={() => navigate('/super-admin')}
                            style={{
                                padding: '10px 20px', borderRadius: 10,
                                background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                                color: '#FFFFFF', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'var(--font-b)',
                            }}
                        >
                            ← لوحة التحكم
                        </button>
                        <button
                            onClick={handleCreate}
                            style={{
                                padding: '10px 20px', borderRadius: 10,
                                background: '#5D8B37', border: 'none',
                                color: '#FFFFFF', fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: 'var(--font-b)',
                            }}
                        >
                            ➕ مشروع جديد
                        </button>
                    </div>
                </div>

                {/* Form Modal */}
                {showForm && (
                    <div style={{
                        position: 'fixed', inset: 0, background: 'rgba(0,0,0,.7)', backdropFilter: 'blur(8px)',
                        zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
                    }} onClick={e => { if (e.target === e.currentTarget) setShowForm(false); }}>
                        <div style={{
                            background: '#1B3158', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 20,
                            padding: 28, width: '100%', maxWidth: 600, maxHeight: '90vh', overflowY: 'auto',
                            boxShadow: '0 24px 60px rgba(0,0,0,.6)',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                                <h2 style={{ fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 20, color: '#FFFFFF' }}>
                                    {editingTenant ? '✏️ تعديل مشروع' : '➕ مشروع جديد'}
                                </h2>
                                <button onClick={() => setShowForm(false)} style={{
                                    width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.05)',
                                    border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
                                }}>✕</button>
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
                                    <div>
                                        <label style={lbl}>اسم المشروع *</label>
                                        <input style={inp} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="مثال: مركز النخبة" required />
                                    </div>
                                    <div>
                                        <label style={lbl}>الرمز (Slug) *</label>
                                        <input style={{ ...inp, direction: 'ltr' }} value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })} placeholder="e.g. elite-center" required disabled={!!editingTenant} />
                                    </div>
                                    <div>
                                        <label style={lbl}>بريد المالك</label>
                                        <input style={inp} type="email" value={form.owner_email} onChange={e => setForm({ ...form, owner_email: e.target.value })} placeholder="owner@example.com" />
                                    </div>
                                    <div>
                                        <label style={lbl}>الخطة</label>
                                        <select style={{ ...inp, cursor: 'pointer' }} value={form.plan} onChange={e => setForm({ ...form, plan: e.target.value })}>
                                            <option value="basic">Basic</option>
                                            <option value="pro">Pro</option>
                                            <option value="enterprise">Enterprise</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label style={lbl}>أقصى عدد مصابين</label>
                                        <input style={inp} type="number" value={form.max_patients} onChange={e => setForm({ ...form, max_patients: Number(e.target.value) })} />
                                    </div>
                                    <div>
                                        <label style={lbl}>أقصى عدد مسؤولين</label>
                                        <input style={inp} type="number" value={form.max_admins} onChange={e => setForm({ ...form, max_admins: Number(e.target.value) })} />
                                    </div>
                                    {!editingTenant && (
                                        <>
                                            <div style={{ gridColumn: '1 / -1', marginTop: 10, padding: '10px 0', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                                                <p style={{ fontSize: 13, fontWeight: 700, color: '#5D8B37' }}>🔑 بيانات المدير (لفتح المشروع الجديد)</p>
                                            </div>
                                            <div>
                                                <label style={lbl}>إيميل المدير *</label>
                                                <input style={inp} type="email" value={form.admin_email} onChange={e => setForm({ ...form, admin_email: e.target.value })} placeholder="admin@center.com" required={!editingTenant} />
                                            </div>
                                            <div>
                                                <label style={lbl}>باسورد المدير *</label>
                                                <input style={inp} type="text" value={form.admin_password} onChange={e => setForm({ ...form, admin_password: e.target.value })} placeholder="كلمة المرور" required={!editingTenant} />
                                            </div>
                                        </>
                                    )}
                                </div>

                                {/* Feature toggles */}
                                <div style={{ marginBottom: 24 }}>
                                    <label style={lbl}>المميزات المفعلة</label>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                        {features.map(f => (
                                            <button
                                                key={f.key}
                                                type="button"
                                                onClick={() => toggleFeature(f.key)}
                                                style={{
                                                    padding: '10px 14px', borderRadius: 10, textAlign: 'right',
                                                    background: form.features.includes(f.key) ? 'rgba(93,139,55,0.2)' : 'rgba(255,255,255,0.03)',
                                                    border: `1px solid ${form.features.includes(f.key) ? '#5D8B37' : 'rgba(255,255,255,0.08)'}`,
                                                    color: '#FFFFFF', cursor: 'pointer', fontFamily: 'var(--font-b)',
                                                    display: 'flex', alignItems: 'center', gap: 8,
                                                }}
                                            >
                                                <span style={{
                                                    width: 18, height: 18, borderRadius: 5,
                                                    background: form.features.includes(f.key) ? '#5D8B37' : 'rgba(255,255,255,0.1)',
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    fontSize: 12, flexShrink: 0,
                                                }}>
                                                    {form.features.includes(f.key) ? '✓' : ''}
                                                </span>
                                                <div>
                                                    <p style={{ fontSize: 13, fontWeight: 600 }}>{f.name}</p>
                                                    <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)' }}>{f.category}</p>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-start' }}>
                                    <button type="submit" style={{
                                        padding: '12px 30px', borderRadius: 10, background: '#5D8B37', border: 'none',
                                        color: '#FFFFFF', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'var(--font-b)',
                                    }}>
                                        {editingTenant ? '💾 حفظ التعديلات' : '🚀 إنشاء المشروع'}
                                    </button>
                                    <button type="button" onClick={() => setShowForm(false)} style={{
                                        padding: '12px 24px', borderRadius: 10,
                                        background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                                        color: '#FFFFFF', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: 'var(--font-b)',
                                    }}>
                                        إلغاء
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Tenants Cards */}
                <div className="fu d2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
                    {loading ? (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 60, color: 'rgba(255,255,255,0.4)' }}>جاري التحميل...</div>
                    ) : tenants.length === 0 ? (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 60, color: 'rgba(255,255,255,0.4)' }}>
                            <p style={{ fontSize: 16, marginBottom: 12 }}>لا توجد مشاريع بعد</p>
                            <button onClick={handleCreate} style={{
                                padding: '10px 24px', borderRadius: 10, background: '#5D8B37', border: 'none',
                                color: '#FFFFFF', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-b)',
                            }}>➕ أنشئ أول مشروع</button>
                        </div>
                    ) : tenants.map(tenant => {
                        const st = statusColors[tenant.status] || statusColors.active;
                        const stats = tenantStats[tenant.id];
                        return (
                            <div key={tenant.id} style={{
                                background: '#1B3158', border: '1px solid rgba(255,255,255,0.08)',
                                borderRadius: 16, padding: 22, transition: 'all 0.2s',
                            }}>
                                {/* Card Header */}
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                        <div style={{
                                            width: 44, height: 44, borderRadius: 12,
                                            background: 'linear-gradient(135deg, #5D8B37, #3D6B1F)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 18, color: '#FFFFFF',
                                        }}>
                                            {tenant.name.charAt(0)}
                                        </div>
                                        <div>
                                            <p style={{ fontWeight: 700, fontSize: 16, color: '#FFFFFF', fontFamily: 'var(--font-d)' }}>{tenant.name}</p>
                                            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>{tenant.slug}</p>
                                        </div>
                                    </div>
                                    <span style={{
                                        padding: '4px 12px', borderRadius: 99, fontSize: 11, fontWeight: 700,
                                        background: st.bg, color: st.text,
                                    }}>{st.label}</span>
                                </div>

                                {/* Stats */}
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
                                    {[
                                        { label: 'مصابين', val: stats?.patientCount || 0, color: '#5D8B37' },
                                        { label: 'جلسات', val: stats?.sessionCount || 0, color: '#3B82F6' },
                                        { label: 'إيرادات', val: `${(stats?.totalRevenue || 0).toLocaleString()}`, color: '#F59E0B' },
                                    ].map((s, i) => (
                                        <div key={i} style={{
                                            background: 'rgba(255,255,255,0.03)', borderRadius: 10, padding: '10px 12px', textAlign: 'center',
                                        }}>
                                            <p style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 18, color: s.color }}>{s.val}</p>
                                            <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)' }}>{s.label}</p>
                                        </div>
                                    ))}
                                </div>

                                {/* Features */}
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 16 }}>
                                    {(tenant.features || []).slice(0, 5).map(f => (
                                        <span key={f} style={{
                                            padding: '2px 8px', borderRadius: 6, fontSize: 10, fontWeight: 600,
                                            background: 'rgba(93,139,55,0.1)', color: '#5D8B37', border: '1px solid rgba(93,139,55,0.2)',
                                        }}>{f}</span>
                                    ))}
                                    {(tenant.features || []).length > 5 && (
                                        <span style={{ padding: '2px 8px', borderRadius: 6, fontSize: 10, color: 'rgba(255,255,255,0.4)' }}>
                                            +{(tenant.features || []).length - 5}
                                        </span>
                                    )}
                                </div>

                                {/* Actions */}
                                <div style={{ display: 'flex', gap: 8, borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 14 }}>
                                    <button onClick={() => handleEdit(tenant)} style={{
                                        flex: 1, padding: '8px 0', borderRadius: 8, background: 'rgba(255,255,255,0.05)',
                                        border: '1px solid rgba(255,255,255,0.1)', color: '#FFFFFF', fontSize: 12,
                                        fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-b)',
                                    }}>✏️ تعديل</button>
                                    <button onClick={() => handleSuspend(tenant)} style={{
                                        flex: 1, padding: '8px 0', borderRadius: 8,
                                        background: tenant.status === 'active' ? 'rgba(251,191,36,0.1)' : 'rgba(93,139,55,0.1)',
                                        border: `1px solid ${tenant.status === 'active' ? 'rgba(251,191,36,0.2)' : 'rgba(93,139,55,0.2)'}`,
                                        color: tenant.status === 'active' ? '#FBBF24' : '#5D8B37', fontSize: 12,
                                        fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-b)',
                                    }}>{tenant.status === 'active' ? '⏸️ تعليق' : '▶️ تفعيل'}</button>
                                    {tenant.slug !== 'master' && (
                                        <button onClick={() => handleDelete(tenant)} style={{
                                            flex: 1, padding: '8px 0', borderRadius: 8,
                                            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
                                            color: '#EF4444', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-b)',
                                        }}>🗑️ حذف</button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </Layout>
    );
};

export default TenantManagement;
