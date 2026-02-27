"use client";
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import { listPlatformFeatures, addPlatformFeature, deletePlatformFeature, PlatformFeature } from '@/lib/tenant-client';
import { showSuccess, showError } from '@/utils/toast';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Tajawal:wght@400;500;700&display=swap');
:root{--bg:#0B1426;--surface:#142442;--surface2:#1B3158;--border:rgba(255,255,255,0.08);--gold:#5D8B37;--danger:#EF4444;--text:#FFFFFF;--text-muted:rgba(255,255,255,0.6);--font-d:'Cairo',sans-serif;--font-b:'Tajawal',sans-serif;--r:16px;}
.fm-root{font-family:var(--font-b);color:var(--text);direction:rtl;}
@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.fu{animation:fadeUp .38s ease both;}
.d1{animation-delay:.04s}.d2{animation-delay:.09s}
`;

const inp: React.CSSProperties = {
    width: '100%', height: 44, padding: '0 14px',
    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 10, color: '#FFFFFF', fontSize: 14,
    fontFamily: "'Tajawal', sans-serif", outline: 'none', direction: 'rtl',
};

const categoryIcons: Record<string, string> = {
    core: '🟢', advanced: '🔵', premium: '⭐',
};

const FeatureManagement: React.FC = () => {
    const navigate = useNavigate();
    const [features, setFeatures] = useState<PlatformFeature[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAdd, setShowAdd] = useState(false);
    const [form, setForm] = useState({ key: '', name: '', description: '', category: 'core', is_default: false });

    useEffect(() => { loadFeatures(); }, []);

    const loadFeatures = async () => {
        setLoading(true);
        const data = await listPlatformFeatures();
        setFeatures(data);
        setLoading(false);
    };

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.key || !form.name) { showError('أدخل المفتاح والاسم'); return; }

        const created = await addPlatformFeature({
            key: form.key,
            name: form.name,
            description: form.description || undefined,
            category: form.category,
            is_default: form.is_default,
        });

        if (created) {
            showSuccess('تمت إضافة الميزة بنجاح');
            setShowAdd(false);
            setForm({ key: '', name: '', description: '', category: 'core', is_default: false });
            loadFeatures();
        } else {
            showError('فشل الإضافة — تأكد أن المفتاح فريد');
        }
    };

    const handleDelete = async (feature: PlatformFeature) => {
        if (!confirm(`حذف ميزة "${feature.name}"?`)) return;
        const success = await deletePlatformFeature(feature.id);
        if (success) {
            showSuccess('تم حذف الميزة');
            loadFeatures();
        } else {
            showError('فشل الحذف');
        }
    };

    const grouped = features.reduce((acc, f) => {
        if (!acc[f.category]) acc[f.category] = [];
        acc[f.category].push(f);
        return acc;
    }, {} as Record<string, PlatformFeature[]>);

    return (
        <Layout>
            <style>{CSS}</style>
            <div className="fm-root" style={{ maxWidth: 900, margin: '0 auto' }}>
                {/* Header */}
                <div className="fu d1" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
                    <div>
                        <h1 style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 26, color: '#FFFFFF', marginBottom: 4 }}>
                            ⚙️ إدارة المميزات
                        </h1>
                        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>
                            إضافة وحذف المميزات المتاحة للمشاريع
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: 10 }}>
                        <button onClick={() => navigate('/super-admin')} style={{
                            padding: '10px 20px', borderRadius: 10,
                            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                            color: '#FFFFFF', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'var(--font-b)',
                        }}>← لوحة التحكم</button>
                        <button onClick={() => setShowAdd(true)} style={{
                            padding: '10px 20px', borderRadius: 10,
                            background: '#5D8B37', border: 'none',
                            color: '#FFFFFF', fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: 'var(--font-b)',
                        }}>➕ ميزة جديدة</button>
                    </div>
                </div>

                {/* Add Feature Modal */}
                {showAdd && (
                    <div style={{
                        position: 'fixed', inset: 0, background: 'rgba(0,0,0,.7)', backdropFilter: 'blur(8px)',
                        zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
                    }} onClick={e => { if (e.target === e.currentTarget) setShowAdd(false); }}>
                        <div style={{
                            background: '#1B3158', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 20,
                            padding: 28, width: '100%', maxWidth: 450, boxShadow: '0 24px 60px rgba(0,0,0,.6)',
                        }}>
                            <h2 style={{ fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 18, marginBottom: 20, color: '#FFFFFF' }}>
                                ➕ ميزة جديدة
                            </h2>
                            <form onSubmit={handleAdd}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                                    <div>
                                        <label style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.5)', marginBottom: 6, display: 'block' }}>المفتاح (key) *</label>
                                        <input style={{ ...inp, direction: 'ltr' }} value={form.key} onChange={e => setForm({ ...form, key: e.target.value.toLowerCase().replace(/\s+/g, '_') })} placeholder="e.g. advanced_reports" required />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.5)', marginBottom: 6, display: 'block' }}>الاسم *</label>
                                        <input style={inp} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="مثال: التقارير المتقدمة" required />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.5)', marginBottom: 6, display: 'block' }}>الوصف</label>
                                        <input style={inp} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="وصف مختصر" />
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                        <div>
                                            <label style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.5)', marginBottom: 6, display: 'block' }}>الفئة</label>
                                            <select style={{ ...inp, cursor: 'pointer' }} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                                                <option value="core">Core 🟢</option>
                                                <option value="advanced">Advanced 🔵</option>
                                                <option value="premium">Premium ⭐</option>
                                            </select>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 20 }}>
                                            <button type="button" onClick={() => setForm({ ...form, is_default: !form.is_default })} style={{
                                                width: 20, height: 20, borderRadius: 5,
                                                background: form.is_default ? '#5D8B37' : 'rgba(255,255,255,0.1)',
                                                border: `1px solid ${form.is_default ? '#5D8B37' : 'rgba(255,255,255,0.2)'}`,
                                                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                color: '#FFFFFF', fontSize: 12,
                                            }}>{form.is_default ? '✓' : ''}</button>
                                            <span style={{ fontSize: 13, color: '#FFFFFF' }}>مفعلة افتراضياً</span>
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                                    <button type="submit" style={{
                                        padding: '12px 30px', borderRadius: 10, background: '#5D8B37', border: 'none',
                                        color: '#FFFFFF', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'var(--font-b)',
                                    }}>إضافة</button>
                                    <button type="button" onClick={() => setShowAdd(false)} style={{
                                        padding: '12px 24px', borderRadius: 10,
                                        background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                                        color: '#FFFFFF', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: 'var(--font-b)',
                                    }}>إلغاء</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Features by Category */}
                {loading ? (
                    <div style={{ textAlign: 'center', padding: 60, color: 'rgba(255,255,255,0.4)' }}>جاري التحميل...</div>
                ) : (
                    Object.entries(grouped).map(([category, items]) => (
                        <div key={category} className="fu d2" style={{ marginBottom: 24 }}>
                            <h2 style={{
                                fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 16, color: '#FFFFFF', marginBottom: 12,
                                display: 'flex', alignItems: 'center', gap: 8,
                            }}>
                                {categoryIcons[category] || '📦'} {category === 'core' ? 'أساسية' : category === 'advanced' ? 'متقدمة' : category === 'premium' ? 'مميزة' : category}
                            </h2>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
                                {items.map(f => (
                                    <div key={f.id} style={{
                                        background: '#1B3158', border: '1px solid rgba(255,255,255,0.08)',
                                        borderRadius: 14, padding: '16px 20px',
                                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    }}>
                                        <div>
                                            <p style={{ fontWeight: 700, fontSize: 14, color: '#FFFFFF', marginBottom: 4 }}>{f.name}</p>
                                            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>
                                                {f.key} {f.is_default && <span style={{ color: '#5D8B37', fontWeight: 700 }}>• افتراضي</span>}
                                            </p>
                                            {f.description && <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 4 }}>{f.description}</p>}
                                        </div>
                                        <button onClick={() => handleDelete(f)} style={{
                                            width: 32, height: 32, borderRadius: 8,
                                            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
                                            color: '#EF4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontSize: 14, flexShrink: 0,
                                        }}>🗑</button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </Layout>
    );
};

export default FeatureManagement;
