"use client";
import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { getDB, Patient, saveDB } from '@/lib/db';
import { showSuccess } from '@/utils/toast';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Tajawal:wght@400;500;700&display=swap');
:root{--bg:#0B1426;--surface:#142442;--surface2:#1B3158;--surface3:#264174;--border:rgba(255,255,255,0.08);--border2:rgba(255,255,255,0.12);--gold:#5D8B37;--gold-b:#5D8B37;--gold-dim:rgba(93,139,55,0.15);--blue:#5D8B37;--teal:#5D8B37;--danger:#EF4444;--warning:#FBBF24;--success:#5D8B37;--info:#5D8B37;--text:#FFFFFF;--text-muted:rgba(255,255,255,0.6);--font-d:'Cairo',sans-serif;--font-b:'Tajawal',sans-serif;--r:16px;--r-sm:10px;--r-xs:7px;}
*,*::before,*::after{box-sizing:border-box;}
.ar-root{font-family:var(--font-b);color:var(--text);direction:rtl;}
@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.fu{animation:fadeUp .38s ease both;}
.d1{animation-delay:.04s}.d2{animation-delay:.09s}.d3{animation-delay:.14s}
.hl{transition:transform .18s,box-shadow .18s,border-color .18s;}
.hl:hover{transform:translateY(-2px);box-shadow:0 10px 28px rgba(0,0,0,.35);}
.rh{transition:background .12s;}
.rh:hover{background:var(--surface3)!important;}
::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-thumb{background:var(--border2);border-radius:99px}
`;

const Ic = {
  Search: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>,
  Refresh: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" /></svg>,
  Archive: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="21 8 21 21 3 21 3 8" /><rect x="1" y="3" width="22" height="5" /><line x1="10" y1="12" x2="14" y2="12" /></svg>,
};

const Archive = () => {
  const [archivedPatients, setArchivedPatients] = useState<Patient[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  // ── Original logic ──────────────────────────────────────────────────────────
  useEffect(() => {
    const db = getDB();
    setArchivedPatients(db.patients.filter((p: Patient) => p.status === 'archived'));
  }, []);

  const handleRestorePatient = (id: string) => {
    import('@/lib/db').then(({ restorePatient: restorePatientFn, getDB: getDBFn }) => {
      restorePatientFn(id);
      const db = getDBFn();
      setArchivedPatients(db.patients.filter((p: Patient) => p.status === 'archived'));
      showSuccess('تم استعادة المصاب للقائمة النشطة');
    });
  };

  const filtered = archivedPatients.filter(p => p.name.includes(searchTerm));
  // ───────────────────────────────────────────────────────────────────────────

  const avatarGradients = [
    'linear-gradient(135deg,rgba(216,210,200,.5),rgba(216,210,200,.5))',
    'linear-gradient(135deg,rgba(216,210,200,.5),rgba(226,196,106,.5))',
    'linear-gradient(135deg,rgba(248,113,113,.5),rgba(244,63,94,.5))',
  ];

  return (
    <Layout>
      <style>{CSS}</style>
      <div className="ar-root" style={{ minHeight: '100vh', background: 'var(--bg)', padding: '28px' }}>

        {/* ── Header ── */}
        <div className="fu d1" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 22, color: 'var(--text)', lineHeight: 1 }}>الأرشيف</h1>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 5, fontFamily: 'var(--font-b)' }}>
              {archivedPatients.length} مصاب مؤرشف
            </p>
          </div>
          {/* Search */}
          <div style={{ position: 'relative', width: 280 }}>
            <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: 'var(--text-muted)', pointerEvents: 'none' }}><Ic.Search /></span>
            <input
              style={{ width: '100%', height: 40, paddingRight: 38, paddingLeft: 13, background: '#1B3158', border: '1px solid rgba(11,31,58,0.18)', borderRadius: 'var(--r-xs)', color: 'var(--text)', fontFamily: 'var(--font-b)', fontSize: 13, outline: 'none' }}
              placeholder="بحث في الأرشيف..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* ── Info banner ── */}
        <div className="fu d2" style={{ background: 'rgba(216,210,200,.07)', border: '1px solid rgba(216,210,200,.18)', borderRadius: 'var(--r)', padding: '14px 18px', marginBottom: 22, display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ width: 16, height: 16, color: 'var(--gold)', flexShrink: 0 }}><Ic.Archive /></span>
          <p style={{ fontSize: 13, color: 'var(--gold)', fontFamily: 'var(--font-b)' }}>المصابون المؤرشفون لا يظهرون في قائمة المصابون النشطين. يمكن استعادتهم في أي وقت.</p>
        </div>

        {/* ── Table ── */}
        <div className="fu d3" style={{ background: '#1B3158', border: '1px solid rgba(11,31,58,0.12)', borderRadius: 'var(--r)', overflow: 'hidden' }}>
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '70px 20px' }}>
              <span style={{ display: 'block', width: 52, height: 52, margin: '0 auto 16px', opacity: .15 }}><Ic.Archive /></span>
              <p style={{ fontSize: 15, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', fontWeight: 600 }}>
                {searchTerm ? 'لا يوجد نتائج مطابقة' : 'الأرشيف فارغ حالياً'}
              </p>
              <p style={{ fontSize: 12, color: 'var(--text-dim)', fontFamily: 'var(--font-b)', marginTop: 6 }}>
                يمكنك أرشفة المصابين من صفحة ملف المصاب
              </p>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid var(--border)' }}>
                  {['المصاب', 'الرقم التعريفي', 'الرياضة', 'تاريخ الإضافة', 'استعادة'].map((h, i) => (
                    <th key={i} style={{ padding: '12px 16px', textAlign: 'right', fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', letterSpacing: '.06em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, idx) => (
                  <tr key={p.id} className="rh" style={{ background: '#1B3158', borderBottom: '1px solid var(--border)' }}>
                    {/* Patient */}
                    <td style={{ padding: '13px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                          background: avatarGradients[idx % avatarGradients.length],
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 13, color: 'rgba(255,255,255,0.6)',
                          filter: 'grayscale(0.4)',
                        }}>{p.name?.charAt(0)}</div>
                        <div>
                          <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-muted)', fontFamily: 'var(--font-b)' }}>{p.name}</p>
                          {p.injuryType && <p style={{ fontSize: 11, color: 'var(--text-dim)', fontFamily: 'var(--font-b)' }}>{p.injuryType}</p>}
                        </div>
                      </div>
                    </td>
                    {/* ID */}
                    <td style={{ padding: '13px 16px' }}>
                      <span style={{ fontFamily: 'monospace', fontSize: 11, color: 'var(--text-dim)', background: 'rgba(255,255,255,0.05)', padding: '3px 8px', borderRadius: 5, letterSpacing: '.04em' }}>{p.id.slice(-8)}</span>
                    </td>
                    {/* Sport */}
                    <td style={{ padding: '13px 16px', fontSize: 13, color: 'var(--text-muted)', fontFamily: 'var(--font-b)' }}>{p.sport || '—'}</td>
                    {/* Date */}
                    <td style={{ padding: '13px 16px', fontSize: 12, color: 'var(--text-dim)', fontFamily: 'var(--font-b)' }}>
                      {p.createdAt ? new Date(p.createdAt).toLocaleDateString('ar-EG') : '—'}
                    </td>
                    {/* Restore */}
                    <td style={{ padding: '13px 16px' }}>
                      <button
                        onClick={() => handleRestorePatient(p.id)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 6,
                          padding: '6px 14px', borderRadius: 'var(--r-xs)',
                          background: 'rgba(52,211,153,.1)', border: '1px solid rgba(52,211,153,.22)',
                          color: 'var(--success)', cursor: 'pointer',
                          fontFamily: 'var(--font-b)', fontSize: 12, fontWeight: 700,
                          transition: 'all .15s',
                        }}
                        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(52,211,153,.22)'; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(52,211,153,.1)'; }}
                      >
                        <span style={{ width: 13, height: 13 }}><Ic.Refresh /></span>
                        استعادة النشاط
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

export default Archive;
