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
  Activity, CreditCard, History, Plus, Archive, Download, ArrowRight, TrendingUp 
} from 'lucide-react';
import { showSuccess } from '@/utils/toast';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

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

  // تحضير بيانات الرسم البياني (تقنين الأحمال)
  const chartData = sessions.map((s, index) => ({
    name: `جلسة ${index + 1}`,
    intensity: s.intensity,
    volume: s.sets * s.reps
  }));

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/patients')}>
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{patient.name}</h1>
            <p className="text-sm text-slate-500">إصابة: {patient.injuryType || 'غير محدد'}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="text-rose-600 border-rose-200" onClick={() => archivePatient(id!)}>
            <Archive className="w-4 h-4 ml-2" /> أرشفة
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="rehab">
            <TabsList className="bg-white border border-slate-200">
              <TabsTrigger value="rehab">برنامج التأهيل</TabsTrigger>
              <TabsTrigger value="loading">تقنين الأحمال</TabsTrigger>
              <TabsTrigger value="finance">السجل المالي</TabsTrigger>
            </TabsList>

            <TabsContent value="rehab" className="mt-4 space-y-4">
              <Card>
                <CardHeader><CardTitle className="text-md">إضافة نشاط تدريبي</CardTitle></CardHeader>
                <CardContent>
                  <form onSubmit={handleAddSession} className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Input name="exercise" placeholder="التمرين" className="col-span-2" required />
                    <Input name="sets" type="number" placeholder="مجموعات" required />
                    <Input name="reps" type="number" placeholder="تكرارات" required />
                    <Input name="intensity" type="number" placeholder="الشدة (1-10)" min="1" max="10" required />
                    <Input name="notes" placeholder="ملاحظات" className="col-span-2" />
                    <Button type="submit" className="bg-blue-600 col-span-1">حفظ</Button>
                  </form>
                </CardContent>
              </Card>

              <div className="space-y-2">
                {sessions.slice().reverse().map((s) => (
                  <div key={s.id} className="bg-white p-4 rounded-lg border border-slate-100 flex justify-between">
                    <div>
                      <p className="font-bold">{s.exercise}</p>
                      <p className="text-xs text-slate-500">{s.sets} مجموعات × {s.reps} تكرار</p>
                    </div>
                    <div className="text-left">
                      <span className="text-blue-600 font-bold">الشدة: {s.intensity}</span>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="loading" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-md flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-blue-600" />
                    مخطط تقدم الأحمال (Intensity Progression)
                  </CardTitle>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" />
                      <YAxis domain={[0, 10]} />
                      <Tooltip />
                      <Line type="monotone" dataKey="intensity" stroke="#2563eb" strokeWidth={3} dot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-sm">معلومات اللاعب</CardTitle></CardHeader>
            <CardContent className="text-sm space-y-2">
              <div className="flex justify-between"><span>الرياضة:</span> <span className="font-medium">{patient.sport}</span></div>
              <div className="flex justify-between"><span>المركز:</span> <span className="font-medium">{patient.position}</span></div>
              <div className="flex justify-between"><span>الوزن/الطول:</span> <span className="font-medium">{patient.weight}كجم / {patient.height}سم</span></div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default PatientDetail;