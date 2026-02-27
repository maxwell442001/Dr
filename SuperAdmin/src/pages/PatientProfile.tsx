"use client";
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Layout from '@/components/Layout';
import { getPatientById, getPatientSessions, RehabSession, Patient, getEgyptDate } from '@/lib/db';
import { showSuccess } from '@/utils/toast';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Tajawal:wght@400;500;700&display=swap');
:root{--bg:#0B1426;--surface:#142442;--surface2:#1B3158;--surface3:#264174;--border:rgba(255,255,255,0.08);--border2:rgba(255,255,255,0.12);--gold:#5D8B37;--gold-b:#5D8B37;--gold-dim:rgba(93,139,55,0.15);--blue:#5D8B37;--teal:#5D8B37;--danger:#EF4444;--warning:#FBBF24;--success:#5D8B37;--info:#5D8B37;--text:#FFFFFF;--text-muted:rgba(255,255,255,0.6);--font-d:'Cairo',sans-serif;--font-b:'Tajawal',sans-serif;--r:16px;--r-sm:10px;--r-xs:7px;}
*,*::before,*::after{box-sizing:border-box;}
.pp-root{font-family:var(--font-b);color:var(--text);direction:rtl;}
@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
.fu{animation:fadeUp .38s ease both;} .fi{animation:fadeIn .3s ease both;}
.hl{transition:transform .18s,box-shadow .18s,border-color .18s;}
.hl:hover{transform:translateY(-2px);box-shadow:0 10px 28px rgba(0,0,0,.35);border-color:var(--border2)!important;}
::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-thumb{background:var(--border2);border-radius:99px}
`;

const Ic = {
  Back: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="9 18 15 12 9 6" /></svg>,
  User: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>,
  Phone: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>,
  MapPin: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>,
  Activity: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>,
  FileText: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>,
  Calendar: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>,
  TrendingUp: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></svg>,
};

const PatientProfile = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [sessions, setSessions] = useState<RehabSession[]>([]);

  useEffect(() => {
    if (id) {
      const p = getPatientById(id);
      if (p) {
        setPatient(p);
        const patientSessions = getPatientSessions(id);
        setSessions(patientSessions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      } else {
        showSuccess('المريض غير موجود');
        navigate('/patients');
      }
    }
  }, [id, navigate]);

  if (!patient) {
    return (
      <Layout>
        <style>{CSS}</style>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', color: 'var(--text-muted)', fontFamily: 'var(--font-b)' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 40, height: 40, border: '3px solid var(--gold)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
            <p>جاري التحميل...</p>
          </div>
        </div>
      </Layout>
    );
  }

  const stats = {
    totalSessions: sessions.length,
    attendedSessions: sessions.filter(s => s.attended === true).length,
    packageBalance: patient.packageBalance || 0,
    lastSession: sessions.length > 0 ? new Date(sessions[0].date).toLocaleDateString('ar-EG') : 'لا توجد جلسات',
  };

  const avatarGradients = [
    'linear-gradient(135deg,#d8d2c8,#d8d2c8)',
    'linear-gradient(135deg,#d8d2c8,#d8d2c8)',
    'linear-gradient(135deg,#F87171,#F43F5E)',
    'linear-gradient(135deg,#d8d2c8,#34D399)',
    'linear-gradient(135deg,#818CF8,#6366F1)',
  ];

  const gradientIndex = patient.name.charCodeAt(0) % avatarGradients.length;

  return (
    <Layout>
      <style>{CSS}</style>
      <div className="pp-root" style={{ minHeight: '100vh', background: 'var(--bg)', padding: '28px' }}>

        {/* Header */}
        <div className="fu d1" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button
              onClick={() => navigate('/patients')}
              style={{ width: 36, height: 36, borderRadius: 'var(--r-xs)', background: '#1B3158', border: '1px solid rgba(11,31,58,0.18)', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <span style={{ width: 16, height: 16 }}><Ic.Back /></span>
            </button>
            <div>
              <h1 style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 20, color: 'var(--text)' }}>الملف الشخصي</h1>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, fontFamily: 'var(--font-b)' }}>{patient.name}</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link
              to={`/patient/${id}`}
              style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 16px', borderRadius: 'var(--r-xs)', background: 'rgba(216,210,200,0.15)', border: '1px solid rgba(216,210,200,0.3)', color: 'var(--blue)', cursor: 'pointer', fontFamily: 'var(--font-b)', fontSize: 13, fontWeight: 700, textDecoration: 'none', transition: 'all .15s' }}
            >
              <span style={{ width: 15, height: 15 }}><Ic.Activity /></span>
              ملف التأهيل
            </Link>
            <Link
              to={`/patient/${id}/sessions`}
              style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 16px', borderRadius: 'var(--r-xs)', background: 'rgba(216,210,200,0.15)', border: '1px solid rgba(216,210,200,0.3)', color: 'var(--teal)', cursor: 'pointer', fontFamily: 'var(--font-b)', fontSize: 13, fontWeight: 700, textDecoration: 'none', transition: 'all .15s' }}
            >
              <span style={{ width: 15, height: 15 }}><Ic.FileText /></span>
              سجل الجلسات
            </Link>
          </div>
        </div>

        {/* Profile Card */}
        <div className="fu d2" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 24, marginBottom: 24 }}>
          {/* Personal Info Card */}
          <div style={{ background: '#1B3158', border: '1px solid rgba(11,31,58,0.12)', borderRadius: 'var(--r)', padding: 24 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 24 }}>
              <div style={{
                width: 100, height: 100, borderRadius: '50%',
                background: avatarGradients[gradientIndex],
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 40, color: '#fff',
                boxShadow: '0 8px 24px rgba(0,0,0,.3)',
                marginBottom: 16
              }}>
                {patient.name?.charAt(0)}
              </div>
              <h2 style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 22, color: 'var(--text)', margin: 0 }}>{patient.name}</h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4, fontFamily: 'var(--font-b)' }}>
                {patient.injuryType || 'بدون إصابة'}
              </p>
              {patient.notes && (
                <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(255,255,255,0.05)', borderRadius: 8, border: '1px solid rgba(11,31,58,0.18)' }}>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0, fontFamily: 'var(--font-b)' }}>ملاحظة:</p>
                  <p style={{ fontSize: 12, color: 'var(--text)', margin: '4px 0 0', fontFamily: 'var(--font-b)' }}>{patient.notes}</p>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {patient.phone && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: 'rgba(255,255,255,0.05)', borderRadius: 8 }}>
                  <span style={{ width: 16, height: 16, color: 'var(--teal)' }}><Ic.Phone /></span>
                  <div>
                    <p style={{ fontSize: 10, color: 'var(--text-muted)', margin: 0, fontFamily: 'var(--font-b)' }}>الهاتف</p>
                    <p style={{ fontSize: 13, color: 'var(--text)', margin: 0, fontFamily: 'var(--font-d)', direction: 'ltr', textAlign: 'right' }}>{patient.phone}</p>
                  </div>
                </div>
              )}
              {(patient.country || patient.city) && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: 'rgba(255,255,255,0.05)', borderRadius: 8 }}>
                  <span style={{ width: 16, height: 16, color: 'var(--blue)' }}><Ic.MapPin /></span>
                  <div>
                    <p style={{ fontSize: 10, color: 'var(--text-muted)', margin: 0, fontFamily: 'var(--font-b)' }}>العنوان</p>
                    <p style={{ fontSize: 13, color: 'var(--text)', margin: 0, fontFamily: 'var(--font-b)' }}>
                      {patient.country}{patient.city ? ` - ${patient.city}` : ''}
                    </p>
                  </div>
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: 'rgba(255,255,255,0.05)', borderRadius: 8 }}>
                <span style={{ width: 16, height: 16, color: 'var(--gold)' }}><Ic.Calendar /></span>
                <div>
                  <p style={{ fontSize: 10, color: 'var(--text-muted)', margin: 0, fontFamily: 'var(--font-b)' }}>تاريخ الإضافة</p>
                  <p style={{ fontSize: 13, color: 'var(--text)', margin: 0, fontFamily: 'var(--font-b)' }}>
                    {new Date(patient.createdAt).toLocaleDateString('ar-EG')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Stats & Quick Actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
              {[
                { label: 'إجمالي الجلسات', val: stats.totalSessions, color: 'var(--blue)', icon: Ic.Activity },
                { label: 'الجلسات المحضورَة', val: stats.attendedSessions, color: 'var(--success)', icon: Ic.TrendingUp },
                { label: 'رصيد الباقة', val: stats.packageBalance, color: 'var(--gold)', icon: Ic.FileText },
                { label: 'آخر جلسة', val: stats.lastSession, color: 'var(--teal)', icon: Ic.Calendar },
              ].map((st, i) => (
                <div key={i} className="hl" style={{ padding: 18, background: '#1B3158', border: '1px solid rgba(11,31,58,0.12)', borderRadius: 'var(--r)', display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 10, background: `${st.color}15`, border: `1px solid ${st.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: st.color }}>
                    <span style={{ width: 20, height: 20 }}><st.icon /></span>
                  </div>
                  <div>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', marginBottom: 4 }}>{st.label}</p>
                    <p style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 20, color: st.color }}>{st.val}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Info */}
            <div style={{ background: '#1B3158', border: '1px solid rgba(11,31,58,0.12)', borderRadius: 'var(--r)', padding: 20 }}>
              <h3 style={{ fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 14, color: 'var(--text)', marginBottom: 16 }}>معلومات إضافية</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
                {[
                  { label: 'العمر', val: `${patient.age || '-'} سنة` },
                  { label: 'الوزن', val: `${patient.weight || '-'} كجم` },
                  { label: 'الطول', val: `${patient.height || '-'} سم` },
                  { label: 'الرياضة', val: patient.sport || '-' },
                  { label: 'المركز', val: patient.position || '-' },
                  { label: 'الفئة', val: patient.category ? { rehab: 'تأهيل', performance: 'تحسين أداء', recovery: 'استشفاف', club: 'النادي' }[patient.category] : '-' },
                ].map((info, i) => (
                  <div key={i} style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.05)', borderRadius: 8 }}>
                    <p style={{ fontSize: 10, color: 'var(--text-muted)', margin: 0, fontFamily: 'var(--font-b)' }}>{info.label}</p>
                    <p style={{ fontSize: 13, color: 'var(--text)', margin: '4px 0 0', fontFamily: 'var(--font-d)', fontWeight: 700 }}>{info.val}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Treatment Info */}
            {patient.treatmentType && patient.treatmentValue && (
              <div style={{ background: '#1B3158', border: '1px solid rgba(11,31,58,0.12)', borderRadius: 'var(--r)', padding: 20 }}>
                <h3 style={{ fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 14, color: 'var(--text)', marginBottom: 16 }}>خطة العلاج</h3>
                <div style={{ display: 'flex', gap: 16 }}>
                  <div style={{ flex: 1, padding: '12px 16px', background: 'rgba(255,255,255,0.05)', borderRadius: 8 }}>
                    <p style={{ fontSize: 10, color: 'var(--text-muted)', margin: 0, fontFamily: 'var(--font-b)' }}>نظام المتابعة</p>
                    <p style={{ fontSize: 14, color: 'var(--text)', margin: '4px 0 0', fontFamily: 'var(--font-d)', fontWeight: 700 }}>
                      {patient.treatmentType === 'sessions' ? 'عدد جلسات' : 'مدة زمنية'}
                    </p>
                  </div>
                  <div style={{ flex: 1, padding: '12px 16px', background: 'rgba(255,255,255,0.05)', borderRadius: 8 }}>
                    <p style={{ fontSize: 10, color: 'var(--text-muted)', margin: 0, fontFamily: 'var(--font-b)' }}>القيمة</p>
                    <p style={{ fontSize: 14, color: 'var(--text)', margin: '4px 0 0', fontFamily: 'var(--font-d)', fontWeight: 700 }}>{patient.treatmentValue}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default PatientProfile;
