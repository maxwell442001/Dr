"use client";
import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { getDB, saveDB, RehabSession, Patient, getEgyptDate, getEgyptTime, getEgyptDateTime, addSession } from '@/lib/db';
import { showSuccess, showError } from '@/utils/toast';
import { useNavigate } from 'react-router-dom';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Tajawal:wght@400;500;700&display=swap');
:root{--bg:#0B1426;--surface:#142442;--surface2:#1B3158;--surface3:#264174;--border:rgba(255,255,255,0.08);--border2:rgba(255,255,255,0.12);--gold:#5D8B37;--gold-b:#5D8B37;--gold-dim:rgba(93,139,55,0.15);--blue:#5D8B37;--teal:#5D8B37;--danger:#EF4444;--warning:#FBBF24;--success:#5D8B37;--info:#5D8B37;--text:#FFFFFF;--text-muted:rgba(255,255,255,0.6);--font-d:'Cairo',sans-serif;--font-b:'Tajawal',sans-serif;--r:16px;--r-sm:10px;--r-xs:7px;}
*,*::before,*::after{box-sizing:border-box;}
.ar-root{font-family:var(--font-b);color:var(--text);direction:rtl;}
@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.fu{animation:fadeUp .38s ease both;}
`;

const AddRehab = () => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [form, setForm] = useState({
    patientId: '',
    date: getEgyptDate(),
    time: getEgyptTime(),
    type: 'treatment',
    duration: 30,
    notes: '',
    exercise: '',
    reps: 10,
    sets: 3,
    intensity: 5,
    painLevel: 0,
  });

  const sessionTypes = [
    { value: 'treatment', label: 'جلسة علاجية' },
    { value: 'assessment', label: 'تقييم' },
    { value: 'followup', label: 'متابعة' },
    { value: 'emergency', label: 'طوارئ' },
  ];

  useEffect(() => {
    const db = getDB();
    const activePatients = db.patients.filter((p: Patient) => p.status === 'active');
    setPatients(activePatients);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.patientId) {
      showError('يرجى اختيار المصاب');
      return;
    }

    const db = getDB();
    const patient = db.patients.find((p: Patient) => p.id === form.patientId);

    if (!patient) {
      showError('المصاب غير موجود');
      return;
    }

    const newSession: RehabSession = {
      id: Date.now().toString(),
      patientId: form.patientId,
      patientName: patient.name,
      date: form.date,
      time: form.time,
      type: form.type,
      duration: form.duration,
      notes: form.notes,
      exercise: form.exercise || 'جلسة تأهيل',
      reps: form.reps,
      sets: form.sets,
      intensity: form.intensity,
      painLevel: form.painLevel,
      status: 'scheduled',
      createdAt: getEgyptDateTime(),
    };

    addSession(newSession);

    showSuccess('تمت إضافة الجلسة بنجاح');
    navigate('/rehab');
  };

  return (
    <Layout>
      <style>{CSS}</style>
      <div className="ar-root" style={{ minHeight: '100vh', background: 'var(--bg)', padding: '28px 32px' }}>

        {/* Header */}
        <div className="fu" style={{ marginBottom: 32, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 14,
            background: 'rgba(216,210,200,0.15)', border: '1px solid rgba(216,210,200,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--teal)'
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </div>
          <div>
            <h1 style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 26, color: 'var(--text)', margin: 0 }}>
              إضافة جلسة جديدة
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, margin: '4px 0 0' }}>
              إضافة جلسة تأهيلية جديدة للمصاب
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="fu" style={{ maxWidth: 800 }}>
          <div style={{
            background: 'var(--surface)', border: '1px solid rgba(11,31,58,0.12)',
            borderRadius: 16, padding: 24
          }}>
            {/* Patient Selection */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                اختيار المصاب *
              </label>
              <select
                value={form.patientId}
                onChange={(e) => setForm({ ...form, patientId: e.target.value })}
                style={{
                  width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                  fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none'
                }}
              >
                <option value="">اختر المصاب...</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            {/* Exercise Name */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                اسم التمرين / النشاط
              </label>
              <input
                type="text"
                value={form.exercise}
                onChange={(e) => setForm({ ...form, exercise: e.target.value })}
                placeholder="مثال: تقوية العضلة الرباعية"
                style={{
                  width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                  fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none'
                }}
              />
            </div>

            {/* Sets, Reps, Intensity */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 24 }}>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                  المجموعات
                </label>
                <input
                  type="number"
                  value={form.sets}
                  onChange={(e) => setForm({ ...form, sets: parseInt(e.target.value) || 0 })}
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none'
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                  التكرارات
                </label>
                <input
                  type="number"
                  value={form.reps}
                  onChange={(e) => setForm({ ...form, reps: parseInt(e.target.value) || 0 })}
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none'
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                  الشدة (1-10)
                </label>
                <input
                  type="number"
                  value={form.intensity}
                  onChange={(e) => setForm({ ...form, intensity: parseInt(e.target.value) || 0 })}
                  min={1}
                  max={10}
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none'
                  }}
                />
              </div>
            </div>

            {/* Date & Time */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                  التاريخ
                </label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none'
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                  الوقت
                </label>
                <input
                  type="time"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none'
                  }}
                />
              </div>
            </div>

            {/* Pain Level */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 12, display: 'block' }}>
                مستوى الألم (VAS): {form.painLevel}
              </label>
              <input
                type="range"
                value={form.painLevel}
                onChange={(e) => setForm({ ...form, painLevel: parseInt(e.target.value) })}
                min={0}
                max={10}
                style={{ width: '100%', accentColor: 'var(--gold)' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                <span>لا ألم</span>
                <span>ألم شديد</span>
              </div>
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
                placeholder="ملاحظات حول الجلسة..."
                style={{
                  width: '100%', padding: 16, background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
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
                  background: 'linear-gradient(135deg, #d8d2c8, #34D399)', border: 'none',
                  borderRadius: 10, padding: '14px 28px', color: '#1a1a1a',
                  fontFamily: 'var(--font-b)', fontWeight: 700, fontSize: 14, cursor: 'pointer'
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                حفظ الجلسة
              </button>
              <button
                type="button"
                onClick={() => navigate('/rehab')}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(11,31,58,0.18)',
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

export default AddRehab;
