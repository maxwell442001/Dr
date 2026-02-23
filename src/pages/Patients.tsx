"use client";

import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { Search, UserPlus, Eye, Phone, Activity } from 'lucide-react';
import { getDB, addPatient, Patient } from '@/lib/db';
import { useNavigate } from 'react-router-dom';

const Patients = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const db = getDB();
    setPatients(db.patients.filter((p: Patient) => p.status === 'active'));
  }, []);

  const handleAddPatient = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newPatient = {
      name: formData.get('name') as string,
      age: Number(formData.get('age')),
      weight: Number(formData.get('weight')),
      height: Number(formData.get('height')),
      limbLength: formData.get('limbLength') ? Number(formData.get('limbLength')) : undefined,
      sport: formData.get('sport') as string,
      position: formData.get('position') as string,
      phone: formData.get('phone') as string,
      injuryDate: formData.get('injuryDate') as string,
      surgeryDate: formData.get('surgeryDate') as string,
      diagnosis: formData.get('diagnosis') as string,
    };
    addPatient(newPatient);
    setPatients(getDB().patients.filter((p: Patient) => p.status === 'active'));
    setIsAddOpen(false);
  };

  const filteredPatients = patients.filter(p => 
    p.name.includes(searchTerm) || 
    p.phone.includes(searchTerm) || 
    p.id.includes(searchTerm)
  );

  return (
    <Layout>
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
        <div className="relative w-full md:w-96">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <Input 
            placeholder="بحث بالاسم، الهاتف، أو الرقم التعريفي..." 
            className="pr-10 bg-white border-slate-200"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 gap-2 w-full md:w-auto">
              <UserPlus className="w-4 h-4" />
              إضافة مريض جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto" dir="rtl">
            <DialogHeader>
              <DialogTitle className="text-right">فتح ملف مريض جديد</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddPatient} className="space-y-6 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">الاسم بالكامل</label>
                  <Input name="name" required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">رقم الهاتف</label>
                  <Input name="phone" required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">السن</label>
                  <Input name="age" type="number" required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">الرياضة</label>
                  <Input name="sport" required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">المركز (Position)</label>
                  <Input name="position" required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">طول الطرف (سم) - اختياري</label>
                  <Input name="limbLength" type="number" step="0.1" placeholder="لحساب Y-Balance" />
                </div>
              </div>

              <div className="border-t pt-4 space-y-4">
                <h3 className="font-bold text-blue-600 text-sm">البيانات السريرية الأولية</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">تاريخ الإصابة</label>
                    <Input name="injuryDate" type="date" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">تاريخ العملية (إن وجد)</label>
                    <Input name="surgeryDate" type="date" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">التشخيص المبدئي</label>
                  <Textarea name="diagnosis" placeholder="وصف الإصابة أو نوع العملية..." />
                </div>
              </div>

              <Button type="submit" className="w-full bg-blue-600">حفظ وفتح الملف</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="text-right">الرقم</TableHead>
              <TableHead className="text-right">الاسم</TableHead>
              <TableHead className="text-right">المرحلة</TableHead>
              <TableHead className="text-right">الرياضة</TableHead>
              <TableHead className="text-right">الهاتف</TableHead>
              <TableHead className="text-center">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredPatients.map((p) => (
              <TableRow key={p.id} className="hover:bg-slate-50/50">
                <TableCell className="font-mono text-xs font-bold text-blue-600">{p.id}</TableCell>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="bg-blue-500 h-full" style={{ width: `${(p.currentPhase / 5) * 100}%` }} />
                    </div>
                    <span className="text-[10px] font-bold text-slate-500">{p.currentPhase}/5</span>
                  </div>
                </TableCell>
                <TableCell>{p.sport}</TableCell>
                <TableCell className="text-sm">{p.phone}</TableCell>
                <TableCell className="text-center">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                    onClick={() => navigate(`/patient/${p.id}`)}
                  >
                    <Eye className="w-4 h-4 ml-1" />
                    عرض الملف
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {filteredPatients.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-slate-400">
                  لا يوجد مرضى مطابقين للبحث
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </Layout>
  );
};

export default Patients;