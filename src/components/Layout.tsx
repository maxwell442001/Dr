"use client";

import React, { useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Users, Activity, CreditCard, Archive, 
  LayoutDashboard, DatabaseBackup, FileUp 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { saveDB } from '@/lib/db';
import { showSuccess, showError } from '@/utils/toast';

const Layout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const menuItems = [
    { icon: LayoutDashboard, label: 'لوحة التحكم', path: '/' },
    { icon: Users, label: 'المرضى', path: '/patients' },
    { icon: CreditCard, label: 'النظام المالي', path: '/finance' },
    { icon: Archive, label: 'الأرشيف', path: '/archive' },
  ];

  const handleExport = () => {
    const data = localStorage.getItem('rehab_pro_db');
    const blob = new Blob([data || ''], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rehab-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    showSuccess('تم تصدير النسخة الاحتياطية بنجاح');
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          JSON.parse(content); // التحقق من صحة JSON
          localStorage.setItem('rehab_pro_db', content);
          showSuccess('تم استيراد البيانات بنجاح! سيتم تحديث الصفحة.');
          setTimeout(() => window.location.reload(), 1500);
        } catch (err) {
          showError('ملف غير صالح');
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans" dir="rtl">
      <aside className="w-64 bg-white border-l border-slate-200 flex flex-col shadow-sm">
        <div className="p-6 border-b border-slate-100">
          <h1 className="text-2xl font-bold text-blue-600 flex items-center gap-2">
            <Activity className="w-8 h-8" />
            RehabPro
          </h1>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
                location.pathname === item.path ? "bg-blue-50 text-blue-600 font-medium" : "text-slate-600 hover:bg-slate-50"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100 space-y-2">
          <button onClick={handleExport} className="flex items-center gap-3 px-4 py-2 w-full text-sm text-slate-600 hover:bg-slate-50 rounded-lg transition-all">
            <DatabaseBackup className="w-4 h-4" />
            تصدير البيانات
          </button>
          <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-3 px-4 py-2 w-full text-sm text-slate-600 hover:bg-slate-50 rounded-lg transition-all">
            <FileUp className="w-4 h-4" />
            استيراد بيانات
          </button>
          <input type="file" ref={fileInputRef} onChange={handleImport} className="hidden" accept=".json" />
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10">
          <h2 className="text-lg font-semibold text-slate-800">
            {menuItems.find(i => i.path === location.pathname)?.label || 'التفاصيل'}
          </h2>
          <div className="flex items-center gap-4">
            <div className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded">وضع العمل بدون إنترنت</div>
          </div>
        </header>
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
};

export default Layout;