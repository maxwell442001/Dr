"use client";
import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { getDB, saveDB, Invoice, Patient, getEgyptDate, deleteInvoice, deleteSession } from '@/lib/db';
import { showSuccess, showError } from '@/utils/toast';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Tajawal:wght@400;500;700&display=swap');
:root{--bg:#0B1426;--surface:#142442;--surface2:#1B3158;--surface3:#264174;--border:rgba(255,255,255,0.08);--border2:rgba(255,255,255,0.12);--gold:#5D8B37;--gold-b:#5D8B37;--gold-dim:rgba(93,139,55,0.15);--blue:#5D8B37;--teal:#5D8B37;--danger:#EF4444;--warning:#FBBF24;--success:#5D8B37;--info:#5D8B37;--text:#FFFFFF;--text-muted:rgba(255,255,255,0.6);--font-d:'Cairo',sans-serif;--font-b:'Tajawal',sans-serif;--r:16px;--r-sm:10px;--r-xs:7px;}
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
  Trash: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" /></svg>,
  TrendUp: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></svg>,
  Wallet: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><path d="M20 12V22H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h16v4" /><path d="M20 12a2 2 0 0 0-2 2v0a2 2 0 0 0 2 2h4v-4h-4z" /><circle cx="18" cy="14" r="1" /></svg>,
  Credit: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><rect x="1" y="4" width="22" height="16" rx="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>,
};

