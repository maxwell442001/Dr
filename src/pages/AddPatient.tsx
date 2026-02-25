"use client";
import React, { useState, useMemo, useEffect } from 'react';
import Layout from '@/components/Layout';
import { addPatient, getEgyptDate, searchPatients, getPatientById, addPatientImage, getPatientSessions, RehabSession } from '@/lib/db';
import { showSuccess, showError } from '@/utils/toast';
import { useNavigate, useLocation } from 'react-router-dom';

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
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'rehab' | 'performance' | 'recovery' | 'club'>('rehab');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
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
    country: '',
    city: '',
    club: '',
    treatmentType: 'sessions' as 'sessions' | 'period',
    treatmentValue: '',
    referralSource: 'self' as 'self' | 'doctor',
    referringDoctor: '',
    logInitialSession: false,
    sessionPrice: '',
    sessionNotes: '',
  });

  const [showNewInjury, setShowNewInjury] = useState(false);
  const [newInjuryInput, setNewInjuryInput] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [oldSessions, setOldSessions] = useState<RehabSession[]>([]);

  const commonInjuries = [
    'تمزق الرباط الصليبي الأمامي',
    'التواء الكاحل',
    'تمزق الغضروف الهلالي',
    'إجهاد عضلي',
    'التهاب المفاصل',
    'كسر العظم',
    'تمزق الأوتار',
    'تمزق الأربطة',
    'إصابة الظهر',
    'إصابة الرقبة',
    'إصابة الكتف',
    'إصابة الركبة',
  ];

  // Load prefilled patient data from state
  useEffect(() => {
    const state = location.state as any;
    if (state?.prefilledPatient) {
      const patient = state.prefilledPatient;
      setForm({
        name: patient.name,
        age: patient.age || 0,
        weight: patient.weight || 0,
        height: patient.height || 0,
        phone: patient.phone || '',
        sport: patient.sport || '',
        position: patient.position || '',
        injuryType: patient.injuryType || '',
        notes: patient.notes || '',
        country: patient.country || '',
        city: patient.city || '',
        club: patient.club || '',
        treatmentType: (patient.treatmentType as 'sessions' | 'period') || 'sessions',
        treatmentValue: patient.treatmentValue || '',
        referralSource: (patient.referralSource as 'self' | 'doctor') || 'self',
        referringDoctor: patient.referringDoctor || '',
        logInitialSession: false,
        sessionPrice: '',
        sessionNotes: '',
      });
      showSuccess('تم تحميل بيانات المصاب القديم');
    }
  }, [location.state]);

  const suggestions = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchPatients(searchQuery);
  }, [searchQuery]);

  const handleSelectSuggestion = (patientId: string) => {
    const patient = getPatientById(patientId);
    if (patient) {
      setForm({
        name: patient.name,
        age: patient.age || 0,
        weight: patient.weight || 0,
        height: patient.height || 0,
        phone: patient.phone || '',
        sport: patient.sport || '',
        position: patient.position || '',
        injuryType: patient.injuryType || '',
        notes: patient.notes || '',
        country: patient.country || '',
        city: patient.city || '',
        treatmentType: (patient.treatmentType as 'sessions' | 'period') || 'sessions',
        treatmentValue: patient.treatmentValue || '',
        referralSource: (patient.referralSource as 'self' | 'doctor') || 'self',
        referringDoctor: patient.referringDoctor || '',
        logInitialSession: false,
        sessionPrice: '',
        sessionNotes: '',
      });
      setSelectedPatientId(patientId);
      // Load old sessions
      const sessions = getPatientSessions(patientId);
      setOldSessions(sessions);
      setSearchQuery('');
      setShowSuggestions(false);
      showSuccess(`تم تحميل بيانات المصاب و${sessions.length} جلسة سابقة`);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      showSuccess('تم اختيار الصورة');
    }
  };

  const sports = [
    'كرة القدم', 'كرة السلة', 'الكرة الطائرة', 'التنس', 'السباحة',
    'ألعاب القوى', 'كمال الأجسام', 'أخرى'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim()) {
      showError('يرجى إدخال اسم المصاب');
      return;
    }

    try {
      const patientData: any = {
        name: form.name,
        age: form.age,
        weight: form.weight,
        height: form.height,
        phone: form.phone,
        country: form.country,
        city: form.city,
        club: form.club,
        category: activeTab,
        notes: form.notes,
      };

      if (activeTab !== 'recovery' && activeTab !== 'club') {
        patientData.sport = form.sport;
        patientData.position = form.position;
        patientData.injuryType = form.injuryType;
        patientData.treatmentType = form.treatmentType;
        patientData.treatmentValue = form.treatmentValue;

        if (activeTab === 'performance') {
          patientData.referralSource = form.referralSource;
          if (form.referralSource === 'doctor') {
            patientData.referringDoctor = form.referringDoctor;
          }
        }
      }

      if (activeTab === 'club') {
        patientData.sport = form.sport;
        patientData.position = form.position;
      }

      const newPatient = addPatient(patientData);

      // Upload image if selected
      if (selectedImage) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64 = event.target?.result as string;
          const base64Data = base64.split(',')[1];
          addPatientImage(newPatient.id, selectedImage, base64Data);
        };
        reader.readAsDataURL(selectedImage);
        showSuccess('تم رفع الصورة بنجاح');
      }

      // If updating old patient with a new session
      if (selectedPatientId && form.logInitialSession) {
        const { addSession } = await import('@/lib/db');
        addSession({
          patientId: selectedPatientId,
          patientName: form.name,
          date: getEgyptDate(),
          attended: true,
          notes: form.sessionNotes || 'جلسة جديدة',
          price: parseFloat(form.sessionPrice) || 0,
          isPaid: false,
          exercise: 'جلسة تأهيل',
          reps: 0,
          sets: 0,
          intensity: 0,
          painLevel: 0
        });
        showSuccess('تمت إضافة الجلسة بنجاح');
      } else if (form.logInitialSession) {
        const { addSession } = await import('@/lib/db');
        addSession({
          patientId: newPatient.id,
          patientName: newPatient.name,
          date: getEgyptDate(),
          attended: true,
          notes: form.sessionNotes || 'جلسة افتتاحية',
          price: parseFloat(form.sessionPrice) || 0,
          isPaid: false,
          exercise: 'جلسة تأهيل',
          reps: 0,
          sets: 0,
          intensity: 0,
          painLevel: 0
        });
      }

      showSuccess('تمت إضافة البيانات بنجاح');
      navigate('/patients');
    } catch (err) {
      showError('فشل في إضافة البيانات');
    }
  };

  const tabs = [
    { id: 'rehab', label: 'تأهيل', icon: '🎯', desc: 'إضافة لبرنامج التأهيل' },
    { id: 'performance', label: 'تحسين أداء', icon: '🚀', desc: 'برامج تحسين الأداء الرياضي' },
    { id: 'recovery', label: 'استشفاف', icon: '❄️', desc: 'برامج الاستشفاء والتعافي' },
    { id: 'club', label: 'النادي', icon: '🏆', desc: 'برامج أندية رياضية' },
  ];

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
              {activeTab === 'recovery' ? 'طلب استشفاف جديد' : 'إضافة مصاب جديد'}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, margin: '4px 0 0' }}>
              اختر الفئة وأكمل البيانات المطلوبة
            </p>
          </div>
        </div>

        {/* Categories / Slides */}
        <div className="fu" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 16,
          marginBottom: 32,
          maxWidth: 800
        }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                background: activeTab === tab.id ? 'var(--surface3)' : 'var(--surface)',
                border: activeTab === tab.id ? '1px solid var(--blue)' : '1px solid var(--border)',
                borderRadius: 16,
                padding: '20px',
                textAlign: 'right',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                outline: 'none'
              }}
            >
              <span style={{ fontSize: 24 }}>{tab.icon}</span>
              <span style={{
                fontFamily: 'var(--font-d)',
                fontWeight: 800,
                fontSize: 18,
                color: activeTab === tab.id ? 'var(--blue)' : 'var(--text)'
              }}>
                {tab.label}
              </span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{tab.desc}</span>
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="fu" style={{ maxWidth: 800 }}>
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 16, padding: 32
          }}>

            {/* Section: Search for Old Patient */}
            <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, color: 'var(--teal)' }}>البحث عن حساب قديم (اختياري)</h3>

            <div style={{ marginBottom: 24, position: 'relative' }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                ابدأ بكتابة الاسم لإيجاد حسابات قديمة
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  placeholder="مثال: أح (لإيجاد أحمد محمد)..."
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                    border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none'
                  }}
                />
                
                {/* Suggestions Dropdown */}
                {showSuggestions && suggestions.length > 0 && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    left: 0,
                    background: 'var(--surface2)',
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    marginTop: 4,
                    maxHeight: '300px',
                    overflowY: 'auto',
                    zIndex: 100,
                    boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
                  }}>
                    {suggestions.map((patient) => (
                      <button
                        key={patient.id}
                        type="button"
                        onClick={() => handleSelectSuggestion(patient.id)}
                        style={{
                          width: '100%',
                          padding: '12px 16px',
                          background: 'transparent',
                          border: 'none',
                          borderBottom: '1px solid var(--border2)',
                          textAlign: 'right',
                          cursor: 'pointer',
                          transition: 'background 0.2s ease',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          color: 'var(--text)',
                          fontFamily: 'var(--font-b)',
                          outline: 'none'
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface3)')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {patient.age} سنة • {patient.sport || 'بدون رياضة'}
                        </span>
                        <span style={{ fontWeight: 700 }}>{patient.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              {suggestions.length > 0 && (
                <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8, margin: 0 }}>
                  {suggestions.length} حساب قديم متاح
                </p>
              )}
            </div>

            {/* Section: Basic Info */}
            <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--blue)' }}>البيانات الأساسية</h3>

            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                الاسم الثلاثي *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="أدخل الاسم الثلاثي بالكامل"
                style={{
                  width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                  border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                  fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none'
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 24 }}>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>العمر</label>
                <input
                  type="number"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: parseInt(e.target.value) || 0 })}
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                    border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', outline: 'none'
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>الوزن</label>
                <input
                  type="number"
                  value={form.weight}
                  onChange={(e) => setForm({ ...form, weight: parseInt(e.target.value) || 0 })}
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                    border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', outline: 'none'
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>الطول</label>
                <input
                  type="number"
                  value={form.height}
                  onChange={(e) => setForm({ ...form, height: parseInt(e.target.value) || 0 })}
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                    border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', outline: 'none'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>الدولة</label>
                <input
                  type="text"
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  placeholder="مثال: مصر"
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                    border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', outline: 'none'
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>المدينة</label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="مثال: القاهرة"
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                    border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', outline: 'none'
                  }}
                />
              </div>
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>رقم الهاتف</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="رقم الهاتف للتواصل"
                style={{
                  width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                  border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                  fontFamily: 'var(--font-b)', outline: 'none'
                }}
              />
            </div>

            {/* Section: Club Info */}
            {activeTab === 'club' && (
              <div style={{ marginBottom: 24 }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>اسم النادي</label>
                <input
                  type="text"
                  value={form.club}
                  onChange={(e) => setForm({ ...form, club: e.target.value })}
                  placeholder="أدخل اسم النادي..."
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                    border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', outline: 'none'
                  }}
                />
              </div>
            )}

            {/* Section: Image Upload */}
            <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--teal)' }}>صور المصاب (اختياري)</h3>
            
            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                صورة الحالة / الإصابة
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                style={{
                  width: '100%',
                  padding: '10px',
                  background: 'var(--surface2)',
                  border: '1px solid var(--border2)',
                  borderRadius: 10,
                  color: 'var(--text)',
                  fontFamily: 'var(--font-b)',
                  fontSize: 14,
                  outline: 'none',
                  cursor: 'pointer'
                }}
              />
              {selectedImage && (
                <p style={{ fontSize: 11, color: 'var(--success)', marginTop: 8, margin: 0 }}>
                  ✓ تم اختيار: {selectedImage.name}
                </p>
              )}
            </div>

            {/* Section: Old Sessions */}
            {selectedPatientId && oldSessions.length > 0 && (
              <div style={{ marginBottom: 24 }}>
                <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, color: 'var(--blue)' }}>
                  الجلسات السابقة ({oldSessions.length})
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {oldSessions.slice(0, 5).map((session, index) => (
                    <div
                      key={session.id}
                      style={{
                        background: 'var(--surface2)',
                        border: '1px solid var(--border)',
                        borderRadius: 10,
                        padding: '12px 16px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div>
                        <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-b)', margin: 0 }}>
                          {session.exercise || 'جلسة علاجية'}
                        </p>
                        <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', margin: '4px 0 0' }}>
                          {session.date} {session.sets > 0 && `• ${session.sets} مجموعات × ${session.reps} تكرار`}
                          {session.price > 0 && <span style={{ color: 'var(--blue)', fontWeight: 700, marginRight: 8 }}>{session.price} ج.م</span>}
                        </p>
                      </div>
                      {session.attended && (
                        <div style={{
                          width: 24, height: 24, borderRadius: 6,
                          background: 'var(--success)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: '#fff'
                        }}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </div>
                      )}
                    </div>
                  ))}
                  {oldSessions.length > 5 && (
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', margin: '8px 0 0', textAlign: 'center' }}>
                      ... و{oldSessions.length - 5} جلسات أخرى
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Section: Extra Info */}
            {activeTab !== 'recovery' && (
              <>
                <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--blue)' }}>النشاط الرياضي</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>الرياضة</label>
                    <select
                      value={form.sport}
                      onChange={(e) => setForm({ ...form, sport: e.target.value })}
                      style={{
                        width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                        border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                        fontFamily: 'var(--font-b)', outline: 'none'
                      }}
                    >
                      <option value="">اختر الرياضة...</option>
                      {sports.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>المركز</label>
                    <input
                      type="text"
                      value={form.position}
                      onChange={(e) => setForm({ ...form, position: e.target.value })}
                      placeholder="مركز اللعب"
                      style={{
                        width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                        border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                        fontFamily: 'var(--font-b)', outline: 'none'
                      }}
                    />
                  </div>
                </div>

                <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--blue)' }}>بيانات البرنامج</h3>
                <div style={{ marginBottom: 24 }}>
                  <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>نوع الإصابة / البرنامج</label>
                  <select
                    value={showNewInjury ? '__add_new__' : form.injuryType}
                    onChange={(e) => {
                      if (e.target.value === '__add_new__') {
                        setShowNewInjury(true);
                        setNewInjuryInput('');
                      } else {
                        setForm({ ...form, injuryType: e.target.value });
                        setShowNewInjury(false);
                      }
                    }}
                    style={{
                      width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                      border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                      fontFamily: 'var(--font-b)', outline: 'none', cursor: 'pointer'
                    }}
                  >
                    <option value="">اختر نوع الإصابة...</option>
                    {commonInjuries.map((injury) => (
                      <option key={injury} value={injury}>{injury}</option>
                    ))}
                    <option value="__add_new__" style={{ background: '#4F8EF7' }}>➕ إضافة إصابة جديدة</option>
                  </select>

                  {showNewInjury && (
                    <div className="fu" style={{ marginTop: 12, display: 'flex', gap: 8 }}>
                      <input
                        type="text"
                        value={newInjuryInput}
                        onChange={(e) => setNewInjuryInput(e.target.value)}
                        placeholder="أدخل اسم الإصابة الجديدة..."
                        style={{
                          flex: 1, height: 48, padding: '0 16px', background: 'var(--surface2)',
                          border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                          fontFamily: 'var(--font-b)', outline: 'none'
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (newInjuryInput.trim()) {
                            setForm({ ...form, injuryType: newInjuryInput.trim() });
                            setShowNewInjury(false);
                            setNewInjuryInput('');
                          }
                        }}
                        style={{
                          padding: '0 20px', height: 48,
                          background: 'var(--success)', border: 'none', borderRadius: 10,
                          color: '#000', fontFamily: 'var(--font-b)', fontWeight: 700,
                          cursor: 'pointer', transition: 'all 0.2s ease'
                        }}
                      >
                        ✓ إضافة
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowNewInjury(false);
                          setNewInjuryInput('');
                        }}
                        style={{
                          padding: '0 20px', height: 48,
                          background: 'var(--surface3)', border: '1px solid var(--border2)',
                          borderRadius: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-b)',
                          fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s ease'
                        }}
                      >
                        ✕ إلغاء
                      </button>
                    </div>
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>نظام المتابعة</label>
                    <select
                      value={form.treatmentType}
                      onChange={(e) => setForm({ ...form, treatmentType: e.target.value as any })}
                      style={{
                        width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                        border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                        fontFamily: 'var(--font-b)', outline: 'none'
                      }}
                    >
                      <option value="sessions">عدد جلسات</option>
                      <option value="period">مدة زمنية</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                      {form.treatmentType === 'sessions' ? 'الكمية (جلسة)' : 'المدة (يوم/أسبوع)'}
                    </label>
                    <input
                      type="text"
                      value={form.treatmentValue}
                      onChange={(e) => setForm({ ...form, treatmentValue: e.target.value })}
                      placeholder={form.treatmentType === 'sessions' ? 'مثال: 12 جلسة' : 'مثال: 4 أسابيع'}
                      style={{
                        width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                        border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                        fontFamily: 'var(--font-b)', outline: 'none'
                      }}
                    />
                  </div>
                </div>

                <div style={{
                  background: 'rgba(52,211,153,0.05)',
                  padding: 24,
                  borderRadius: 12,
                  border: '1px solid rgba(52,211,153,0.1)',
                  marginBottom: 24,
                  marginTop: 12
                }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', marginBottom: form.logInitialSession ? 20 : 0 }}>
                    <input
                      type="checkbox"
                      checked={form.logInitialSession}
                      onChange={(e) => setForm({ ...form, logInitialSession: e.target.checked })}
                      style={{ width: 18, height: 18, accentColor: 'var(--success)' }}
                    />
                    <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--success)' }}>
                      {selectedPatientId ? 'تسجيل جلسة جديدة لهذا المصاب؟' : 'تسجيل حضوره في أول جلسة الآن؟'}
                    </span>
                  </label>

                  {form.logInitialSession && (
                    <div className="fu" style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 16 }}>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>سعر الجلسة</label>
                        <input
                          type="number"
                          value={form.sessionPrice}
                          onChange={(e) => setForm({ ...form, sessionPrice: e.target.value })}
                          placeholder="0.00"
                          style={{
                            width: '100%', height: 48, padding: '0 12px', background: 'var(--surface2)',
                            border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--success)',
                            fontFamily: 'var(--font-d)', fontWeight: 900, outline: 'none'
                          }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>ملاحظات الجلسة</label>
                        <input
                          type="text"
                          value={form.sessionNotes}
                          onChange={(e) => setForm({ ...form, sessionNotes: e.target.value })}
                          placeholder="مثال: تم تقييم الحالة والبدء في التمرين..."
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                            border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', fontSize: 13, outline: 'none'
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Conditional Referral Fields for Performance */}
            {activeTab === 'performance' && (
              <div style={{
                background: 'rgba(79,142,247,0.05)',
                padding: 24,
                borderRadius: 12,
                border: '1px solid rgba(79,142,247,0.1)',
                marginBottom: 24
              }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 12, display: 'block' }}>جهة التحويل</label>
                <div style={{ display: 'flex', gap: 24, marginBottom: form.referralSource === 'doctor' ? 20 : 0 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="refSource"
                      checked={form.referralSource === 'self'}
                      onChange={() => setForm({ ...form, referralSource: 'self' })}
                    />
                    <span style={{ fontSize: 14 }}>من تلقاء نفسه</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="refSource"
                      checked={form.referralSource === 'doctor'}
                      onChange={() => setForm({ ...form, referralSource: 'doctor' })}
                    />
                    <span style={{ fontSize: 14 }}>عن طريق طبيب</span>
                  </label>
                </div>

                {form.referralSource === 'doctor' && (
                  <div className="fu">
                    <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>اسم الطبيب</label>
                    <input
                      type="text"
                      value={form.referringDoctor}
                      onChange={(e) => setForm({ ...form, referringDoctor: e.target.value })}
                      placeholder="اسم الطبيب المحول"
                      style={{
                        width: '100%', height: 48, padding: '0 16px', background: 'var(--surface2)',
                        border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text)',
                        fontFamily: 'var(--font-b)', outline: 'none'
                      }}
                    />
                  </div>
                )}
              </div>
            )}

            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>ملاحظات</label>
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
                  flex: 1,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  background: 'linear-gradient(135deg, #4F8EF7, #6B8FF7)', border: 'none',
                  borderRadius: 10, padding: '16px 28px', color: '#fff',
                  fontFamily: 'var(--font-b)', fontWeight: 700, fontSize: 16, cursor: 'pointer'
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                {activeTab === 'recovery' ? 'حفظ طلب الاستشفاف' : 'إضافة المصاب للنظام'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/patients')}
                style={{
                  background: 'var(--surface2)', border: '1px solid var(--border2)',
                  borderRadius: 10, padding: '16px 28px', color: 'var(--text-muted)',
                  fontFamily: 'var(--font-b)', fontWeight: 700, fontSize: 14, cursor: 'pointer'
                }}
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => navigate('/archive')}
                title="عرض جميع المصابين القدماء والمرحلين"
                style={{
                  background: 'rgba(45,212,191,0.1)', border: '1px solid rgba(45,212,191,0.3)',
                  borderRadius: 10, padding: '16px 28px', color: 'var(--teal)',
                  fontFamily: 'var(--font-b)', fontWeight: 700, fontSize: 14, cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(45,212,191,0.15)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(45,212,191,0.1)')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: 6, display: 'inline' }}>
                  <path d="M9 11H3v2h6v-2zm0-4H3v2h6V7zm6 0v2h6V7h-6zm0 4v2h6v-2h-6zM9 3H3v2h6V3zm6 0v2h6V3h-6z" />
                </svg>
                المصابين القدماء
              </button>
            </div>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default AddPatient;
