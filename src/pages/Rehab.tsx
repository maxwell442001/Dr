"use client";
import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { getDB, saveDB, RehabSession, Patient } from '@/lib/db';
import { Link, useNavigate } from 'react-router-dom';
import { showSuccess, showError } from '@/utils/toast';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Tajawal:wght@400;500;700&display=swap');
:root{--bg:#080C16;--surface:#0F1624;--surface2:#161F32;--surface3:#1C2640;--border:rgba(255,255,255,0.055);--border2:rgba(255,255,255,0.10);--gold:#C8A84B;--gold-b:#E2C46A;--gold-dim:rgba(200,168,75,0.13);--blue:#4F8EF7;--teal:#2DD4BF;--danger:#F87171;--warning:#FBBF24;--success:#34D399;--text:#EEF2FF;--text-muted:#6B7A99;--font-d:'Cairo',sans-serif;--font-b:'Tajawal',sans-serif;--r:16px;--r-sm:10px;--r-xs:7px;}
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
  X: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
  User: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>,
  Activity: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>,
};

const inp = { width: '100%', height: '40px', padding: '0 13px', background: 'var(--surface3)', border: '1px solid var(--border2)', borderRadius: 'var(--r-xs)', color: 'var(--text)', fontFamily: 'var(--font-b)', fontSize: '13px', outline: 'none' } as React.CSSProperties;
const sel = { width: '100%', height: '40px', padding: '0 13px', background: 'var(--surface3)', border: '1px solid var(--border2)', borderRadius: 'var(--r-xs)', color: 'var(--text)', fontFamily: 'var(--font-b)', fontSize: '13px', outline: 'none', appearance: 'none' as any };
const lbl = { fontSize: '11px', fontWeight: 700 as any, color: 'var(--text-muted)', marginBottom: '6px', display: 'block', fontFamily: 'var(--font-b)', letterSpacing: '.04em', textTransform: 'uppercase' as any };
const fld = { display: 'flex', flexDirection: 'column' as any };

