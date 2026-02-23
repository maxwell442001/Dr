"use client";

import React, { useEffect, useState } from 'react';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Activity, CreditCard, TrendingUp, AlertCircle, ArrowUpRight } from 'lucide-react';
import { getDB, Patient, RehabSession } from '@/lib/db';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Link } from 'react-router-dom';

const Index = () => {
  const [stats, setStats] = useState({
    patientsCount: 0,
    activeSessions: 0,
    totalRevenue: 0,
    pendingDebts: 0
  });
  const [recentSessions, setRecentSessions] = useState<any[]>([]);
  const [painAlerts, setPainAlerts] = useState<any[]>([]);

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

    // Get recent sessions with patient names
    const recent = db.sessions.slice(-5).reverse().map((s: RehabSession) => {
      const patient = db.patients.find((p: Patient) => p.id === s.patientId);
      return { ...s, patientName: patient?.name || 'مريض غير معروف' };
    });
    setRecentSessions(recent);

    // Get patients with high pain levels (>7) in last session
    const alerts = db.sessions
      .filter((s: RehabSession) => s.painLevel >= 7)
      .slice(-3)
      .map((s: RehabSession) => {
        const patient = db.patients.find((p: Patient) => p.id === s.patientId);
        return { ...s, patientName: patient?.name || 'مريض غير معروف' };
      });
    setPainAlerts(alerts);
  }, []);

  const chartData = [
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
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-bold">نشاط الجلسات الأسبوعي</CardTitle>
              <Activity className="w-5 h-5 text-slate-400" />
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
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
              <CardTitle className="text-lg font-bold">آخر الجلسات المنفذة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentSessions.map((s) => (
                  <div key={s.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                        <Activity className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">{s.patientName}</p>
                        <p className="text-xs text-slate-500">{s.exercise} - {s.sets}×{s.reps}</p>
                      </div>
                    </div>
                    <Link to={`/patient/${s.patientId}`} className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition-colors">
                      <ArrowUpRight className="w-5 h-5" />
                    </Link>
                  </div>
                ))}
                {recentSessions.length === 0 && (
                  <p className="text-center py-8 text-slate-400">لا توجد جلسات مسجلة مؤخراً</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="border-none shadow-sm bg-rose-50 border-rose-100">
            <CardHeader>
              <CardTitle className="text-lg font-bold text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                تنبيهات الألم المرتفع
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {painAlerts.map((a) => (
                  <div key={a.id} className="bg-white p-3 rounded-lg border border-rose-200 shadow-sm">
                    <div className="flex justify-between items-start mb-1">
                      <p className="font-bold text-sm">{a.patientName}</p>
                      <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">VAS: {a.painLevel}</span>
                    </div>
                    <p className="text-[10px] text-slate-500">{a.exercise}</p>
                  </div>
                ))}
                {painAlerts.length === 0 && (
                  <p className="text-center py-4 text-slate-400 text-sm">لا توجد تنبيهات حالياً</p>
                )}
              </div>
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
                    <Link to={`/patient/${p.id}`} className="text-xs font-mono bg-white px-2 py-1 rounded border border-slate-200 hover:bg-slate-50">
                      #{p.id}
                    </Link>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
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