"use client";

import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { getDB, Invoice, CLINIC_INFO } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CreditCard, TrendingUp, AlertCircle, Download, Filter, PieChart } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const Finance = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filter, setFilter] = useState<'all' | 'day' | 'week' | 'month'>('all');
  const [summary, setSummary] = useState({ total: 0, paid: 0, pending: 0 });

  useEffect(() => {
    const db = getDB();
    let invs = db.invoices || [];
    
    const now = new Date();
    if (filter === 'day') {
      invs = invs.filter((i: any) => new Date(i.date).toDateString() === now.toDateString());
    } else if (filter === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      invs = invs.filter((i: any) => new Date(i.date) >= weekAgo);
    } else if (filter === 'month') {
      invs = invs.filter((i: any) => new Date(i.date).getMonth() === now.getMonth());
    }

    setInvoices(invs);
    
    const total = invs.reduce((acc: number, curr: any) => acc + curr.amount, 0);
    const paid = invs.filter((i: any) => i.paid).reduce((acc: number, curr: any) => acc + curr.amount, 0);
    
    setSummary({ total, paid, pending: total - paid });
  }, [filter]);

  const serviceData = [
    { name: 'كشوفات', value: invoices.filter(i => i.type === 'consultation').reduce((a, b) => a + b.amount, 0) },
    { name: 'جلسات', value: invoices.filter(i => i.type === 'session').reduce((a, b) => a + b.amount, 0) },
    { name: 'باقات', value: invoices.filter(i => i.type === 'package').reduce((a, b) => a + b.amount, 0) },
    { name: 'قياسات', value: invoices.filter(i => i.type === 'assessment').reduce((a, b) => a + b.amount, 0) },
  ];

  const COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b'];

  const exportToCSV = () => {
    const headers = "ID,Date,Type,Amount,Paid,Method\n";
    const rows = invoices.map(i => `${i.id},${i.date},${i.type},${i.amount},${i.paid},${i.paymentMethod}`).join("\n");
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `finance-report-${filter}.csv`;
    a.click();
  };

  return (
    <Layout>
      <div className="flex justify-between items-center mb-8">
        <div className="flex gap-2">
          <Button variant={filter === 'all' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('all')}>الكل</Button>
          <Button variant={filter === 'day' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('day')}>اليوم</Button>
          <Button variant={filter === 'week' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('week')}>الأسبوع</Button>
          <Button variant={filter === 'month' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('month')}>الشهر</Button>
        </div>
        <Button variant="outline" size="sm" className="gap-2" onClick={exportToCSV}>
          <Download className="w-4 h-4" /> تصدير Excel (CSV)
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="border-none shadow-sm bg-blue-600 text-white">
          <CardContent className="p-6">
            <p className="text-blue-100 text-sm mb-1">إجمالي الإيرادات</p>
            <h3 className="text-3xl font-bold">{summary.total} ج.م</h3>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-emerald-600 text-white">
          <CardContent className="p-6">
            <p className="text-emerald-100 text-sm mb-1">المحصل فعلياً</p>
            <h3 className="text-3xl font-bold">{summary.paid} ج.م</h3>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-rose-600 text-white">
          <CardContent className="p-6">
            <p className="text-rose-100 text-sm mb-1">مديونيات معلقة</p>
            <h3 className="text-3xl font-bold">{summary.pending} ج.م</h3>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <Card className="lg:col-span-2 border-none shadow-sm">
          <CardHeader><CardTitle className="text-lg font-bold">توزيع الإيرادات حسب الخدمة</CardTitle></CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={serviceData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {serviceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader><CardTitle className="text-lg font-bold">تنبيهات مالية</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-4">
              {invoices.filter(i => !i.paid).slice(0, 5).map(inv => (
                <div key={inv.id} className="p-3 bg-rose-50 border border-rose-100 rounded-lg flex justify-between items-center">
                  <div>
                    <p className="text-xs font-bold text-rose-800">{inv.description}</p>
                    <p className="text-[10px] text-rose-600">ID: {inv.patientId}</p>
                  </div>
                  <span className="font-bold text-rose-700">{inv.amount} ج.م</span>
                </div>
              ))}
              {invoices.filter(i => !i.paid).length === 0 && (
                <p className="text-center py-8 text-slate-400 text-sm">لا توجد مديونيات معلقة</p>
              )}
            </div>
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
              <TableHead className="text-right">طريقة الدفع</TableHead>
              <TableHead className="text-right">القيمة</TableHead>
              <TableHead className="text-right">الحالة</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((inv) => (
              <TableRow key={inv.id}>
                <TableCell>{new Date(inv.date).toLocaleDateString('ar-EG')}</TableCell>
                <TableCell className="font-medium">مريض #{inv.patientId}</TableCell>
                <TableCell>{inv.type === 'package' ? 'باقة' : inv.type === 'session' ? 'جلسة' : 'كشف'}</TableCell>
                <TableCell>{inv.paymentMethod === 'cash' ? 'كاش' : 'تحويل'}</TableCell>
                <TableCell className="font-bold">{inv.amount} ج.م</TableCell>
                <TableCell>
                  <span className={`px-2 py-1 rounded-full text-xs ${inv.paid ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                    {inv.paid ? 'مدفوع' : 'معلق'}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Layout>
  );
};

export default Finance;