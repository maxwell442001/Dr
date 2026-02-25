"use client";
import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { getDB, addPatient, Patient, togglePatientSelection, deletePatient, archivePatient } from '@/lib/db';
import { useNavigate } from 'react-router-dom';
import { showSuccess, showError } from '@/utils/toast';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Tajawal:wght@400;500;700&display=swap');
:root{--bg:#080C16;--surface:#0F1624;--surface2:#161F32;--surface3:#1C2640;--border:rgba(255,255,255,0.055);--border2:rgba(255,255,255,0.10);--gold:#C8A84B;--gold-b:#E2C46A;--gold-dim:rgba(200,168,75,0.13);--blue:#4F8EF7;--teal:#2DD4BF;--danger:#F87171;--success:#34D399;--info:#60A5FA;--warning:#FBBF24;--text:#EEF2FF;--text-muted:#6B7A99;--font-d:'Cairo',sans-serif;--font-b:'Tajawal',sans-serif;--r:16px;--r-sm:10px;--r-xs:7px;}
*,*::before,*::after{box-sizing:border-box;}
.p-root{font-family:var(--font-b);color:var(--text);direction:rtl;}
@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
.fu{animation:fadeUp .38s ease both;} .fi{animation:fadeIn .3s ease both;}
.d1{animation-delay:.05s}.d2{animation-delay:.1s}.d3{animation-delay:.12s}.d4{animation-delay:.16s}
.hl{transition:transform .18s,box-shadow .18s,border-color .18s;}
.hl:hover{transform:translateY(-2px);box-shadow:0 10px 28px rgba(0,0,0,.35);border-color:var(--border2)!important;}
.rh{transition:background .12s,border-color .12s;}
.rh:hover{background:var(--surface3)!important;border-color:rgba(200,168,75,.15)!important;}
::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-thumb{background:var(--border2);border-radius:99px}
`;

const Ic = {
  Search: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>,
  UserPlus: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="4" /><line x1="20" y1="8" x2="20" y2="14" /><line x1="23" y1="11" x2="17" y2="11" /></svg>,
  Eye: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>,
  Trash: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" /></svg>,
  Archive: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="21 8 21 21 3 21 3 8" /><rect x="1" y="3" width="22" height="5" /><line x1="10" y1="12" x2="14" y2="12" /></svg>,
  X: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
  User: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>,
  Activity: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>,
};

const s = {
  inp: { width: '100%', height: '40px', padding: '0 13px', background: 'var(--surface2)', border: '1px solid var(--border2)', borderRadius: 'var(--r-xs)', color: 'var(--text)', fontFamily: 'var(--font-b)', fontSize: '13px', outline: 'none' },
  sel: { width: '100%', height: '40px', padding: '0 13px', background: 'var(--surface2)', border: '1px solid var(--border2)', borderRadius: 'var(--r-xs)', color: 'var(--text)', fontFamily: 'var(--font-b)', fontSize: '13px', outline: 'none', appearance: 'none' },
  label: { fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px', display: 'block', fontFamily: 'var(--font-b)', letterSpacing: '.04em', textTransform: 'uppercase' },
  fieldWrap: { display: 'flex', flexDirection: 'column' as const },
};

const Patients = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [sessionDate, setSessionDate] = useState<string>('2026-01-01');
  const navigate = useNavigate();

  // ── Original logic ──────────────────────────────────────────────────────────
  useEffect(() => {
    setPatients(getDB().patients.filter((p: Patient) => p.status === 'active'));
  }, []);

  const handleAddPatient = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    addPatient({
      name: fd.get('name') as string,
      age: Number(fd.get('age')),
      weight: Number(fd.get('weight')),
      height: Number(fd.get('height')),
      sport: fd.get('sport') as string,
      position: fd.get('position') as string,
      phone: fd.get('phone') as string,
      injuryType: fd.get('injuryType') as string,
    });
    setPatients(getDB().patients.filter((p: Patient) => p.status === 'active'));
    setIsAddOpen(false);
    showSuccess('تم إضافة المصاب بنجاح');
  };

  const handleToggleSelection = (patientId: string) => {
    const patient = getDB().patients.find((p: Patient) => p.id === patientId);
    const isCurrentlySelected = patient?.isSelected;
    
    const result = togglePatientSelection(patientId, sessionDate);
    
    if (result && !isCurrentlySelected) {
      // Patient was just checked - auto-archived and new one created
      setPatients(getDB().patients.filter((p: Patient) => p.status === 'active'));
      showSuccess('تم تسجيل الحضور وأرشفة المصاب وإنشاء مصاب جديد');
    } else if (!result) {
      // Patient was unchecked - just removed attendance
      setPatients(getDB().patients.filter((p: Patient) => p.status === 'active'));
      showSuccess('تم إلغاء الحضور');
    }
  };

  const handleDeletePatient = (patientId: string, patientName: string) => {
    if (window.confirm(`هل أنت متأكد من حذف المصاب "${patientName}" وجميع بيانته؟ هذا الإجراء لا يمكن التراجع عنه.`)) {
      deletePatient(patientId);
      setPatients(getDB().patients.filter((p: Patient) => p.status === 'active'));
      showSuccess(`تم حذف ${patientName} بنجاح`);
    }
  };

  const handleArchivePatient = (patientId: string, patientName: string) => {
    if (window.confirm(`هل أنت متأكد من أرشفة المصاب "${patientName}"؟ سيتم نقله إلى الأرشيف.`)) {
      archivePatient(patientId);
      setPatients(getDB().patients.filter((p: Patient) => p.status === 'active'));
      showSuccess(`تم أرشفة ${patientName} بنجاح`);
    }
  };

  const filteredPatients = patients.filter(p =>
    p.name.includes(searchTerm) ||
    p.phone?.includes(searchTerm) ||
    (p.injuryType && p.injuryType.includes(searchTerm)) ||
    p.id.includes(searchTerm)
  );
  // ───────────────────────────────────────────────────────────────────────────

  const injuryColor = (inj: string) => {
    if (!inj) return { bg: 'var(--surface3)', color: 'var(--text-muted)' };
    if (inj.includes('رباط') || inj.includes('قطع')) return { bg: 'rgba(248,113,113,.1)', color: 'var(--danger)' };
    if (inj.includes('كتف') || inj.includes('ظهر')) return { bg: 'rgba(251,191,36,.1)', color: 'var(--warning)' };
    return { bg: 'rgba(96,165,250,.1)', color: 'var(--info)' };
  };

  const initials = (name: string) => name?.split(' ').map(w => w[0]).join('').slice(0, 2) || '؟';

  const avatarGradients = [
    'linear-gradient(135deg,#4F8EF7,#2DD4BF)',
    'linear-gradient(135deg,#C8A84B,#E2C46A)',
    'linear-gradient(135deg,#F87171,#F43F5E)',
    'linear-gradient(135deg,#2DD4BF,#34D399)',
    'linear-gradient(135deg,#818CF8,#6366F1)',
  ];

  return (
    <Layout>
      <style>{CSS}</style>
      <div className="p-root" style={{ minHeight: '100vh', background: 'var(--bg)', padding: '28px' }}>

        {/* ── Header row ── */}
        <div className="fu d1" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 22, color: 'var(--text)', lineHeight: 1 }}>قائمة المصابين</h1>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 5, fontFamily: 'var(--font-b)' }}>
              {filteredPatients.length} مصاب نشط مسجل
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Search */}
            <div style={{ position: 'relative', width: 280 }}>
              <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: 'var(--text-muted)', pointerEvents: 'none' }}>
                <Ic.Search />
              </span>
              <input
                style={{ ...s.inp, paddingRight: 38 }}
                placeholder="بحث بالاسم، الهاتف، أو الإصابة..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
            {/* Session Date Picker */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <label style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', fontFamily: 'var(--font-b)' }}>تاريخ الجلسة</label>
              <input
                type="date"
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
                style={{ ...s.inp, width: 160 }}
              />
            </div>
            {/* Add button */}
            <button
              className="fu d2"
              onClick={() => setIsAddOpen(true)}
              style={{
                display: 'flex', alignItems: 'center', gap: 7,
                padding: '9px 18px', borderRadius: 'var(--r-sm)',
                background: 'linear-gradient(135deg,var(--gold),var(--gold-b))',
                color: '#1a0f00', border: 'none', cursor: 'pointer',
                fontFamily: 'var(--font-b)', fontSize: 13, fontWeight: 700,
                boxShadow: '0 4px 14px rgba(200,168,75,.28)',
              }}
            >
              <span style={{ width: 16, height: 16 }}><Ic.UserPlus /></span>
              مصاب جديد
            </button>
          </div>
        </div>

        {/* ── Stats bar ── */}
        <div className="fu d2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 14, marginBottom: 24 }}>
          {[
            { label: 'المصابين النشطين', val: patients.length, color: 'var(--blue)' },
            { label: 'نتائج البحث', val: filteredPatients.length, color: 'var(--gold)' },
            { label: 'بدون إصابة محددة', val: patients.filter(p => !p.injuryType).length, color: 'var(--text-muted)' },
          ].map((st, i) => (
            <div key={i} className="hl" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: '16px 18px' }}>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', marginBottom: 6 }}>{st.label}</p>
              <p style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 24, color: st.color }}>{st.val}</p>
            </div>
          ))}
        </div>

        {/* ── Patients table ── */}
        <div className="fu d3" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--r)', overflow: 'hidden' }}>
          {filteredPatients.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
              <span style={{ display: 'block', width: 44, height: 44, margin: '0 auto 14px', opacity: .2 }}><Ic.User /></span>
              <p style={{ fontSize: 14, fontFamily: 'var(--font-b)' }}>لا يوجد مصابون مطابقون للبحث</p>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--surface2)', borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', letterSpacing: '.06em', textTransform: 'uppercase', whiteSpace: 'nowrap', width: '40px' }}>✓</th>
                  {['المصاب', 'الإصابة', 'الرياضة / المركز', 'الهاتف', 'إجراء'].map((h, i) => (
                    <th key={i} style={{ padding: '12px 16px', textAlign: 'right', fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', letterSpacing: '.06em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map((p, idx) => {
                  const inj = injuryColor(p.injuryType || '');
                  return (
                    <tr key={p.id} className="rh" style={{ background: p.isSelected ? 'rgba(79,142,247,.05)' : 'var(--surface)', borderBottom: '1px solid var(--border)', borderLeft: p.isSelected ? '3px solid var(--blue)' : 'none' }}>
                      {/* Checkbox */}
                      <td style={{ padding: '13px 16px', textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          checked={p.isSelected || false}
                          onChange={() => handleToggleSelection(p.id)}
                          style={{
                            width: 18,
                            height: 18,
                            cursor: 'pointer',
                            accentColor: 'var(--blue)',
                          }}
                          title="اختر/ألغِ اختيار هذا المصاب"
                        />
                      </td>
                      {/* Patient */}
                      <td style={{ padding: '13px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{
                            width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                            background: avatarGradients[idx % avatarGradients.length],
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 13, color: '#fff',
                          }}>{initials(p.name)}</div>
                          <div>
                            <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-b)' }}>{p.name}</p>
                            <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-b)' }}>#{p.id.slice(-6)}</p>
                          </div>
                        </div>
                      </td>
                      {/* Injury */}
                      <td style={{ padding: '13px 16px' }}>
                        <span style={{ padding: '4px 10px', borderRadius: 99, fontSize: 12, fontWeight: 700, background: inj.bg, color: inj.color, fontFamily: 'var(--font-b)' }}>
                          {p.injuryType || 'غير محدد'}
                        </span>
                      </td>
                      {/* Sport / Position */}
                      <td style={{ padding: '13px 16px' }}>
                        <p style={{ fontSize: 13, color: 'var(--text)', fontFamily: 'var(--font-b)', fontWeight: 600 }}>{p.sport}</p>
                        <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-b)' }}>{p.position}</p>
                      </td>
                      {/* Phone */}
                      <td style={{ padding: '13px 16px', fontSize: 13, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', direction: 'ltr', textAlign: 'right' }}>
                        {p.phone}
                      </td>
                      {/* Action */}
                      <td style={{ padding: '13px 16px' }}>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <button
                            onClick={() => navigate(`/patient/${p.id}`)}
                            style={{
                              display: 'flex', alignItems: 'center', gap: 6,
                              padding: '6px 14px', borderRadius: 'var(--r-xs)',
                              background: 'var(--gold-dim)', border: '1px solid rgba(200,168,75,.22)',
                              color: 'var(--gold)', cursor: 'pointer',
                              fontFamily: 'var(--font-b)', fontSize: 12, fontWeight: 700,
                              transition: 'all .15s', whiteSpace: 'nowrap',
                            }}
                            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--gold)'; (e.currentTarget as HTMLElement).style.color = '#1a0f00'; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'var(--gold-dim)'; (e.currentTarget as HTMLElement).style.color = 'var(--gold)'; }}
                            title="عرض ملف المصاب"
                          >
                            <span style={{ width: 13, height: 13 }}><Ic.Eye /></span>
                            عرض
                          </button>
                          <button
                            onClick={() => handleArchivePatient(p.id, p.name)}
                            style={{
                              display: 'flex', alignItems: 'center', gap: 6,
                              padding: '6px 12px', borderRadius: 'var(--r-xs)',
                              background: 'rgba(139,92,246,.1)', border: '1px solid rgba(139,92,246,.22)',
                              color: '#A78BFA', cursor: 'pointer',
                              fontFamily: 'var(--font-b)', fontSize: 12, fontWeight: 700,
                              transition: 'all .15s', whiteSpace: 'nowrap',
                            }}
                            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#8B5CF6'; (e.currentTarget as HTMLElement).style.color = '#fff'; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(139,92,246,.1)'; (e.currentTarget as HTMLElement).style.color = '#A78BFA'; }}
                            title="أرشفة المصاب"
                          >
                            <span style={{ width: 13, height: 13 }}><Ic.Archive /></span>
                          </button>
                          <button
                            onClick={() => handleDeletePatient(p.id, p.name)}
                            style={{
                              display: 'flex', alignItems: 'center', gap: 6,
                              padding: '6px 12px', borderRadius: 'var(--r-xs)',
                              background: 'rgba(248,113,113,.1)', border: '1px solid rgba(248,113,113,.22)',
                              color: 'var(--danger)', cursor: 'pointer',
                              fontFamily: 'var(--font-b)', fontSize: 12, fontWeight: 700,
                              transition: 'all .15s', whiteSpace: 'nowrap',
                            }}
                            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--danger)'; (e.currentTarget as HTMLElement).style.color = '#fff'; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(248,113,113,.1)'; (e.currentTarget as HTMLElement).style.color = 'var(--danger)'; }}
                            title="حذف المصاب"
                          >
                            <span style={{ width: 13, height: 13 }}><Ic.Trash /></span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* ── Add Patient Modal ── */}
        {isAddOpen && (
          <div
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.65)', backdropFilter: 'blur(6px)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
            onClick={e => { if (e.target === e.currentTarget) setIsAddOpen(false); }}
          >
            <div className="fi" style={{ background: 'var(--surface)', border: '1px solid var(--border2)', borderRadius: 'var(--r)', padding: 28, width: '100%', maxWidth: 500, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 24px 60px rgba(0,0,0,.6)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                <h2 style={{ fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 17, color: 'var(--text)' }}>إضافة مصاب جديد</h2>
                <button onClick={() => setIsAddOpen(false)} style={{ width: 30, height: 30, borderRadius: 7, background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ width: 14, height: 14 }}><Ic.X /></span>
                </button>
              </div>

              <form onSubmit={handleAddPatient} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={s.fieldWrap}>
                  <label style={s.label}>الاسم بالكامل</label>
                  <input style={s.inp} name="name" placeholder="أدخل الاسم" required />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div style={s.fieldWrap}>
                    <label style={s.label}>رقم الهاتف</label>
                    <input style={s.inp} name="phone" placeholder="01xxxxxxxxx" required />
                  </div>
                  <div style={s.fieldWrap}>
                    <label style={s.label}>السن</label>
                    <input style={s.inp} name="age" type="number" placeholder="العمر" required />
                  </div>
                </div>
                <div style={s.fieldWrap}>
                  <label style={s.label}>نوع الإصابة</label>
                  <input style={s.inp} name="injuryType" placeholder="مثال: قطع رباط صليبي أمامي" required />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div style={s.fieldWrap}>
                    <label style={s.label}>الرياضة</label>
                    <input style={s.inp} name="sport" placeholder="كرة قدم، سباحة..." required />
                  </div>
                  <div style={s.fieldWrap}>
                    <label style={s.label}>المركز</label>
                    <input style={s.inp} name="position" placeholder="مهاجم، حارس..." required />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div style={s.fieldWrap}>
                    <label style={s.label}>الوزن (كجم)</label>
                    <input style={s.inp} name="weight" type="number" placeholder="75" />
                  </div>
                  <div style={s.fieldWrap}>
                    <label style={s.label}>الطول (سم)</label>
                    <input style={s.inp} name="height" type="number" placeholder="178" />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
                  <button type="button" onClick={() => setIsAddOpen(false)} style={{ flex: 1, padding: '10px', borderRadius: 'var(--r-xs)', background: 'transparent', border: '1px solid var(--border2)', color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'var(--font-b)', fontSize: 13, fontWeight: 700 }}>
                    إلغاء
                  </button>
                  <button type="submit" style={{ flex: 2, padding: '10px', borderRadius: 'var(--r-xs)', background: 'linear-gradient(135deg,var(--gold),var(--gold-b))', color: '#1a0f00', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-b)', fontSize: 14, fontWeight: 700 }}>
                    حفظ المصاب
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Patients;