"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import { getDB, saveDB, Patient, RehabSession, Invoice, archivePatient, ClinicalNote, ClinicalMetric, REHAB_PHASES, updatePatient } from '@/lib/db';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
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
  Printer,
  Trophy,
  Zap,
  CheckCircle2,
  Calendar,
  Stethoscope,
  Flag,
  Settings,
  Wallet
} from 'lucide-react';
import { showSuccess, showError } from '@/utils/toast';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import AssessmentSuite from '@/components/AssessmentSuite';
import CaseSummary from '@/components/CaseSummary';
import ReturnToPlay from '@/components/ReturnToPlay';
import PhaseTracker from '@/components/PhaseTracker';
import InvoicePrint from '@/components/InvoicePrint';

const PatientDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [sessions, setSessions] = useState<RehabSession[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [notes, setNotes] = useState<ClinicalNote[]>([]);
  const [metrics, setMetrics] = useState<ClinicalMetric[]>([]);
  const [painLevel, setPainLevel] = useState(0);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const loadData = () => {
    const db = getDB();
    const p = db.patients.find((p: Patient) => p.id === id);
    if (p) {
      setPatient(p);
      setSessions(db.sessions.filter((s: RehabSession) => s.patientId === id));
      setInvoices(db.invoices.filter((i: Invoice) => i.patientId === id));
      setNotes((db.notes || []).filter((n: ClinicalNote) => n.patientId === id));
      setMetrics((db.metrics || []).filter((m: ClinicalMetric) => m.patientId === id));
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  if (!patient) return <Layout>جاري التحميل...</Layout>;

  const handleAddSession = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const usePackage = formData.get('usePackage') === 'on';

    if (usePackage && patient.packageBalance <= 0) {
      showError('رصيد الباقة غير كافٍ. يرجى شحن باقة جديدة.');
      return;
    }

    const newSession: RehabSession = {
      id: Math.random().toString(36).substr(2, 9),
      patientId: id!,
      date: new Date().toISOString(),
      exercise: formData.get('exercise') as string,
      reps: Number(formData.get('reps')),
      sets: Number(formData.get('sets')),
      intensity: Number(formData.get('intensity')),
      painLevel: painLevel,
      notes: formData.get('notes') as string,
      isPackageSession: usePackage
    };
    
    const db = getDB();
    db.sessions.push(newSession);
    
    if (usePackage) {
      db.patients = db.patients.map((p: Patient) => 
        p.id === id ? { ...p, packageBalance: p.packageBalance - 1 } : p
      );
    }

    saveDB(db);
    loadData();
    showSuccess(usePackage ? 'تم تسجيل الجلسة وخصمها من الباقة' : 'تم تسجيل الجلسة بنجاح');
    (e.target as HTMLFormElement).reset();
    setPainLevel(0);
  };

  const handleAddInvoice = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const type = formData.get('type') as any;
    const sessionsCount = type === 'package' ? Number(formData.get('sessionsCount')) : undefined;

    const newInvoice: Invoice = {
      id: Math.random().toString(36).substr(2, 9),
      patientId: id!,
      date: new Date().toISOString(),
      type,
      amount: Number(formData.get('amount')),
      paid: formData.get('paid') === 'on',
      description: formData.get('description') as string,
      paymentMethod: formData.get('paymentMethod') as any,
      sessionsCount
    };

    const db = getDB();
    db.invoices.push(newInvoice);

    if (type === 'package' && sessionsCount) {
      db.patients = db.patients.map((p: Patient) => 
        p.id === id ? { 
          ...p, 
          packageBalance: p.packageBalance + sessionsCount,
          packageTotal: p.packageTotal + sessionsCount
        } : p
      );
    }

    saveDB(db);
    loadData();
    setIsInvoiceOpen(false);
    showSuccess('تم إصدار الفاتورة وتحديث الرصيد');
  };

  const toggleInvoiceStatus = (invoiceId: string) => {
    const db = getDB();
    db.invoices = db.invoices.map((inv: Invoice) => 
      inv.id === invoiceId ? { ...inv, paid: !inv.paid } : inv
    );
    saveDB(db);
    loadData();
    showSuccess('تم تحديث حالة الدفع');
  };

  const pendingAmount = invoices.filter(i => !i.paid).reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <Layout>
      {/* Quick Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card className={`border-none shadow-sm text-white ${patient.packageBalance <= 2 ? 'bg-gradient-to-br from-amber-500 to-amber-600 animate-pulse' : 'bg-gradient-to-br from-blue-600 to-blue-700'}`}>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="bg-white/20 p-3 rounded-2xl"><Wallet className="w-6 h-6" /></div>
            <div>
              <p className="text-blue-100 text-xs">رصيد الباقة</p>
              <h3 className="text-2xl font-bold">{patient.packageBalance} <span className="text-xs font-normal opacity-80">جلسة متبقية</span></h3>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-gradient-to-br from-emerald-600 to-emerald-700 text-white">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="bg-white/20 p-3 rounded-2xl"><Activity className="w-6 h-6" /></div>
            <div>
              <p className="text-emerald-100 text-xs">إجمالي الجلسات</p>
              <h3 className="text-2xl font-bold">{sessions.length} <span className="text-xs font-normal opacity-80">جلسة</span></h3>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-gradient-to-br from-rose-600 to-rose-700 text-white">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="bg-white/20 p-3 rounded-2xl"><AlertTriangle className="w-6 h-6" /></div>
            <div>
              <p className="text-rose-100 text-xs">آخر مستوى ألم</p>
              <h3 className="text-2xl font-bold">{sessions.length > 0 ? sessions[sessions.length - 1].painLevel : 0}/10</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-gradient-to-br from-slate-800 to-slate-900 text-white">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="bg-white/20 p-3 rounded-2xl"><Trophy className="w-6 h-6" /></div>
            <div>
              <p className="text-slate-400 text-xs">المرحلة الحالية</p>
              <h3 className="text-lg font-bold leading-tight">{patient.currentPhase}/5</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/patients')}>
            <ArrowRight className="w-4 h-4 ml-2" />
            العودة
          </Button>
          <h1 className="text-2xl font-bold text-slate-800">{patient.name}</h1>
          <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-mono">#{patient.id}</span>
        </div>
        <div className="flex items-center gap-2">
          {pendingAmount > 0 && (
            <div className="bg-rose-50 text-rose-700 px-4 py-2 rounded-xl flex items-center gap-2 border border-rose-100 animate-bounce">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-sm font-bold">مديونية متأخرة: {pendingAmount} ج.م</span>
            </div>
          )}
          <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Settings className="w-4 h-4" /> تعديل البيانات
              </Button>
            </DialogTrigger>
            <DialogContent dir="rtl">
              <DialogHeader><DialogTitle className="text-right">تعديل بيانات المريض</DialogTitle></DialogHeader>
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                updatePatient(id!, {
                  name: formData.get('name') as string,
                  phone: formData.get('phone') as string,
                  limbLength: Number(formData.get('limbLength')),
                  diagnosis: formData.get('diagnosis') as string
                });
                loadData();
                setIsEditOpen(false);
                showSuccess('تم التحديث');
              }} className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">الاسم</label>
                    <Input name="name" defaultValue={patient.name} required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">الهاتف</label>
                    <Input name="phone" defaultValue={patient.phone} required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">طول الطرف (سم)</label>
                    <Input name="limbLength" type="number" step="0.1" defaultValue={patient.limbLength} />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">التشخيص</label>
                  <Textarea name="diagnosis" defaultValue={patient.diagnosis} />
                </div>
                <Button type="submit" className="w-full bg-blue-600">حفظ التعديلات</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="space-y-6">
          <Card className="border-none shadow-sm">
            <CardHeader><CardTitle className="text-sm font-bold flex items-center gap-2"><Stethoscope className="w-4 h-4" /> البيانات السريرية</CardTitle></CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex justify-between border-b border-slate-50 pb-2">
                <span className="text-slate-500">تاريخ الإصابة:</span> 
                <span className="font-medium">{patient.injuryDate ? new Date(patient.injuryDate).toLocaleDateString('ar-EG') : '-'}</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 pb-2">
                <span className="text-slate-500">تاريخ العملية:</span> 
                <span className="font-medium">{patient.surgeryDate ? new Date(patient.surgeryDate).toLocaleDateString('ar-EG') : '-'}</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 pb-2">
                <span className="text-slate-500">الرياضة:</span> 
                <span className="font-medium">{patient.sport} ({patient.position})</span>
              </div>
              <div className="space-y-1">
                <span className="text-slate-500">التشخيص:</span>
                <p className="bg-slate-50 p-2 rounded text-xs italic">{patient.diagnosis || 'لم يتم إدخال تشخيص محدد'}</p>
              </div>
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
                <CaseSummary patient={patient} sessions={sessions} metrics={metrics} notes={notes} />
              </DialogContent>
            </Dialog>
            <Button variant="outline" className="w-full text-rose-600 border-rose-200 hover:bg-rose-50 gap-2" onClick={() => archivePatient(id!)}>
              <Archive className="w-4 h-4" /> نقل للأرشيف
            </Button>
          </div>
        </div>

        <div className="lg:col-span-3">
          <Tabs defaultValue="rehab" className="w-full">
            <TabsList className="grid w-full grid-cols-6 bg-slate-100 p-1 rounded-xl">
              <TabsTrigger value="roadmap" className="rounded-lg gap-2"><Flag className="w-4 h-4" /> الخارطة</TabsTrigger>
              <TabsTrigger value="rehab" className="rounded-lg gap-2"><Activity className="w-4 h-4" /> التأهيل</TabsTrigger>
              <TabsTrigger value="assessment" className="rounded-lg gap-2"><ClipboardCheck className="w-4 h-4" /> القياسات</TabsTrigger>
              <TabsTrigger value="rtp" className="rounded-lg gap-2"><Trophy className="w-4 h-4" /> RTP</TabsTrigger>
              <TabsTrigger value="finance" className="rounded-lg gap-2"><CreditCard className="w-4 h-4" /> المالية</TabsTrigger>
              <TabsTrigger value="history" className="rounded-lg gap-2"><History className="w-4 h-4" /> الملاحظات</TabsTrigger>
            </TabsList>

            <TabsContent value="roadmap" className="mt-6">
              <Card className="border-none shadow-sm">
                <CardHeader><CardTitle className="text-lg font-bold">خارطة طريق التأهيل السريري</CardTitle></CardHeader>
                <CardContent><PhaseTracker patient={patient} onUpdate={loadData} /></CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="rehab" className="mt-6 space-y-6">
              <Card className="border-none shadow-sm">
                <CardHeader><CardTitle className="text-lg">تسجيل جلسة جديدة</CardTitle></CardHeader>
                <CardContent>
                  <form onSubmit={handleAddSession} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                    </div>
                    <div className="flex items-center justify-between bg-blue-50 p-4 rounded-xl border border-blue-100">
                      <div className="flex items-center gap-2">
                        <input type="checkbox" name="usePackage" id="usePackage" className="w-4 h-4" defaultChecked={patient.packageBalance > 0} />
                        <label htmlFor="usePackage" className="text-sm font-bold text-blue-800">خصم من رصيد الباقة (المتبقي: {patient.packageBalance})</label>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-xs font-medium">مستوى الألم:</span>
                        <span className="text-lg font-bold text-rose-600">{painLevel}/10</span>
                        <Slider value={[painLevel]} onValueChange={(v) => setPainLevel(v[0])} max={10} step={1} className="w-32" />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <Button type="submit" className="bg-blue-600 px-8">تسجيل الجلسة</Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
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
                    <DialogContent dir="rtl" className="sm:max-w-[500px]">
                      <DialogHeader><DialogTitle className="text-right">إصدار فاتورة جديدة</DialogTitle></DialogHeader>
                      <form onSubmit={handleAddInvoice} className="space-y-4 mt-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium">نوع الخدمة</label>
                          <select name="type" className="w-full h-10 rounded-md border border-slate-200 px-3 text-sm" required>
                            <option value="consultation">كشف طبي</option>
                            <option value="session">جلسة منفردة</option>
                            <option value="package">باقة جلسات</option>
                            <option value="assessment">قياسات حركية</option>
                            <option value="special_device">أجهزة خاصة</option>
                          </select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-sm font-medium">المبلغ (ج.م)</label>
                            <Input name="amount" type="number" required />
                          </div>
                          <div className="space-y-2">
                            <label className="text-sm font-medium">طريقة الدفع</label>
                            <select name="paymentMethod" className="w-full h-10 rounded-md border border-slate-200 px-3 text-sm">
                              <option value="cash">كاش</option>
                              <option value="transfer">تحويل</option>
                            </select>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">عدد الجلسات (للباقات فقط)</label>
                          <Input name="sessionsCount" type="number" placeholder="مثال: 12" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">الوصف</label>
                          <Input name="description" placeholder="مثال: باقة تأهيل صليبي" required />
                        </div>
                        <div className="flex items-center gap-2">
                          <input type="checkbox" name="paid" id="paid" className="w-4 h-4" defaultChecked />
                          <label htmlFor="paid" className="text-sm font-medium">تم التحصيل</label>
                        </div>
                        <Button type="submit" className="w-full bg-emerald-600">حفظ وإصدار الفاتورة</Button>
                      </form>
                    </DialogContent>
                  </Dialog>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {invoices.slice().reverse().map(inv => (
                      <div key={inv.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-4">
                          <div className={`p-2 rounded-lg ${inv.paid ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                            <CreditCard className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-bold text-sm">{inv.description}</p>
                            <p className="text-[10px] text-slate-500">{new Date(inv.date).toLocaleDateString('ar-EG')} • {inv.paymentMethod === 'cash' ? 'كاش' : 'تحويل'}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-left">
                            <p className="font-bold text-blue-600">{inv.amount} ج.م</p>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full ${inv.paid ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                              {inv.paid ? 'مدفوع' : 'غير مدفوع'}
                            </span>
                          </div>
                          <div className="flex gap-1">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button size="sm" variant="outline" className="h-8 w-8 p-0" onClick={() => setSelectedInvoice(inv)}>
                                  <Printer className="w-4 h-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-[160mm] max-h-[90vh] overflow-y-auto">
                                <div className="flex justify-end mb-4 print:hidden">
                                  <Button onClick={() => window.print()} className="bg-blue-600 gap-2">
                                    <Printer className="w-4 h-4" /> طباعة الفاتورة
                                  </Button>
                                </div>
                                <InvoicePrint patient={patient} invoice={inv} />
                              </DialogContent>
                            </Dialog>
                            {!inv.paid && (
                              <Button size="sm" variant="outline" className="h-8 w-8 p-0 text-emerald-600 border-emerald-200" onClick={() => toggleInvoiceStatus(inv.id)}>
                                <CheckCircle2 className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* ... بقية التبويبات (assessment, rtp, history) كما هي */}
            <TabsContent value="assessment" className="mt-6"><AssessmentSuite patientId={id!} /></TabsContent>
            <TabsContent value="rtp" className="mt-6"><ReturnToPlay patientId={id!} patient={patient} /></TabsContent>
            <TabsContent value="history" className="mt-6 space-y-6">
              <Card className="border-none shadow-sm">
                <CardHeader><CardTitle className="text-lg">إضافة ملاحظة إكلينيكية</CardTitle></CardHeader>
                <CardContent>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    const db = getDB();
                    if (!db.notes) db.notes = [];
                    db.notes.push({
                      id: Math.random().toString(36).substr(2, 9),
                      patientId: id!,
                      date: new Date().toISOString(),
                      content: formData.get('content') as string,
                      author: 'د. أحمد علي'
                    });
                    saveDB(db);
                    loadData();
                    (e.target as HTMLFormElement).reset();
                    showSuccess('تم الحفظ');
                  }} className="space-y-4">
                    <Textarea name="content" placeholder="اكتب ملاحظاتك..." required />
                    <Button type="submit" className="bg-purple-600">حفظ الملاحظة</Button>
                  </form>
                </CardContent>
              </Card>
              <div className="space-y-4">
                {notes.slice().reverse().map(n => (
                  <div key={n.id} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                    <div className="flex justify-between mb-2"><span className="text-xs font-bold text-purple-600">{n.author}</span><span className="text-xs text-slate-400">{new Date(n.date).toLocaleDateString('ar-EG')}</span></div>
                    <p className="text-sm text-slate-700">{n.content}</p>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
};

export default PatientDetail;