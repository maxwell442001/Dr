"use client";

import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { getDB, saveDB, RehabSession, Patient } from '@/lib/db';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Activity, User, Plus, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { showSuccess, showError } from '@/utils/toast';

const Rehab = () => {
  const [sessions, setSessions] = useState<(RehabSession & { patientName: string })[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [painLevel, setPainLevel] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  const loadData = () => {
    const db = getDB();
    const activePatients = db.patients.filter((p: Patient) => p.status === 'active');
    setPatients(activePatients);

    const allSessions = db.sessions.map((s: RehabSession) => {
      const patient = db.patients.find((p: Patient) => p.id === s.patientId);
      return { ...s, patientName: patient?.name || 'مريض غير معروف' };
    });
    setSessions(allSessions.reverse());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddSession = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const patientId = formData.get('patientId') as string;
    const usePackage = formData.get('usePackage') === 'on';

    const patient = patients.find(p => p.id === patientId);
    if (usePackage && (!patient || patient.packageBalance <= 0)) {
      showError('رصيد الباقة غير كافٍ لهذا المريض.');
      return;
    }

    const newSession: RehabSession = {
      id: Math.random().toString(36).substr(2, 9),
      patientId,
      date: new Date().toISOString(),
      exercise: formData.get('exercise') as string,
      reps: Number(formData.get('reps')),
      sets: Number(formData.get('sets')),
      intensity: Number(formData.get('intensity')),
      painLevel: painLevel,
      isPackageSession: usePackage
    };

    const db = getDB();
    db.sessions.push(newSession);

    if (usePackage) {
      db.patients = db.patients.map((p: Patient) => 
        p.id === patientId ? { ...p, packageBalance: p.packageBalance - 1 } : p
      );
    }

    saveDB(db);
    loadData();
    setIsAddOpen(false);
    showSuccess('تم تسجيل الجلسة بنجاح');
    setPainLevel(0);
  };

  const filteredSessions = sessions.filter(s => 
    s.patientName.includes(searchTerm) || s.exercise.includes(searchTerm)
  );

  return (
    <Layout>
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
        <div className="relative w-full md:w-96">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <Input 
            placeholder="بحث في الجلسات أو المرضى..." 
            className="pr-10 bg-white border-slate-200"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 gap-2 w-full md:w-auto">
              <Plus className="w-4 h-4" />
              تسجيل جلسة جديدة
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]" dir="rtl">
            <DialogHeader>
              <DialogTitle className="text-right">تسجيل جلسة تأهيل</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddSession} className="space-y-6 mt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">اختر المريض</label>
                <select name="patientId" className="w-full h-10 rounded-md border border-slate-200 px-3 text-sm" required>
                  <option value="">-- اختر مريضاً --</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (رصيد: {p.packageBalance})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">التمرين / النشاط</label>
                <Input name="exercise" placeholder="مثال: تقوية العضلة الرباعية" required />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium">المجموعات</label>
                  <Input name="sets" type="number" required />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium">التكرار</label>
                  <Input name="reps" type="number" required />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium">الشدة (1-10)</label>
                  <Input name="intensity" type="number" min="1" max="10" required />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium">مستوى الألم (VAS)</label>
                  <span className="text-lg font-bold text-rose-600">{painLevel}/10</span>
                </div>
                <Slider value={[painLevel]} onValueChange={(v) => setPainLevel(v[0])} max={10} step={1} />
              </div>

              <div className="flex items-center gap-2 bg-blue-50 p-3 rounded-lg border border-blue-100">
                <input type="checkbox" name="usePackage" id="usePackage" className="w-4 h-4" defaultChecked />
                <label htmlFor="usePackage" className="text-sm font-bold text-blue-800">خصم من رصيد الباقة</label>
              </div>

              <Button type="submit" className="w-full bg-blue-600">حفظ الجلسة</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="text-right">التاريخ</TableHead>
              <TableHead className="text-right">المريض</TableHead>
              <TableHead className="text-right">التمرين</TableHead>
              <TableHead className="text-right">الجرعة</TableHead>
              <TableHead className="text-center">الألم</TableHead>
              <TableHead className="text-center">الشدة</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSessions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-slate-400">
                  لا توجد جلسات مسجلة حالياً
                </TableCell>
              </TableRow>
            ) : (
              filteredSessions.map((s) => (
                <TableRow key={s.id} className="hover:bg-slate-50/50">
                  <TableCell className="text-sm">
                    {new Date(s.date).toLocaleDateString('ar-EG')}
                  </TableCell>
                  <TableCell>
                    <Link to={`/patient/${s.patientId}`} className="flex items-center gap-2 text-blue-600 font-medium hover:underline">
                      <User className="w-3 h-3" />
                      {s.patientName}
                    </Link>
                  </TableCell>
                  <TableCell className="font-medium">{s.exercise}</TableCell>
                  <TableCell className="text-slate-600">{s.sets} × {s.reps}</TableCell>
                  <TableCell className="text-center">
                    <span className={`font-bold ${s.painLevel >= 7 ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {s.painLevel}/10
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-bold">
                      {s.intensity}/10
                    </span>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </Layout>
  );
};

export default Rehab;