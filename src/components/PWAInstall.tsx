import { useState, useEffect } from 'react';
import { Download, Check } from 'lucide-react';
import { usePWAInstall } from '@/hooks/usePWAInstall';

export const PWAInstallButton = () => {
  const { installPromptVisible, isInstalled, handleInstall, handleDismiss } = usePWAInstall();
  const [showInstallInfo, setShowInstallInfo] = useState(false);

  if (!installPromptVisible && !isInstalled) {
    return null;
  }

  if (isInstalled) {
    return (
      <div className="flex items-center gap-2 text-green-600 text-sm px-4 py-2 bg-green-50 rounded-lg border border-green-200">
        <Check className="w-4 h-4" />
        التطبيق مثبت ✓
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={handleInstall}
        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors animate-pulse"
      >
        <Download className="w-4 h-4" />
        تثبيت التطبيق
      </button>
      {showInstallInfo && (
        <div className="absolute top-full left-0 mt-2 bg-gray-800 text-white text-xs p-3 rounded-lg w-64 z-50">
          <p>يمكنك الآن تثبيت التطبيق على جهازك والعمل به بدون الاتصال بالإنترنت.</p>
          <button onClick={() => setShowInstallInfo(false)} className="mt-2 text-blue-300 hover:text-blue-200">
            حسناً
          </button>
        </div>
      )}
    </div>
  );
};

export const PWAStatusCard = () => {
  const { isInstalled } = usePWAInstall();
  const [serviceWorkerActive, setServiceWorkerActive] = useState(false);
  const [cacheSize, setCacheSize] = useState<string>('');

  useEffect(() => {
    // تحقق من Service Worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then(registrations => {
        setServiceWorkerActive(registrations.length > 0);
      });
    }

    // حساب حجم الـ Cache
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
          setCacheSize(`${total} ملـــف مخزن`);
        });
      });
    }
  }, []);

  return (
    <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
      <h3 className="font-semibold text-slate-800">حالة التطبيق (PWA)</h3>
      
      <div className="space-y-2 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-slate-600">التثبيت:</span>
          <span className={isInstalled ? 'text-green-600 font-medium' : 'text-slate-500'}>
            {isInstalled ? '✓ مثبت' : '× غير مثبت'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-slate-600">Service Worker:</span>
          <span className={serviceWorkerActive ? 'text-green-600 font-medium' : 'text-slate-500'}>
            {serviceWorkerActive ? '✓ نشط' : '× غير نشط'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-slate-600">التخزين المؤقت:</span>
          <span className="text-slate-700 font-medium">{cacheSize || 'جـاري التحميل...'}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-slate-600">الوضع:</span>
          <span className="text-slate-700 font-medium">
            {navigator.onLine ? '🟢 متصل' : '🔴 غير متصل'}
          </span>
        </div>
      </div>

      <div className="text-xs text-slate-500 pt-2 border-t border-slate-200">
        <p>التطبيق يعمل بكامل قوته. يمكنك استخدامه بدون إنترنت بعد تحميله.</p>
      </div>
    </div>
  );
};
