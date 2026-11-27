/**
 * PWA Test Page — Admin tool to test PWA compatibility and features.
 * Shows installation status, service worker status, and browser support.
 */
import { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, AlertCircle, Smartphone, Download, RefreshCw, Menu } from 'lucide-react';
import AdminSidebar from '@/components/jewaco/admin/AdminSidebar';
import { Button } from '@/components/ui/button';

interface PWAStatus {
  isInstallable: boolean;
  isInstalled: boolean;
  hasServiceWorker: boolean;
  serviceWorkerState: string;
  manifestValid: boolean;
  httpsEnabled: boolean;
  browserSupport: {
    serviceWorker: boolean;
    pushNotifications: boolean;
    beforeInstallPrompt: boolean;
  };
}

export default function PWATestPage() {
  const [status, setStatus] = useState<PWAStatus>({
    isInstallable: false,
    isInstalled: false,
    hasServiceWorker: false,
    serviceWorkerState: 'Not registered',
    manifestValid: false,
    httpsEnabled: false,
    browserSupport: {
      serviceWorker: false,
      pushNotifications: false,
      beforeInstallPrompt: false,
    },
  });
  const [loading, setLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    checkPWAStatus();
  }, []);

  const checkPWAStatus = async () => {
    setLoading(true);

    const newStatus: PWAStatus = {
      isInstallable: false,
      isInstalled: window.matchMedia('(display-mode: standalone)').matches,
      hasServiceWorker: false,
      serviceWorkerState: 'Not registered',
      manifestValid: false,
      httpsEnabled: window.location.protocol === 'https:',
      browserSupport: {
        serviceWorker: 'serviceWorker' in navigator,
        pushNotifications: 'PushManager' in window,
        beforeInstallPrompt: false,
      },
    };

    // Check service worker
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.getRegistration();
        if (registration) {
          newStatus.hasServiceWorker = true;
          newStatus.serviceWorkerState = registration.active?.state || 'Installing';
        }
      } catch (error) {
        console.error('Service worker check failed:', error);
      }
    }

    // Check manifest
    try {
      const response = await fetch('/manifest.json');
      if (response.ok) {
        const manifest = await response.json();
        newStatus.manifestValid = !!(manifest.name && manifest.icons && manifest.start_url);
      }
    } catch (error) {
      console.error('Manifest check failed:', error);
    }

    // Check beforeinstallprompt support
    window.addEventListener('beforeinstallprompt', () => {
      newStatus.browserSupport.beforeInstallPrompt = true;
      newStatus.isInstallable = true;
    });

    setStatus(newStatus);
    setLoading(false);
  };

  const StatusIcon = ({ condition }: { condition: boolean }) => {
    if (condition) {
      return <CheckCircle2 size={20} className="text-green-500" />;
    }
    return <XCircle size={20} className="text-red-500" />;
  };

  const StatusRow = ({ label, value, status }: { label: string; value: string; status: boolean }) => (
    <div className="flex items-center justify-between py-3 border-b border-border last:border-0">
      <div className="flex items-center gap-3">
        <StatusIcon condition={status} />
        <div>
          <div className="text-[13px] font-medium text-foreground">{label}</div>
          <div className="text-[11px] text-muted-foreground">{value}</div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        mobileOpen={mobileSidebarOpen}
        onMobileClose={() => setMobileSidebarOpen(false)}
      />
      <main className="flex-1 p-6 ml-0 md:ml-64">
        {/* Mobile menu button */}
        <button
          onClick={() => setMobileSidebarOpen(true)}
          className="md:hidden fixed top-4 left-4 z-30 w-10 h-10 bg-white rounded-xl shadow-lg flex items-center justify-center"
        >
          <Menu size={20} />
        </button>

        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <Smartphone size={20} className="text-white" />
              </div>
              <div>
                <h1 className="text-[24px] font-black text-foreground">PWA Compatibility Test</h1>
                <p className="text-[13px] text-muted-foreground">Test Progressive Web App features and installation</p>
              </div>
            </div>
          </div>

          {/* Refresh Button */}
          <div className="mb-4">
            <Button
              onClick={checkPWAStatus}
              disabled={loading}
              className="flex items-center gap-2"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
              Refresh Status
            </Button>
          </div>

          {/* Installation Status */}
          <div className="bg-white rounded-xl border border-border p-6 mb-4">
            <h2 className="text-[16px] font-bold text-foreground mb-4 flex items-center gap-2">
              <Download size={18} className="text-primary" />
              Installation Status
            </h2>
            <div className="space-y-0">
              <StatusRow
                label="App Installed"
                value={status.isInstalled ? 'Running as installed app' : 'Running in browser'}
                status={status.isInstalled}
              />
              <StatusRow
                label="Installable"
                value={status.isInstallable ? 'Install prompt available' : 'Not installable yet'}
                status={status.isInstallable}
              />
            </div>
          </div>

          {/* Service Worker Status */}
          <div className="bg-white rounded-xl border border-border p-6 mb-4">
            <h2 className="text-[16px] font-bold text-foreground mb-4 flex items-center gap-2">
              <AlertCircle size={18} className="text-primary" />
              Service Worker
            </h2>
            <div className="space-y-0">
              <StatusRow
                label="Service Worker Registered"
                value={status.hasServiceWorker ? `State: ${status.serviceWorkerState}` : 'Not registered'}
                status={status.hasServiceWorker}
              />
              <StatusRow
                label="HTTPS Enabled"
                value={status.httpsEnabled ? 'Secure connection' : 'HTTP connection (PWA requires HTTPS)'}
                status={status.httpsEnabled}
              />
            </div>
          </div>

          {/* Manifest Status */}
          <div className="bg-white rounded-xl border border-border p-6 mb-4">
            <h2 className="text-[16px] font-bold text-foreground mb-4 flex items-center gap-2">
              <CheckCircle2 size={18} className="text-primary" />
              Web App Manifest
            </h2>
            <div className="space-y-0">
              <StatusRow
                label="Manifest Valid"
                value={status.manifestValid ? 'manifest.json found and valid' : 'Manifest missing or invalid'}
                status={status.manifestValid}
              />
            </div>
          </div>

          {/* Browser Support */}
          <div className="bg-white rounded-xl border border-border p-6">
            <h2 className="text-[16px] font-bold text-foreground mb-4 flex items-center gap-2">
              <Smartphone size={18} className="text-primary" />
              Browser Support
            </h2>
            <div className="space-y-0">
              <StatusRow
                label="Service Worker API"
                value={status.browserSupport.serviceWorker ? 'Supported' : 'Not supported'}
                status={status.browserSupport.serviceWorker}
              />
              <StatusRow
                label="Push Notifications"
                value={status.browserSupport.pushNotifications ? 'Supported' : 'Not supported'}
                status={status.browserSupport.pushNotifications}
              />
              <StatusRow
                label="Install Prompt"
                value={status.browserSupport.beforeInstallPrompt ? 'Supported' : 'Not supported (iOS Safari)'}
                status={status.browserSupport.beforeInstallPrompt}
              />
            </div>
          </div>

          {/* Instructions */}
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
            <h3 className="text-[14px] font-bold text-blue-900 mb-2">Testing Instructions</h3>
            <ul className="text-[12px] text-blue-800 space-y-1 list-disc list-inside">
              <li>Open this page on a mobile device for best results</li>
              <li>Ensure you're using HTTPS (required for PWA)</li>
              <li>Look for the install button (floating download icon)</li>
              <li>On iOS: Use Safari and tap Share → Add to Home Screen</li>
              <li>On Android: Chrome will show an install banner automatically</li>
              <li>After installing, the app should open in standalone mode</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}
