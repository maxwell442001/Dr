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
    <div className="flex min-h-screen font-sans" dir="rtl" style={{ background: '#F3F4F6' }}>
      <aside className="w-64 flex flex-col shadow-lg" style={{ background: '#0B1F3A', borderLeft: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="p-6" style={{ textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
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
          <h1 style={{ fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.8)', lineHeight: 1.5, marginTop: 8 }}>
            DR.Mohammed Elhamady Rehab & performance specialist
          </h1>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path || (item.subItems?.some(sub => location.pathname === sub.path));
            return (
              <div key={item.path}>
                <Link
                  to={item.path}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px',
                    borderRadius: 10, transition: 'all 0.2s ease',
                    background: isActive ? 'rgba(37,99,235,0.2)' : 'transparent',
                    color: isActive ? '#FFFFFF' : 'rgba(255,255,255,0.65)',
                    fontWeight: isActive ? 600 : 400,
                    fontSize: 14,
                    borderRight: isActive ? '3px solid #2563EB' : '3px solid transparent'
                  }}
                  onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
                  onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
                {item.subItems && isActive && (
                  <div style={{ marginRight: 24, marginTop: 4, borderRight: '2px solid rgba(37,99,235,0.3)', paddingRight: 8 }}>
                    {item.subItems.map((subItem, idx) => (
                      <Link
                        key={idx}
                        to={subItem.path}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px',
                          fontSize: 13, borderRadius: 8, transition: 'all 0.2s ease',
                          color: location.pathname + location.search === subItem.path ? '#60A5FA' : 'rgba(255,255,255,0.5)',
                          fontWeight: location.pathname + location.search === subItem.path ? 600 : 400
                        }}
                      >
                        <span style={{
                          width: 6, height: 6, borderRadius: '50%',
                          background: location.pathname + location.search === subItem.path ? '#2563EB' : 'rgba(255,255,255,0.25)'
                        }} />
                        {subItem.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div style={{ padding: 16, borderTop: '1px solid rgba(255,255,255,0.08)' }} className="space-y-1">
          <button onClick={handleExport} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 16px', width: '100%', fontSize: 13, color: 'rgba(255,255,255,0.6)', background: 'transparent', border: 'none', borderRadius: 8, cursor: 'pointer', transition: 'all 0.2s ease' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <DatabaseBackup className="w-4 h-4" />
            تصدير البيانات
          </button>
          <button onClick={() => fileInputRef.current?.click()} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 16px', width: '100%', fontSize: 13, color: 'rgba(255,255,255,0.6)', background: 'transparent', border: 'none', borderRadius: 8, cursor: 'pointer', transition: 'all 0.2s ease' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <FileUp className="w-4 h-4" />
            استيراد بيانات
          </button>
          <input type="file" ref={fileInputRef} onChange={handleImport} className="hidden" accept=".json" />

          {/* PWA Install Button - Sidebar */}
          {!isInstalled && (
            <button
              onClick={handleInstall}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '10px 16px', width: '100%', fontSize: 13, color: '#fff', background: '#2563EB', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}
              title="تثبيت التطبيق"
            >
              <Download className="w-4 h-4" />
              تثبيت التطبيق
            </button>
          )}

          <button
            onClick={handleLogout}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 16px', width: '100%', fontSize: 13, color: '#F87171', background: 'transparent', border: 'none', borderRadius: 8, cursor: 'pointer', transition: 'all 0.2s ease', marginTop: 8 }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(248,113,113,0.1)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <LogOut className="w-4 h-4" />
            تسجيل الخروج
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <header style={{ height: 64, background: '#FFFFFF', borderBottom: '1px solid rgba(11,31,58,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 32px', position: 'sticky', top: 0, zIndex: 10, boxShadow: '0 1px 8px rgba(11,31,58,0.06)' }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0B1F3A', margin: 0 }}>
            {menuItems.find(i => i.path === location.pathname)?.label || 'التفاصيل'}
          </h2>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <form onSubmit={handleSearch} style={{ position: 'relative' }}>
              <input
                type="text"
                placeholder="بحث عن مصاب..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ width: 240, padding: '8px 16px 8px 40px', fontSize: 13, border: '1px solid rgba(11,31,58,0.15)', borderRadius: 8, outline: 'none', color: '#0B1F3A', background: '#F3F4F6' }}
              />
              <Search style={{ width: 16, height: 16, position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} />
            </form>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                onClick={() => exportElementToPDF('main-content', `report-${getEgyptDate()}`)}
                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', background: '#F3F4F6', color: '#374151', fontSize: 13, borderRadius: 8, border: '1px solid rgba(11,31,58,0.12)', cursor: 'pointer' }}
                title="تحميل التقرير (PDF)"
              >
                <FileDown style={{ width: 16, height: 16 }} />
                PDF
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#374151' }}>
              <div style={{ width: 34, height: 34, background: '#0B1F3A', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ color: '#FFFFFF', fontWeight: 700, fontSize: 14 }}>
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
