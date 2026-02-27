"use client";
import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { getDB, RehabSession, Patient, deleteSession } from '@/lib/db';
import { Link } from 'react-router-dom';
import { showSuccess, showError } from '@/utils/toast';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Tajawal:wght@400;500;700&display=swap');
:root{--bg:#0B1426;--surface:#142442;--surface2:#1B3158;--surface3:#264174;--border:rgba(255,255,255,0.08);--border2:rgba(255,255,255,0.12);--gold:#5D8B37;--gold-b:#5D8B37;--gold-dim:rgba(93,139,55,0.15);--blue:#5D8B37;--teal:#5D8B37;--danger:#EF4444;--warning:#FBBF24;--success:#5D8B37;--info:#5D8B37;--text:#FFFFFF;--text-muted:rgba(255,255,255,0.6);--font-d:'Cairo',sans-serif;--font-b:'Tajawal',sans-serif;--r:16px;--r-sm:10px;--r-xs:7px;}
*,*::before,*::after{box-sizing:border-box;}
.rh-root{font-family:var(--font-b);color:var(--text);direction:rtl;}
@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
.fu{animation:fadeUp .38s ease both;} .fi{animation:fadeIn .3s ease both;}
.d1{animation-delay:.04s}.d2{animation-delay:.09s}.d3{animation-delay:.14s}.d4{animation-delay:.19s}
.hl{transition:transform .18s,box-shadow .18s,border-color .18s;}
.hl:hover{transform:translateY(-2px);box-shadow:0 10px 28px rgba(0,0,0,.35);border-color:var(--border2)!important;}
.rh{transition:background .12s,border-color .12s;}
.rh:hover{background:var(--surface3)!important;}
::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-thumb{background:var(--border2);border-radius:99px}
`;

const Ic = {
  Search: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>,
  Plus: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>,
  Trash: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" /></svg>,
  X: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
  User: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>,
  Activity: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>,
  FileText: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>,
};

const Rehab = () => {
  const [sessions, setSessions] = useState<(RehabSession & { patientName: string })[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const inp: React.CSSProperties = {
    width: '100%',
    padding: '10px 12px',
    borderRadius: 'var(--r-sm)',
    border: '1px solid rgba(11,31,58,0.12)',
    color: 'var(--text)',
    fontFamily: 'var(--font-b)',
    fontSize: 13,
    outline: 'none',
    transition: 'border-color .12s',
  };

  const loadData = () => {
    const db = getDB();
    const allSessions = db.sessions.map((s: RehabSession) => {
      const patient = db.patients.find((p: Patient) => p.id === s.patientId);
      return { ...s, patientName: patient?.name || 'مصـاب غير معروف' };
    });
    setSessions(allSessions.reverse());
  };

  useEffect(() => { loadData(); }, []);

  const handleDeleteSession = async (sessionId: string, patientName: string) => {
    if (window.confirm(`هل أنت متأكد من حذف جلسة ${patientName}؟`)) {
      await deleteSession(sessionId);
      loadData();
      showSuccess('تم حذف الجلسة بنجاح');
    }
  };

  const filteredSessions = sessions.filter(s =>
    s.patientName.includes(searchTerm) || 
    s.exercise.includes(searchTerm) ||
    s.notes?.includes(searchTerm) ||
    s.patientId.includes(searchTerm)
  );
  // ───────────────────────────────────────────────────────────────────────────

  return (
    <Layout>
      <style>{CSS}</style>
      <div className="rh-root" style={{ minHeight: '100vh', background: 'var(--bg)', padding: '28px' }}>

        {/* ── Header ── */}
        <div className="fu d1" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 22, color: 'var(--text)', lineHeight: 1 }}>سجل الجلسات</h1>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 5, fontFamily: 'var(--font-b)' }}>{filteredSessions.length} جلسة مسجلة</p>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', width: 320 }}>
              <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: 'var(--text-muted)', pointerEvents: 'none' }}><Ic.Search /></span>
              <input
                style={{ ...inp, background: '#1B3158', paddingRight: 38 }}
                placeholder="بحث بالاسم، التمرين، الملاحظات، أو ID..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  style={{
                    position: 'absolute',
                    left: 8,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: '#D1D5DB',
                    border: 'none',
                    borderRadius: '50%',
                    width: 20,
                    height: 20,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: 'var(--text-muted)',
                    fontSize: 12
                  }}
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ── Stats bar ── */}
        <div className="fu d2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: 14, marginBottom: 24 }}>
          {[
            { label: 'إجمالي الجلسات', val: sessions.length, color: 'var(--blue)' },
            { label: 'نتائج البحث', val: filteredSessions.length, color: 'var(--gold)' },
          ].map((st, i) => (
            <div key={i} className="hl" style={{ background: '#1B3158', border: '1px solid rgba(11,31,58,0.12)', borderRadius: 'var(--r)', padding: '16px 18px' }}>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', marginBottom: 6 }}>{st.label}</p>
              <p style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 22, color: st.color }}>{st.val}</p>
            </div>
          ))}
        </div>

        {/* ── Sessions table ── */}
        <div className="fu d3" style={{ background: '#1B3158', border: '1px solid rgba(11,31,58,0.12)', borderRadius: 'var(--r)', overflow: 'hidden' }}>
          {filteredSessions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
              <span style={{ display: 'block', width: 44, height: 44, margin: '0 auto 14px', opacity: .2 }}><Ic.Activity /></span>
              <p style={{ fontSize: 14, fontFamily: 'var(--font-b)' }}>لا توجد جلسات مسجلة حالياً</p>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid var(--border)' }}>
                  {['التاريخ', 'المصاب', 'التمرين', 'الباقة', 'سعر الجلسة', 'التعليق', ''].map((h, i) => (
                    <th key={i} style={{ padding: '12px 14px', textAlign: 'right', fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', letterSpacing: '.06em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredSessions.map(s => (
                  <tr key={s.id} className="rh" style={{ background: '#1B3158', borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px 14px', fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', whiteSpace: 'nowrap' }}>
                      {new Date(s.date).toLocaleDateString('ar-EG')}
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <Link to={`/patient/${s.patientId}`} style={{ display: 'flex', alignItems: 'center', gap: 7, color: 'var(--blue)', textDecoration: 'none', fontFamily: 'var(--font-b)', fontSize: 13, fontWeight: 700 }}>
                        <span style={{ width: 13, height: 13 }}><Ic.User /></span>
                        {s.patientName}
                      </Link>
                      <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                        <Link
                          to={`/patient/${s.patientId}/sessions`}
                          style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--teal)', textDecoration: 'none', fontFamily: 'var(--font-b)', fontWeight: 600 }}
                          title="عرض سجل الجلسات الكامل"
                        >
                          <span style={{ width: 12, height: 12 }}><Ic.FileText /></span>
                          الجلسات
                        </Link>
                        <span style={{ color: 'var(--border2)' }}>|</span>
                        <Link
                          to={`/patient/${s.patientId}/profile`}
                          style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--gold)', textDecoration: 'none', fontFamily: 'var(--font-b)', fontWeight: 600 }}
                          title="عرض الملف الشخصي"
                        >
                          <span style={{ width: 12, height: 12 }}><Ic.User /></span>
                          البروفايل
                        </Link>
                      </div>
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: 'var(--text)', fontFamily: 'var(--font-b)', fontWeight: 600 }}>{s.exercise}</td>
                    <td style={{ padding: '12px 14px' }}>
                      {s.isPackageSession ? (
                        <span style={{ padding: '3px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700, background: 'var(--gold-dim)', color: 'var(--gold)', fontFamily: 'var(--font-b)' }}>باقة ✓</span>
                      ) : (
                        <span style={{ fontSize: 11, color: 'var(--text-dim)', fontFamily: 'var(--font-b)' }}>—</span>
                      )}
                    </td>
                    <td style={{ padding: '12px 14px', fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 13, color: s.price && !s.isPackageSession ? 'var(--success)' : 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {s.price ? `${s.price} ج.م` : '—'}
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={s.notes}>
                      {s.notes || '—'}
                    </td>
                    <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                      <button
                        onClick={() => handleDeleteSession(s.id, s.patientName)}
                        style={{
                          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                          width: 28, height: 28, borderRadius: 'var(--r-xs)',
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
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Rehab;
