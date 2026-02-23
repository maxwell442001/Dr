"use client";

import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Search, UserPlus, Eye } from 'lucide-react';
import { getDB, addPatient, Patient } from '@/lib/db';
import { useNavigate } from 'react-router-dom';

const Patients = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setPatients(getDB().patients.filter((p: Patient) => p.status === 'active'));
  }, []);

  const handleAddPatient = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    addPatient({
      name: formData.get('name') as string,
      age: Number(formData.get('age')),
      weight: Number(formData.get('weight')),
      height: Number(formData.get('height')),
      sport: formData.get('sport') as string,
      position: formData.get('position') as string,
      phone: formData.get('phone') as string,
      injuryType: formData.get('injuryType') as string,
    });
    setPatients(getDB().patients.filter((p: Patient) => p.status === 'active'));
    setIsAddOpen(false);
  };

  const filteredPatients = patients.filter(p => 
    p.name.includes(searchTerm) || 
    p.phone.includes(searchTerm) || 
    (p.injuryType && p.injuryType.includes(searchTerm)) ||
    p.id.includes(searchTerm)
  );

  return (
    <Layout>
      <div className="flex justify-between items-center mb-8">
        <div className="relative w-96">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <Input 
            placeholder="بحث بالاسم، الهاتف، أو نوع الإصابة..." 
            className="pr-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 gap-2"><UserPlus className="w-4 h-4" /> مريض جديد</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]" dir="rtl">
            <DialogHeader><DialogTitle>إضافة مريض</DialogTitle></DialogHeader>
            <form onSubmit={handleAddPatient} className="grid grid-cols-2 gap-4 mt-4">
              <Input name="name" placeholder="الاسم بالكامل" className="col-span-2" required />
              <Input name="phone" placeholder="رقم الهاتف" required />
              <Input name="injuryType" placeholder="نوع الإصابة (مثلاً: قطع رباط صليبي)" required />
              <Input name="age" type="number" placeholder="السن" required />
              <Input name="sport" placeholder="الرياضة" required />
              <Input name="position" placeholder="المركز" required />
              <Button type="submit" className="col-span-2 bg-blue-600">حفظ</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="text-right">الاسم</TableHead>
              <TableHead className="text-right">الإصابة</TableHead>
              <TableHead className="text-right">الرياضة</TableHead>
              <TableHead className="text-center">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredPatients.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell className="text-rose-600 font-medium">{p.injuryType}</TableCell>
                <TableCell>{p.sport}</TableCell>
                <TableCell className="text-center">
                  <Button variant="ghost" size="sm" onClick={() => navigate(`/patient/${p.id}`)}>
                    <Eye className="w-4 h-4 ml-1" /> عرض
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Layout>
  );
};

export default Patients;