"use client";

import React, { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, DatabaseBackup, Shield, LogOut,
  Bell, Settings, PlusCircle, Globe, Megaphone
} from 'lucide-react';
import { showSuccess } from '@/utils/toast';
import { clearAdminSession, getCurrentAdmin } from '@/lib/admin-auth';

interface MenuItem {
  icon: React.ElementType;
  label: string;
  path: string;
}

const Layout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const currentAdmin = getCurrentAdmin();

  const handleLogout = () => {
    clearAdminSession();
    showSuccess("تم تسجيل الخروج من لوحة الإدارة");
    navigate("/login");
  };

  const menuItems: MenuItem[] = [
    { icon: LayoutDashboard, label: 'لوحة التحكم العامة', path: '/' },
    { icon: Megaphone, label: 'الإشعارات العامة', path: '/announcements' },
    { icon: DatabaseBackup, label: 'إدارة العيادات (المشاريع)', path: '/tenants' },
    { icon: Shield, label: 'المميزات والطلبات', path: '/features' },
    { icon: Settings, label: 'إعدادات المنصة', path: '/settings' },
  ];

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
              <Globe className="w-6 h-6 text-white" />
            </div>
            <div>
              <span style={{ display: 'block', fontSize: 18, fontWeight: 900, fontFamily: 'Cairo', letterSpacing: -0.5 }}>PLATFORM</span>
              <span style={{ fontSize: 10, color: '#2563EB', fontWeight: 700, textTransform: 'uppercase' }}>Super Admin</span>
            </div>
          </div>
          <h1 style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', fontWeight: 500, lineHeight: 1.4 }}>
            لوحة تحكم إدارة المشاريع والعيادات المستنسخة
          </h1>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
                  borderRadius: 10, transition: 'all 0.2s ease',
                  background: isActive ? '#2563EB' : 'transparent',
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
            );
          })}
        </nav>

        <div style={{ padding: 24, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <button
            onClick={handleLogout}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', width: '100%', fontSize: 14, color: '#EF4444', background: 'rgba(239,68,68,0.1)', border: 'none', borderRadius: 12, cursor: 'pointer', fontWeight: 700, transition: 'all 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.2)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
          >
            <LogOut className="w-5 h-5" />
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
              <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>
                SUPER ADMIN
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
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: '#1F2937', margin: 0 }}>نظام إدارة المنصة</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <button
              onClick={() => navigate('/tenants?action=new')}
              style={{
                padding: '10px 20px', borderRadius: 12, background: '#2563EB',
                color: '#fff', fontSize: 14, fontWeight: 700, display: 'flex',
                alignItems: 'center', gap: 8, border: 'none', cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(37,99,235,0.2)'
              }}
            >
              <PlusCircle className="w-4 h-4" />
              توليد مشروع جديد
            </button>

            <button style={{ position: 'relative', width: 40, height: 40, borderRadius: 10, background: '#F9FAFB', border: '1px solid #E5E7EB', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6B7280' }}>
              <Bell className="w-5 h-5" />
              <span style={{ position: 'absolute', top: 10, right: 10, width: 8, height: 8, background: '#EF4444', border: '2px solid #FFFFFF', borderRadius: '50%' }}></span>
            </button>
          </div>
        </header>

        <div className="p-8">{children}</div>
      </main>
    </div>
  );
};

export default Layout;
