"use client";
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Layout from '@/components/Layout';
import { getPatientById, getPatientSessions, RehabSession, Patient, deleteSession, getEgyptDate } from '@/lib/db';
import { showSuccess, showError } from '@/utils/toast';
import { deleteSessionFromSupabase } from '@/lib/supabase-client';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Tajawal:wght@400;500;700&display=swap');
:root{--bg:#0B1426;--surface:#142442;--surface2:#1B3158;--surface3:#264174;--border:rgba(255,255,255,0.08);--border2:rgba(255,255,255,0.12);--gold:#5D8B37;--gold-b:#5D8B37;--gold-dim:rgba(93,139,55,0.15);--blue:#5D8B37;--teal:#5D8B37;--danger:#EF4444;--warning:#FBBF24;--success:#5D8B37;--info:#5D8B37;--text:#FFFFFF;--text-muted:rgba(255,255,255,0.6);--font-d:'Cairo',sans-serif;--font-b:'Tajawal',sans-serif;--r:16px;--r-sm:10px;--r-xs:7px;}
*,*::before,*::after{box-sizing:border-box;}
.psl-root{font-family:var(--font-b);color:var(--text);direction:rtl;}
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
  Calendar: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>,
  Activity: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>,
  Trash: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" /></svg>,
  Check: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="20 6 9 17 4 12" /></svg>,
  X: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
  FileText: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>,
  DollarSign: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>,
  Clock: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>,
};

