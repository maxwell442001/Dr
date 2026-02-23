"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import { getDB, saveDB, Patient, RehabSession, Invoice, archivePatient, ClinicalNote } from '@/lib/db';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { 
  Activity, 
  CreditCard, 
  FileText, 
  History, 
  Plus, 
  Archive, 
  Download,
  ArrowRight,
  AlertTriangle,
  ClipboardCheck,
  Printer
} from 'lucide-react';
import { showSuccess } from '@/utils/toast';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import AssessmentSuite from '@/components/AssessmentSuite';
import CaseSummary from '@/components/CaseSummary';

const PatientDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [sessions, setSessions] = useState<RehabSession[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [notes, setNotes] = useState<ClinicalNote[]>([]);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);

  useEffect(() => {
    const db = getDB();
    const p = db.patients.find((p: Patient) => p.id === id);
    if (p) {
      setPatient(p);
      setSessions(db.sessions.filter((s: RehabSession) => s.patientId === id));
      setInvoices(db.invoices.filter((i: Invoice) => i.patientId === id));
      setNotes((db.notes || []).filter((n: ClinicalNote) => n.patientId === id));
    }
  }, [id]);

  if (!patient) return <Layout>جاري التحميل...</Layout>;

  const handleAddNote = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newNote: ClinicalNote = {
      id: Math.random().toString(36).substr(2, 9),
      patientId: id!,
      date: new Date().toISOString(),
      content: formData.get('content') as string,
      author: 'د. أحمد علي',
    };
    
    const db = getDB();
    if (!db.notes) db.notes = [];
    db.notes.push(newNote);
    saveDB(db);
    setNotes([...notes, newNote]);
    showSuccess('تم حفظ الملاحظة بنجاح');
    (e.target as HTMLFormElement).reset();
  };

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

  const handleAddInvoice = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newInvoice: Invoice = {
      id: Math.random().toString(36).substr(2, 9),
      patientId: id!,
      date: new Date().toISOString(),
      type: formData.get('type') as any,
      amount: Number(formData.get('amount')),
      paid: formData.get('paid') === 'on',
      description: formData.get('description') as string,
    };

    const db = getDB();
    db.invoices.push(newInvoice);
    saveDB(db);
    setInvoices([...invoices, newInvoice]);
    setIsInvoiceOpen(false);
    showSuccess('تم إصدار الفاتورة بنجاح');
  };

  const handleArchive = () => {
    archivePatient(id!);
    showSuccess('تم نقل الحالة للأرشيف');
    navigate('/patients');
  };

  const chartData = sessions.map(s => ({
    date: new Date(s.date).toLocaleDateString('ar-EG'),
    intensity: s.intensity
  }));

  const pendingAmount = invoices.filter(i => !i.paid).reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <Layout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/patients')}>
            <ArrowRight className="w-4 h-4 ml-2" />
            العودة
          </Button>
          <h1 className="text-2xl font-bold text-slate-800">{patient.name}</h1>
          <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-mono">#{patient.id}</span>
        </div>
        {pendingAmount > 0 && (
          <div className="bg-rose-50 text-rose-700 px-4 py-2 rounded-xl flex items-center gap-2 border border-rose-100 animate-pulse">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-sm font-bold">مديونية معلقة: {pendingAmount} ج.م</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="space-y-6">
          <Card className="border-none shadow-sm">
            <CardHeader><CardTitle className="text-sm font-bold">البيانات الشخصية</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">السن:</span> <span>{patient.age} سنة</span></div>
              <div className="flex justify-between"><span className="text-slate-500">الوزن:</span> <span>{patient.weight} كجم</span></div>
              <div className="flex justify-between"><span className="text-slate-500">الطول:</span> <span>{patient.height} سم</span></div>
              <div className="flex justify-between"><span className="text-slate-500">الرياضة:</span> <span>{patient.sport}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">المركز:</span> <span>{patient.position}</span></div>
            </CardContent>
          </Card>

          <div className="space-y-2">
            <Dialog open={isSummaryOpen} onOpenChange={setIsSummaryOpen}>
              <DialogTrigger asChild>
                <Button className="w-full bg-slate-800 hover:bg-slate-900 gap-2">
                  <Download className="w-4 h-4" /> توليد ملخص الحالة
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-end mb-4 print:hidden">
                  <Button onClick={() => window.print()} className="bg-blue-600 gap-2">
                    <Printer className="w-4 h-4" /> طباعة التقرير
                  </Button>
                </div>
                <CaseSummary 
                  patient={patient} 
                  sessions={sessions} 
                  metrics={getDB().metrics.filter((m: any) => m.patientId === id)} 
                  notes={notes} 
                />
              </DialogContent>
            </Dialog>
            
            <Button variant="outline" className="w-full text-rose-600 border-rose-200 hover:bg-rose-50 gap-2" onClick={handleArchive}>
              <Archive className="w-4 h-4" /> نقل للأرشيف
            </Button>
          </div>
        </div>

        <div className="lg:col-span-3">
          <Tabs defaultValue="rehab" className="w-full">
            <TabsList className="grid w-full grid-cols-4 bg-slate-100 p-1 rounded-xl">
              <TabsTrigger value="rehab" className="rounded-lg gap-2"><Activity className="w-4 h-4" /> التأهيل</TabsTrigger>
              <TabsTrigger value="assessment" className="rounded-lg gap-2"><ClipboardCheck className="w-4 h-4" /> القياسات</TabsTrigger>
              <TabsTrigger value="finance" className="rounded-lg gap-2"><CreditCard className="w-4 h-4" /> المالية</TabsTrigger>
              <TabsTrigger value="history" className="rounded-lg gap-2"><History className="w-4 h-4" /> الأرشيف</TabsTrigger>
            </TabsList>

            <TabsContent value="rehab" className="mt-6 space-y-6">
              {sessions.length > 1 && (
                <Card className="border-none shadow-sm">
                  <CardHeader><CardTitle className="text-sm font-bold">مقارنة الأحمال (الشدة التدريبية)</CardTitle></CardHeader>
                  <CardContent className="h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="date" hide />
                        <YAxis domain={[0, 10]} />
                        <Tooltip />
                        <Line type="monotone" dataKey="intensity" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              )}

              <Card className="border-none shadow-sm">
                <CardHeader><CardTitle className="text-lg">تسجيل جلسة جديدة</CardTitle></CardHeader>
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

            <TabsContent value="assessment" className="mt-6">
              <AssessmentSuite patientId={id!} />
            </TabsContent>

            <TabsContent value="finance" className="mt-6">
              <Card className="border-none shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-lg">الفواتير والمدفوعات</CardTitle>
                  <Dialog open={isInvoiceOpen} onOpenChange={setIsInvoiceOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 gap-2">
                        <Plus className="w-4 h-4" /> فاتورة جديدة
                      </Button>
                    </DialogTrigger>
                    <DialogContent dir="rtl">
                      <DialogHeader><DialogTitle className="text-right">إصدار فاتورة جديدة</DialogTitle></DialogHeader>
                      <form onSubmit={handleAddInvoice} className="space-y-4 mt-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium">الوصف</label>
                          <Input name="description" placeholder="مثال: كشف أول مرة / باقة 10 جلسات" required />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-sm font-medium">النوع</label>
                            <select name="type" className="w-full h-10 rounded-md border border-slate-200 px-3 text-sm">
                              <option value="consultation">كشف</option>
                              <option value="session">جلسة منفردة</option>
                              <option value="package">باقة</option>
                            </select>
                          </div>
                          <div className="space-y-2">
                            <label className="text-sm font-medium">المبلغ (ج.م)</label>
                            <Input name="amount" type="number" required />
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <input type="checkbox" name="paid" id="paid" className="w-4 h-4" />
                          <label htmlFor="paid" className="text-sm font-medium">تم التحصيل</label>
                        </div>
                        <Button type="submit" className="w-full bg-emerald-600">حفظ الفاتورة</Button>
                      </form>
                    </DialogContent>
                  </Dialog>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {invoices.length === 0 ? (
                      <p className="text-center py-8 text-slate-400">لا توجد فواتير مسجلة</p>
                    ) : (
                      invoices.slice().reverse().map(inv => (
                        <div key={inv.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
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

            <TabsContent value="history" className="mt-6 space-y-6">
              <Card className="border-none shadow-sm">
                <CardHeader><CardTitle className="text-lg">إضافة ملاحظة إكلينيكية</CardTitle></CardHeader>
                <CardContent>
                  <form onSubmit={handleAddNote} className="space-y-4">
                    <Textarea 
                      name="content" 
                      placeholder="اكتب ملاحظاتك حول تطور الحالة، التوصيات، أو أي ملاحظات طبية هامة..." 
                      className="min-h-[120px]"
                      required
                    />
                    <Button type="submit" className="bg-purple-600 hover:bg-purple-700 gap-2">
                      <Plus className="w-4 h-4" /> حفظ الملاحظة
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <div className="space-y-4">
                <h3 className="font-bold text-slate-700">سجل الملاحظات السابقة</h3>
                {notes.slice().reverse().map((n) => (
                  <div key={n.id} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded">{n.author}</span>
                      <span className="text-xs text-slate-400">{new Date(n.date).toLocaleDateString('ar-EG')}</span>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">{n.content}</p>
                  </div>
                ))}
                {notes.length === 0 && (
                  <p className="text-center py-8 text-slate-400">لا توجد ملاحظات مسجلة حالياً</p>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
};

export default PatientDetail;