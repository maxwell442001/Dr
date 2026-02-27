"use client";

import React, { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Users, Activity, CreditCard, Archive,
  LayoutDashboard, DatabaseBackup, FileUp, Shield, LogOut,
  Search, Calendar, Bell, Settings, Download
} from 'lucide-react';
import { getEgyptDate } from '@/lib/db';
import { showSuccess, showError } from '@/utils/toast';
import { clearAdminSession, getCurrentAdmin } from '@/lib/admin-auth';
import AIChatWidget from '@/components/AIChatWidget';
import { PWAInstallBanner } from '@/components/PWAInstall';
import { usePWAInstall } from '@/hooks/usePWAInstall';

interface MenuItem {
  icon: React.ElementType;
  label: string;
  path: string;
  subItems?: { label: string; path: string }[];
}

const Layout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const currentAdmin = getCurrentAdmin();
  const { isInstalled, handleInstall } = usePWAInstall();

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

  const menuItems: MenuItem[] = [
    { icon: LayoutDashboard, label: 'لوحة التحكم', path: '/' },
    { icon: Users, label: 'قائمة المصابين', path: '/patients' },
    { icon: Activity, label: 'الجلسات والتمارين', path: '/rehab' },
    { icon: Calendar, label: 'المواعيد والحضور', path: '/calendar' },
    { icon: CreditCard, label: 'المالية والفواتير', path: '/finance' },
    { icon: Archive, label: 'الأرشيف', path: '/archive' },
    { icon: Settings, label: 'الإعدادات', path: '/settings' },
  ];

  menuItems.push({ icon: Shield, label: 'إدارة المسؤولين', path: '/admin' });


  return (
    <div className="flex h-screen bg-[#F3F4F6] font-tajawal rtl" dir="rtl">
      {/* Sidebar */}
      <aside style={{
        width: 280,
        background: '#0B1F3A',
        color: '#FFFFFF',
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '4px 0 20px rgba(0,0,0,0.1)'
      }}>
        <div style={{ padding: '32px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <div style={{ width: 42, height: 42, background: '#2563EB', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Activity className="w-6 h-6 text-white" />
            </div>
            <div>
              <span style={{ display: 'block', fontSize: 18, fontWeight: 900, fontFamily: 'Cairo', letterSpacing: -0.5 }}>REHAB PRO</span>
              <span style={{ fontSize: 10, color: '#2563EB', fontWeight: 700, textTransform: 'uppercase' }}>Performance Center</span>
            </div>
          </div>
          <h1 style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', fontWeight: 500, lineHeight: 1.4 }}>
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
                    background: isActive ? '#5D8B37' : 'transparent',
                    color: '#FFFFFF',
                    fontWeight: isActive ? 700 : 400,
                    fontSize: 14,
                    borderRight: isActive ? '4px solid #FFFFFF' : '3px solid transparent'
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
                          display: 'block',
                          padding: '8px 16px',
                          fontSize: 13,
                          color: location.pathname === subItem.path ? '#2563EB' : 'rgba(255,255,255,0.6)',
                          fontWeight: location.pathname === subItem.path ? 600 : 400,
                          transition: 'all 0.2s'
                        }}
                      >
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
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '10px 16px', width: '100%', fontSize: 13, color: '#fff', background: '#5D8B37', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}
              title="تثبيت التطبيق"
            >
              <Download className="w-4 h-4" />
              تثبيت التطبيق
            </button>
          )}

          <button
            onClick={handleLogout}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', width: '100%', fontSize: 13, color: '#EF4444', background: 'transparent', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, transition: 'all 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <LogOut className="w-4 h-4" />
            تسجيل الخروج
          </button>
        </div>

        {currentAdmin && (
          <div style={{ padding: '16px 24px', background: 'rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 36, height: 36, background: '#2563EB', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700 }}>
              {currentAdmin.username[0].toUpperCase()}
            </div>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#FFFFFF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {currentAdmin.username}
              </p>
              <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.5)', textTransform: 'capitalize' }}>
                Admin
              </p>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-[#F3F4F6] relative">
        {/* Header Bar */}
        <header style={{
          height: 70,
          background: '#FFFFFF',
          borderBottom: '1px solid #E5E7EB',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 32px',
          position: 'sticky',
          top: 0,
          zIndex: 10
        }}>
          <form onSubmit={handleSearch} style={{ flex: 1, maxWidth: 500, position: 'relative' }}>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="البحث عن مريض بالاسم أو الكود..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%', padding: '10px 10px 10px 40px', background: '#F9FAFB',
                border: '1px solid #E5E7EB', borderRadius: 12, fontSize: 14, outline: 'none'
              }}
            />
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <button style={{ position: 'relative', width: 40, height: 40, borderRadius: 10, background: '#F9FAFB', border: '1px solid #E5E7EB', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6B7280' }}>
              <Bell className="w-5 h-5" />
              <span style={{ position: 'absolute', top: 10, right: 10, width: 8, height: 8, background: '#EF4444', border: '2px solid #FFFFFF', borderRadius: '50%' }}></span>
            </button>
            <div style={{ width: 1, height: 24, background: '#E5E7EB' }}></div>
            <button
              onClick={() => navigate('/settings')}
              style={{ padding: '8px 16px', borderRadius: 10, background: '#F9FAFB', border: '1px solid #E5E7EB', display: 'flex', alignItems: 'center', gap: 8, color: '#374151', fontSize: 14, fontWeight: 500 }}
            >
              <Settings className="w-4 h-4" />
              الإعدادات
            </button>
          </div>
        </header>

        <div id="main-content" className="p-8">{children}</div>
      </main>
      <AIChatWidget />
      <PWAInstallBanner />
    </div>
  );
};

export default Layout;
