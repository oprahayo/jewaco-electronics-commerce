/**
 * PWATestBanner — Shows a banner in preview mode to help test PWA installation.
 * Only visible in preview/development environments.
 */
import { useState, useEffect } from 'react';
import { Smartphone, X } from 'lucide-react';

export default function PWATestBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Only show in preview/dev mode
    const isDev = window.location.hostname === 'localhost' || window.location.hostname.includes('preview');
    if (!isDev) return;

    // Check if already dismissed
    const dismissed = sessionStorage.getItem('pwa-test-banner-dismissed');
    if (dismissed) return;

    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) return;

    setShow(true);
  }, []);

  if (!show) return null;

  const handleDismiss = () => {
    setShow(false);
    sessionStorage.setItem('pwa-test-banner-dismissed', 'true');
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-blue-500 text-white px-4 py-3 shadow-lg">
      <div className="max-w-[480px] mx-auto flex items-center gap-3">
        <Smartphone size={20} className="shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold">PWA Test Mode Active</p>
          <p className="text-[11px] opacity-90">Look for the blue "Test Install" button in the bottom-right corner</p>
        </div>
        <button
          onClick={handleDismiss}
          className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors shrink-0"
          aria-label="Dismiss"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
