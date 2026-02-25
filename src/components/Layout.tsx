"use client";

import React, { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Users, Activity, CreditCard, Archive,
  LayoutDashboard, DatabaseBackup, FileUp, Shield, LogOut,
  Search, Calendar, Bell, Settings, FileDown, Download, Check
} from 'lucide-react';
import { exportElementToPDF } from '@/utils/pdf-export';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { saveDB, getDB, getEgyptDate } from '@/lib/db';
import { showSuccess, showError } from '@/utils/toast';
import { isSuperAdmin, clearAdminSession, getCurrentAdmin } from '@/lib/admin-auth';
import { usePWAInstall } from '@/hooks/usePWAInstall';

const Layout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const currentAdmin = getCurrentAdmin();
  const { installPromptVisible, isInstalled, handleInstall, handleDismiss } = usePWAInstall();

  const handleLogout = () => {
    clearAdminSession();
    showSuccess("تم تسجيل الخروج بنجاح");
    navigate("/login");
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/patients?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const menuItems = [
    { icon: LayoutDashboard, label: 'لوحة التحكم', path: '/' },
    {
      icon: Users, label: 'المصابون', path: '/patients', subItems: [
        { label: 'إضافة مصاب جديد', path: '/patients/add' },
        { label: 'قائمة المصابين', path: '/patients' },
      ]
    },
    {
      icon: Activity, label: 'الجلسات', path: '/rehab', subItems: [
        { label: 'سجل الجلسات اليومي', path: '/rehab/daily' },
        { label: 'جدول الجلسات', path: '/rehab' },
      ]
    },
    {
      icon: CreditCard, label: 'النظام المالي', path: '/finance', subItems: [
        { label: 'التقارير المـالية', path: '/finance' },
      ]
    },
    { icon: Archive, label: 'الأرشيف', path: '/archive' },
    { icon: Settings, label: 'الإعدادات', path: '/settings' },
  ];

  const isSuperAdminUser = isSuperAdmin();

  if (isSuperAdminUser) {
    menuItems.push({ icon: Shield, label: 'إدارة المسؤولين', path: '/admin' });
  }

  const handleExport = () => {
    const data = localStorage.getItem('rehab_pro_db');
    const blob = new Blob([data || ''], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rehab-backup-${getEgyptDate()}.json`;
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
          JSON.parse(content);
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
        <div className="p-6 border-b border-slate-100" style={{ textAlign: 'center' }}>
          <div style={{ marginBottom: 8 }}>
            <img
              src="/logo2.png"
              alt="Logo"
              style={{ width: "180px", height: "180px" }}
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>
          <h1 className="text-xl font-bold text-blue-600">
            DR.Mohammed Elhamady
            Rehab & performance specialist
          </h1>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path || (item.subItems?.some(sub => location.pathname === sub.path));
            return (
              <div key={item.path}>
                <Link
                  to={item.path}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
                    isActive ? "bg-blue-50 text-blue-600 font-medium" : "text-slate-600 hover:bg-slate-50"
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
                {item.subItems && isActive && (
                  <div className="mr-6 mt-1 space-y-1 border-l-2 border-blue-100 ml-4 pl-2">
                    {item.subItems.map((subItem, idx) => (
                      <Link
                        key={idx}
                        to={subItem.path}
                        className={cn(
                          "flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-all",
                          location.pathname + location.search === subItem.path
                            ? "text-blue-600 font-medium bg-blue-50"
                            : "text-slate-500 hover:text-blue-600 hover:bg-slate-50"
                        )}
                      >
                        <span className={cn(
                          "w-1.5 h-1.5 rounded-full",
                          location.pathname + location.search === subItem.path ? "bg-blue-600" : "bg-slate-300"
                        )} />
                        {subItem.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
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

          {/* PWA Install Button - Sidebar */}
          {!isInstalled && (
            <button
              onClick={handleInstall}
              className="flex items-center justify-center gap-2 px-4 py-3 w-full text-sm text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 rounded-lg transition-all font-medium shadow-md"
              title="تثبيت التطبيق"
            >
              <Download className="w-4 h-4" />
              تثبيت التطبيق
            </button>
          )}

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2 w-full text-sm text-red-600 hover:bg-red-50 rounded-lg transition-all mt-2"
          >
            <LogOut className="w-4 h-4" />
            تسجيل الخروج
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10">
          <h2 className="text-lg font-semibold text-slate-800">
            {menuItems.find(i => i.path === location.pathname)?.label || 'التفاصيل'}
          </h2>

          <div className="flex items-center gap-4">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                placeholder="بحث عن مصاب..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64 px-4 py-2 pl-10 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            </form>

            <div className="flex items-center gap-2">
              <button
                onClick={() => exportElementToPDF('main-content', `report-${getEgyptDate()}`)}
                className="flex items-center gap-2 px-3 py-2 bg-slate-100 text-slate-700 text-sm rounded-lg hover:bg-slate-200 transition-colors"
                title="تحميل التقرير (PDF)"
              >
                <FileDown className="w-4 h-4" />
                PDF
              </button>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-600">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 font-medium">
                  {currentAdmin?.username?.charAt(0).toUpperCase() || 'A'}
                </span>
              </div>
              <span className="hidden md:inline">{currentAdmin?.username || 'Admin'}</span>
            </div>
          </div>
        </header>
        <div id="main-content" className="p-8">{children}</div>
      </main>
    </div >
  );
};

export default Layout;
