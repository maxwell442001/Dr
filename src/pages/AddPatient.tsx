"use client";
import React, { useState } from 'react';
import Layout from '@/components/Layout';
import { addPatient } from '@/lib/db';
import { showSuccess, showError } from '@/utils/toast';
import { useNavigate } from 'react-router-dom';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Tajawal:wght@400;500;700&display=swap');
:root{--bg:#080C16;--surface:#0F1624;--surface2:#161F32;--surface3:#1C2640;--border:rgba(255,255,255,0.055);--border2:rgba(255,255,255,0.10);--gold:#C8A84B;--gold-b:#E2C46A;--blue:#4F8EF7;--teal:#2DD4BF;--danger:#F87171;--success:#34D399;--text:#EEF2FF;--text-muted:#6B7A99;--font-d:'Cairo',sans-serif;--font-b:'Tajawal',sans-serif;--r:16px;--r-sm:10px;}
*,*::before,*::after{box-sizing:border-box;}
.ap-root{font-family:var(--font-b);color:var(--text);direction:rtl;}
@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.fu{animation:fadeUp .38s ease both;}
`;

const AddPatient = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    age: 0,
    weight: 0,
    height: 0,
    phone: '',
    sport: '',
    position: '',
    injuryType: '',
    notes: '',
  });

  const sports = [
    'football', 'basketball', 'volleyball', 'tennis', 'swimming', 
    'athletics', 'gym', 'other'
  ];

  const injuryTypes = [
    'ankle_sprain', 'acl_injury', 'meniscus', 'rotator_cuff', 
    'tennis_elbow', 'hamstring', 'back_pain', 'other'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!form.name.trim()) {
      showError('يرجى إدخال اسم المريض');
      return;
    }

    try {
      addPatient({
        name: form.name,
        age: form.age,
        weight: form.weight,
        height: form.height,
        phone: form.phone,
        sport: form.sport,
        position: form.position,
        injuryType: form.injuryType,
        notes: form.notes,
      });
      
      showSuccess('تمت إضافة المريض بنجاح');
      navigate('/patients');
    } catch (err) {
      showError('فشل في إضافة المريض');
    }
  };

  return (
    <Layout>
      <style>{CSS}</style>
      <div className="ap-root" style={{ minHeight: '100vh', background: 'var(--bg)', padding: '28px 32px' }}>
        
        {/* Header */}
        <div className="fu" style={{ marginBottom: 32, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 14,
            background: 'rgba(79,142,247,0.15)', border: '1px solid rgba(79,142,247,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--blue)'
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="8.5" cy="7" r="4" />
              <line x1="20" y1="8" x2="20" y2="14" />
              <line x1="23" y1="11" x2="17" y2="11" />
            </svg>
          </div>
          <div>
            <h1 style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 26, color: 'var(--text)', margin: 0 }}>
              إضافة مريض جديد
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, margin: '4px 0 0' }}>
              إضافة مريض جديد للنظام
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="fu" style={{ maxWidth: 800 }}>
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 16, padding: 24
          }}>
            {/* Name */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                الاسم *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="اسم المريض الكامل"
                style={{
                  width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                  border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                  fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none'
                }}
              />
            </div>

            {/* Age, Weight, Height */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 24 }}>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                  العمر
                </label>
                <input
                  type="number"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: parseInt(e.target.value) || 0 })}
                  min={1}
                  max={100}
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                    border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none'
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                  الوزن (كجم)
                </label>
                <input
                  type="number"
                  value={form.weight}
                  onChange={(e) => setForm({ ...form, weight: parseInt(e.target.value) || 0 })}
                  min={1}
                  max={300}
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                    border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none'
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                  الطول (سم)
                </label>
                <input
                  type="number"
                  value={form.height}
                  onChange={(e) => setForm({ ...form, height: parseInt(e.target.value) || 0 })}
                  min={50}
                  max={250}
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                    border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none'
                  }}
                />
              </div>
            </div>

            {/* Phone */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                رقم الهاتف
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="رقم الهاتف"
                style={{
                  width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                  border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                  fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none'
                }}
              />
            </div>

            {/* Sport & Position */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                  Sport
                </label>
                <select
                  value={form.sport}
                  onChange={(e) => setForm({ ...form, sport: e.target.value })}
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                    border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none'
                  }}
                >
                  <option value="">اختر...</option>
                  {sports.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                  Position
                </label>
                <input
                  type="text"
                  value={form.position}
                  onChange={(e) => setForm({ ...form, position: e.target.value })}
                  placeholder="المركز/position"
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                    border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none'
                  }}
                />
              </div>
            </div>

            {/* Injury Type */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                نوع Injury
              </label>
              <select
                value={form.injuryType}
                onChange={(e) => setForm({ ...form, injuryType: e.target.value })}
                style={{
                  width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                  border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                  fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none'
                }}
              >
                <option value="">اختر...</option>
                {injuryTypes.map((i) => (
                  <option key={i} value={i}>{i}</option>
                ))}
              </select>
            </div>

            {/* Notes */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                ملاحظات
              </label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={3}
                placeholder="ملاحظات إضافية..."
                style={{
                  width: '100%', padding: 16, background: 'var(--surface2)',
                  border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                  fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none', resize: 'vertical'
                }}
              />
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                type="submit"
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  background: 'linear-gradient(135deg, #4F8EF7, #6B8FF7)', border: 'none',
                  borderRadius: 10, padding: '14px 28px', color: '#fff',
                  fontFamily: 'var(--font-b)', fontWeight: 700, fontSize: 14, cursor: 'pointer'
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                حفظ المريض
              </button>
              <button
                type="button"
                onClick={() => navigate('/patients')}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  background: 'var(--surface2)', border: '1px solid var(--border2)',
                  borderRadius: 10, padding: '14px 28px', color: 'var(--text-muted)',
                  fontFamily: 'var(--font-b)', fontWeight: 700, fontSize: 14, cursor: 'pointer'
                }}
              >
                إلغاء
              </button>
            </div>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default AddPatient;
