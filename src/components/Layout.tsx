"use client";

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Users, 
  Activity, 
  CreditCard, 
  Archive, 
  LayoutDashboard, 
  Settings,
  DatabaseBackup
} from 'lucide-react';
import { cn } from '@/lib/utils';

const Layout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();

  const menuItems = [
    { icon: LayoutDashboard, label: 'لوحة التحكم', path: '/' },
    { icon: Users, label: 'المرضى', path: '/patients' },
    { icon: Activity, label: 'جلسات التأهيل', path: '/rehab' },
    { icon: CreditCard, label: 'النظام المالي', path: '/finance' },
    { icon: Archive, label: 'الأرشيف', path: '/archive' },
  ];

  const handleBackup = () => {
    const data = localStorage.getItem('rehab_pro_db');
    const blob = new Blob([data || ''], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans" dir="rtl">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-l border-slate-200 flex flex-col shadow-sm">
        <div className="p-6 border-b border-slate-100">
          <h1 className="text-2xl font-bold text-blue-600 flex items-center gap-2">
            <Activity className="w-8 h-8" />
            RehabPro
          </h1>
          <p className="text-xs text-slate-400 mt-1">نظام إدارة التأهيل الرياضي</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                location.pathname === item.path 
                  ? "bg-blue-50 text-blue-600 font-medium" 
                  : "text-slate-600 hover:bg-slate-50"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={handleBackup}
            className="flex items-center gap-3 px-4 py-3 w-full text-slate-600 hover:bg-slate-50 rounded-xl transition-all"
          >
            <DatabaseBackup className="w-5 h-5" />
            نسخة احتياطية
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10">
          <h2 className="text-lg font-semibold text-slate-800">
            {menuItems.find(i => i.path === location.pathname)?.label || 'التفاصيل'}
          </h2>
          <div className="flex items-center gap-4">
            <div className="text-sm text-slate-500">متصل (Offline Mode)</div>
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
              A
            </div>
          </div>
        </header>
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;