"use client";

import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { getDB, Patient, saveDB } from '@/lib/db';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { RefreshCw, Search } from 'lucide-react';
import { Input } from "@/components/ui/input";
import { showSuccess } from '@/utils/toast';

const Archive = () => {
  const [archivedPatients, setArchivedPatients] = useState<Patient[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const db = getDB();
    setArchivedPatients(db.patients.filter((p: Patient) => p.status === 'archived'));
  }, []);

  const restorePatient = (id: string) => {
    const db = getDB();
    db.patients = db.patients.map((p: Patient) => 
      p.id === id ? { ...p, status: 'active' } : p
    );
    saveDB(db);
    setArchivedPatients(db.patients.filter((p: Patient) => p.status === 'archived'));
    showSuccess('تم استعادة المريض للقائمة النشطة');
  };

  const filtered = archivedPatients.filter(p => p.name.includes(searchTerm));

  return (
    <Layout>
      <div className="mb-8 relative w-full md:w-96">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
        <Input 
          placeholder="بحث في الأرشيف..." 
          className="pr-10 bg-white border-slate-200"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="text-right">الرقم التعريفي</TableHead>
              <TableHead className="text-right">الاسم</TableHead>
              <TableHead className="text-right">الرياضة</TableHead>
              <TableHead className="text-right">تاريخ الأرشفة</TableHead>
              <TableHead className="text-center">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-slate-400">
                  الأرشيف فارغ حالياً
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-mono text-xs font-bold">{p.id}</TableCell>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell>{p.sport}</TableCell>
                  <TableCell className="text-slate-500 text-sm">
                    {new Date(p.createdAt).toLocaleDateString('ar-EG')}
                  </TableCell>
                  <TableCell className="text-center">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="text-emerald-600 border-emerald-200 hover:bg-emerald-50 gap-2"
                      onClick={() => restorePatient(p.id)}
                    >
                      <RefreshCw className="w-4 h-4" />
                      استعادة النشاط
                    </Button>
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

export default Archive;