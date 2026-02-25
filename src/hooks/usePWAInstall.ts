import { useState, useEffect } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const usePWAInstall = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installPromptVisible, setInstallPromptVisible] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [autoInstallAttempted, setAutoInstallAttempted] = useState(false);

  useEffect(() => {
    // Check if app is already installed
    const checkIsInstalled = () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
      const isIOSStandalone = (window.navigator as any).standalone === true;
      setIsInstalled(isStandalone || isIOSStandalone);
    };

    checkIsInstalled();

    // Listen for install prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setInstallPromptVisible(true);
    };

    // Listen for app installed
    const handleAppInstalled = () => {
      console.log('PWA app installed');
      setInstallPromptVisible(false);
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstall = () => {
    // Button clicked - browser will show install prompt if available
    // On Chrome/Edge desktop, the install icon appears in address bar automatically
    console.log('Install button clicked');
  };

  const handleDismiss = () => {
    setInstallPromptVisible(false);
  };

  return {
    installPromptVisible,
    isInstalled,
    handleInstall,
    handleDismiss,
  };
};
