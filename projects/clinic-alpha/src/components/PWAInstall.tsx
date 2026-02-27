"use client";
import React from 'react';
import { Download, X, Share, PlusSquare, Check } from 'lucide-react';
import { usePWAInstall } from '@/hooks/usePWAInstall';

export const PWAInstallButton = () => {
  const { installPromptVisible, isInstalled, handleInstall } = usePWAInstall();

  if (!installPromptVisible && !isInstalled) {
    return null;
  }

  if (isInstalled) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8, color: '#5D8B37',
        fontSize: 14, fontWeight: 700, background: 'rgba(93,139,55,0.1)',
        padding: '10px 16px', borderRadius: 10, border: '1px solid rgba(93,139,55,0.2)'
      }}>
        <Check size={18} />
        التطبيق مثبت ✓
      </div>
    );
  }

  return (
    <button
      onClick={handleInstall}
      style={{
        display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px',
        background: '#5D8B37', border: 'none', color: '#FFFFFF',
        borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: 'pointer',
        fontFamily: "'Cairo', sans-serif",
      }}
    >
      <Download size={18} />
      تثبيت التطبيق
    </button>
  );
};

export const PWAInstallBanner = () => {
  const { installPromptVisible, isInstalled, isIOS, handleInstall, handleDismiss } = usePWAInstall();

  if (!installPromptVisible || isInstalled) {
    return null;
  }

  return (
    <div style={{
      position: 'fixed',
      bottom: 24,
      right: 24,
      zIndex: 10000,
      width: 'calc(100% - 48px)',
      maxWidth: 400,
      background: '#1B3158',
      border: '1px solid rgba(93, 139, 55, 0.4)',
      borderRadius: 20,
      padding: 24,
      boxShadow: '0 24px 80px rgba(0,0,0,0.6), 0 0 40px rgba(93,139,55,0.1)',
      color: '#FFFFFF',
      fontFamily: "'Tajawal', sans-serif",
      direction: 'rtl',
      animation: 'slideUp 0.4s ease-out',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: 12,
            background: 'linear-gradient(135deg, #5D8B37, #3D6B1F)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 16px rgba(93,139,55,0.3)',
          }}>
            <Download size={24} color="#FFFFFF" />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, fontFamily: "'Cairo', sans-serif" }}>
              تثبيت تأهيل برو
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>
              استخدم التطبيق بشكل أسرع وعلى كامل الشاشة
            </p>
          </div>
        </div>
        <button onClick={handleDismiss} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', padding: 4 }}>
          <X size={20} />
        </button>
      </div>

      {isIOS ? (
        <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 16, fontSize: 13, lineHeight: 1.6 }}>
          <p style={{ margin: '0 0 12px' }}>لتثبيت التطبيق على جهاز الـ iPad أو iPhone:</p>
          <ol style={{ paddingRight: 20, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <li>اضغط على زر المشاركة <Share size={16} style={{ verticalAlign: 'middle', margin: '0 4px' }} /> في الأسفل.</li>
            <li>اختر "إضافة إلى الشاشة الرئيسية" <PlusSquare size={16} style={{ verticalAlign: 'middle', margin: '0 4px' }} />.</li>
            <li>ثم اضغط على "إضافة" في الجزء العلوي.</li>
          </ol>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 12 }}>
          <button
            onClick={handleInstall}
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: 12,
              background: '#5D8B37',
              border: 'none',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: 14,
              cursor: 'pointer',
              transition: 'all 0.2s',
              fontFamily: "'Cairo', sans-serif",
            }}
          >
            تثبيت الآن
          </button>
          <button
            onClick={handleDismiss}
            style={{
              padding: '12px 20px',
              borderRadius: 12,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#FFFFFF',
              fontWeight: 600,
              fontSize: 14,
              cursor: 'pointer',
            }}
          >
            ليس الآن
          </button>
        </div>
      )}

      {/* Animation Styles */}
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export const PWAStatusCard = () => {
  const { isInstalled } = usePWAInstall();
  const [serviceWorkerActive, setServiceWorkerActive] = React.useState(false);
  const [cacheSize, setCacheSize] = React.useState<string>('');

  React.useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then(registrations => {
        setServiceWorkerActive(registrations.length > 0);
      });
    }

    if ('caches' in window) {
      caches.keys().then(names => {
        Promise.all(
          names.map(name =>
            caches.open(name).then(cache =>
              cache.keys().then(requests => requests.length)
            )
          )
        ).then(results => {
          const total = results.reduce((a, b) => a + b, 0);
          setCacheSize(`${total} ملف مخزن`);
        });
      });
    }
  }, []);

  return (
    <div style={{
      padding: 20,
      background: '#1B3158',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: 16,
      color: '#FFFFFF',
      fontFamily: "'Tajawal', sans-serif",
      direction: 'rtl',
    }}>
      <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 700, color: '#5D8B37', fontFamily: "'Cairo', sans-serif" }}>
        🚀 حالة التطبيق (PWA)
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {[
          { label: 'حالة التثبيت:', value: isInstalled ? 'مثبت بنجاح ✓' : 'غير مثبت', color: isInstalled ? '#5D8B37' : '#rgba(255,255,255,0.4)' },
          { label: 'نظام التشغيل المنفصل:', value: serviceWorkerActive ? 'نشط ويعمل ✓' : 'غير فعال', color: serviceWorkerActive ? '#5D8B37' : '#rgba(255,255,255,0.4)' },
          { label: 'التخزين السحابي:', value: cacheSize || 'جاري الحساب...', color: '#FFFFFF' },
          { label: 'الاتصال بالشبكة:', value: navigator.onLine ? 'متصل 🟢' : 'غير متصل (الوضع الأوفلاين) 🔴', color: navigator.onLine ? '#5D8B37' : '#EF4444' },
        ].map((item, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
            <span style={{ color: 'rgba(255,255,255,0.5)' }}>{item.label}</span>
            <span style={{ fontWeight: 600, color: item.color }}>{item.value}</span>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)', fontSize: 11, color: 'rgba(255,255,255,0.4)', lineHeight: 1.6 }}>
        <p style={{ margin: 0 }}>التطبيق يدعم العمل بدون إنترنت (Offline Mode). جميع بياناتك ستكون متاحة حتى في حال عدم وجود شبكة.</p>
      </div>
    </div>
  );
};
