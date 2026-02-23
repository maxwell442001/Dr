"use client";
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import { getDB, saveDB, Patient, RehabSession, Invoice, archivePatient } from '@/lib/db';
import { showSuccess } from '@/utils/toast';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart
} from 'recharts';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Tajawal:wght@400;500;700&display=swap');
:root{--bg:#080C16;--surface:#0F1624;--surface2:#161F32;--surface3:#1C2640;--border:rgba(255,255,255,0.055);--border2:rgba(255,255,255,0.10);--gold:#C8A84B;--gold-b:#E2C46A;--gold-dim:rgba(200,168,75,0.13);--blue:#4F8EF7;--teal:#2DD4BF;--danger:#F87171;--warning:#FBBF24;--success:#34D399;--text:#EEF2FF;--text-muted:#6B7A99;--font-d:'Cairo',sans-serif;--font-b:'Tajawal',sans-serif;--r:16px;--r-sm:10px;--r-xs:7px;}
*,*::before,*::after{box-sizing:border-box;}
.pd-root{font-family:var(--font-b);color:var(--text);direction:rtl;}
@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
.fu{animation:fadeUp .38s ease both;} .fi{animation:fadeIn .3s ease both;}
.d1{animation-delay:.04s}.d2{animation-delay:.09s}.d3{animation-delay:.14s}.d4{animation-delay:.19s}.d5{animation-delay:.24s}
.hl{transition:transform .18s,box-shadow .18s,border-color .18s;}
.hl:hover{transform:translateY(-2px);box-shadow:0 10px 28px rgba(0,0,0,.35);border-color:var(--border2)!important;}
.rh{transition:background .12s,border-color .12s;}
.rh:hover{background:var(--surface3)!important;border-color:rgba(200,168,75,.15)!important;}
::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-thumb{background:var(--border2);border-radius:99px}
`;

const Ic = {
  Back: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="9 18 15 12 9 6" /></svg>,
  Archive: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="21 8 21 21 3 21 3 8" /><rect x="1" y="3" width="22" height="5" /><line x1="10" y1="12" x2="14" y2="12" /></svg>,
  Plus: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>,
  TrendUp: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></svg>,
  Activity: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>,
  User: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>,
  Finance: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><rect x="1" y="4" width="22" height="16" rx="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>,
};

const inp = { width: '100%', height: '40px', padding: '0 13px', background: 'var(--surface2)', border: '1px solid var(--border2)', borderRadius: 'var(--r-xs)', color: 'var(--text)', fontFamily: 'var(--font-b)', fontSize: '13px', outline: 'none' } as React.CSSProperties;
const lbl = { fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px', display: 'block', fontFamily: 'var(--font-b)', letterSpacing: '.04em', textTransform: 'uppercase' } as React.CSSProperties;
const fld = { display: 'flex', flexDirection: 'column' } as React.CSSProperties;

const CustomTip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--surface2)', border: '1px solid var(--border2)', borderRadius: 10, padding: '10px 14px', boxShadow: '0 8px 24px rgba(0,0,0,.5)' }}>
      <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, fontFamily: 'var(--font-b)' }}>{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ fontSize: 14, fontFamily: 'var(--font-d)', fontWeight: 700, color: p.color }}>{p.value}</p>
      ))}
    </div>
  );
};

const PatientDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [sessions, setSessions] = useState<RehabSession[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [tab, setTab] = useState<'rehab' | 'loading' | 'finance'>('rehab');

  useEffect(() => {
    const db = getDB();
    const p = db.patients.find((p: Patient) => p.id === id);
    if (p) {
      setPatient(p);
      setSessions(db.sessions.filter((s: RehabSession) => s.patientId === id));
      setInvoices(db.invoices.filter((i: Invoice) => i.patientId === id));
    }
  }, [id]);

  const handleAddSession = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const newSession: RehabSession = {
      id: Math.random().toString(36).substr(2, 9),
      patientId: id!,
      date: new Date().toISOString(),
      exercise: fd.get('exercise') as string,
      reps: Number(fd.get('reps')),
      sets: Number(fd.get('sets')),
      intensity: Number(fd.get('intensity')),
      painLevel: 0, // Default pain level
      notes: fd.get('notes') as string,
    };
    const db = getDB();
    db.sessions.push(newSession);
    saveDB(db);
    setSessions([...sessions, newSession]);
    showSuccess('تم تسجيل الجلسة بنجاح');
    (e.target as HTMLFormElement).reset();
  };

  const chartData = sessions.map((s, index) => ({
    name: `جلسة ${index + 1}`,
    intensity: s.intensity,
    volume: s.sets * s.reps,
  }));

  if (!patient) return (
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

  const tabs = [
    { id: 'rehab' as const, label: 'برنامج التأهيل', icon: Ic.Activity },
    { id: 'loading' as const, label: 'تقنين الأحمال', icon: Ic.TrendUp },
    { id: 'finance' as const, label: 'السجل المالي', icon: Ic.Finance },
  ];

  const totalPaid = invoices.filter(i => i.paid).reduce((a, c) => a + c.amount, 0);
  const totalPending = invoices.filter(i => !i.paid).reduce((a, c) => a + c.amount, 0);

  return (
    <Layout>
      <style>{CSS + `@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <div className="pd-root" style={{ minHeight: '100vh', background: 'var(--bg)', padding: '28px' }}>

        {/* ── Top header ── */}
        <div className="fu d1" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button
              onClick={() => navigate('/patients')}
              style={{ width: 36, height: 36, borderRadius: 'var(--r-xs)', background: 'var(--surface)', border: '1px solid var(--border2)', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <span style={{ width: 16, height: 16 }}><Ic.Back /></span>
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 48, height: 48, borderRadius: 13,
                background: 'linear-gradient(135deg,#4F8EF7,#2DD4BF)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 18, color: '#fff',
                boxShadow: '0 4px 14px rgba(79,142,247,.3)',
              }}>
                {patient.name?.charAt(0)}
              </div>
              <div>
                <h1 style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 20, color: 'var(--text)', lineHeight: 1 }}>{patient.name}</h1>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, fontFamily: 'var(--font-b)' }}>
                  إصابة: <span style={{ color: 'var(--danger)', fontWeight: 600 }}>{patient.injuryType || 'غير محدد'}</span>
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={() => { archivePatient(id!); navigate('/patients'); }}
            style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 16px', borderRadius: 'var(--r-xs)', background: 'rgba(248,113,113,.1)', border: '1px solid rgba(248,113,113,.22)', color: 'var(--danger)', cursor: 'pointer', fontFamily: 'var(--font-b)', fontSize: 13, fontWeight: 700, transition: 'all .15s' }}
          >
            <span style={{ width: 15, height: 15 }}><Ic.Archive /></span>
            أرشفة المريض
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 24, alignItems: 'start' }}>

          {/* ── Left: Tabs ── */}
          <div className="fu d2" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Tab switcher */}
            <div style={{ display: 'flex', gap: 4, background: 'var(--surface2)', padding: 4, borderRadius: 'var(--r-sm)', border: '1px solid var(--border)', width: 'fit-content' }}>
              {tabs.map(t => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 7,
                    padding: '8px 16px', borderRadius: 7, border: 'none', cursor: 'pointer',
                    fontFamily: 'var(--font-b)', fontSize: 13, fontWeight: 700,
                    background: tab === t.id ? 'var(--gold)' : 'transparent',
                    color: tab === t.id ? '#1a0f00' : 'var(--text-muted)',
                    transition: 'all .18s',
                  }}
                >
                  <span style={{ width: 15, height: 15 }}><t.icon /></span>
                  {t.label}
                </button>
              ))}
            </div>

            {/* ── Tab: Rehab ── */}
            {tab === 'rehab' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* Add session form */}
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: 22 }}>
                  <h3 style={{ fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 14, color: 'var(--text)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 16, height: 16, color: 'var(--gold)' }}><Ic.Plus /></span>
                    إضافة نشاط تدريبي
                  </h3>
                  <form onSubmit={handleAddSession} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={fld}>
                      <label style={lbl}>التمرين / النشاط</label>
                      <input style={inp} name="exercise" placeholder="مثال: تقوية العضلة الرباعية" required />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                      <div style={fld}><label style={lbl}>المجموعات</label><input style={inp} name="sets" type="number" required /></div>
                      <div style={fld}><label style={lbl}>التكرارات</label><input style={inp} name="reps" type="number" required /></div>
                      <div style={fld}><label style={lbl}>الشدة (1-10)</label><input style={inp} name="intensity" type="number" min="1" max="10" required /></div>
                    </div>
                    <div style={fld}>
                      <label style={lbl}>ملاحظات</label>
                      <input style={inp} name="notes" placeholder="أي ملاحظات إضافية..." />
                    </div>
                    <button type="submit" style={{ alignSelf: 'flex-start', padding: '9px 22px', borderRadius: 'var(--r-xs)', background: 'linear-gradient(135deg,var(--gold),var(--gold-b))', color: '#1a0f00', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-b)', fontSize: 13, fontWeight: 700 }}>
                      حفظ الجلسة
                    </button>
                  </form>
                </div>

                {/* Sessions list */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {sessions.slice().reverse().map((s, i) => {
                    const intColor = s.intensity >= 8 ? 'var(--danger)' : s.intensity >= 5 ? 'var(--warning)' : 'var(--success)';
                    return (
                      <div key={s.id} className="rh" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)', padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div>
                          <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-b)' }}>{s.exercise}</p>
                          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3, fontFamily: 'var(--font-b)' }}>
                            {s.sets} مجموعات × {s.reps} تكرار
                            {s.notes && <span style={{ marginRight: 8, color: 'var(--text-dim)' }}>— {s.notes}</span>}
                          </p>
                        </div>
                        <div style={{ textAlign: 'left' }}>
                          <span style={{ fontSize: 12, fontWeight: 700, color: intColor, background: `${intColor}18`, padding: '4px 10px', borderRadius: 99, fontFamily: 'var(--font-b)', border: `1px solid ${intColor}28` }}>
                            شدة {s.intensity}/10
                          </span>
                        </div>
                      </div>
                    );
                  })}
                  {sessions.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                      <span style={{ display: 'block', width: 36, height: 36, margin: '0 auto 10px', opacity: .2 }}><Ic.Activity /></span>
                      <p style={{ fontFamily: 'var(--font-b)', fontSize: 13 }}>لا توجد جلسات مسجلة بعد</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── Tab: Loading chart ── */}
            {tab === 'loading' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: 22 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                    <span style={{ width: 16, height: 16, color: 'var(--blue)' }}><Ic.TrendUp /></span>
                    <h3 style={{ fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 14, color: 'var(--text)' }}>مخطط تقدم الأحمال (Intensity Progression)</h3>
                  </div>
                  {chartData.length < 2 ? (
                    <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                      <p style={{ fontFamily: 'var(--font-b)', fontSize: 13 }}>أضف جلستين على الأقل لرؤية المخطط</p>
                    </div>
                  ) : (
                    <div style={{ height: 280 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                          <defs>
                            <linearGradient id="intGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#4F8EF7" stopOpacity={0.35} />
                              <stop offset="100%" stopColor="#4F8EF7" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#2DD4BF" stopOpacity={0.25} />
                              <stop offset="100%" stopColor="#2DD4BF" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,.04)" />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'var(--font-b)' }} />
                          <YAxis domain={[0, 10]} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} width={32} />
                          <Tooltip content={<CustomTip />} />
                          <Area type="monotone" dataKey="intensity" stroke="#4F8EF7" strokeWidth={2.5} fill="url(#intGrad)" dot={{ fill: '#4F8EF7', r: 5 }} activeDot={{ r: 7, fill: '#4F8EF7' }} name="الشدة" />
                          <Area type="monotone" dataKey="volume" stroke="#2DD4BF" strokeWidth={2} fill="url(#volGrad)" dot={false} name="الحجم" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 16, marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                    {[{ c: '#4F8EF7', l: 'الشدة' }, { c: '#2DD4BF', l: 'الحجم (م×ت)' }].map((item, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        <span style={{ width: 10, height: 10, borderRadius: '50%', background: item.c, boxShadow: `0 0 6px ${item.c}` }} />
                        <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-b)' }}>{item.l}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── Tab: Finance ── */}
            {tab === 'finance' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {/* Summary */}
                <div style={{ gridTemplateColumns: '1fr 1fr', gap: 14, display: 'grid' }}>
                  {[
                    { label: 'المدفوع', val: totalPaid, color: 'var(--success)', bg: 'rgba(52,211,153,.1)' },
                    { label: 'المعلق', val: totalPending, color: 'var(--danger)', bg: 'rgba(248,113,113,.1)' },
                  ].map((s, i) => (
                    <div key={i} className="hl" style={{ padding: '18px', background: s.bg, border: `1px solid ${s.color}25`, borderRadius: 'var(--r-sm)', textAlign: 'center' }}>
                      <p style={{ fontSize: 11, color: s.color, fontFamily: 'var(--font-b)', marginBottom: 6 }}>{s.label}</p>
                      <p style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 22, color: s.color }}>{s.val.toLocaleString()} <span style={{ fontSize: 12 }}>ج.م</span></p>
                    </div>
                  ))}
                </div>

                {/* Invoice list */}
                {invoices.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                    <span style={{ display: 'block', width: 36, height: 36, margin: '0 auto 10px', opacity: .2 }}><Ic.Finance /></span>
                    <p style={{ fontFamily: 'var(--font-b)', fontSize: 13 }}>لا توجد فواتير لهذا المريض</p>
                  </div>
                ) : invoices.map(inv => (
                  <div key={inv.id} className="rh" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)', padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-b)' }}>{inv.description}</p>
                      <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3, fontFamily: 'var(--font-b)' }}>{inv.date} — {inv.type}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <p style={{ fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 15, color: inv.paid ? 'var(--success)' : 'var(--danger)' }}>{inv.amount.toLocaleString()} ج.م</p>
                      <span style={{ padding: '3px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700, background: inv.paid ? 'rgba(52,211,153,.1)' : 'rgba(248,113,113,.1)', color: inv.paid ? 'var(--success)' : 'var(--danger)', border: `1px solid ${inv.paid ? 'rgba(52,211,153,.2)' : 'rgba(248,113,113,.2)'}`, fontFamily: 'var(--font-b)' }}>
                        {inv.paid ? 'مدفوعة' : 'معلقة'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Right: Patient info sidebar ── */}
          <div className="fu d3" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Profile card */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: 22 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, paddingBottom: 18, borderBottom: '1px solid var(--border)' }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: 'linear-gradient(135deg,#4F8EF7,#2DD4BF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 20, color: '#fff', boxShadow: '0 4px 14px rgba(79,142,247,.3)', flexShrink: 0 }}>
                  {patient.name?.charAt(0)}
                </div>
                <div>
                  <p style={{ fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>{patient.name}</p>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', marginTop: 2 }}>#{id?.slice(-8)}</p>
                </div>
              </div>
              <h3 style={{ fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 12, color: 'var(--text-muted)', marginBottom: 14, letterSpacing: '.06em', textTransform: 'uppercase' }}>معلومات اللاعب</h3>
              {[
                { label: 'الرياضة', val: patient.sport },
                { label: 'المركز', val: patient.position },
                { label: 'الوزن', val: patient.weight ? `${patient.weight} كجم` : '—' },
                { label: 'الطول', val: patient.height ? `${patient.height} سم` : '—' },
                { label: 'العمر', val: patient.age ? `${patient.age} سنة` : '—' },
              ].map((row, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: i < 4 ? '1px solid var(--border)' : 'none' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-b)' }}>{row.label}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-b)' }}>{row.val || '—'}</span>
                </div>
              ))}
            </div>

            {/* Session stats */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: 22 }}>
              <h3 style={{ fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 12, color: 'var(--text-muted)', marginBottom: 14, letterSpacing: '.06em', textTransform: 'uppercase' }}>إحصائيات الجلسات</h3>
              {[
                { label: 'إجمالي الجلسات', val: sessions.length, color: 'var(--blue)' },
                { label: 'متوسط الشدة', val: sessions.length ? (sessions.reduce((a, s) => a + s.intensity, 0) / sessions.length).toFixed(1) : '—', color: 'var(--gold)' },
                { label: 'آخر جلسة', val: sessions.length ? new Date(sessions[sessions.length - 1].date).toLocaleDateString('ar-EG') : '—', color: 'var(--teal)' },
              ].map((st, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: i < 2 ? '1px solid var(--border)' : 'none' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-b)' }}>{st.label}</span>
                  <span style={{ fontSize: 14, fontWeight: 900, color: st.color, fontFamily: 'var(--font-d)' }}>{st.val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default PatientDetail;