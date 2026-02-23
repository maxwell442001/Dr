"use client";
import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { getDB, saveDB, Invoice, Patient } from '@/lib/db';
import { showSuccess } from '@/utils/toast';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Tajawal:wght@400;500;700&display=swap');
:root{--bg:#080C16;--surface:#0F1624;--surface2:#161F32;--surface3:#1C2640;--border:rgba(255,255,255,0.055);--border2:rgba(255,255,255,0.10);--gold:#C8A84B;--gold-b:#E2C46A;--gold-dim:rgba(200,168,75,0.13);--blue:#4F8EF7;--teal:#2DD4BF;--danger:#F87171;--warning:#FBBF24;--success:#34D399;--text:#EEF2FF;--text-muted:#6B7A99;--font-d:'Cairo',sans-serif;--font-b:'Tajawal',sans-serif;--r:16px;--r-sm:10px;--r-xs:7px;}
*,*::before,*::after{box-sizing:border-box;}
.fn-root{font-family:var(--font-b);color:var(--text);direction:rtl;}
@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
.fu{animation:fadeUp .38s ease both;} .fi{animation:fadeIn .3s ease both;}
.d1{animation-delay:.04s}.d2{animation-delay:.09s}.d3{animation-delay:.14s}.d4{animation-delay:.19s}.d5{animation-delay:.24s}
.hl{transition:transform .18s,box-shadow .18s,border-color .18s;}
.hl:hover{transform:translateY(-2px);box-shadow:0 10px 28px rgba(0,0,0,.35);border-color:var(--border2)!important;}
.rh{transition:background .12s;}
.rh:hover{background:var(--surface3)!important;}
::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-thumb{background:var(--border2);border-radius:99px}
`;

const Ic = {
  Search: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>,
  Plus: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>,
  Download: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>,
  X: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
  TrendUp: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></svg>,
  Wallet: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><path d="M20 12V22H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h16v4" /><path d="M20 12a2 2 0 0 0-2 2v0a2 2 0 0 0 2 2h4v-4h-4z" /><circle cx="18" cy="14" r="1" /></svg>,
  Credit: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><rect x="1" y="4" width="22" height="16" rx="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>,
};

const inp = { width: '100%', height: '40px', padding: '0 13px', background: 'var(--surface3)', border: '1px solid var(--border2)', borderRadius: 'var(--r-xs)', color: 'var(--text)', fontFamily: 'var(--font-b)', fontSize: '13px', outline: 'none' } as React.CSSProperties;
const sel = { width: '100%', height: '40px', padding: '0 13px', background: 'var(--surface3)', border: '1px solid var(--border2)', borderRadius: 'var(--r-xs)', color: 'var(--text)', fontFamily: 'var(--font-b)', fontSize: '13px', outline: 'none', appearance: 'none' as any } as React.CSSProperties;
const lbl = { fontSize: '11px', fontWeight: 700 as any, color: 'var(--text-muted)', marginBottom: '6px', display: 'block', fontFamily: 'var(--font-b)', letterSpacing: '.04em', textTransform: 'uppercase' as any } as React.CSSProperties;
const fld = { display: 'flex', flexDirection: 'column' as any } as React.CSSProperties;

const typeLabels: Record<string, string> = {
  consultation: 'استشارة',
  session: 'جلسة',
  package: 'باقة',
  assessment: 'تقييم',
};

const Finance = () => {
  const [invoices, setInvoices] = useState<(Invoice & { patientName: string })[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPaid, setFilterPaid] = useState<'all' | 'paid' | 'unpaid'>('all');

  const loadData = () => {
    const db = getDB();
    setPatients(db.patients.filter((p: Patient) => p.status === 'active'));
    const all = db.invoices.map((i: Invoice) => {
      const patient = db.patients.find((p: Patient) => p.id === i.patientId);
      return { ...i, patientName: patient?.name || 'مريض غير معروف' };
    });
    setInvoices(all.reverse());
  };

  useEffect(() => { loadData(); }, []);

  const totalRevenue = invoices.reduce((acc, inv) => inv.paid ? acc + inv.amount : acc, 0);
  const pendingAmt = invoices.reduce((acc, inv) => !inv.paid ? acc + inv.amount : acc, 0);

  const handleAddInvoice = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const db = getDB();
    const newInvoice: Invoice = {
      id: Date.now().toString(),
      patientId: fd.get('patientId') as string,
      date: new Date().toISOString().split('T')[0],
      type: fd.get('type') as Invoice['type'],
      amount: Number(fd.get('amount')),
      paid: fd.get('paid') === 'true',
      description: fd.get('description') as string,
      paymentMethod: fd.get('paymentMethod') as Invoice['paymentMethod'],
      sessionsCount: fd.get('sessionsCount') ? Number(fd.get('sessionsCount')) : undefined,
    };
    db.invoices.push(newInvoice);
    if (newInvoice.type === 'package' && newInvoice.paid && newInvoice.sessionsCount) {
      db.patients = db.patients.map((p: Patient) =>
        p.id === newInvoice.patientId ? { ...p, packageBalance: (p.packageBalance || 0) + newInvoice.sessionsCount! } : p
      );
    }
    saveDB(db);
    loadData();
    setIsAddOpen(false);
    showSuccess('تم إضافة الفاتورة بنجاح');
    (e.target as HTMLFormElement).reset();
  };

  const handleTogglePaid = (invoice: Invoice) => {
    const db = getDB();
    const idx = db.invoices.findIndex((i: Invoice) => i.id === invoice.id);
    if (idx !== -1) {
      db.invoices[idx].paid = !db.invoices[idx].paid;
      saveDB(db);
      loadData();
      showSuccess(db.invoices[idx].paid ? 'تم تعليم الفاتورة كمدفوعة' : 'تم تعليم الفاتورة كغير مدفوعة');
    }
  };

  const handleExportCSV = () => {
    const headers = "ID,Patient,Date,Type,Amount,Paid,Method\n";
    const rows = invoices.map(i =>
      `${i.id},${i.patientName},${i.date},${i.type},${i.amount},${i.paid},${i.paymentMethod || 'N/A'}`
    ).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `invoices_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const filteredInvoices = invoices.filter(inv => {
    const ms = inv.patientName.includes(searchTerm) || inv.description?.includes(searchTerm);
    const mf = filterPaid === 'all' || (filterPaid === 'paid' && inv.paid) || (filterPaid === 'unpaid' && !inv.paid);
    return ms && mf;
  });

  const filterBtns: { id: 'all' | 'paid' | 'unpaid'; label: string }[] = [
    { id: 'all', label: 'الكل' },
    { id: 'paid', label: 'مدفوعة' },
    { id: 'unpaid', label: 'معلقة' },
  ];

  return (
    <Layout>
      <style>{CSS}</style>
      <div className="fn-root" style={{ minHeight: '100vh', background: 'var(--bg)', padding: '28px' }}>

        {/* ── Header ── */}
        <div className="fu d1" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 22, color: 'var(--text)', lineHeight: 1 }}>السجل المالي</h1>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 5, fontFamily: 'var(--font-b)' }}>{invoices.length} فاتورة مسجلة</p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              onClick={handleExportCSV}
              style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 16px', borderRadius: 'var(--r-sm)', background: 'transparent', border: '1px solid var(--border2)', color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'var(--font-b)', fontSize: 13, fontWeight: 700, transition: 'all .15s' }}
            >
              <span style={{ width: 15, height: 15 }}><Ic.Download /></span>
              تصدير CSV
            </button>
            <button
              onClick={() => setIsAddOpen(true)}
              style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 18px', borderRadius: 'var(--r-sm)', background: 'linear-gradient(135deg,var(--gold),var(--gold-b))', color: '#1a0f00', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-b)', fontSize: 13, fontWeight: 700, boxShadow: '0 4px 14px rgba(200,168,75,.28)' }}
            >
              <span style={{ width: 15, height: 15 }}><Ic.Plus /></span>
              إضافة فاتورة
            </button>
          </div>
        </div>

        {/* ── Stats cards ── */}
        <div className="fu d2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 16, marginBottom: 26 }}>
          {[
            { label: 'إجمالي الإيرادات', val: `${totalRevenue.toLocaleString()} ج.م`, color: 'var(--success)', icon: Ic.TrendUp, bg: 'rgba(52,211,153,.1)', border: 'rgba(52,211,153,.18)' },
            { label: 'المبالغ المعلقة', val: `${pendingAmt.toLocaleString()} ج.م`, color: 'var(--danger)', icon: Ic.Wallet, bg: 'rgba(248,113,113,.1)', border: 'rgba(248,113,113,.18)' },
            { label: 'إجمالي الفواتير', val: invoices.length, color: 'var(--gold)', icon: Ic.Credit, bg: 'var(--gold-dim)', border: 'rgba(200,168,75,.22)' },
          ].map((st, i) => (
            <div key={i} className="hl" style={{ padding: 22, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--r)', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: -20, left: -20, width: 80, height: 80, borderRadius: '50%', background: st.bg, filter: 'blur(28px)', pointerEvents: 'none' }} />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ width: 40, height: 40, borderRadius: 11, background: st.bg, border: `1px solid ${st.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: st.color }}>
                  <span style={{ width: 18, height: 18 }}><st.icon /></span>
                </div>
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', marginBottom: 6 }}>{st.label}</p>
              <p style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 24, color: st.color }}>{st.val}</p>
            </div>
          ))}
        </div>

        {/* ── Filters ── */}
        <div className="fu d3" style={{ display: 'flex', gap: 12, marginBottom: 18, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 320 }}>
            <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: 'var(--text-muted)', pointerEvents: 'none' }}><Ic.Search /></span>
            <input style={{ width: '100%', height: 40, paddingRight: 38, paddingLeft: 13, background: 'var(--surface)', border: '1px solid var(--border2)', borderRadius: 'var(--r-xs)', color: 'var(--text)', fontFamily: 'var(--font-b)', fontSize: 13, outline: 'none' }} placeholder="بحث بالمريض أو الوصف..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
          <div style={{ display: 'flex', gap: 4, background: 'var(--surface)', padding: 3, borderRadius: 'var(--r-xs)', border: '1px solid var(--border)' }}>
            {filterBtns.map(b => (
              <button key={b.id} onClick={() => setFilterPaid(b.id)} style={{ padding: '6px 14px', borderRadius: 6, border: 'none', cursor: 'pointer', fontFamily: 'var(--font-b)', fontSize: 12, fontWeight: 700, background: filterPaid === b.id ? 'var(--gold)' : 'transparent', color: filterPaid === b.id ? '#1a0f00' : 'var(--text-muted)', transition: 'all .16s' }}>
                {b.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Invoices table ── */}
        <div className="fu d4" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--r)', overflow: 'hidden' }}>
          {filteredInvoices.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
              <span style={{ display: 'block', width: 40, height: 40, margin: '0 auto 12px', opacity: .2 }}><Ic.Credit /></span>
              <p style={{ fontSize: 14, fontFamily: 'var(--font-b)' }}>لا توجد فواتير مطابقة</p>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--surface2)', borderBottom: '1px solid var(--border)' }}>
                  {['المريض', 'التاريخ', 'النوع', 'الوصف', 'المبلغ', 'الحالة', 'طريقة الدفع'].map((h, i) => (
                    <th key={i} style={{ padding: '12px 14px', textAlign: 'right', fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', letterSpacing: '.06em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map(inv => (
                  <tr key={inv.id} className="rh" style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px 14px', fontSize: 13, fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-b)' }}>{inv.patientName}</td>
                    <td style={{ padding: '12px 14px', fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', whiteSpace: 'nowrap' }}>{inv.date}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{ padding: '3px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700, background: 'var(--surface3)', color: 'var(--text-muted)', fontFamily: 'var(--font-b)' }}>
                        {typeLabels[inv.type] || inv.type}
                      </span>
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-b)' }}>{inv.description}</td>
                    <td style={{ padding: '12px 14px', fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 14, color: inv.paid ? 'var(--success)' : 'var(--danger)', whiteSpace: 'nowrap' }}>
                      {inv.amount.toLocaleString()} <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--text-muted)' }}>ج.م</span>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <button
                        onClick={() => handleTogglePaid(inv)}
                        style={{
                          padding: '4px 12px', borderRadius: 99, fontSize: 12, fontWeight: 700,
                          background: inv.paid ? 'rgba(52,211,153,.1)' : 'rgba(248,113,113,.1)',
                          color: inv.paid ? 'var(--success)' : 'var(--danger)',
                          border: `1px solid ${inv.paid ? 'rgba(52,211,153,.22)' : 'rgba(248,113,113,.22)'}`,
                          cursor: 'pointer', fontFamily: 'var(--font-b)', transition: 'all .14s',
                        }}
                      >
                        {inv.paid ? '✓ مدفوعة' : '✕ معلقة'}
                      </button>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-b)' }}>
                        {inv.paymentMethod === 'cash' ? '💵 كاش' : inv.paymentMethod === 'transfer' ? '🏦 تحويل' : '—'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* ── Add Invoice Modal ── */}
        {isAddOpen && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.7)', backdropFilter: 'blur(7px)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
            onClick={e => { if (e.target === e.currentTarget) setIsAddOpen(false); }}>
            <div className="fi" style={{ background: 'var(--surface)', border: '1px solid var(--border2)', borderRadius: 'var(--r)', padding: 28, width: '100%', maxWidth: 480, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 24px 60px rgba(0,0,0,.7)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
                <h2 style={{ fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 17, color: 'var(--text)' }}>إضافة فاتورة جديدة</h2>
                <button onClick={() => setIsAddOpen(false)} style={{ width: 30, height: 30, borderRadius: 7, background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ width: 14, height: 14 }}><Ic.X /></span>
                </button>
              </div>
              <form onSubmit={handleAddInvoice} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={fld}><label style={lbl}>المريض</label>
                  <select style={sel} name="patientId" required>
                    <option value="">اختر المريض</option>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div style={fld}><label style={lbl}>نوع الفاتورة</label>
                    <select style={sel} name="type" required>
                      <option value="consultation">استشارة</option>
                      <option value="session">جلسة</option>
                      <option value="package">باقة</option>
                      <option value="assessment">تقييم</option>
                    </select>
                  </div>
                  <div style={fld}><label style={lbl}>المبلغ (ج.م)</label>
                    <input style={inp} type="number" name="amount" placeholder="0" required />
                  </div>
                </div>
                <div style={fld}><label style={lbl}>الوصف</label>
                  <input style={inp} name="description" placeholder="وصف الفاتورة" required />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div style={fld}><label style={lbl}>طريقة الدفع</label>
                    <select style={sel} name="paymentMethod" required>
                      <option value="cash">كاش</option>
                      <option value="transfer">تحويل</option>
                    </select>
                  </div>
                  <div style={fld}><label style={lbl}>الحالة</label>
                    <select style={sel} name="paid" required>
                      <option value="false">غير مدفوعة</option>
                      <option value="true">مدفوعة</option>
                    </select>
                  </div>
                </div>
                <div style={fld}><label style={lbl}>عدد الجلسات (للباقات فقط)</label>
                  <input style={inp} type="number" name="sessionsCount" placeholder="اتركه فارغاً إن لم يكن باقة" />
                </div>
                <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                  <button type="button" onClick={() => setIsAddOpen(false)} style={{ flex: 1, padding: '10px', borderRadius: 'var(--r-xs)', background: 'transparent', border: '1px solid var(--border2)', color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'var(--font-b)', fontSize: 13, fontWeight: 700 }}>إلغاء</button>
                  <button type="submit" style={{ flex: 2, padding: '10px', borderRadius: 'var(--r-xs)', background: 'linear-gradient(135deg,var(--gold),var(--gold-b))', color: '#1a0f00', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-b)', fontSize: 14, fontWeight: 700 }}>إضافة الفاتورة</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Finance;