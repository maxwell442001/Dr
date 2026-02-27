"use client";

import React from 'react';
import { Patient, RehabSession, ClinicalMetric, ClinicalNote } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, ClipboardCheck, FileText, User } from 'lucide-react';

interface CaseSummaryProps {
  patient: Patient;
  sessions: RehabSession[];
  metrics: ClinicalMetric[];
  notes: ClinicalNote[];
}

const CaseSummary = ({ patient, sessions, metrics, notes }: CaseSummaryProps) => {
  return (
    <div className="p-8 bg-white text-slate-900 space-y-8 max-w-4xl mx-auto border border-slate-200 rounded-xl shadow-lg print:shadow-none print:border-none" dir="rtl">
      {/* Header */}
      <div className="flex justify-between items-start border-b-2 border-blue-600 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-blue-600">RehabPro - تقرير حالة</h1>
          <p className="text-slate-500 mt-1">تاريخ التقرير: {new Date().toLocaleDateString('ar-EG')}</p>
        </div>
        <div className="text-left">
          <p className="font-bold">د. أحمد علي</p>
          <p className="text-sm text-slate-500">أخصائي تأهيل رياضي</p>
        </div>
      </div>

      {/* Patient Info */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-lg">
        <div><p className="text-xs text-slate-500">الاسم</p><p className="font-bold">{patient.name}</p></div>
        <div><p className="text-xs text-slate-500">السن</p><p className="font-bold">{patient.age} سنة</p></div>
        <div><p className="text-xs text-slate-500">الرياضة</p><p className="font-bold">{patient.sport}</p></div>
        <div><p className="text-xs text-slate-500">المركز</p><p className="font-bold">{patient.position}</p></div>
      </div>

      {/* Clinical Progress */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2 border-r-4 border-blue-600 pr-3">
          <ClipboardCheck className="w-5 h-5 text-blue-600" />
          آخر القياسات والنتائج
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {metrics.slice(-4).map((m) => (
            <div key={m.id} className="border border-slate-100 p-3 rounded-lg flex justify-between items-center">
              <div>
                <p className="text-sm font-bold">{m.name}</p>
                <p className="text-xs text-slate-500">{new Date(m.date).toLocaleDateString('ar-EG')}</p>
              </div>
              <div className="text-left">
                <p className="text-blue-600 font-bold">{m.affectedValue} {m.unit}</p>
                {m.unaffectedValue && <p className="text-[10px] text-slate-400">السليم: {m.unaffectedValue}</p>}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Rehab Summary */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2 border-r-4 border-emerald-600 pr-3">
          <Activity className="w-5 h-5 text-emerald-600" />
          ملخص جلسات التأهيل
        </h2>
        <p className="text-sm text-slate-600">إجمالي الجلسات المنفذة: <span className="font-bold">{sessions.length} جلسة</span></p>
        <div className="space-y-2">
          {sessions.slice(-3).reverse().map((s) => (
            <div key={s.id} className="text-sm p-2 bg-slate-50 rounded border-r-2 border-slate-200">
              <span className="font-bold">{s.exercise}</span> - {s.sets}×{s.reps} (شدة: {s.intensity}/10)
            </div>
          ))}
        </div>
      </section>

      {/* Clinical Notes */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2 border-r-4 border-purple-600 pr-3">
          <FileText className="w-5 h-5 text-purple-600" />
          التوصيات والملاحظات الإكلينيكية
        </h2>
        <div className="space-y-4">
          {notes.length === 0 ? (
            <p className="text-sm text-slate-400 italic">لا توجد ملاحظات مسجلة</p>
          ) : (
            notes.slice(-2).map((n) => (
              <div key={n.id} className="text-sm text-slate-700 leading-relaxed">
                <p className="font-bold text-xs text-slate-400 mb-1">{new Date(n.date).toLocaleDateString('ar-EG')}</p>
                {n.content}
              </div>
            ))
          )}
        </div>
      </section>

      {/* Footer */}
      <div className="pt-8 border-t border-slate-100 text-center text-[10px] text-slate-400">
        هذا التقرير تم توليده آلياً بواسطة نظام RehabPro لإدارة التأهيل الرياضي
      </div>
    </div>
  );
};

export default CaseSummary;
