"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import { getDB, saveDB, Patient, RehabSession, Invoice, archivePatient } from '@/lib/db';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Activity, 
  CreditCard, 
  FileText, 
  History, 
  Plus, 
  Archive, 
  Download,
  ArrowRight
} from 'lucide-react';
import { showSuccess } from '@/utils/toast';

const PatientDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [sessions, setSessions] = useState<RehabSession[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  useEffect(() => {
    const db = getDB();
    const p = db.patients.find((p: Patient) => p.id === id);
    if (p) {
      setPatient(p);
      setSessions(db.sessions.filter((s: RehabSession) => s.patientId === id));
      setInvoices(db.invoices.filter((i: Invoice) => i.patientId === id));
    }
  }, [id]);

  if (!patient) return <Layout>جاري التحميل...</Layout>;

  const handleAddSession = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newSession: RehabSession = {
      id: Math.random().toString(36).substr(2, 9),
      patientId: id!,
      date: new Date().toISOString(),
      exercise: formData.get('exercise') as string,
      reps: Number(formData.get('reps')),
      sets: Number(formData.get('sets')),
      intensity: Number(formData.get('intensity')),
      notes: formData.get('notes') as string,
    };
    
    const db = getDB();
    db.sessions.push(newSession);
    saveDB(db);
    setSessions([...sessions, newSession]);
    showSuccess('تم تسجيل الجلسة بنجاح');
    (e.target as HTMLFormElement).reset();
  };

  const handleArchive = () => {
    archivePatient(id!);
    showSuccess('تم نقل الحالة للأرشيف');
    navigate('/patients');
  };

  const generateSummary = () => {
    const summary = `
      تقرير ملخص الحالة (Discharge Summary)
      ----------------------------------
      الاسم: ${patient.name}
      الرقم التعريفي: ${patient.id}
      الرياضة: ${patient.sport}
      إجمالي الجلسات: ${sessions.length}
      آخر شدة تدريبية: ${sessions[sessions.length - 1]?.intensity || 0}/10
      الحالة المالية: ${invoices.every(i => i.paid) ? 'خالص' : 'يوجد مديونية'}
    `;
    const blob = new Blob([summary], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `summary-${patient.name}.txt`;
    a.click();
  };

  return (
    <Layout>
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="sm" onClick={() => navigate('/patients')}>
          <ArrowRight className="w-4 h-4 ml-2" />
          العودة للقائمة
        </Button>
        <h1 className="text-2xl font-bold text-slate-800">{patient.name}</h1>
        <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-mono">#{patient.id}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Info */}
        <div className="space-y-6">
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm font-bold">البيانات الشخصية</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">السن:</span> <span>{patient.age} سنة</span></div>
              <div className="flex justify-between"><span className="text-slate-500">الوزن:</span> <span>{patient.weight} كجم</span></div>
              <div className="flex justify-between"><span className="text-slate-500">الطول:</span> <span>{patient.height} سم</span></div>
              <div className="flex justify-between"><span className="text-slate-500">الرياضة:</span> <span>{patient.sport}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">المركز:</span> <span>{patient.position}</span></div>
            </CardContent>
          </Card>

          <div className="space-y-2">
            <Button className="w-full bg-slate-800 hover:bg-slate-900 gap-2" onClick={generateSummary}>
              <Download className="w-4 h-4" />
              توليد ملخص الحالة
            </Button>
            <Button variant="outline" className="w-full text-rose-600 border-rose-200 hover:bg-rose-50 gap-2" onClick={handleArchive}>
              <Archive className="w-4 h-4" />
              نقل للأرشيف
            </Button>
          </div>
        </div>

        {/* Main Tabs */}
        <div className="lg:col-span-3">
          <Tabs defaultValue="rehab" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-slate-100 p-1 rounded-xl">
              <TabsTrigger value="rehab" className="rounded-lg gap-2"><Activity className="w-4 h-4" /> التأهيل</TabsTrigger>
              <TabsTrigger value="finance" className="rounded-lg gap-2"><CreditCard className="w-4 h-4" /> المالية</TabsTrigger>
              <TabsTrigger value="history" className="rounded-lg gap-2"><History className="w-4 h-4" /> الأرشيف الطبي</TabsTrigger>
            </TabsList>

            <TabsContent value="rehab" className="mt-6 space-y-6">
              <Card className="border-none shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg">تسجيل جلسة جديدة</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddSession} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-medium">نوع التمرين</label>
                      <Input name="exercise" placeholder="مثال: تقوية عضلات الفخذ" required />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-medium">المجموعات × التكرارات</label>
                      <div className="flex gap-2">
                        <Input name="sets" type="number" placeholder="مجموعات" required />
                        <Input name="reps" type="number" placeholder="تكرارات" required />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-medium">الشدة (1-10)</label>
                      <Input name="intensity" type="number" min="1" max="10" required />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-xs font-medium">ملاحظات إضافية</label>
                      <Input name="notes" placeholder="أي ملاحظات حول الأداء أو الألم..." />
                    </div>
                    <div className="flex items-end">
                      <Button type="submit" className="w-full bg-blue-600">تسجيل الجلسة</Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              <div className="space-y-4">
                <h3 className="font-bold text-slate-700">سجل الجلسات السابقة</h3>
                {sessions.slice().reverse().map((s) => (
                  <div key={s.id} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex justify-between items-center">
                    <div>
                      <p className="font-bold text-slate-800">{s.exercise}</p>
                      <p className="text-xs text-slate-500">
                        {new Date(s.date).toLocaleDateString('ar-EG')} | {s.sets} مجموعات × {s.reps} تكرار
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-slate-400 mb-1">الشدة</p>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        s.intensity > 7 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {s.intensity}/10
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="finance" className="mt-6">
              <Card className="border-none shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-lg">الفواتير والمدفوعات</CardTitle>
                  <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 gap-2">
                    <Plus className="w-4 h-4" /> فاتورة جديدة
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {invoices.length === 0 ? (
                      <p className="text-center py-8 text-slate-400">لا توجد فواتير مسجلة</p>
                    ) : (
                      invoices.map(inv => (
                        <div key={inv.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                          <div>
                            <p className="font-medium">{inv.description}</p>
                            <p className="text-xs text-slate-500">{new Date(inv.date).toLocaleDateString('ar-EG')}</p>
                          </div>
                          <div className="text-left">
                            <p className="font-bold text-slate-800">{inv.amount} ج.م</p>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full ${inv.paid ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                              {inv.paid ? 'مدفوع' : 'غير مدفوع'}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="history" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="border-dashed border-2 border-slate-200 bg-slate-50/50 flex flex-col items-center justify-center p-8 text-center">
                  <FileText className="w-12 h-12 text-slate-300 mb-4" />
                  <p className="text-sm text-slate-500 mb-4">رفع صور الأشعة (X-ray, MRI)</p>
                  <Button variant="outline" size="sm">اختيار ملفات</Button>
                </Card>
                <Card className="border-dashed border-2 border-slate-200 bg-slate-50/50 flex flex-col items-center justify-center p-8 text-center">
                  <Activity className="w-12 h-12 text-slate-300 mb-4" />
                  <p className="text-sm text-slate-500 mb-4">فيديوهات تقييم الحركة</p>
                  <Button variant="outline" size="sm">اختيار ملفات</Button>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
};

export default PatientDetail;