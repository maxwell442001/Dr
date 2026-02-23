"use client";

import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
import { Search, UserPlus, Eye, Phone } from 'lucide-react';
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
      sport: formData.get('sport') as string,
      position: formData.get('position') as string,
      phone: formData.get('phone') as string,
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
          <DialogContent className="sm:max-w-[500px]" dir="rtl">
            <DialogHeader>
              <DialogTitle className="text-right">بيانات المريض الأساسية</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddPatient} className="space-y-4 mt-4">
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
                  <label className="text-sm font-medium">الوزن (كجم)</label>
                  <Input name="weight" type="number" required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">الطول (سم)</label>
                  <Input name="height" type="number" required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">الرياضة</label>
                  <Input name="sport" required />
                </div>
                <div className="col-span-2 space-y-2">
                  <label className="text-sm font-medium">المركز (Position)</label>
                  <Input name="position" required />
                </div>
              </div>
              <Button type="submit" className="w-full bg-blue-600">حفظ البيانات</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="text-right">الرقم التعريفي</TableHead>
              <TableHead className="text-right">الاسم</TableHead>
              <TableHead className="text-right">الرياضة</TableHead>
              <TableHead className="text-right">الهاتف</TableHead>
              <TableHead className="text-right">تاريخ التسجيل</TableHead>
              <TableHead className="text-center">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredPatients.map((p) => (
              <TableRow key={p.id} className="hover:bg-slate-50/50">
                <TableCell className="font-mono text-xs font-bold text-blue-600">{p.id}</TableCell>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell>{p.sport}</TableCell>
                <TableCell className="flex items-center gap-2">
                  <Phone className="w-3 h-3 text-slate-400" />
                  {p.phone}
                </TableCell>
                <TableCell className="text-slate-500 text-sm">
                  {new Date(p.createdAt).toLocaleDateString('ar-EG')}
                </TableCell>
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