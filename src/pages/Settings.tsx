"use client";

import React, { useState, useEffect } from 'react';
import Layout from "@/components/Layout";
import { Settings as SettingsIcon, Save, User, Database, Shield, Activity, CreditCard, Users, Download } from 'lucide-react';
import { showSuccess, showError } from '@/utils/toast';
import { getCurrentAdmin, isSuperAdmin } from '@/lib/admin-auth';
import { PWAStatusCard, PWAInstallButton } from '@/components/PWAInstall';

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Tajawal:wght@400;500;700&display=swap');

  :root {
    --rp-bg:          #080C16;
    --rp-surface:     #0F1624;
    --rp-surface2:    #161F32;
    --rp-surface3:    #1C2640;
    --rp-border:      rgba(255,255,255,0.055);
    --rp-border2:     rgba(255,255,255,0.09);
    --rp-gold:        #C8A84B;
    --rp-gold-bright: #E2C46A;
    --rp-success:     #34D399;
    --rp-danger:      #F87171;
    --rp-blue:        #4F8EF7;
    --rp-text:        #EEF2FF;
    --rp-text-muted:  #6B7A99;
    --rp-font-d:      'Cairo', sans-serif;
    --rp-font-b:      'Tajawal', sans-serif;
  }

  .rp-root { font-family: var(--rp-font-b); color: var(--rp-text); direction: rtl; }
  .rp-card-hover { transition: transform .2s ease, box-shadow .2s ease; }
  .rp-card-hover:hover { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(0,0,0,.35); }
