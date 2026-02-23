"use client";

import React, { useEffect, useState } from 'react';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Activity, CreditCard, TrendingUp } from 'lucide-react';
import { getDB } from '@/lib/db';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Index = () => {
  const [stats, setStats] = useState({
    patientsCount: 0,
    activeSessions: 0,
    totalRevenue: 0,
    pendingDebts: 0
  });

  useEffect(() => {
    const db = getDB();
    const revenue = db.invoices.reduce((acc: number, inv: any) => acc + (inv.paid ? inv.amount : 0), 0);
    const debts = db.invoices.reduce((acc: number, inv: any) => acc + (!inv.paid ? inv.amount : 0), 0);
    
    setStats({
      patientsCount: db.patients.filter((p: any) => p.status === 'active').length,
      activeSessions: db.sessions.length,
      totalRevenue: revenue,
      pendingDebts: debts
    });
  }, []);

  const data = [
    { name: 'السبت', sessions: 4 },
    { name: 'الأحد', sessions: 7 },
    { name: 'الاثنين', sessions: 5 },
    { name: 'الثلاثاء', sessions: 9 },
    { name: 'الأربعاء', sessions: 6 },
    { name: 'الخميس', sessions: 8 },
  ];

  return (
    <Layout>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="المرضى النشطين" value={stats.patientsCount} icon={Users} color="text-blue-600" bg="bg-blue-50" />
        <StatCard title="إجمالي الجلسات" value={stats.activeSessions} icon={Activity} color="text-emerald-600" bg="bg-emerald-50" />
        <StatCard title="الإيرادات (ج.م)" value={stats.totalRevenue} icon={TrendingUp} color="text-purple-600" bg="bg-purple-50" />
        <StatCard title="مديونيات معلقة" value={stats.pendingDebts} icon={CreditCard} color="text-rose-600" bg="bg-rose-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-bold">نشاط الجلسات الأسبوعي</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="sessions" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-bold">آخر المرضى المضافين</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {getDB().patients.slice(-5).reverse().map((p: any) => (
                <div key={p.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="font-medium text-slate-800">{p.name}</p>
                    <p className="text-xs text-slate-500">{p.sport} - {p.position}</p>
                  </div>
                  <span className="text-xs font-mono bg-white px-2 py-1 rounded border border-slate-200">
                    #{p.id}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

const StatCard = ({ title, value, icon: Icon, color, bg }: any) => (
  <Card className="border-none shadow-sm overflow-hidden">
    <CardContent className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500 mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
        </div>
        <div className={`${bg} p-3 rounded-2xl`}>
          <Icon className={`w-6 h-6 ${color}`} />
        </div>
      </div>
    </CardContent>
  </Card>
);

export default Index;