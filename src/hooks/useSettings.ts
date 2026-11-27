/**
 * useSettings — fetches app settings from /api/settings (DB-backed).
 * Falls back to hardcoded defaults if the request fails.
 * Module-level cache so it's only fetched once per session.
 * Call bustSettingsCache() after saving to force a re-fetch.
 */
import { useState, useEffect } from 'react';

export interface AppSettings {
  whatsappNumber:      string;
  supportWhatsapp:     string;
  siteName:            string;
  supportEmail:        string;
  supportPhone:        string;
  paystackEnabled:     string;
  bankTransferEnabled: string;
  cryptoEnabled:       string;
  maintenanceMode:     string;
  bankName?:           string;
  bankAccountName?:    string;
  bankAccountNumber?:  string;
  cryptoWalletBTC?:    string;
  cryptoWalletETH?:    string;
  cryptoWalletUSDT?:   string;
  fxRateBTC?:          string;  // NGN per 1 BTC
  fxRateETH?:          string;  // NGN per 1 ETH
  fxRateUSDT?:         string;  // NGN per 1 USDT
  alertTickerMessages?: string;
  offerSuggestedPercentages?: string;
  metaTitle?:          string;
  metaDescription?:    string;
  smtpHost?:           string;
  smtpPort?:           string;
  smtpUser?:           string;
  smtpPass?:           string;
  brandLogo?:          string;  // Brand logo URL
  brandFavicon?:       string;  // Favicon URL
  paystackPublicKey?:  string;  // Paystack public key (pk_live_... / pk_test_...)
  paystackSecretKey?:  string;  // Paystack secret key (sk_live_... / sk_test_...)
  [key: string]:       string | undefined;
}

// Keep backward compat alias
export type PublicSettings = AppSettings;

const FALLBACK: AppSettings = {
  whatsappNumber:      '2348165405958',
  supportWhatsapp:     '2348165405958',
  siteName:            'Jewaco',
  supportEmail:        'support@jewaco.ng',
  supportPhone:        '+2348165405958',
  paystackEnabled:     'true',
  bankTransferEnabled: 'true',
  cryptoEnabled:       'true',
  maintenanceMode:     'false',
};

let _cache: AppSettings | null = null;
let _promise: Promise<AppSettings> | null = null;
const SETTINGS_EVENT = 'jewaco:settings-updated';

/** Force a fresh fetch on next useSettings() mount, and notify all subscribers */
export function bustSettingsCache() {
  _cache = null;
  _promise = null;
  window.dispatchEvent(new CustomEvent(SETTINGS_EVENT));
}

async function fetchSettings(): Promise<AppSettings> {
  if (_cache) return _cache;
  if (_promise) return _promise;

  _promise = fetch('/api/settings')
    .then(r => r.ok ? r.json() as Promise<AppSettings> : Promise.reject(r.status))
    .then(data => {
      _cache = { ...FALLBACK, ...data };
      return _cache;
    })
    .catch(() => {
      _cache = FALLBACK;
      _promise = null; // allow retry next time
      return FALLBACK;
    });

  return _promise;
}

export function useSettings(): { settings: AppSettings; loading: boolean; reload: () => void } {
  const [settings, setSettings] = useState<AppSettings>(_cache ?? FALLBACK);
  const [loading, setLoading]   = useState(!_cache);

  const reload = () => {
    bustSettingsCache();
    setLoading(true);
    fetchSettings().then(s => {
      setSettings(s);
      setLoading(false);
    });
  };

  useEffect(() => {
    if (_cache) {
      setSettings(_cache);
      setLoading(false);
    } else {
      fetchSettings().then(s => {
        setSettings(s);
        setLoading(false);
      });
    }

    // Re-fetch whenever another component calls bustSettingsCache()
    const onUpdate = () => {
      fetchSettings().then(s => {
        setSettings(s);
        setLoading(false);
      });
    };
    window.addEventListener('jewaco:settings-updated', onUpdate);
    return () => window.removeEventListener('jewaco:settings-updated', onUpdate);
  }, []);

  return { settings, loading, reload };
}

/** One-shot helper for components that just need the WhatsApp number */
export function useWhatsAppNumber(): string {
  const { settings } = useSettings();
  return settings.whatsappNumber;
}