const inp = { width: '100%', height: '40px', padding: '0 13px', background: '#D1D5DB', border: '1px solid rgba(11,31,58,0.18)', borderRadius: 'var(--r-xs)', color: 'var(--text)', fontFamily: 'var(--font-b)', fontSize: '13px', outline: 'none' } as React.CSSProperties;
const sel = { width: '100%', height: '40px', padding: '0 13px', background: '#D1D5DB', border: '1px solid rgba(11,31,58,0.18)', borderRadius: 'var(--r-xs)', color: 'var(--text)', fontFamily: 'var(--font-b)', fontSize: '13px', outline: 'none', appearance: 'none' as any } as React.CSSProperties;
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
    const activePatients = db.patients; // Include all for historical financial data
    setPatients(activePatients.filter(p => p.status === 'active'));

    const mappedInvoices = db.invoices.map((i: Invoice) => {
      const patient = db.patients.find((p: Patient) => p.id === i.patientId);
      return { ...i, patientName: patient?.name || 'مصـاب غير معروف', isSession: false };
    });

    const mappedSessions = db.sessions.filter(s => s.price && s.price > 0).map(s => {
      const patient = db.patients.find(p => p.id === s.patientId);
      return {
        id: s.id,
        patientId: s.patientId,
        patientName: patient?.name || 'مصاب غير معروف',
        date: s.date,
        type: 'session' as any,
        amount: s.price || 0,
        paid: s.isPaid || false,
        description: s.exercise || 'جلسة علاجية',
        paymentMethod: 'cash' as any,
        isSession: true
      };
    });

    const combined = [...mappedInvoices, ...mappedSessions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setInvoices(combined as any);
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
    import('@/lib/supabase-client').then(({ addInvoiceSupabase, updatePatientSupabase }) => {
      // @ts-ignore
      addInvoiceSupabase({
        id: newInvoice.id,
        patient_id: newInvoice.patientId,
        date: newInvoice.date,
        type: newInvoice.type,
        amount: newInvoice.amount,
        paid: newInvoice.paid,
        description: newInvoice.description,
        payment_method: newInvoice.paymentMethod,
        sessions_count: newInvoice.sessionsCount
      });
      if (newInvoice.type === 'package' && newInvoice.paid && newInvoice.sessionsCount) {
        const patient = db.patients.find(p => p.id === newInvoice.patientId);
        if (patient) updatePatientSupabase(newInvoice.patientId, { package_balance: patient.packageBalance });
      }
    });

    loadData();
    setIsAddOpen(false);
    showSuccess('تم إضافة الفاتورة بنجاح');
    (e.target as HTMLFormElement).reset();
  };

  const handleTogglePaid = (item: any) => {
    const db = getDB();
    if (item.isSession) {
      const idx = db.sessions.findIndex((s: any) => s.id === item.id);
      if (idx !== -1) {
        db.sessions[idx].isPaid = !db.sessions[idx].isPaid;
        saveDB(db);
        import('@/lib/supabase-client').then(({ supabase }) => {
          supabase.from('rehab_sessions').update({ is_paid: db.sessions[idx].isPaid }).eq('id', db.sessions[idx].id).then();
        });
        loadData();
        showSuccess(db.sessions[idx].isPaid ? 'تم تعليم الجلسة كمدفوعة' : 'تم تعليم الجلسة كغير مدفوعة');
      }
    } else {
      const idx = db.invoices.findIndex((i: Invoice) => i.id === item.id);
      if (idx !== -1) {
        db.invoices[idx].paid = !db.invoices[idx].paid;
        saveDB(db);
        import('@/lib/supabase-client').then(({ updateInvoiceSupabase }) => {
          updateInvoiceSupabase(item.id, { paid: db.invoices[idx].paid });
        });
        loadData();
        showSuccess(db.invoices[idx].paid ? 'تم تعليم الفاتورة كمدفوعة' : 'تم تعليم الفاتورة كغير مدفوعة');
      }
    }
  };

  const handleDelete = async (item: any) => {
    if (window.confirm('هل أنت متأكد من حذف هذا السجل المالي؟')) {
      if (item.isSession) {
        await deleteSession(item.id);
        showSuccess('تم حذف الجلسة المالية');
      } else {
        await deleteInvoice(item.id);
        showSuccess('تم حذف الفاتورة');
      }
      loadData();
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
    link.download = `invoices_${getEgyptDate()}.csv`;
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
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                onClick={handleExportCSV}
                style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 24px', borderRadius: 'var(--r-sm)', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(11,31,58,0.18)', color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'var(--font-b)', fontSize: 13, fontWeight: 700, transition: 'all .15s' }}
              >
                <span style={{ width: 15, height: 15 }}><Ic.Download /></span>
                تصدير التقارير (CSV)
              </button>
            </div>
          </div>
        </div>

        {/* ── Stats cards ── */}
        <div className="fu d2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 16, marginBottom: 26 }}>
          {[
            { label: 'إجمالي الإيرادات', val: `${totalRevenue.toLocaleString()} ج.م`, color: 'var(--success)', icon: Ic.TrendUp, bg: 'rgba(52,211,153,.1)', border: 'rgba(52,211,153,.18)' },
            { label: 'المبالغ المعلقة', val: `${pendingAmt.toLocaleString()} ج.م`, color: 'var(--danger)', icon: Ic.Wallet, bg: 'rgba(248,113,113,.1)', border: 'rgba(248,113,113,.18)' },
            { label: 'إجمالي الفواتير', val: invoices.length, color: 'var(--gold)', icon: Ic.Credit, bg: 'var(--gold-dim)', border: 'rgba(216,210,200,.22)' },
          ].map((st, i) => (
            <div key={i} className="hl" style={{ padding: 22, background: '#1B3158', border: '1px solid rgba(11,31,58,0.12)', borderRadius: 'var(--r)', position: 'relative', overflow: 'hidden' }}>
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
            <input style={{ width: '100%', height: 40, paddingRight: 38, paddingLeft: 13, background: '#1B3158', border: '1px solid rgba(11,31,58,0.18)', borderRadius: 'var(--r-xs)', color: 'var(--text)', fontFamily: 'var(--font-b)', fontSize: 13, outline: 'none' }} placeholder="بحث بالمصاب أو الوصف..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
          <div style={{ display: 'flex', gap: 4, background: '#1B3158', padding: 3, borderRadius: 'var(--r-xs)', border: '1px solid rgba(11,31,58,0.12)' }}>
            {filterBtns.map(b => (
              <button key={b.id} onClick={() => setFilterPaid(b.id)} style={{ padding: '6px 14px', borderRadius: 6, border: 'none', cursor: 'pointer', fontFamily: 'var(--font-b)', fontSize: 12, fontWeight: 700, background: filterPaid === b.id ? 'var(--gold)' : 'transparent', color: filterPaid === b.id ? '#1a0f00' : 'var(--text-muted)', transition: 'all .16s' }}>
                {b.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Invoices table ── */}
        <div className="fu d4" style={{ background: '#1B3158', border: '1px solid rgba(11,31,58,0.12)', borderRadius: 'var(--r)', overflow: 'hidden' }}>
          {filteredInvoices.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
              <span style={{ display: 'block', width: 40, height: 40, margin: '0 auto 12px', opacity: .2 }}><Ic.Credit /></span>
              <p style={{ fontSize: 14, fontFamily: 'var(--font-b)' }}>لا توجد فواتير مطابقة</p>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.05)', borderBottom: '1px solid var(--border)' }}>
                  {['المصاب', 'التاريخ', 'النوع', 'الوصف', 'المبلغ', 'الحالة', 'طريقة الدفع', 'حذف'].map((h, i) => (
                    <th key={i} style={{ padding: '12px 14px', textAlign: 'right', fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', letterSpacing: '.06em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map(inv => (
                  <tr key={inv.id} className="rh" style={{ background: '#1B3158', borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px 14px', fontSize: 13, fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-b)' }}>{inv.patientName}</td>
                    <td style={{ padding: '12px 14px', fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', whiteSpace: 'nowrap' }}>{inv.date}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{ padding: '3px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700, background: '#D1D5DB', color: 'var(--text-muted)', fontFamily: 'var(--font-b)' }}>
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
                    <td style={{ padding: '12px 14px' }}>
                      <button
                        onClick={() => handleDelete(inv)}
                        style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          width: 28, height: 28, borderRadius: 'var(--r-xs)',
                          background: 'rgba(248,113,113,.1)', border: '1px solid rgba(248,113,113,.22)',
                          color: 'var(--danger)', cursor: 'pointer', transition: 'all .15s',
                        }}
                        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--danger)'; (e.currentTarget as HTMLElement).style.color = '#fff'; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(248,113,113,.1)'; (e.currentTarget as HTMLElement).style.color = 'var(--danger)'; }}
                        title="حذف السجل"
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

        {/* Modal removed as per request */}
      </div>
    </Layout>
  );
};

export default Finance;
