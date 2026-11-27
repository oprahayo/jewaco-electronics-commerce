/**
 * PWAInstallPrompt — Floating button to prompt users to install the app.
 * Shows on mobile devices when PWA is installable.
 * Automatically detects browser support and installation state.
 */
import { useState, useEffect } from 'react';
import { Download, X, Smartphone } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [showTestButton, setShowTestButton] = useState(false);

  useEffect(() => {
    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
      return;
    }

    // Always show test button in development or when URL has ?pwa-test
    const isDev = window.location.hostname === 'localhost' || window.location.hostname.includes('preview');
    const hasTestParam = window.location.search.includes('pwa-test');
    if (isDev || hasTestParam) {
      setShowTestButton(true);
    }

    // Check if user has dismissed the prompt before
    const dismissed = localStorage.getItem('pwa-install-dismissed');
    if (dismissed) {
      const dismissedTime = parseInt(dismissed);
      const daysSinceDismissed = (Date.now() - dismissedTime) / (1000 * 60 * 60 * 24);
      if (daysSinceDismissed < 7) {
        // Still show test button even if dismissed
        return;
      }
    }

    // Listen for the beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowPrompt(true);
      
      // Show banner after 3 seconds
      setTimeout(() => {
        setShowBanner(true);
      }, 3000);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Listen for successful installation
    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setShowPrompt(false);
      setShowBanner(false);
      localStorage.removeItem('pwa-install-dismissed');
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    // Show the install prompt
    await deferredPrompt.prompt();

    // Wait for the user's response
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
    } else {
      console.log('User dismissed the install prompt');
      localStorage.setItem('pwa-install-dismissed', Date.now().toString());
    }

    // Clear the deferred prompt
    setDeferredPrompt(null);
    setShowBanner(false);
  };

  const handleDismiss = () => {
    setShowBanner(false);
    localStorage.setItem('pwa-install-dismissed', Date.now().toString());
  };

  const handleTestClick = () => {
    // Force show the banner for testing
    setShowBanner(true);
  };

  // Show test button in preview/dev mode
  if (showTestButton && !isInstalled) {
    return (
      <>
        {/* Test Button - Only in preview/dev */}
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 1, type: 'spring', stiffness: 200, damping: 15 }}
          onClick={handleTestClick}
          className="fixed bottom-20 right-4 z-40 bg-blue-500 text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2 hover:scale-110 transition-transform active:scale-95 text-[12px] font-semibold"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
          aria-label="Test PWA Install"
        >
          <Download size={16} />
          Test Install
        </motion.button>

        {/* Install Banner */}
        <AnimatePresence>
          {showBanner && (
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              className="fixed bottom-20 left-4 right-4 z-50 max-w-[480px] mx-auto"
              style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
            >
              <div className="bg-white rounded-2xl shadow-2xl border border-border p-4">
                <button
                  onClick={handleDismiss}
                  className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                  aria-label="Dismiss"
                >
                  <X size={14} className="text-gray-500" />
                </button>

                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center shrink-0">
                    <Smartphone size={24} className="text-white" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-[15px] font-bold text-foreground mb-1">
                      Install Jewaco Electronics
                    </h3>
                    <p className="text-[12px] text-muted-foreground mb-3">
                      Add to your home screen for quick access and a better shopping experience!
                    </p>

                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          if (deferredPrompt) {
                            handleInstallClick();
                          } else {
                            alert('PWA Install:\n\nOn iOS: Tap Share → Add to Home Screen\nOn Android: Look for "Install" in browser menu\nOn Desktop: Look for install icon in address bar');
                          }
                        }}
                        className="flex-1 bg-primary text-white text-[13px] font-semibold px-4 py-2 rounded-xl hover:bg-primary/90 transition-colors"
                      >
                        {deferredPrompt ? 'Install App' : 'How to Install'}
                      </button>
                      <button
                        onClick={handleDismiss}
                        className="px-4 py-2 text-[13px] font-medium text-muted-foreground hover:text-foreground transition-colors"
                      >
                        Not Now
                      </button>
                    </div>
                  </div>
                </div>

                {/* Features */}
                <div className="mt-3 pt-3 border-t border-border">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div>
                      <div className="text-[11px] font-semibold text-foreground">⚡ Fast</div>
                      <div className="text-[9px] text-muted-foreground">Instant loading</div>
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-foreground">📱 Native</div>
                      <div className="text-[9px] text-muted-foreground">App-like feel</div>
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-foreground">🔔 Alerts</div>
                      <div className="text-[9px] text-muted-foreground">Get updates</div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    );
  }

  // Don't show if already installed or no prompt available
  if (isInstalled || !showPrompt) return null;

  return (
    <>
      {/* Floating Install Button - Always visible when installable */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 2, type: 'spring', stiffness: 200, damping: 15 }}
        onClick={handleInstallClick}
        className="fixed bottom-20 right-4 z-40 w-14 h-14 bg-primary rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform active:scale-95"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        aria-label="Install Jewaco Electronics App"
      >
        <Download size={24} className="text-white" />
      </motion.button>

      {/* Install Banner - Shows after 3 seconds */}
      <AnimatePresence>
        {showBanner && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            className="fixed bottom-20 left-4 right-4 z-50 max-w-[480px] mx-auto"
            style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
          >
            <div className="bg-white rounded-2xl shadow-2xl border border-border p-4">
              <button
                onClick={handleDismiss}
                className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                aria-label="Dismiss"
              >
                <X size={14} className="text-gray-500" />
              </button>

              <div className="flex items-start gap-3">
                <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center shrink-0">
                  <Smartphone size={24} className="text-white" />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-[15px] font-bold text-foreground mb-1">
                    Install Jewaco Electronics
                  </h3>
                  <p className="text-[12px] text-muted-foreground mb-3">
                    Add to your home screen for quick access and a better shopping experience!
                  </p>

                  <div className="flex gap-2">
                    <button
                      onClick={handleInstallClick}
                      className="flex-1 bg-primary text-white text-[13px] font-semibold px-4 py-2 rounded-xl hover:bg-primary/90 transition-colors"
                    >
                      Install App
                    </button>
                    <button
                      onClick={handleDismiss}
                      className="px-4 py-2 text-[13px] font-medium text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Not Now
                    </button>
                  </div>
                </div>
              </div>

              {/* Features */}
              <div className="mt-3 pt-3 border-t border-border">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="text-[11px] font-semibold text-foreground">⚡ Fast</div>
                    <div className="text-[9px] text-muted-foreground">Instant loading</div>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-foreground">📱 Native</div>
                    <div className="text-[9px] text-muted-foreground">App-like feel</div>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-foreground">🔔 Alerts</div>
                    <div className="text-[9px] text-muted-foreground">Get updates</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
