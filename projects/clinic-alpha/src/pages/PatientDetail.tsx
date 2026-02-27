"use client";
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import { getDB, saveDB, Patient, RehabSession, Invoice, archivePatient, getEgyptDate, getEgyptDateTime, addPatientImage, getPatientImages, deletePatientImage, PatientImage, deleteSession, deleteInvoice, updatePatient } from '@/lib/db';
import { showSuccess } from '@/utils/toast';
import { exportElementToPDF } from '@/utils/pdf-export';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart
} from 'recharts';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Tajawal:wght@400;500;700&display=swap');
:root{--bg:#0B1426;--surface:#142442;--surface2:#1B3158;--surface3:#264174;--border:rgba(255,255,255,0.08);--border2:rgba(255,255,255,0.12);--gold:#5D8B37;--gold-b:#5D8B37;--gold-dim:rgba(93,139,55,0.15);--blue:#5D8B37;--teal:#5D8B37;--danger:#EF4444;--warning:#FBBF24;--success:#5D8B37;--info:#5D8B37;--text:#FFFFFF;--text-muted:rgba(255,255,255,0.6);--font-d:'Cairo',sans-serif;--font-b:'Tajawal',sans-serif;--r:16px;--r-sm:10px;--r-xs:7px;}
*,*::before,*::after{box-sizing:border-box;}
.pd-root{font-family:var(--font-b);color:var(--text);direction:rtl;}
@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
.fu{animation:fadeUp .38s ease both;} .fi{animation:fadeIn .3s ease both;}
.d1{animation-delay:.04s}.d2{animation-delay:.09s}.d3{animation-delay:.14s}.d4{animation-delay:.19s}.d5{animation-delay:.24s}
.hl{transition:transform .18s,box-shadow .18s,border-color .18s;}
.hl:hover{transform:translateY(-2px);box-shadow:0 10px 28px rgba(0,0,0,.35);border-color:var(--border2)!important;}
.rh{transition:background .12s,border-color .12s;}
.rh:hover{background:var(--surface3)!important;border-color:rgba(216,210,200,.15)!important;}
::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-thumb{background:var(--border2);border-radius:99px}
`;

const Ic = {
  Back: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="9 18 15 12 9 6" /></svg>,
  Archive: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="21 8 21 21 3 21 3 8" /><rect x="1" y="3" width="22" height="5" /><line x1="10" y1="12" x2="14" y2="12" /></svg>,
  Plus: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>,
  Trash: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" /></svg>,
  TrendUp: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></svg>,
  Activity: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>,
  User: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>,
  Finance: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><rect x="1" y="4" width="22" height="16" rx="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>,
  Check: (props: any) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }} {...props}><polyline points="20 6 9 17 4 12" /></svg>,
  Settings: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>,
  X: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
  Download: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>,
  FileText: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>,
};

const inp = { width: '100%', height: '40px', padding: '0 13px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(11,31,58,0.18)', borderRadius: 'var(--r-xs)', color: 'var(--text)', fontFamily: 'var(--font-b)', fontSize: '13px', outline: 'none' } as React.CSSProperties;
const lbl = { fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px', display: 'block', fontFamily: 'var(--font-b)', letterSpacing: '.04em', textTransform: 'uppercase' } as React.CSSProperties;
const fld = { display: 'flex', flexDirection: 'column' } as React.CSSProperties;

const CustomTip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, padding: '10px 14px', boxShadow: '0 8px 24px rgba(0,0,0,.5)' }}>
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
  const [images, setImages] = useState<PatientImage[]>([]);
  const [tab, setTab] = useState<'rehab' | 'loading' | 'finance'>('rehab');
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Patient>>({});
  const [imageCaption, setImageCaption] = useState('');
  const [selectedImage, setSelectedImage] = useState<PatientImage | null>(null);

  useEffect(() => {
    const db = getDB();
    const p = db.patients.find((p: Patient) => p.id === id);
    if (p) {
      setPatient(p);
      setSessions(db.sessions.filter((s: RehabSession) => s.patientId === id));
      setInvoices(db.invoices.filter((i: Invoice) => i.patientId === id));
      setImages(getPatientImages(id));
    }
  }, [id]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && id) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        const base64Data = base64.split(',')[1];
        const newImage = addPatientImage(id, file, base64Data, imageCaption);
        setImages([newImage, ...images]);
        setImageCaption('');
        (e.target as HTMLInputElement).value = '';
        showSuccess('تم رفع الصورة بنجاح');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteImage = (imageId: string) => {
    deletePatientImage(imageId);
    setImages(images.filter(img => img.id !== imageId));
    showSuccess('تم حذف الصورة');
  };

  const handleImageClick = (img: PatientImage) => {
    setSelectedImage(img);
  };

  const closeImageModal = () => {
    setSelectedImage(null);
  };

  const handleDeleteSession = async (sessionId: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذه الجلسة؟')) {
      await deleteSession(sessionId);
      setSessions(sessions.filter(s => s.id !== sessionId));
      showSuccess('تم حذف الجلسة');
    }
  };

  const handleDeleteInvoice = async (invoiceId: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذه الفاتورة؟')) {
      await deleteInvoice(invoiceId);
      setInvoices(invoices.filter(inv => inv.id !== invoiceId));
      showSuccess('تم حذف الفاتورة');
    }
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

  const handleExportPDF = async () => {
    // Create a hidden container with all tabs data
    const exportContainer = document.createElement('div');
    exportContainer.id = 'pdf-export-container';
    exportContainer.style.cssText = `
      position: fixed;
      left: 0;
      top: 0;
      width: 100%;
      min-height: 100vh;
      background: #080C16;
      padding: 40px;
      font-family: 'Tajawal', sans-serif;
      z-index: 9999;
      overflow: visible;
    `;

    const now = new Date().toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    // Patient Info Section
    let htmlContent = `
      <div style="margin-bottom: 40px; padding-bottom: 30px; border-bottom: 2px solid #d8d2c8;">
        <h2 style="font-family: 'Cairo', sans-serif; font-size: 26px; font-weight: 900; color: #d8d2c8; margin-bottom: 24px; text-align: center;">بيانات المصاب</h2>
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px;">
          <div style="background: rgba(216,210,200,0.15); padding: 14px; border-radius: 10px; border: 1px solid rgba(216,210,200,0.3);">
            <div style="font-size: 11px; color: #6B7A99; margin-bottom: 6px; font-weight: 700;">الاسم</div>
            <div style="font-size: 15px; font-weight: 700; color: #d8d2c8;">${patient.name}</div>
          </div>
          <div style="background: rgba(248,113,113,0.15); padding: 14px; border-radius: 10px; border: 1px solid rgba(248,113,113,0.3);">
            <div style="font-size: 11px; color: #6B7A99; margin-bottom: 6px; font-weight: 700;">الإصابة</div>
            <div style="font-size: 15px; font-weight: 700; color: #F87171;">${patient.injuryType || 'غير محدد'}</div>
          </div>
          <div style="background: rgba(216,210,200,0.15); padding: 14px; border-radius: 10px; border: 1px solid rgba(216,210,200,0.3);">
            <div style="font-size: 11px; color: #6B7A99; margin-bottom: 6px; font-weight: 700;">الرياضة</div>
            <div style="font-size: 15px; font-weight: 700; color: #d8d2c8;">${patient.sport || '-'}</div>
          </div>
          <div style="background: rgba(251,191,36,0.15); padding: 14px; border-radius: 10px; border: 1px solid rgba(251,191,36,0.3);">
            <div style="font-size: 11px; color: #6B7A99; margin-bottom: 6px; font-weight: 700;">المركز</div>
            <div style="font-size: 15px; font-weight: 700; color: #FBBF24;">${patient.position || '-'}</div>
          </div>
          <div style="background: rgba(52,211,153,0.15); padding: 14px; border-radius: 10px; border: 1px solid rgba(52,211,153,0.3);">
            <div style="font-size: 11px; color: #6B7A99; margin-bottom: 6px; font-weight: 700;">السن</div>
            <div style="font-size: 15px; font-weight: 700; color: #34D399;">${patient.age || '-'} سنة</div>
          </div>
          <div style="background: rgba(139,92,246,0.15); padding: 14px; border-radius: 10px; border: 1px solid rgba(139,92,246,0.3);">
            <div style="font-size: 11px; color: #6B7A99; margin-bottom: 6px; font-weight: 700;">الهاتف</div>
            <div style="font-size: 15px; font-weight: 700; color: #A78BFA; direction: ltr; text-align: right;">${patient.phone || '-'}</div>
          </div>
        </div>
      </div>
    `;

    // Sessions Section
    htmlContent += `
      <div style="margin-bottom: 40px; padding-bottom: 30px; border-bottom: 2px solid #d8d2c8; page-break-inside: avoid;">
        <h2 style="font-family: 'Cairo', sans-serif; font-size: 22px; font-weight: 900; color: #d8d2c8; margin-bottom: 20px;">سجل الجلسات (${sessions.length})</h2>
        ${sessions.length > 0 ? `
        <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
          <thead>
            <tr style="background: rgba(216,210,200,0.2); border-bottom: 2px solid #d8d2c8;">
              <th style="padding: 14px 10px; text-align: right; font-size: 12px; color: #d8d2c8; font-weight: 700;">التاريخ</th>
              <th style="padding: 14px 10px; text-align: right; font-size: 12px; color: #d8d2c8; font-weight: 700;">التمرين</th>
              <th style="padding: 14px 10px; text-align: right; font-size: 12px; color: #d8d2c8; font-weight: 700;">المجموعات</th>
              <th style="padding: 14px 10px; text-align: right; font-size: 12px; color: #d8d2c8; font-weight: 700;">العدد</th>
              <th style="padding: 14px 10px; text-align: right; font-size: 12px; color: #d8d2c8; font-weight: 700;">الشدة</th>
              <th style="padding: 14px 10px; text-align: right; font-size: 12px; color: #d8d2c8; font-weight: 700;">الألم</th>
              <th style="padding: 14px 10px; text-align: right; font-size: 12px; color: #d8d2c8; font-weight: 700;">ملاحظات</th>
            </tr>
          </thead>
          <tbody>
        ` : '<p style="color: #6B7A99; text-align: center; padding: 20px;">لا توجد جلسات مسجلة</p>'}
    `;

    sessions.forEach((session, idx) => {
      const painColor = session.painLevel >= 7 ? '#F87171' : session.painLevel >= 4 ? '#FBBF24' : '#34D399';
      htmlContent += `
        <tr style="border-bottom: 1px solid rgba(255,255,255,0.08); background: ${idx % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'transparent'};">
          <td style="padding: 12px 10px; font-size: 12px; color: #EEF2FF;">${session.date}</td>
          <td style="padding: 12px 10px; font-size: 12px; color: #EEF2FF;">${session.exercise}</td>
          <td style="padding: 12px 10px; font-size: 12px; color: #EEF2FF;">${session.sets}</td>
          <td style="padding: 12px 10px; font-size: 12px; color: #EEF2FF;">${session.reps}</td>
          <td style="padding: 12px 10px; font-size: 12px; color: #EEF2FF;">${session.intensity}</td>
          <td style="padding: 12px 10px; font-size: 12px; color: ${painColor}; font-weight: 700;">${session.painLevel}/10</td>
          <td style="padding: 12px 10px; font-size: 11px; color: #6B7A99; max-width: 150px;">${session.notes || '-'}</td>
        </tr>
      `;
    });

    if (sessions.length > 0) {
      htmlContent += `
          </tbody>
        </table>
      `;
    }

    htmlContent += `</div>`;

    // Finance Section
    htmlContent += `
      <div style="margin-bottom: 40px; page-break-inside: avoid;">
        <h2 style="font-family: 'Cairo', sans-serif; font-size: 22px; font-weight: 900; color: #FBBF24; margin-bottom: 20px;">السجل المالي (${invoices.length})</h2>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 25px;">
          <div style="background: rgba(52,211,153,0.15); padding: 18px; border-radius: 10px; border: 1px solid rgba(52,211,153,0.3);">
            <div style="font-size: 12px; color: #6B7A99; margin-bottom: 6px; font-weight: 700;">إجمالي المدفوع</div>
            <div style="font-size: 22px; font-weight: 900; color: #34D399;">${totalPaid.toLocaleString()} <span style="font-size: 14px; color: #6B7A99;">ج.م</span></div>
          </div>
          <div style="background: rgba(248,113,113,0.15); padding: 18px; border-radius: 10px; border: 1px solid rgba(248,113,113,0.3);">
            <div style="font-size: 12px; color: #6B7A99; margin-bottom: 6px; font-weight: 700;">إجمالي المستحق</div>
            <div style="font-size: 22px; font-weight: 900; color: #F87171;">${totalPending.toLocaleString()} <span style="font-size: 14px; color: #6B7A99;">ج.م</span></div>
          </div>
        </div>
    `;

    if (invoices.length > 0) {
      htmlContent += `
        <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
          <thead>
            <tr style="background: rgba(251,191,36,0.2); border-bottom: 2px solid #FBBF24;">
              <th style="padding: 14px 10px; text-align: right; font-size: 12px; color: #FBBF24; font-weight: 700;">التاريخ</th>
              <th style="padding: 14px 10px; text-align: right; font-size: 12px; color: #FBBF24; font-weight: 700;">النوع</th>
              <th style="padding: 14px 10px; text-align: right; font-size: 12px; color: #FBBF24; font-weight: 700;">المبلغ</th>
              <th style="padding: 14px 10px; text-align: right; font-size: 12px; color: #FBBF24; font-weight: 700;">الحالة</th>
              <th style="padding: 14px 10px; text-align: right; font-size: 12px; color: #FBBF24; font-weight: 700;">ملاحظات</th>
            </tr>
          </thead>
          <tbody>
      `;

      invoices.forEach((inv, idx) => {
        htmlContent += `
          <tr style="border-bottom: 1px solid rgba(255,255,255,0.08); background: ${idx % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'transparent'};">
            <td style="padding: 12px 10px; font-size: 12px; color: #EEF2FF;">${inv.date}</td>
            <td style="padding: 12px 10px; font-size: 12px; color: #EEF2FF;">${inv.type}</td>
            <td style="padding: 12px 10px; font-size: 12px; color: #EEF2FF; font-weight: 700;">${inv.amount.toLocaleString()} ج.م</td>
            <td style="padding: 12px 10px; font-size: 12px; color: ${inv.paid ? '#34D399' : '#F87171'}; font-weight: 700;">${inv.paid ? '✓ مدفوع' : '✗ غير مدفوع'}</td>
            <td style="padding: 12px 10px; font-size: 11px; color: #6B7A99;">${inv.description || '-'}</td>
          </tr>
        `;
      });

      htmlContent += `
          </tbody>
        </table>
      `;
    } else {
      htmlContent += `<p style="color: #6B7A99; text-align: center; padding: 20px;">لا توجد فواتير مسجلة</p>`;
    }

    htmlContent += `
      </div>
      <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid rgba(255,255,255,0.1); text-align: left; font-size: 11px; color: #6B7A99;">
        تم استخراج هذا التقرير بتاريخ: ${now}
      </div>
    `;

    exportContainer.innerHTML = htmlContent;
    document.body.appendChild(exportContainer);

    // Wait for content to render
    await new Promise(resolve => setTimeout(resolve, 500));

    try {
      // Export with all data
      await exportElementToPDF('pdf-export-container', `patient-${patient.name}-full-report-${getEgyptDate()}`, {
        patientName: patient.name,
        patientId: patient.id,
        injuryType: patient.injuryType || 'غير محدد',
        sessionsCount: sessions.length,
        invoicesCount: invoices.length,
        totalPaid,
        totalPending,
      });
    } catch (error) {
      console.error('Export error:', error);
    }

    // Remove the container after export
    setTimeout(() => {
      if (exportContainer.parentNode) {
        document.body.removeChild(exportContainer);
      }
    }, 1000);
  };

  return (
    <Layout>
      <style>{CSS + `@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <div className="pd-root" style={{ minHeight: '100vh', background: 'var(--bg)', padding: '28px' }}>

        {/* ── Top header ── */}
        <div className="fu d1" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button
              onClick={() => navigate('/patients')}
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
                  إصابة: <span style={{ color: 'var(--danger)', fontWeight: 600 }}>{patient.injuryType || 'غير محدد'}</span>
                  {patient.notes && (
                    <span style={{ marginRight: 12, color: 'var(--teal)', fontWeight: 600 }}>• ملاحظة: {patient.notes}</span>
                  )}
                </p>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={() => navigate(`/patient/${id}/sessions`)}
              style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 16px', borderRadius: 'var(--r-xs)', background: 'rgba(216,210,200,0.15)', border: '1px solid rgba(216,210,200,0.3)', color: 'var(--teal)', cursor: 'pointer', fontFamily: 'var(--font-b)', fontSize: 13, fontWeight: 700, transition: 'all .15s' }}
              title="عرض سجل الجلسات الكامل"
            >
              <span style={{ width: 15, height: 15 }}><Ic.FileText /></span>
              سجل الجلسات
            </button>
            <button
              onClick={handleExportPDF}
              style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 16px', borderRadius: 'var(--r-xs)', background: 'rgba(216,210,200,0.15)', border: '1px solid rgba(216,210,200,0.3)', color: 'var(--gold)', cursor: 'pointer', fontFamily: 'var(--font-b)', fontSize: 13, fontWeight: 700, transition: 'all .15s' }}
              title="تصدير التقرير الشامل (PDF)"
            >
              <span style={{ width: 15, height: 15 }}><Ic.Download /></span>
              تصدير التقرير
            </button>
            <button
              onClick={() => setIsEditOpen(true)}
              style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 16px', borderRadius: 'var(--r-xs)', background: 'rgba(216,210,200,.1)', border: '1px solid rgba(216,210,200,.22)', color: 'var(--blue)', cursor: 'pointer', fontFamily: 'var(--font-b)', fontSize: 13, fontWeight: 700, transition: 'all .15s' }}
            >
              <span style={{ width: 14, height: 14 }}><Ic.Settings /></span>
              تعديل البيـانات
            </button>
            <button
              onClick={() => { archivePatient(id!); navigate('/patients'); }}
              style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 16px', borderRadius: 'var(--r-xs)', background: 'rgba(248,113,113,.1)', border: '1px solid rgba(248,113,113,.22)', color: 'var(--danger)', cursor: 'pointer', fontFamily: 'var(--font-b)', fontSize: 13, fontWeight: 700, transition: 'all .15s' }}
            >
              <span style={{ width: 15, height: 15 }}><Ic.Archive /></span>
              أرشفة المصاب
            </button>
          </div>
        </div>

        <div id="patient-content" style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 24, alignItems: 'start' }}>

          {/* ── Left: Tabs ── */}
          <div className="fu d2" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Tab switcher */}
            <div style={{ display: 'flex', gap: 4, background: 'rgba(255,255,255,0.05)', padding: 4, borderRadius: 'var(--r-sm)', border: '1px solid rgba(11,31,58,0.12)', width: 'fit-content' }}>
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
                {/* Image Upload Component */}
                <div style={{ background: '#1B3158', border: '1px solid rgba(11,31,58,0.12)', borderRadius: 'var(--r)', padding: 22 }}>
                  <h3 style={{ fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 14, color: 'var(--text)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 16, height: 16, color: 'var(--gold)' }}><Ic.Plus /></span>
                    رفع صورة
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={fld}>
                      <label style={lbl}>الصورة</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        style={{ ...inp, padding: '8px 13px', height: 'auto' }}
                      />
                    </div>
                    <div style={fld}>
                      <label style={lbl}>وصف الصورة (اختياري)</label>
                      <input
                        style={inp}
                        placeholder="مثال: صورة الالتهاب"
                        value={imageCaption}
                        onChange={(e) => setImageCaption(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Image Gallery */}
                {images.length > 0 && (
                  <div style={{ background: '#1B3158', border: '1px solid rgba(11,31,58,0.12)', borderRadius: 'var(--r)', padding: 22 }}>
                    <h3 style={{ fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 14, color: 'var(--text)', marginBottom: 16 }}>
                      الصور ({images.length})
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12 }}>
                      {images.map(img => (
                        <div key={img.id} style={{ position: 'relative', borderRadius: 'var(--r-sm)', overflow: 'hidden', border: '1px solid rgba(11,31,58,0.12)' }}>
                          <img
                            src={`data:${img.mimeType};base64,${img.base64}`}
                            alt={img.caption}
                            onClick={() => handleImageClick(img)}
                            style={{
                              width: '100%',
                              height: 150,
                              objectFit: 'cover',
                              display: 'block',
                              cursor: 'pointer',
                              transition: 'transform 0.2s ease'
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
                            onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                          />
                          <div style={{ padding: 8, background: 'rgba(255,255,255,0.05)', borderTop: '1px solid var(--border)' }}>
                            <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: 0, marginBottom: 4 }}>{img.date}</p>
                            {img.caption && <p style={{ fontSize: 12, color: 'var(--text)', margin: 0, marginBottom: 6 }}>{img.caption}</p>}
                            <button
                              onClick={() => handleDeleteImage(img.id)}
                              style={{ width: '100%', padding: '4px 8px', background: 'var(--danger)', color: 'white', border: 'none', borderRadius: 'var(--r-xs)', fontFamily: 'var(--font-b)', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                            >
                              حذف
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sessions list */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {sessions.slice().reverse().map((s, i) => {
                    const intColor = s.intensity >= 8 ? 'var(--danger)' : s.intensity >= 5 ? 'var(--warning)' : 'var(--success)';
                    const isAttendance = s.attended;
                    return (
                      <div key={s.id} className="rh" style={{ background: '#1B3158', border: '1px solid rgba(11,31,58,0.12)', borderRadius: 'var(--r-sm)', padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                          {isAttendance && (
                            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--success)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <Ic.Check size={16} />
                            </div>
                          )}
                          <div>
                            <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-b)' }}>
                              {s.exercise || (isAttendance ? 'حضور جلسة علاجية' : 'جلسة')}
                            </p>
                            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3, fontFamily: 'var(--font-b)' }}>
                              {s.sets > 0 && `${s.sets} مجموعات × ${s.reps} تكرار`}
                              {s.price > 0 && <span style={{ color: 'var(--blue)', fontWeight: 700, marginRight: s.sets > 0 ? 8 : 0 }}>{s.price} ج.م</span>}
                              {s.isPaid && <span style={{ marginRight: 8, color: 'var(--success)', fontSize: 11 }}>● مدفوع</span>}
                              {s.notes && <span style={{ marginRight: 8, color: 'var(--text-dim)' }}>— {s.notes}</span>}
                            </p>
                          </div>
                        </div>
                        {!isAttendance && s.intensity > 0 && (
                          <div style={{ textAlign: 'left' }}>
                            <span style={{ fontSize: 12, fontWeight: 700, color: intColor, background: `${intColor}18`, padding: '4px 10px', borderRadius: 99, fontFamily: 'var(--font-b)', border: `1px solid ${intColor}28` }}>
                              شدة {s.intensity}/10
                            </span>
                          </div>
                        )}
                        {isAttendance && (
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-b)' }}>
                            {s.date}
                          </div>
                        )}
                        <button
                          onClick={() => handleDeleteSession(s.id)}
                          style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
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
                <div style={{ background: '#1B3158', border: '1px solid rgba(11,31,58,0.12)', borderRadius: 'var(--r)', padding: 22 }}>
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
                              <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.35} />
                              <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#5D8B37" stopOpacity={0.25} />
                              <stop offset="100%" stopColor="#5D8B37" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,.1)" />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#FFFFFF', fontFamily: 'var(--font-b)' }} />
                          <YAxis domain={[0, 10]} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#FFFFFF' }} width={32} />
                          <Tooltip content={<CustomTip />} />
                          <Area type="monotone" dataKey="intensity" stroke="#FFFFFF" strokeWidth={2.5} fill="url(#intGrad)" dot={{ fill: '#FFFFFF', r: 5 }} activeDot={{ r: 7, fill: '#FFFFFF' }} name="الشدة" />
                          <Area type="monotone" dataKey="volume" stroke="#5D8B37" strokeWidth={2} fill="url(#volGrad)" dot={false} name="الحجم" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 16, marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                    {[{ c: '#FFFFFF', l: 'الشدة' }, { c: '#5D8B37', l: 'الحجم (م×ت)' }].map((item, i) => (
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
                    <p style={{ fontFamily: 'var(--font-b)', fontSize: 13 }}>لا توجد فواتير لهذا المصاب</p>
                  </div>
                ) : invoices.map(inv => (
                  <div key={inv.id} className="rh" style={{ background: '#1B3158', border: '1px solid rgba(11,31,58,0.12)', borderRadius: 'var(--r-sm)', padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-b)' }}>{inv.description}</p>
                      <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3, fontFamily: 'var(--font-b)' }}>{inv.date} — {inv.type}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <p style={{ fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 15, color: inv.paid ? 'var(--success)' : 'var(--danger)' }}>{inv.amount.toLocaleString()} ج.م</p>
                      <span style={{ padding: '3px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700, background: inv.paid ? 'rgba(52,211,153,.1)' : 'rgba(248,113,113,.1)', color: inv.paid ? 'var(--success)' : 'var(--danger)', border: `1px solid ${inv.paid ? 'rgba(52,211,153,.2)' : 'rgba(248,113,113,.2)'}`, fontFamily: 'var(--font-b)' }}>
                        {inv.paid ? 'مدفوعة' : 'معلقة'}
                      </span>
                      <button
                        onClick={() => handleDeleteInvoice(inv.id)}
                        style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          width: 28, height: 28, borderRadius: 'var(--r-xs)',
                          background: 'rgba(248,113,113,.1)', border: '1px solid rgba(248,113,113,.22)',
                          color: 'var(--danger)', cursor: 'pointer', transition: 'all .15s',
                        }}
                        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--danger)'; (e.currentTarget as HTMLElement).style.color = '#fff'; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(248,113,113,.1)'; (e.currentTarget as HTMLElement).style.color = 'var(--danger)'; }}
                        title="حذف الفاتورة"
                      >
                        <span style={{ width: 14, height: 14 }}><Ic.Trash /></span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Right: Patient info sidebar ── */}
          <div className="fu d3" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Profile card */}
            <div style={{ background: '#1B3158', border: '1px solid rgba(11,31,58,0.12)', borderRadius: 'var(--r)', padding: 22 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, paddingBottom: 18, borderBottom: '1px solid var(--border)' }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: 'linear-gradient(135deg,#d8d2c8,#d8d2c8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 20, color: '#fff', boxShadow: '0 4px 14px rgba(216,210,200,.3)', flexShrink: 0 }}>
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
                { label: 'الدولة', val: patient.country },
                { label: 'المدينة', val: patient.city },
                { label: 'التصنيف', val: patient.category === 'rehab' ? 'تأهيل' : patient.category === 'performance' ? 'تحسين أداء' : 'استشفاف' },
                { label: 'نظام المتابعة', val: patient.category !== 'recovery' ? (patient.treatmentType === 'sessions' ? `جلسات (${patient.treatmentValue})` : `مدة (${patient.treatmentValue})`) : 'استشفاف عام' },
                { label: 'جهة التحويل', val: patient.referralSource === 'doctor' ? `طبيب: ${patient.referringDoctor}` : 'من تلقاء نفسه' },
              ].map((row, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: i < 9 ? '1px solid var(--border)' : 'none' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-b)' }}>{row.label}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-b)', textAlign: 'left' }}>{row.val || '—'}</span>
                </div>
              ))}
            </div>

            {/* Session stats */}
            <div style={{ background: '#1B3158', border: '1px solid rgba(11,31,58,0.12)', borderRadius: 'var(--r)', padding: 22 }}>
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

        {/* ── Edit Profile Modal ── */}
        {isEditOpen && patient && (
          <div
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.65)', backdropFilter: 'blur(8px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
            onClick={e => { if (e.target === e.currentTarget) setIsEditOpen(false); }}
          >
            <div className="fi" style={{ background: '#1B3158', border: '1px solid rgba(11,31,58,0.18)', borderRadius: 'var(--r)', padding: 28, width: '100%', maxWidth: 500, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 24px 60px rgba(0,0,0,.6)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                <h2 style={{ fontFamily: 'var(--font-d)', fontWeight: 700, fontSize: 17, color: 'var(--text)' }}>تعديل بيانات المصاب</h2>
                <button onClick={() => setIsEditOpen(false)} style={{ width: 30, height: 30, borderRadius: 7, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(11,31,58,0.12)', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ width: 14, height: 14 }}><Ic.X /></span>
                </button>
              </div>

              <form onSubmit={(e) => {
                e.preventDefault();
                const db = getDB();
                const idx = db.patients.findIndex(p => p.id === patient?.id);
                if (idx !== -1 && patient) {
                  const updated = updatePatient(patient.id, editForm);
                  setPatient(updated);
                  showSuccess("تم تحديث البيانات بنجاح");
                  setIsEditOpen(false);
                }
              }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={fld}>
                  <label style={lbl}>الاسم بالكامل</label>
                  <input style={inp} value={editForm.name || ''} onChange={e => setEditForm({ ...editForm, name: e.target.value })} required />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div style={fld}>
                    <label style={lbl}>رقم الهاتف</label>
                    <input style={inp} value={editForm.phone || ''} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} required />
                  </div>
                  <div style={fld}>
                    <label style={lbl}>السن</label>
                    <input style={inp} type="number" value={editForm.age || 0} onChange={e => setEditForm({ ...editForm, age: Number(e.target.value) })} required />
                  </div>
                </div>
                <div style={fld}>
                  <label style={lbl}>نوع الإصابة</label>
                  <input style={inp} value={editForm.injuryType || ''} onChange={e => setEditForm({ ...editForm, injuryType: e.target.value })} required />
                </div>
                <div style={fld}>
                  <label style={lbl}>ملاحظات</label>
                  <textarea
                    style={{ ...inp, minHeight: 80, resize: 'vertical', paddingTop: 10, fontFamily: 'var(--font-b)', fontSize: 13 }}
                    value={editForm.notes || ''}
                    onChange={e => setEditForm({ ...editForm, notes: e.target.value })}
                    placeholder="أدخل ملاحظات إضافية..."
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div style={fld}>
                    <label style={lbl}>الرياضة</label>
                    <input style={inp} value={editForm.sport || ''} onChange={e => setEditForm({ ...editForm, sport: e.target.value })} />
                  </div>
                  <div style={fld}>
                    <label style={lbl}>المركز</label>
                    <input style={inp} value={editForm.position || ''} onChange={e => setEditForm({ ...editForm, position: e.target.value })} />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div style={fld}>
                    <label style={lbl}>الوزن (كجم)</label>
                    <input style={inp} type="number" value={editForm.weight || 0} onChange={e => setEditForm({ ...editForm, weight: Number(e.target.value) })} />
                  </div>
                  <div style={fld}>
                    <label style={lbl}>الطول (سم)</label>
                    <input style={inp} type="number" value={editForm.height || 0} onChange={e => setEditForm({ ...editForm, height: Number(e.target.value) })} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
                  <button type="button" onClick={() => setIsEditOpen(false)} style={{ flex: 1, padding: '10px', borderRadius: 'var(--r-xs)', background: 'transparent', border: '1px solid rgba(11,31,58,0.18)', color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'var(--font-b)', fontSize: 13, fontWeight: 700 }}>
                    إلغاء
                  </button>
                  <button type="submit" style={{ flex: 2, padding: '10px', borderRadius: 'var(--r-xs)', background: 'linear-gradient(135deg,var(--gold),var(--gold-b))', color: '#FFFFFF', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-b)', fontSize: 14, fontWeight: 700 }}>
                    حفظ التغييرات
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Image Modal */}
      {selectedImage && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.9)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20
          }}
          onClick={closeImageModal}
        >
          <button
            onClick={closeImageModal}
            style={{
              position: 'absolute',
              top: 20,
              right: 20,
              width: 40,
              height: 40,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              color: 'white',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 24,
              zIndex: 1001
            }}
          >
            ✕
          </button>
          <div
            style={{
              maxWidth: '90%',
              maxHeight: '90%',
              position: 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={`data:${selectedImage.mimeType};base64,${selectedImage.base64}`}
              alt={selectedImage.caption || 'صورة المصاب'}
              style={{
                maxWidth: '100%',
                maxHeight: '85vh',
                objectFit: 'contain',
                borderRadius: 'var(--r)'
              }}
            />
            {selectedImage.caption && (
              <div
                style={{
                  background: 'rgba(0,0,0,0.7)',
                  color: 'white',
                  padding: '12px 16px',
                  borderRadius: '0 0 var(--r) var(--r)',
                  textAlign: 'center',
                  fontFamily: 'var(--font-b)',
                  fontSize: 14
                }}
              >
                {selectedImage.caption}
              </div>
            )}
            <div
              style={{
                background: 'rgba(255,255,255,0.1)',
                color: 'rgba(255,255,255,0.7)',
                padding: '8px 16px',
                borderRadius: 'var(--r-xs)',
                textAlign: 'center',
                fontFamily: 'var(--font-b)',
                fontSize: 11,
                marginTop: 8
              }}
            >
              {selectedImage.date}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default PatientDetail;