const Rehab = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<(RehabSession & { patientName: string })[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [painLevel, setPainLevel] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  // ── Original logic ──────────────────────────────────────────────────────────
  const loadData = () => {
    const db = getDB();
    const activePatients = db.patients.filter((p: Patient) => p.status === 'active');
    setPatients(activePatients);
    const allSessions = db.sessions.map((s: RehabSession) => {
      const patient = db.patients.find((p: Patient) => p.id === s.patientId);
      return { ...s, patientName: patient?.name || 'مريض غير معروف' };
    });
    setSessions(allSessions.reverse());
  };

  useEffect(() => { loadData(); }, []);

  const handleAddSession = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const patientId = fd.get('patientId') as string;
    const usePackage = fd.get('usePackage') === 'on';
    const patient = patients.find(p => p.id === patientId);

    if (usePackage && (!patient || patient.packageBalance <= 0)) {
      showError('رصيد الباقة غير كافٍ لهذا المريض.');
      return;
    }

    const newSession: RehabSession = {
      id: Math.random().toString(36).substr(2, 9),
      patientId,
      date: new Date().toISOString(),
      exercise: fd.get('exercise') as string,
      reps: Number(fd.get('reps')),
      sets: Number(fd.get('sets')),
      intensity: Number(fd.get('intensity')),
      painLevel: painLevel,
      isPackageSession: usePackage,
    };

    const db = getDB();
    db.sessions.push(newSession);
    if (usePackage) {
      db.patients = db.patients.map((p: Patient) =>
        p.id === patientId ? { ...p, packageBalance: p.packageBalance - 1 } : p
      );
    }
    saveDB(db);
    loadData();
    setIsAddOpen(false);
    showSuccess('تم تسجيل الجلسة بنجاح');
    setPainLevel(0);
  };

  const filteredSessions = sessions.filter(s =>
    s.patientName.includes(searchTerm) || s.exercise.includes(searchTerm)
  );
  // ───────────────────────────────────────────────────────────────────────────

  const painColor = (lvl: number) => lvl >= 7 ? 'var(--danger)' : lvl >= 4 ? 'var(--warning)' : 'var(--success)';
  const intBg = (i: number) => i >= 8 ? 'rgba(248,113,113,.12)' : i >= 5 ? 'rgba(251,191,36,.12)' : 'rgba(52,211,153,.12)';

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
            <div style={{ position: 'relative', width: 260 }}>
              <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: 'var(--text-muted)', pointerEvents: 'none' }}><Ic.Search /></span>
              <input style={{ ...inp, background: 'var(--surface)', paddingRight: 38 }} placeholder="بحث في الجلسات أو المرضى..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            </div>
            <button
              onClick={() => setIsAddOpen(true)}
              style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 18px', borderRadius: 'var(--r-sm)', background: 'linear-gradient(135deg,var(--gold),var(--gold-b))', color: '#1a0f00', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-b)', fontSize: 13, fontWeight: 700, boxShadow: '0 4px 14px rgba(200,168,75,.28)' }}
            >
              <span style={{ width: 15, height: 15 }}><Ic.Plus /></span>
              تسجيل جلسة جديدة
            </button>
          </div>
        </div>

        {/* ── Stats bar ── */}
        <div className="fu d2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: 14, marginBottom: 24 }}>
          {[
            { label: 'إجمالي الجلسات', val: sessions.length, color: 'var(--blue)' },
            { label: 'نتائج البحث', val: filteredSessions.length, color: 'var(--gold)' },
            { label: 'متوسط الألم', val: sessions.length ? (sessions.reduce((a, s) => a + (s.painLevel || 0), 0) / sessions.length).toFixed(1) : '—', color: 'var(--danger)' },
            { label: 'متوسط الشدة', val: sessions.length ? (sessions.reduce((a, s) => a + (s.intensity || 0), 0) / sessions.length).toFixed(1) : '—', color: 'var(--teal)' },
          ].map((st, i) => (
            <div key={i} className="hl" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: '16px 18px' }}>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', marginBottom: 6 }}>{st.label}</p>
              <p style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 22, color: st.color }}>{st.val}</p>
            </div>
          ))}
        </div>

        {/* ── Sessions table ── */}
        <div className="fu d3" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--r)', overflow: 'hidden' }}>
          {filteredSessions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
              <span style={{ display: 'block', width: 44, height: 44, margin: '0 auto 14px', opacity: .2 }}><Ic.Activity /></span>
              <p style={{ fontSize: 14, fontFamily: 'var(--font-b)' }}>لا توجد جلسات مسجلة حالياً</p>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--surface2)', borderBottom: '1px solid var(--border)' }}>
                  {['التاريخ', 'المريض', 'التمرين', 'الجرعة', 'مستوى الألم', 'الشدة', 'الباقة'].map((h, i) => (
                    <th key={i} style={{ padding: '12px 14px', textAlign: 'right', fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', letterSpacing: '.06em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredSessions.map(s => (
                  <tr key={s.id} className="rh" style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px 14px', fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', whiteSpace: 'nowrap' }}>
                      {new Date(s.date).toLocaleDateString('ar-EG')}
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <Link to={`/patient/${s.patientId}`} style={{ display: 'flex', alignItems: 'center', gap: 7, color: 'var(--blue)', textDecoration: 'none', fontFamily: 'var(--font-b)', fontSize: 13, fontWeight: 700 }}>
                        <span style={{ width: 13, height: 13 }}><Ic.User /></span>
                        {s.patientName}
                      </Link>
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: 'var(--text)', fontFamily: 'var(--font-b)', fontWeight: 600 }}>{s.exercise}</td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', whiteSpace: 'nowrap' }}>{s.sets} × {s.reps}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 60, height: 5, borderRadius: 99, background: 'rgba(255,255,255,.06)', overflow: 'hidden' }}>
                          <div style={{ width: `${(s.painLevel || 0) * 10}%`, height: '100%', borderRadius: 99, background: s.painLevel >= 7 ? 'linear-gradient(90deg,#F87171,#F43F5E)' : s.painLevel >= 4 ? 'linear-gradient(90deg,#FBBF24,#F59E0B)' : 'linear-gradient(90deg,#34D399,#2DD4BF)' }} />
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 700, color: painColor(s.painLevel || 0), minWidth: 28 }}>{s.painLevel || 0}/10</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{ padding: '3px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700, background: intBg(s.intensity || 0), color: s.intensity >= 8 ? 'var(--danger)' : s.intensity >= 5 ? 'var(--warning)' : 'var(--success)', fontFamily: 'var(--font-b)' }}>
                        {s.intensity || 0}/10
                      </span>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      {s.isPackageSession ? (
                        <span style={{ padding: '3px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700, background: 'var(--gold-dim)', color: 'var(--gold)', fontFamily: 'var(--font-b)' }}>باقة ✓</span>
                      ) : (
                        <span style={{ fontSize: 11, color: 'var(--text-dim)', fontFamily: 'var(--font-b)' }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* ── Add Session Modal ── */}
        {isAddOpen && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.7)', backdropFilter: 'blur(7px)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
            onClick={e => { if (e.target === e.currentTarget) { setIsAddOpen(false); setPainLevel(0); } }}>
            <div className="fi" style={{ background: 'var(--surface)', border: '1px solid var(--border2)', borderRadius: 'var(--r)', padding: 28, width: '100%', maxWidth: 500, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 24px 60px rgba(0,0,0,.7)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
                <h2 style={{ fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 17, color: 'var(--text)' }}>تسجيل جلسة تأهيل</h2>
                <button onClick={() => { setIsAddOpen(false); setPainLevel(0); }} style={{ width: 30, height: 30, borderRadius: 7, background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ width: 14, height: 14 }}><Ic.X /></span>
                </button>
              </div>

              <form onSubmit={handleAddSession} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* Patient select */}
                <div style={fld}>
                  <label style={lbl}>اختر المريض</label>
                  <select style={sel} name="patientId" required>
                    <option value="">-- اختر مريضاً --</option>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.name} (رصيد: {p.packageBalance})</option>)}
                  </select>
                </div>

                {/* Exercise */}
                <div style={fld}>
                  <label style={lbl}>التمرين / النشاط</label>
                  <input style={inp} name="exercise" placeholder="مثال: تقوية العضلة الرباعية" required />
                </div>

                {/* Sets / Reps / Intensity */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                  <div style={fld}><label style={lbl}>المجموعات</label><input style={inp} name="sets" type="number" required /></div>
                  <div style={fld}><label style={lbl}>التكرار</label><input style={inp} name="reps" type="number" required /></div>
                  <div style={fld}><label style={lbl}>الشدة (1-10)</label><input style={inp} name="intensity" type="number" min="1" max="10" required /></div>
                </div>

                {/* Pain slider */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <label style={lbl}>مستوى الألم (VAS)</label>
                    <span style={{
                      fontSize: 16, fontFamily: 'var(--font-d)', fontWeight: 900,
                      color: painLevel >= 7 ? 'var(--danger)' : painLevel >= 4 ? 'var(--warning)' : 'var(--success)',
                      minWidth: 52, textAlign: 'center',
                      padding: '2px 10px', borderRadius: 8,
                      background: painLevel >= 7 ? 'rgba(248,113,113,.12)' : painLevel >= 4 ? 'rgba(251,191,36,.12)' : 'rgba(52,211,153,.12)',
                    }}>{painLevel}/10</span>
                  </div>
                  {/* Custom slider */}
                  <div style={{ padding: '8px 0', position: 'relative' }}>
                    <div style={{ position: 'relative', height: 6, borderRadius: 99, background: 'var(--surface3)', cursor: 'pointer' }}
                      onClick={e => {
                        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                        const pct = 1 - (e.clientX - rect.left) / rect.width;
                        setPainLevel(Math.round(Math.max(0, Math.min(10, pct * 10))));
                      }}>
                      <div style={{ width: `${painLevel * 10}%`, height: '100%', borderRadius: 99, background: painLevel >= 7 ? 'linear-gradient(90deg,#F87171,#F43F5E)' : painLevel >= 4 ? 'linear-gradient(90deg,#FBBF24,#F59E0B)' : 'linear-gradient(90deg,#34D399,#2DD4BF)', transition: 'width .1s', position: 'absolute', right: 0 }} />
                      <div style={{ position: 'absolute', right: `${painLevel * 10}%`, top: '50%', transform: 'translate(50%,-50%)', width: 18, height: 18, borderRadius: '50%', background: 'var(--gold)', border: '2px solid var(--surface)', boxShadow: '0 0 0 3px rgba(200,168,75,.3)', cursor: 'grab', transition: 'box-shadow .1s' }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                        <span key={n} onClick={() => setPainLevel(n)} style={{ fontSize: 10, color: n === painLevel ? 'var(--gold)' : 'var(--text-dim)', cursor: 'pointer', fontFamily: 'var(--font-b)', fontWeight: n === painLevel ? 700 : 400 }}>{n}</span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Package checkbox */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 'var(--r-xs)', background: 'rgba(79,142,247,.07)', border: '1px solid rgba(79,142,247,.18)' }}>
                  <input type="checkbox" name="usePackage" id="usePackage" defaultChecked style={{ width: 16, height: 16, accentColor: 'var(--gold)', cursor: 'pointer' }} />
                  <label htmlFor="usePackage" style={{ fontSize: 13, fontWeight: 700, color: 'var(--blue)', fontFamily: 'var(--font-b)', cursor: 'pointer' }}>خصم من رصيد الباقة</label>
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                  <button type="button" onClick={() => { setIsAddOpen(false); setPainLevel(0); }} style={{ flex: 1, padding: '10px', borderRadius: 'var(--r-xs)', background: 'transparent', border: '1px solid var(--border2)', color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'var(--font-b)', fontSize: 13, fontWeight: 700 }}>إلغاء</button>
                  <button type="submit" style={{ flex: 2, padding: '10px', borderRadius: 'var(--r-xs)', background: 'linear-gradient(135deg,var(--gold),var(--gold-b))', color: '#1a0f00', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-b)', fontSize: 14, fontWeight: 700 }}>حفظ الجلسة</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Link to Add Page */}
        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <button
            onClick={() => navigate('/rehab/add')}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '12px 24px', borderRadius: 10,
              background: 'linear-gradient(135deg, var(--teal), var(--success))',
              color: '#1a1a1a', border: 'none',
              fontFamily: 'var(--font-b)', fontSize: 14, fontWeight: 700,
              cursor: 'pointer', boxShadow: '0 4px 14px rgba(45,212,191,.28)'
            }}
          >
            <span style={{ width: 18, height: 18 }}><Ic.Plus /></span>
            إضافة صفحة جديدة كاملة
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default Rehab;