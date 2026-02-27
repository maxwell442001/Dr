"use client";
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import { getAllTenantsStats, listTenants, Tenant, getTenantStats, TenantStats } from '@/lib/tenant-client';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Tajawal:wght@400;500;700&display=swap');
:root{--bg:#0B1426;--surface:#142442;--surface2:#1B3158;--surface3:#264174;--border:rgba(255,255,255,0.08);--border2:rgba(255,255,255,0.12);--gold:#5D8B37;--gold-b:#5D8B37;--gold-dim:rgba(93,139,55,0.15);--blue:#5D8B37;--teal:#5D8B37;--danger:#EF4444;--warning:#FBBF24;--success:#5D8B37;--info:#5D8B37;--text:#FFFFFF;--text-muted:rgba(255,255,255,0.6);--font-d:'Cairo',sans-serif;--font-b:'Tajawal',sans-serif;--r:16px;--r-sm:10px;--r-xs:7px;}
*,*::before,*::after{box-sizing:border-box;}
.sa-root{font-family:var(--font-b);color:var(--text);direction:rtl;}
@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.fu{animation:fadeUp .38s ease both;}
.d1{animation-delay:.04s}.d2{animation-delay:.09s}.d3{animation-delay:.14s}.d4{animation-delay:.19s}
`;

const statusColors: Record<string, { bg: string; text: string; label: string }> = {
    active: { bg: 'rgba(93,139,55,0.15)', text: '#5D8B37', label: 'نشط' },
    suspended: { bg: 'rgba(251,191,36,0.15)', text: '#FBBF24', label: 'معلق' },
    deleted: { bg: 'rgba(239,68,68,0.15)', text: '#EF4444', label: 'محذوف' },
};

const SuperAdminDashboard: React.FC = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({ totalTenants: 0, activeTenants: 0, totalPatients: 0, totalRevenue: 0 });
    const [tenants, setTenants] = useState<(Tenant & { stats?: TenantStats })[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        const [globalStats, allTenants] = await Promise.all([
            getAllTenantsStats(),
            listTenants(),
        ]);
        setStats(globalStats);

        // Load stats for each tenant
        const tenantsWithStats = await Promise.all(
            allTenants.map(async t => ({
                ...t,
                stats: await getTenantStats(t.id),
            }))
        );
        setTenants(tenantsWithStats);
        setLoading(false);
    };

    const statCards = [
        { label: 'إجمالي المشاريع', value: stats.totalTenants, icon: '🏢', color: '#5D8B37' },
        { label: 'المشاريع النشطة', value: stats.activeTenants, icon: '✅', color: '#10B981' },
        { label: 'إجمالي المصابين', value: stats.totalPatients, icon: '👥', color: '#3B82F6' },
        { label: 'إجمالي الإيرادات', value: `${stats.totalRevenue.toLocaleString()} ج.م`, icon: '💰', color: '#F59E0B' },
    ];

    return (
        <Layout>
            <style>{CSS}</style>
            <div className="sa-root" style={{ maxWidth: 1200, margin: '0 auto' }}>
                <div className="fu d1" style={{ marginBottom: 32 }}>
                    <h1 style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 28, color: '#FFFFFF', marginBottom: 6 }}>
                        🛡️ لوحة تحكم SuperAdmin
                    </h1>
                    <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)' }}>
                        إدارة المشاريع والاشتراكات والمميزات
                    </p>
                </div>

                {/* Stats Cards */}
                <div className="fu d2" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
                    {statCards.map((s, i) => (
                        <div key={i} style={{
                            background: '#1B3158', border: '1px solid rgba(255,255,255,0.08)',
                            borderRadius: 16, padding: 22,
                            transition: 'transform 0.2s, box-shadow 0.2s',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                                <span style={{ fontSize: 28 }}>{s.icon}</span>
                                <div style={{ width: 8, height: 8, borderRadius: '50%', background: s.color, boxShadow: `0 0 8px ${s.color}` }} />
                            </div>
                            <p style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 26, color: s.color, marginBottom: 4 }}>
                                {loading ? '...' : s.value}
                            </p>
                            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>{s.label}</p>
                        </div>
                    ))}
                </div>

                {/* Quick Actions */}
                <div className="fu d3" style={{ display: 'flex', gap: 12, marginBottom: 32 }}>
                    <button
                        onClick={() => navigate('/super-admin/tenants')}
                        style={{
                            padding: '12px 24px', borderRadius: 12,
                            background: '#5D8B37', border: 'none',
                            color: '#FFFFFF', fontWeight: 700, fontSize: 14,
                            cursor: 'pointer', fontFamily: 'var(--font-b)',
                            display: 'flex', alignItems: 'center', gap: 8,
                        }}
                    >
                        ➕ مشروع جديد
                    </button>
                    <button
                        onClick={() => navigate('/super-admin/features')}
                        style={{
                            padding: '12px 24px', borderRadius: 12,
                            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                            color: '#FFFFFF', fontWeight: 700, fontSize: 14,
                            cursor: 'pointer', fontFamily: 'var(--font-b)',
                            display: 'flex', alignItems: 'center', gap: 8,
                        }}
                    >
                        ⚙️ إدارة المميزات
                    </button>
                </div>

                {/* Tenants Table */}
                <div className="fu d4" style={{
                    background: '#1B3158', border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: 16, overflow: 'hidden',
                }}>
                    <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                        <h2 style={{ fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 18, color: '#FFFFFF' }}>
                            المشاريع ({tenants.length})
                        </h2>
                    </div>

                    {loading ? (
                        <div style={{ padding: 40, textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>جاري التحميل...</div>
                    ) : tenants.length === 0 ? (
                        <div style={{ padding: 40, textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>لا توجد مشاريع بعد</div>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                                        {['المشروع', 'الحالة', 'الخطة', 'المصابين', 'الجلسات', 'الإيرادات', 'المسؤولين', 'إجراءات'].map(h => (
                                            <th key={h} style={{
                                                padding: '12px 16px', textAlign: 'right', fontWeight: 700,
                                                fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase',
                                                letterSpacing: '.05em', fontFamily: 'var(--font-b)',
                                            }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {tenants.map(tenant => {
                                        const st = statusColors[tenant.status] || statusColors.active;
                                        return (
                                            <tr key={tenant.id} style={{
                                                borderBottom: '1px solid rgba(255,255,255,0.04)',
                                                transition: 'background 0.15s',
                                            }}>
                                                <td style={{ padding: '14px 16px' }}>
                                                    <div>
                                                        <p style={{ fontWeight: 700, fontSize: 14, color: '#FFFFFF', fontFamily: 'var(--font-b)' }}>{tenant.name}</p>
                                                        <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>{tenant.slug} • {tenant.owner_email || '—'}</p>
                                                    </div>
                                                </td>
                                                <td style={{ padding: '14px 16px' }}>
                                                    <span style={{
                                                        padding: '4px 12px', borderRadius: 99, fontSize: 11, fontWeight: 700,
                                                        background: st.bg, color: st.text, border: `1px solid ${st.text}30`,
                                                    }}>{st.label}</span>
                                                </td>
                                                <td style={{ padding: '14px 16px', fontSize: 13, color: '#FFFFFF', fontWeight: 600 }}>
                                                    {tenant.plan}
                                                </td>
                                                <td style={{ padding: '14px 16px', fontFamily: 'var(--font-d)', fontWeight: 700, color: '#5D8B37' }}>
                                                    {tenant.stats?.patientCount || 0}
                                                </td>
                                                <td style={{ padding: '14px 16px', fontFamily: 'var(--font-d)', fontWeight: 700, color: '#3B82F6' }}>
                                                    {tenant.stats?.sessionCount || 0}
                                                </td>
                                                <td style={{ padding: '14px 16px', fontFamily: 'var(--font-d)', fontWeight: 700, color: '#F59E0B' }}>
                                                    {(tenant.stats?.totalRevenue || 0).toLocaleString()} ج.م
                                                </td>
                                                <td style={{ padding: '14px 16px', fontFamily: 'var(--font-d)', fontWeight: 700, color: '#FFFFFF' }}>
                                                    {tenant.stats?.adminCount || 0}
                                                </td>
                                                <td style={{ padding: '14px 16px' }}>
                                                    <Link to={`/super-admin/tenants?edit=${tenant.id}`} style={{
                                                        padding: '6px 14px', borderRadius: 8, fontSize: 12, fontWeight: 700,
                                                        background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                                                        color: '#FFFFFF', textDecoration: 'none', fontFamily: 'var(--font-b)',
                                                    }}>
                                                        تعديل
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default SuperAdminDashboard;
