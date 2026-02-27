"use client";

import React from 'react';
import { CLINIC_INFO, Patient, Invoice } from '@/lib/db';
import { Activity, Phone, MapPin, Hash } from 'lucide-react';

interface InvoicePrintProps {
  patient: Patient;
  invoice: Invoice;
}

const InvoicePrint = ({ patient, invoice }: InvoicePrintProps) => {
  const serviceLabels: Record<string, string> = {
    consultation: 'كشف طبي',
    session: 'جلسة تأهيل منفردة',
    package: 'باقة جلسات تأهيل',
    assessment: 'قياسات حركية',
    special_device: 'استخدام أجهزة خاصة'
  };

  return (
    <div className="p-8 bg-white text-slate-900 max-w-[148mm] mx-auto border border-slate-200 shadow-sm print:shadow-none print:border-none" dir="rtl">
      {/* Header */}
      <div className="flex justify-between items-start border-b-2 border-blue-600 pb-4 mb-6">
        <div className="flex items-center gap-2">
          <Activity className="w-8 h-8 text-blue-600" />
          <div>
            <h1 className="text-xl font-bold text-blue-600">{CLINIC_INFO.name}</h1>
            <p className="text-[10px] text-slate-500">مركز التأهيل الرياضي المتخصص</p>
          </div>
        </div>
        <div className="text-left text-[10px] text-slate-500">
          <div className="flex items-center justify-end gap-1"><MapPin className="w-3 h-3" /> {CLINIC_INFO.address}</div>
          <div className="flex items-center justify-end gap-1"><Phone className="w-3 h-3" /> {CLINIC_INFO.phone}</div>
          <div className="flex items-center justify-end gap-1"><Hash className="w-3 h-3" /> س.ت: {CLINIC_INFO.taxId}</div>
        </div>
      </div>

      {/* Invoice Info */}
      <div className="grid grid-cols-2 gap-4 mb-6 bg-slate-50 p-3 rounded-lg text-sm">
        <div>
          <p className="text-slate-500 text-[10px]">بيانات المصاب</p>
          <p className="font-bold">{patient.name}</p>
          <p className="text-[10px] font-mono">ID: {patient.id}</p>
        </div>
        <div className="text-left">
          <p className="text-slate-500 text-[10px]">تفاصيل الفاتورة</p>
          <p className="font-bold">رقم: {invoice.id.toUpperCase()}</p>
          <p className="text-[10px]">{new Date(invoice.date).toLocaleDateString('ar-EG')}</p>
        </div>
      </div>

      {/* Table */}
      <table className="w-full mb-8 text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-slate-500">
            <th className="text-right py-2 font-medium">الخدمة</th>
            <th className="text-center py-2 font-medium">الكمية</th>
            <th className="text-left py-2 font-medium">السعر</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-slate-100">
            <td className="py-4">
              <p className="font-bold">{serviceLabels[invoice.type]}</p>
              <p className="text-[10px] text-slate-500">{invoice.description}</p>
            </td>
            <td className="text-center py-4">{invoice.sessionsCount || 1}</td>
            <td className="text-left py-4 font-bold">{invoice.amount} ج.م</td>
          </tr>
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-between items-center border-t-2 border-slate-100 pt-4">
        <div>
          <p className="text-[10px] text-slate-500">طريقة الدفع</p>
          <p className="font-bold text-sm">{invoice.paymentMethod === 'cash' ? 'نقداً (Cash)' : 'تحويل بنكي'}</p>
        </div>
        <div className="text-left">
          <div className="flex items-center gap-8 justify-end">
            <span className="text-slate-500">الإجمالي:</span>
            <span className="text-xl font-bold text-blue-600">{invoice.amount} ج.م</span>
          </div>
          <p className={`text-[10px] font-bold mt-1 ${invoice.paid ? 'text-emerald-600' : 'text-rose-600'}`}>
            {invoice.paid ? 'تم التحصيل بالكامل' : 'متبقي للمركز'}
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-12 pt-4 border-t border-slate-100 text-center text-[8px] text-slate-400">
        شكراً لثقتكم بمركز RehabPro. نتمنى لكم شفاءً عاجلاً وعودة قوية للملاعب.
      </div>
    </div>
  );
};

export default InvoicePrint;