`;

const Settings = () => {
  const currentAdmin = getCurrentAdmin();
  const isSuper = isSuperAdmin();
  
  const [clinicName, setClinicName] = useState('RehabPro Clinic');
  const [clinicAddress, setClinicAddress] = useState('القاهرة، مدينة نصر');
  const [clinicPhone, setClinicPhone] = useState('0123456789');
  const [taxId, setTaxId] = useState('123-456-789');

  useEffect(() => {
    const saved = localStorage.getItem('clinic_settings');
    if (saved) {
      const settings = JSON.parse(saved);
      setClinicName(settings.name || 'RehabPro Clinic');
      setClinicAddress(settings.address || 'القاهرة، مدينة نصر');
      setClinicPhone(settings.phone || '0123456789');
      setTaxId(settings.taxId || '123-456-789');
    }
  }, []);

  const handleSaveClinic = () => {
    localStorage.setItem('clinic_settings', JSON.stringify({
      name: clinicName,
      address: clinicAddress,
      phone: clinicPhone,
      taxId
    }));
    showSuccess('تم حفظ إعدادات العيادة بنجاح');
  };

  return (
    <Layout>
      <style>{CSS}</style>
      <div className="rp-root" style={{ minHeight: "100vh", background: "var(--rp-bg)", padding: "28px 32px" }}>
        
        {/* Header */}
        <div style={{ marginBottom: 32, display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 14,
            background: "rgba(200,168,75,0.15)", border: "1px solid rgba(200,168,75,0.3)",
            display: "flex", alignItems: "center", justifyContent: "center", color: "var(--rp-gold)"
          }}>
            <SettingsIcon size={24} />
          </div>
          <div>
            <h1 style={{ fontFamily: "var(--rp-font-d)", fontWeight: 900, fontSize: 26, color: "var(--rp-text)", margin: 0 }}>
              الإعدادات
            </h1>
            <p style={{ color: "var(--rp-text-muted)", fontSize: 13, margin: "4px 0 0" }}>
              إدارة إعدادات النظام والتطبيق
            </p>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: 24 }}>
          
          {/* Clinic Settings */}
          <div className="rp-card-hover" style={{
            background: "var(--rp-surface)", border: "1px solid var(--rp-border)",
            borderRadius: 16, padding: 24
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 10,
                background: "rgba(79,142,247,0.15)", border: "1px solid rgba(79,142,247,0.3)",
                display: "flex", alignItems: "center", justifyContent: "center", color: "var(--rp-blue)"
              }}>
                <Database size={20} />
              </div>
              <h2 style={{ fontFamily: "var(--rp-font-d)", fontWeight: 700, fontSize: 18, color: "var(--rp-text)", margin: 0 }}>
                معلومات العيادة
              </h2>
            </div>
            
            <div style={{ display: "grid", gap: 16 }}>
              <div>
                <label style={{ display: "block", color: "var(--rp-text-muted)", fontSize: 12, marginBottom: 8 }}>اسم العيادة</label>
                <input
                  type="text"
                  value={clinicName}
                  onChange={(e) => setClinicName(e.target.value)}
                  style={{
                    width: "100%", padding: "12px 16px", borderRadius: 10,
                    background: "var(--rp-surface2)", border: "1px solid var(--rp-border2)",
                    color: "var(--rp-text)", fontSize: 14, fontFamily: "var(--rp-font-b)",
                    outline: "none", boxSizing: "border-box"
                  }}
                />
              </div>
              <div>
                <label style={{ display: "block", color: "var(--rp-text-muted)", fontSize: 12, marginBottom: 8 }}>رقم الهاتف</label>
                <input
                  type="text"
                  value={clinicPhone}
                  onChange={(e) => setClinicPhone(e.target.value)}
                  style={{
                    width: "100%", padding: "12px 16px", borderRadius: 10,
                    background: "var(--rp-surface2)", border: "1px solid var(--rp-border2)",
                    color: "var(--rp-text)", fontSize: 14, fontFamily: "var(--rp-font-b)",
                    outline: "none", boxSizing: "border-box"
                  }}
                />
              </div>
              <div>
                <label style={{ display: "block", color: "var(--rp-text-muted)", fontSize: 12, marginBottom: 8 }}>العنوان</label>
                <input
                  type="text"
                  value={clinicAddress}
                  onChange={(e) => setClinicAddress(e.target.value)}
                  style={{
                    width: "100%", padding: "12px 16px", borderRadius: 10,
                    background: "var(--rp-surface2)", border: "1px solid var(--rp-border2)",
                    color: "var(--rp-text)", fontSize: 14, fontFamily: "var(--rp-font-b)",
                    outline: "none", boxSizing: "border-box"
                  }}
                />
              </div>
              <div>
                <label style={{ display: "block", color: "var(--rp-text-muted)", fontSize: 12, marginBottom: 8 }}>الرقم الضريبي</label>
                <input
                  type="text"
                  value={taxId}
                  onChange={(e) => setTaxId(e.target.value)}
                  style={{
                    width: "100%", padding: "12px 16px", borderRadius: 10,
                    background: "var(--rp-surface2)", border: "1px solid var(--rp-border2)",
                    color: "var(--rp-text)", fontSize: 14, fontFamily: "var(--rp-font-b)",
                    outline: "none", boxSizing: "border-box"
                  }}
                />
              </div>
            </div>
            
            <button
              onClick={handleSaveClinic}
              style={{
                marginTop: 20, display: "flex", alignItems: "center", gap: 8,
                background: "linear-gradient(135deg, #C8A84B, #E2C46A)", border: "none",
                borderRadius: 10, padding: "12px 24px", color: "#1a1a1a",
                fontFamily: "var(--rp-font-b)", fontWeight: 700, cursor: "pointer"
              }}
            >
              <Save size={18} />
              حفظ الإعدادات
            </button>
          </div>

          {/* Account Settings */}
          <div className="rp-card-hover" style={{
            background: "var(--rp-surface)", border: "1px solid var(--rp-border)",
            borderRadius: 16, padding: 24
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 10,
                background: "rgba(52,211,153,0.15)", border: "1px solid rgba(52,211,153,0.3)",
                display: "flex", alignItems: "center", justifyContent: "center", color: "var(--rp-success)"
              }}>
                <User size={20} />
              </div>
              <h2 style={{ fontFamily: "var(--rp-font-d)", fontWeight: 700, fontSize: 18, color: "var(--rp-text)", margin: 0 }}>
                معلومات الحساب
              </h2>
            </div>
            
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "14px 16px", background: "var(--rp-surface2)", borderRadius: 10
              }}>
                <span style={{ color: "var(--rp-text-muted)", fontSize: 13 }}>اسم المستخدم</span>
                <span style={{ color: "var(--rp-text)", fontSize: 14, fontWeight: 600 }}>{currentAdmin?.username || '-'}</span>
              </div>
              <div style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "14px 16px", background: "var(--rp-surface2)", borderRadius: 10
              }}>
                <span style={{ color: "var(--rp-text-muted)", fontSize: 13 }}>البريد الإلكتروني</span>
                <span style={{ color: "var(--rp-text)", fontSize: 14, fontWeight: 600 }}>{currentAdmin?.email || '-'}</span>
              </div>
              <div style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "14px 16px", background: "var(--rp-surface2)", borderRadius: 10
              }}>
                <span style={{ color: "var(--rp-text-muted)", fontSize: 13 }}>الدور</span>
                <span style={{
                  padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 700,
                  background: isSuper ? "rgba(200,168,75,0.2)" : "rgba(79,142,247,0.2)",
                  color: isSuper ? "var(--rp-gold)" : "var(--rp-blue)"
                }}>
                  {isSuper ? 'مسؤول النظام' : 'مسؤول'}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="rp-card-hover" style={{
            background: "var(--rp-surface)", border: "1px solid var(--rp-border)",
            borderRadius: 16, padding: 24
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 10,
                background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.3)",
                display: "flex", alignItems: "center", justifyContent: "center", color: "#8B5CF6"
              }}>
                <Activity size={20} />
              </div>
              <h2 style={{ fontFamily: "var(--rp-font-d)", fontWeight: 700, fontSize: 18, color: "var(--rp-text)", margin: 0 }}>
                إحصائيات سريعة
              </h2>
            </div>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div style={{
                padding: 16, background: "var(--rp-surface2)", borderRadius: 12, textAlign: "center"
              }}>
                <Users size={24} color="var(--rp-blue)" style={{ marginBottom: 8 }} />
                <div style={{ fontSize: 24, fontWeight: 900, color: "var(--rp-text)", fontFamily: "var(--rp-font-d)" }}>24</div>
                <div style={{ fontSize: 11, color: "var(--rp-text-muted)" }}>المصابون النشطون</div>
              </div>
              <div style={{
                padding: 16, background: "var(--rp-surface2)", borderRadius: 12, textAlign: "center"
              }}>
                <CreditCard size={24} color="var(--rp-gold)" style={{ marginBottom: 8 }} />
                <div style={{ fontSize: 24, fontWeight: 900, color: "var(--rp-text)", fontFamily: "var(--rp-font-d)" }}>12</div>
                <div style={{ fontSize: 11, color: "var(--rp-text-muted)" }}>الجلسات اليوم</div>
              </div>
            </div>
          </div>

          {/* PWA Section */}
          <div style={{
            background: "var(--rp-surface)", border: "1px solid var(--rp-border)", 
            borderRadius: 16, padding: 24, marginTop: 24
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12, background: "rgba(34, 197, 94, 0.1)",
                display: "flex", alignItems: "center", justifyContent: "center", color: "#22C55E"
              }}>
                <Download size={20} />
              </div>
              <h2 style={{ fontFamily: "var(--rp-font-d)", fontWeight: 700, fontSize: 18, color: "var(--rp-text)", margin: 0 }}>
                تطبيق الويب (PWA)
              </h2>
            </div>
            
            <PWAStatusCard />
            
            <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--rp-border)" }}>
              <PWAInstallButton />
              <p style={{ fontSize: 12, color: "var(--rp-text-muted)", marginTop: 12 }}>
                يمكنك تثبيت التطبيق على جهازك (الهاتف أو الحاسوب) والعمل به بدون الاتصال بالإنترنت.
              </p>
            </div>
          </div>

        </div>
      </div>
    </Layout>
  );
};

export default Settings;
