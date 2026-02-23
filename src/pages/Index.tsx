"use client";

import React, { useEffect, useState } from 'react';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Users, 
  Activity, 
  CreditCard, 
  TrendingUp, 
  AlertCircle, 
  ArrowUpRight, 
  Clock, 
  CheckCircle2,
  Wallet,
  Zap
} from 'lucide-react';
import { getDB, Patient, RehabSession, Invoice } from '@/lib/db';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { Link } from 'react-router-dom';

const Index = () => {
  const [stats, setStats] = useState({
    activePatients: 0,
    totalSessions: 0,
    monthlyRevenue: 0,
    pendingInvoices: 0
  });
  const [alerts, setAlerts] = useState<any[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  useEffect(() => {
    const db = getDB();
    const now = new Date();
    const currentMonth = now.getMonth();

    // Calculate Stats
    const active = db.patients.filter((p: Patient) => p.status === 'active');
    const monthlyInvoices = db.invoices.filter((i: Invoice) => new Date(i.date).getMonth() === currentMonth);
    const revenue = monthlyInvoices.filter((i: Invoice) => i.paid).reduce((acc: number, curr: any) => acc + curr.amount, 0);
    const pending = db.invoices.filter((i: Invoice) => !i.paid).reduce((acc: number, curr: any) => acc + curr.amount, 0);

    setStats({
      activePatients: active.length,
      totalSessions: db.sessions.length,
      monthlyRevenue: revenue,
      pendingInvoices: pending
    });

    // Generate Clinical & Financial Alerts
    const newAlerts = [];
    
    // 1. Low Package Balance Alert
    active.forEach((p: Patient) => {
      if (p.packageBalance > 0 && p.packageBalance <= 2) {
        newAlerts.push({
          type: 'package',
          title: 'رصيد باقة منخفض',
          desc: `المريض ${p.name} متبقي له ${p.packageBalance} جلسات فقط.`,
          patientId: p.id,
          severity: 'warning'
        });
      }
    });

    // 2. High Pain Alert (Last 48h)
    const twoDaysAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);
    db.sessions.filter((s: RehabSession) => new Date(s.date) >= twoDaysAgo && s.painLevel >= 7).forEach((s: RehabSession) => {
      const patient = db.patients.find((p: Patient) => p.id === s.patientId);
      newAlerts.push({
        type: 'pain',
        title: 'تنبيه ألم مرتفع',
        desc: `سجل ${patient?.name} مستوى ألم ${s.painLevel}/10 في آخر جلسة.`,
        patientId: s.patientId,
        severity: 'danger'
      });
    });

    // 3. Pending Payments Alert
    if (pending > 0) {
      newAlerts.push({
        type: 'finance',
        title: 'مديونيات معلقة',
        desc: `يوجد إجمالي ${pending} ج.م مستحقات غير محصلة.`,
        path: '/finance',
        severity: 'info'
      });
    }

    setAlerts(newAlerts);

    // Recent Activity
    const activity = db.sessions.slice(-5).reverse().map((s: RehabSession) => {
      const patient = db.patients.find((p: Patient) => p.id === s.patientId);
      return { ...s, patientName: patient?.name };
    });
    setRecentActivity(activity);
  }, []);

  const chartData = [
    { name: 'السبت', sessions: 4, revenue: 1200 },
    { name: 'الأحد', sessions: 7, revenue: 2100 },
    { name: 'الاثنين', sessions: 5, revenue: 1500 },
    { name: 'الثلاثاء', sessions: 9, revenue: 2700 },
    { name: 'الأربعاء', sessions: 6, revenue: 1800 },
    { name: 'الخميس', sessions: 8, revenue: 2400 },
  ];

  return (
    <Layout>
      {/* Top Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="المرضى النشطين" value={stats.activePatients} icon={Users} color="text-blue-600" bg="bg-blue-50" trend="+2 هذا الأسبوع" />
        <StatCard title="إجمالي الجلسات" value={stats.totalSessions} icon={Activity} color="text-emerald-600" bg="bg-emerald-50" trend="نمو 15%" />
        <StatCard title="إيرادات الشهر" value={`${stats.monthlyRevenue} ج.م`} icon={TrendingUp} color="text-purple-600" bg="bg-purple-50" trend="المحصل فعلياً" />
        <StatCard title="مستحقات معلقة" value={`${stats.pendingInvoices} ج.م`} icon={CreditCard} color="text-rose-600" bg="bg-rose-50" trend="تحتاج تحصيل" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Insights Column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Activity Chart */}
          <Card className="border-none shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-lg font-bold">تحليل الأداء الأسبوعي</CardTitle>
                <p className="text-xs text-slate-500">مقارنة بين عدد الجلسات وحجم الإيرادات</p>
              </div>
              <Zap className="w-5 h-5 text-amber-500" />
            </CardHeader>
            <CardContent className="h-[300px] pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    cursor={{ fill: '#f8fafc' }}
                  />
                  <Bar dataKey="sessions" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Recent Activity Table */}
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-bold">آخر النشاطات السريرية</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity.map((act) => (
                  <div key={act.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-white hover:shadow-md transition-all duration-200 group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center text-blue-600 shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        <Activity className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">{act.patientName}</p>
                        <p className="text-xs text-slate-500">{act.exercise} • {act.sets}×{act.reps}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-left hidden md:block">
                        <p className="text-[10px] text-slate-400 uppercase font-bold">VAS Score</p>
                        <p className={`font-bold ${act.painLevel >= 7 ? 'text-rose-600' : 'text-emerald-600'}`}>{act.painLevel}/10</p>
                      </div>
                      <Link to={`/patient/${act.patientId}`} className="p-2 bg-white rounded-lg border border-slate-200 text-slate-400 hover:text-blue-600 hover:border-blue-200 transition-all">
                        <ArrowUpRight className="w-5 h-5" />
                      </Link>
                    </div>
                  </div>
                ))}
                {recentActivity.length === 0 && (
                  <div className="text-center py-12 text-slate-400">
                    <Clock className="w-12 h-12 mx-auto mb-2 opacity-20" />
                    <p>لا توجد نشاطات مسجلة مؤخراً</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Alerts & Notifications Column */}
        <div className="space-y-8">
          {/* Command Center Alerts */}
          <Card className="border-none shadow-sm bg-slate-900 text-white overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full -mr-16 -mt-16 blur-3xl" />
            <CardHeader>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-blue-400" />
                تنبيهات النظام الذكية
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 relative z-10">
              {alerts.map((alert, idx) => (
                <div 
                  key={idx} 
                  className={`p-4 rounded-xl border-l-4 transition-all hover:translate-x-[-4px] ${
                    alert.severity === 'danger' ? 'bg-rose-500/10 border-rose-500' :
                    alert.severity === 'warning' ? 'bg-amber-500/10 border-amber-500' :
                    'bg-blue-500/10 border-blue-500'
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <h4 className={`text-sm font-bold ${
                      alert.severity === 'danger' ? 'text-rose-400' :
                      alert.severity === 'warning' ? 'text-amber-400' :
                      'text-blue-400'
                    }`}>{alert.title}</h4>
                    {alert.patientId && (
                      <Link to={`/patient/${alert.patientId}`} className="text-[10px] bg-white/10 px-2 py-0.5 rounded hover:bg-white/20">
                        عرض الملف
                      </Link>
                    )}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{alert.desc}</p>
                </div>
              ))}
              {alerts.length === 0 && (
                <div className="text-center py-8">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                  <p className="text-sm text-slate-400">كل شيء يعمل بشكل مثالي</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions / Shortcuts */}
          <Card className="border-none shadow-sm">
            <CardHeader><CardTitle className="text-lg font-bold">وصول سريع</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <QuickAction icon={Users} label="قائمة المرضى" path="/patients" color="bg-blue-50 text-blue-600" />
              <QuickAction icon={CreditCard} label="التقارير المالية" path="/finance" color="bg-emerald-50 text-emerald-600" />
              <QuickAction icon={Activity} label="سجل الجلسات" path="/rehab" color="bg-purple-50 text-purple-600" />
              <QuickAction icon={Clock} label="الأرشيف" path="/archive" color="bg-slate-50 text-slate-600" />
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

const StatCard = ({ title, value, icon: Icon, color, bg, trend }: any) => (
  <Card className="border-none shadow-sm overflow-hidden group hover:shadow-lg transition-all duration-300">
    <CardContent className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className={`${bg} p-3 rounded-2xl group-hover:scale-110 transition-transform duration-300`}>
          <Icon className={`w-6 h-6 ${color}`} />
        </div>
        <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-full">{trend}</span>
      </div>
      <div>
        <p className="text-sm text-slate-500 mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
      </div>
    </CardContent>
  </Card>
);

const QuickAction = ({ icon: Icon, label, path, color }: any) => (
  <Link to={path} className={`flex flex-col items-center justify-center p-4 rounded-2xl border border-transparent hover:border-slate-200 hover:bg-white transition-all duration-200 ${color}`}>
    <Icon className="w-6 h-6 mb-2" />
    <span className="text-xs font-bold text-slate-700">{label}</span>
  </Link>
);

export default Index;