const PatientSessionsLog = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [sessions, setSessions] = useState<RehabSession[]>([]);
  const [filterType, setFilterType] = useState<'all' | 'attended' | 'missed' | 'package'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (id) {
      const p = getPatientById(id);
      if (p) {
        setPatient(p);
        const patientSessions = getPatientSessions(id);
        setSessions(patientSessions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      } else {
        showError('المريض غير موجود');
        navigate('/patients');
      }
    }
  }, [id, navigate]);

  const handleDeleteSession = async (sessionId: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذه الجلسة؟')) {
      try {
        await deleteSessionFromSupabase(sessionId);
        deleteSession(sessionId);
        setSessions(sessions.filter(s => s.id !== sessionId));
        showSuccess('تم حذف الجلسة بنجاح');
      } catch (error) {
        console.error('Error deleting session:', error);
        showError('حدث خطأ أثناء الحذف');
      }
    }
  };

  const filteredSessions = sessions.filter(s => {
    const matchesFilter = 
      filterType === 'all' ||
      (filterType === 'attended' && s.attended === true) ||
      (filterType === 'missed' && s.attended === false) ||
      (filterType === 'package' && s.isPackageSession === true);
    
    const matchesSearch = 
      s.exercise?.includes(searchTerm) ||
      s.notes?.includes(searchTerm) ||
      s.patientName?.includes(searchTerm);
    
    return matchesFilter && matchesSearch;
  });

  const stats = {
    total: sessions.length,
    attended: sessions.filter(s => s.attended === true).length,
    missed: sessions.filter(s => s.attended === false).length,
    package: sessions.filter(s => s.isPackageSession === true).length,
    totalRevenue: sessions.filter(s => !s.isPackageSession && s.price).reduce((sum, s) => sum + (s.price || 0), 0),
  };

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

  return (
    <Layout>
      <style>{CSS}</style>
      <div className="psl-root" style={{ minHeight: '100vh', background: 'var(--bg)', padding: '28px' }}>

        {/* Header */}
        <div className="fu d1" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button
              onClick={() => navigate(`/patient/${id}`)}
              style={{ width: 36, height: 36, borderRadius: 'var(--r-xs)', background: '#1B3158', border: '1px solid rgba(11,31,58,0.18)', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <span style={{ width: 16, height: 16 }}><Ic.Back /></span>
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 48, height: 48, borderRadius: 13,
                background: 'linear-gradient(135deg,#d8d2c8,#d8d2c8)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 18, color: '#fff',
                boxShadow: '0 4px 14px rgba(216,210,200,.3)',
              }}>
                {patient.name?.charAt(0)}
              </div>
              <div>
                <h1 style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 20, color: 'var(--text)', lineHeight: 1 }}>{patient.name}</h1>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, fontFamily: 'var(--font-b)' }}>
                  {patient.injuryType || 'بدون إصابة'} • {patient.sport || 'بدون رياضة'}
                </p>
              </div>
            </div>
          </div>
          <Link
            to={`/patient/${id}`}
            style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 16px', borderRadius: 'var(--r-xs)', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(11,31,58,0.18)', color: 'var(--text)', cursor: 'pointer', fontFamily: 'var(--font-b)', fontSize: 13, fontWeight: 700, textDecoration: 'none', transition: 'all .15s' }}
          >
            <span style={{ width: 15, height: 15 }}><Ic.User /></span>
            ملف المريض
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="fu d2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 16, marginBottom: 24 }}>
          {[
            { label: 'إجمالي الجلسات', val: stats.total, color: 'var(--blue)', icon: Ic.Activity },
            { label: 'حضر', val: stats.attended, color: 'var(--success)', icon: Ic.Check },
            { label: 'لم يحضر', val: stats.missed, color: 'var(--danger)', icon: Ic.X },
            { label: 'جلسات الباقة', val: stats.package, color: 'var(--gold)', icon: Ic.FileText },
            { label: 'الإيرادات', val: `${stats.totalRevenue} ج.م`, color: 'var(--teal)', icon: Ic.DollarSign },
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

        {/* Filters */}
        <div className="fu d3" style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 320 }}>
            <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: 'var(--text-muted)', pointerEvents: 'none' }}><Ic.Activity /></span>
            <input
              style={{ width: '100%', height: 40, paddingRight: 38, paddingLeft: 13, background: '#1B3158', border: '1px solid rgba(11,31,58,0.18)', borderRadius: 'var(--r-xs)', color: 'var(--text)', fontFamily: 'var(--font-b)', fontSize: 13, outline: 'none' }}
              placeholder="بحث في التمارين أو الملاحظات..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', gap: 4, background: '#1B3158', padding: 3, borderRadius: 'var(--r-xs)', border: '1px solid rgba(11,31,58,0.12)' }}>
            {[
              { id: 'all', label: 'الكل' },
              { id: 'attended', label: 'حضر ✓' },
              { id: 'missed', label: 'لم يحضر ✗' },
              { id: 'package', label: 'باقة 📋' },
            ].map(btn => (
              <button
                key={btn.id}
                onClick={() => setFilterType(btn.id as any)}
                style={{
                  padding: '6px 14px', borderRadius: 6, border: 'none', cursor: 'pointer',
                  fontFamily: 'var(--font-b)', fontSize: 12, fontWeight: 700,
                  background: filterType === btn.id ? 'var(--gold)' : 'transparent',
                  color: filterType === btn.id ? '#1a0f00' : 'var(--text-muted)',
                  transition: 'all .16s',
                }}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sessions Table */}
        <div className="fu d4" style={{ background: '#1B3158', border: '1px solid rgba(11,31,58,0.12)', borderRadius: 'var(--r)', overflow: 'hidden' }}>
          {filteredSessions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
              <span style={{ display: 'block', width: 44, height: 44, margin: '0 auto 14px', opacity: .2 }}><Ic.Activity /></span>
              <p style={{ fontSize: 14, fontFamily: 'var(--font-b)' }}>لا توجد جلسات مطابقة</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid var(--border)' }}>
                    {[
                      { key: 'date', label: 'التاريخ' },
                      { key: 'exercise', label: 'التمرين' },
                      { key: 'details', label: 'التفاصيل' },
                      { key: 'pain', label: 'الألم' },
                      { key: 'notes', label: 'الملاحظات' },
                      { key: 'price', label: 'السعر' },
                      { key: 'status', label: 'الحالة' },
                      { key: 'actions', label: '' },
                    ].map((h, i) => (
                      <th
                        key={i}
                        style={{
                          padding: '14px 16px',
                          textAlign: 'right',
                          fontSize: 10,
                          fontWeight: 700,
                          color: 'var(--text-muted)',
                          fontFamily: 'var(--font-b)',
                          letterSpacing: '.06em',
                          textTransform: 'uppercase',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {h.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredSessions.map((s, idx) => {
                    const intensityColor = s.intensity >= 8 ? 'var(--danger)' : s.intensity >= 5 ? 'var(--warning)' : 'var(--success)';
                    const painColor = (s.painLevel || 0) >= 7 ? 'var(--danger)' : (s.painLevel || 0) >= 4 ? 'var(--warning)' : 'var(--success)';
                    
                    return (
                      <tr
                        key={s.id}
                        className="hl"
                        style={{
                          background: '#1B3158',
                          borderBottom: '1px solid var(--border)',
                          transition: 'background .15s',
                        }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface2)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'var(--surface)')}
                      >
                        <td style={{ padding: '14px 16px', fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ width: 14, height: 14, color: 'var(--text-muted)' }}><Ic.Calendar /></span>
                            <div>
                              <div style={{ fontWeight: 700, color: 'var(--text)' }}>{new Date(s.date).toLocaleDateString('ar-EG')}</div>
                              {s.time && (
                                <div style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                                  <span style={{ width: 10, height: 10 }}><Ic.Clock /></span>
                                  {s.time}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-b)' }}>
                            {s.exercise || 'جلسة علاجية'}
                          </div>
                          {s.type && (
                            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                              {s.type}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            {s.sets > 0 && (
                              <span style={{ padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700, background: 'rgba(216,210,200,0.1)', color: 'var(--blue)', fontFamily: 'var(--font-b)' }}>
                                {s.sets} مجموعات
                              </span>
                            )}
                            {s.reps > 0 && (
                              <span style={{ padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700, background: 'rgba(216,210,200,0.1)', color: 'var(--teal)', fontFamily: 'var(--font-b)' }}>
                                {s.reps} تكرار
                              </span>
                            )}
                            {s.intensity > 0 && (
                              <span style={{ padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700, background: `${intensityColor}18`, color: intensityColor, fontFamily: 'var(--font-b)', border: `1px solid ${intensityColor}30` }}>
                                شدة {s.intensity}/10
                              </span>
                            )}
                            {s.duration && (
                              <span style={{ padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700, background: 'rgba(139,92,246,0.1)', color: '#A78BFA', fontFamily: 'var(--font-b)' }}>
                                {s.duration} دقيقة
                              </span>
                            )}
                          </div>
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          {s.painLevel !== undefined && s.painLevel > 0 ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <div style={{ flex: 1, width: 60, height: 6, background: 'rgba(255,255,255,0.05)', borderRadius: 99, overflow: 'hidden' }}>
                                <div style={{ width: `${(s.painLevel / 10) * 100}%`, height: '100%', background: painColor, transition: 'width .3s' }} />
                              </div>
                              <span style={{ fontSize: 12, fontWeight: 700, color: painColor, fontFamily: 'var(--font-d)' }}>
                                {s.painLevel}/10
                              </span>
                            </div>
                          ) : (
                            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>—</span>
                          )}
                          {s.painBefore !== undefined && s.painAfter !== undefined && (
                            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4, fontFamily: 'var(--font-b)' }}>
                              قبل: <span style={{ color: 'var(--danger)' }}>{s.painBefore}</span> → بعد: <span style={{ color: 'var(--success)' }}>{s.painAfter}</span>
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '14px 16px', fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', maxWidth: '200px' }}>
                          <div style={{ 
                            overflow: 'hidden', 
                            textOverflow: 'ellipsis', 
                            whiteSpace: 'nowrap',
                            cursor: 'pointer',
                            position: 'relative'
                          }} title={s.notes || 'لا توجد ملاحظات'}>
                            {s.notes || <span style={{ color: 'var(--text-dim)' }}>لا توجد ملاحظات</span>}
                          </div>
                        </td>
                        <td style={{ padding: '14px 16px', fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 13, whiteSpace: 'nowrap' }}>
                          {s.isPackageSession ? (
                            <span style={{ padding: '4px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700, background: 'var(--gold-dim)', color: 'var(--gold)', fontFamily: 'var(--font-b)' }}>
                              باقة ✓
                            </span>
                          ) : s.price ? (
                            <span style={{ color: 'var(--success)' }}>{s.price} ج.م</span>
                          ) : (
                            <span style={{ color: 'var(--text-muted)' }}>—</span>
                          )}
                          {s.isPaid && (
                            <div style={{ fontSize: 10, color: 'var(--success)', marginTop: 4, fontFamily: 'var(--font-b)' }}>مدفوع ✓</div>
                          )}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            {s.attended === true ? (
                              <span style={{ padding: '4px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700, background: 'rgba(52,211,153,0.15)', color: 'var(--success)', fontFamily: 'var(--font-b)' }}>
                                حضر
                              </span>
                            ) : s.attended === false ? (
                              <span style={{ padding: '4px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700, background: 'rgba(248,113,113,0.15)', color: 'var(--danger)', fontFamily: 'var(--font-b)' }}>
                                غائب
                              </span>
                            ) : (
                              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-b)' }}>—</span>
                            )}
                          </div>
                        </td>
                        <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                          <button
                            onClick={() => handleDeleteSession(s.id)}
                            style={{
                              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                              width: 32, height: 32, borderRadius: 'var(--r-xs)',
                              background: 'rgba(248,113,113,.1)', border: '1px solid rgba(248,113,113,.22)',
                              color: 'var(--danger)', cursor: 'pointer', transition: 'all .15s',
                            }}
                            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--danger)'; (e.currentTarget as HTMLElement).style.color = '#fff'; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(248,113,113,.1)'; (e.currentTarget as HTMLElement).style.color = 'var(--danger)'; }}
                            title="حذف الجلسة"
                          >
                            <span style={{ width: 14, height: 14 }}><Ic.Trash /></span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Summary Section */}
        {sessions.length > 0 && (
          <div className="fu d5" style={{ marginTop: 24, background: '#1B3158', border: '1px solid rgba(11,31,58,0.12)', borderRadius: 'var(--r)', padding: 20 }}>
            <h3 style={{ fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 14, color: 'var(--text)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 16, height: 16, color: 'var(--gold)' }}><Ic.FileText /></span>
              ملخص الجلسات
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
              <div style={{ padding: 14, background: 'rgba(255,255,255,0.05)', borderRadius: 10, border: '1px solid rgba(11,31,58,0.18)' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, fontFamily: 'var(--font-b)' }}>معدل الحضور</div>
                <div style={{ fontSize: 18, fontWeight: 900, color: stats.attended / stats.total >= 0.8 ? 'var(--success)' : stats.attended / stats.total >= 0.5 ? 'var(--warning)' : 'var(--danger)', fontFamily: 'var(--font-d)' }}>
                  {((stats.attended / stats.total) * 100).toFixed(1)}%
                </div>
              </div>
              <div style={{ padding: 14, background: 'rgba(255,255,255,0.05)', borderRadius: 10, border: '1px solid rgba(11,31,58,0.18)' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, fontFamily: 'var(--font-b)' }}>متوسط الشدة</div>
                <div style={{ fontSize: 18, fontWeight: 900, color: 'var(--blue)', fontFamily: 'var(--font-d)' }}>
                  {sessions.length ? (sessions.reduce((a, s) => a + (s.intensity || 0), 0) / sessions.length).toFixed(1) : '0'}/10
                </div>
              </div>
              <div style={{ padding: 14, background: 'rgba(255,255,255,0.05)', borderRadius: 10, border: '1px solid rgba(11,31,58,0.18)' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, fontFamily: 'var(--font-b)' }}>متوسط الألم</div>
                <div style={{ fontSize: 18, fontWeight: 900, color: sessions.some(s => (s.painLevel || 0) >= 7) ? 'var(--danger)' : 'var(--teal)', fontFamily: 'var(--font-d)' }}>
                  {sessions.filter(s => s.painLevel).length ? (sessions.filter(s => s.painLevel).reduce((a, s) => a + (s.painLevel || 0), 0) / sessions.filter(s => s.painLevel).length).toFixed(1) : '0'}/10
                </div>
              </div>
              <div style={{ padding: 14, background: 'rgba(255,255,255,0.05)', borderRadius: 10, border: '1px solid rgba(11,31,58,0.18)' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, fontFamily: 'var(--font-b)' }}>آخر جلسة</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-b)' }}>
                  {new Date(sessions[0].date).toLocaleDateString('ar-EG')}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default PatientSessionsLog;
