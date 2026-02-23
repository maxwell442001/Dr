"use client";

import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { getDB, Invoice } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CreditCard, TrendingUp, AlertCircle } from 'lucide-react';

const Finance = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [summary, setSummary] = useState({ total: 0, paid: 0, pending: 0 });

  useEffect(() => {
    const db = getDB();
    const invs = db.invoices || [];
    setInvoices(invs);
    
    const total = invs.reduce((acc: number, curr: any) => acc + curr.amount, 0);
    const paid = invs.filter((i: any) => i.paid).reduce((acc: number, curr: any) => acc + curr.amount, 0);
    
    setSummary({
      total,
      paid,
      pending: total - paid
    });
  }, []);

  return (
    <Layout>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="border-none shadow-sm bg-blue-600 text-white">
          <CardContent className="p-6">
            <p className="text-blue-100 text-sm mb-1">إجمالي الإيرادات</p>
            <h3 className="text-3xl font-bold">{summary.total} ج.م</h3>
            <TrendingUp className="absolute top-4 left-4 w-12 h-12 opacity-10" />
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-emerald-600 text-white">
          <CardContent className="p-6">
            <p className="text-emerald-100 text-sm mb-1">المحصل فعلياً</p>
            <h3 className="text-3xl font-bold">{summary.paid} ج.م</h3>
            <CreditCard className="absolute top-4 left-4 w-12 h-12 opacity-10" />
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-rose-600 text-white">
          <CardContent className="p-6">
            <p className="text-rose-100 text-sm mb-1">مديونيات معلقة</p>
            <h3 className="text-3xl font-bold">{summary.pending} ج.م</h3>
            <AlertCircle className="absolute top-4 left-4 w-12 h-12 opacity-10" />
          </CardContent>
        </Card>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="text-right">التاريخ</TableHead>
              <TableHead className="text-right">المريض</TableHead>
              <TableHead className="text-right">النوع</TableHead>
              <TableHead className="text-right">القيمة</TableHead>
              <TableHead className="text-right">الحالة</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-slate-400">
                  لا توجد معاملات مالية مسجلة حالياً
                </TableCell>
              </TableRow>
            ) : (
              invoices.map((inv) => (
                <TableRow key={inv.id}>
                  <TableCell>{new Date(inv.date).toLocaleDateString('ar-EG')}</TableCell>
                  <TableCell className="font-medium">مريض #{inv.patientId}</TableCell>
                  <TableCell>{inv.type === 'package' ? 'باقة' : inv.type === 'session' ? 'جلسة' : 'كشف'}</TableCell>
                  <TableCell className="font-bold">{inv.amount} ج.م</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs ${inv.paid ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {inv.paid ? 'مدفوع' : 'معلق'}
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

export default Finance;