import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Save, MessageCircle, Bitcoin, CreditCard,
  Globe, Bell, Eye, EyeOff, CheckCircle, AlertCircle, Loader2,
  Upload, Image as ImageIcon, X,
} from 'lucide-react';
import AdminLayout from '@/components/jewaco/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSettings, bustSettingsCache, type AppSettings } from '@/hooks/useSettings';

// ─── Sections ────────────────────────────────────────────────────────────────
const SECTIONS = [
  { id: 'general',     label: 'General' },
  { id: 'branding',    label: 'Branding' },
  { id: 'whatsapp',    label: 'WhatsApp' },
  { id: 'payments',    label: 'Payments' },
  { id: 'crypto',      label: 'Crypto Wallets' },
  { id: 'negotiation', label: 'Negotiation' },
  { id: 'ticker',      label: 'Alert Ticker' },
  { id: 'seo',         label: 'SEO' },
  { id: 'smtp',        label: 'Email / SMTP' },
];

// ─── Toggle component ─────────────────────────────────────────────────────────
function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`w-11 h-6 rounded-full transition-colors shrink-0 ${on ? 'bg-primary' : 'bg-gray-200'}`}
    >
      <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform mx-0.5 ${on ? 'translate-x-5' : 'translate-x-0'}`} />
    </button>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function AdminSettings() {
  const { settings: remoteSettings, loading: remoteLoading } = useSettings();

  // Local draft — mirrors DB values, editable before save
  const [draft, setDraft] = useState<AppSettings | null>(null);
  const [activeSection, setActiveSection] = useState('general');
  const [showKeys, setShowKeys] = useState(false);

  // Save state
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [saveError, setSaveError] = useState('');

  // Ticker messages as array in local state
  const [tickerMessages, setTickerMessages] = useState<string[]>([]);

  // File upload state
  const logoInputRef = useRef<HTMLInputElement>(null);
  const faviconInputRef = useRef<HTMLInputElement>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);

  // Populate draft once remote settings load
  useEffect(() => {
    if (!remoteLoading && remoteSettings) {
      setDraft({ ...remoteSettings });
      // Parse ticker messages from JSON string or newline-separated
      try {
        const raw = remoteSettings.alertTickerMessages ?? '';
        const parsed = raw.startsWith('[') ? JSON.parse(raw) as string[] : raw.split('\n').filter(Boolean);
        setTickerMessages(parsed.length ? parsed : ['']);
      } catch {
        setTickerMessages(['']);
      }
    }
  }, [remoteLoading, remoteSettings]);

  const set = useCallback((key: keyof AppSettings, value: string) => {
    setDraft(d => d ? { ...d, [key]: value } : d);
  }, []);

  const toggle = useCallback((key: keyof AppSettings) => {
    setDraft(d => {
      if (!d) return d;
      const current = d[key] === 'true';
      return { ...d, [key]: current ? 'false' : 'true' };
    });
  }, []);

  const handleLogoUpload = async (file: File) => {
    setUploadingLogo(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      
      const res = await fetch('/api/admin/upload-image', {
        method: 'POST',
        body: formData,
      });
      
      const data = await res.json() as { url?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Upload failed');
      
      set('brandLogo', data.url!);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : 'Upload failed');
      setSaveStatus('error');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleFaviconUpload = async (file: File) => {
    setUploadingFavicon(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      
      const res = await fetch('/api/admin/upload-image', {
        method: 'POST',
        body: formData,
      });
      
      const data = await res.json() as { url?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Upload failed');
      
      set('brandFavicon', data.url!);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : 'Upload failed');
      setSaveStatus('error');
    } finally {
      setUploadingFavicon(false);
    }
  };

  const handleSave = async () => {
    if (!draft) return;
    setSaving(true);
    setSaveStatus('idle');
    setSaveError('');

    // Merge ticker messages back into draft
    const payload: Record<string, string> = {
      ...draft,
      alertTickerMessages: JSON.stringify(tickerMessages.filter(m => m.trim())),
    };

    // Private settings are write-only: an empty field leaves the saved value.
    for (const key of ['paystackSecretKey', 'smtpHost', 'smtpPort', 'smtpUser', 'smtpPass']) {
      if (!payload[key]?.trim()) delete payload[key];
    }

    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error((err as { error?: string }).error ?? 'Save failed');
      }
      bustSettingsCache();
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : 'Save failed');
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 5000);
    } finally {
      setSaving(false);
    }
  };

  // ── Loading skeleton ────────────────────────────────────────────────────────
  if (remoteLoading || !draft) {
    return (
      <AdminLayout title="Settings">
        <div className="flex items-center justify-center h-64 text-muted-foreground">
          <Loader2 size={20} className="animate-spin mr-2" />
          <span className="text-[14px]">Loading settings…</span>
        </div>
      </AdminLayout>
    );
  }

  const isOn = (key: keyof AppSettings) => draft[key] === 'true';

  return (
    <>
      <title>CMS Settings — Jewaco Admin</title>
      <AdminLayout title="CMS & Website Settings">
        <div className="flex h-[calc(100vh-64px)]">

          {/* Section nav */}
          <nav className="w-44 shrink-0 border-r border-gray-200 bg-white overflow-y-auto py-3">
            {SECTIONS.map(s => (
              <button
                key={s.id}
                onClick={() => setActiveSection(s.id)}
                className={`w-full text-left px-4 py-2.5 text-[13px] font-medium transition-colors ${
                  activeSection === s.id
                    ? 'bg-blue-50 text-primary font-semibold border-r-2 border-primary'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                {s.label}
              </button>
            ))}
          </nav>

          {/* Content + save bar */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Save bar */}
            <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                {saveStatus === 'success' && (
                  <span className="flex items-center gap-1.5 text-[12px] text-green-600 font-medium">
                    <CheckCircle size={14} /> Saved successfully
                  </span>
                )}
                {saveStatus === 'error' && (
                  <span className="flex items-center gap-1.5 text-[12px] text-red-500 font-medium">
                    <AlertCircle size={14} /> {saveError}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowKeys(!showKeys)}
                  className="flex items-center gap-1.5 text-[12px] text-gray-500 hover:text-gray-700 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  {showKeys ? <EyeOff size={14} /> : <Eye size={14} />}
                  {showKeys ? 'Hide keys' : 'Show keys'}
                </button>
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-primary hover:bg-orange-600 h-9 px-4 rounded-lg text-[13px] font-bold disabled:opacity-60"
                >
                  {saving ? <Loader2 size={14} className="mr-1.5 animate-spin" /> : <Save size={14} className="mr-1.5" />}
                  {saving ? 'Saving…' : 'Save Changes'}
                </Button>
              </div>
            </div>

            <main className="flex-1 overflow-y-auto px-6 py-6">

            {/* ── General ──────────────────────────────────────────────────── */}
            {activeSection === 'general' && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
                <h2 className="text-[16px] font-bold">General Settings</h2>
                <div>
                  <label className="text-[13px] font-medium text-gray-700 block mb-1.5">Site Name</label>
                  <Input
                    value={draft.siteName}
                    onChange={e => set('siteName', e.target.value)}
                    className="h-10 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-[13px] font-medium text-gray-700 block mb-1.5">Support Email</label>
                  <Input
                    value={draft.supportEmail ?? ''}
                    onChange={e => set('supportEmail', e.target.value)}
                    placeholder="support@jewaco.ng"
                    className="h-10 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-[13px] font-medium text-gray-700 block mb-1.5">Support Phone</label>
                  <Input
                    value={draft.supportPhone ?? ''}
                    onChange={e => set('supportPhone', e.target.value)}
                    placeholder="+2348165405958"
                    className="h-10 rounded-xl"
                  />
                </div>
                <div className="flex items-center justify-between py-2 border-t border-gray-100">
                  <div>
                    <p className="text-[13px] font-medium">Maintenance Mode</p>
                    <p className="text-[11px] text-muted-foreground">Temporarily disable the store for customers</p>
                  </div>
                  <Toggle on={isOn('maintenanceMode')} onToggle={() => toggle('maintenanceMode')} />
                </div>
              </div>
            )}

            {/* ── Branding ─────────────────────────────────────────────────── */}
            {activeSection === 'branding' && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">
                <div className="flex items-center gap-2 mb-2">
                  <ImageIcon size={20} className="text-primary" />
                  <h2 className="text-[16px] font-bold">Brand Identity</h2>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
                  <p className="text-[12px] text-blue-800">
                    Upload your brand logo and favicon. These will appear across the site and in browser tabs.
                  </p>
                </div>

                {/* Brand Logo */}
                <div>
                  <label className="text-[13px] font-medium text-gray-700 block mb-2">Brand Logo</label>
                  <div
                    className="border-2 border-dashed border-primary/40 rounded-xl p-5 text-center cursor-pointer hover:bg-primary/5 transition-colors"
                    onClick={() => logoInputRef.current?.click()}
                  >
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={e => e.target.files?.[0] && handleLogoUpload(e.target.files[0])}
                    />
                    <Upload size={24} className="mx-auto text-primary mb-2" />
                    <p className="text-[13px] font-semibold text-foreground">Click to upload logo</p>
                    <p className="text-[11px] text-muted-foreground mt-1">PNG, SVG recommended • Transparent background</p>
                  </div>

                  {uploadingLogo && (
                    <div className="mt-3 flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                      <Loader2 size={14} className="animate-spin text-primary" />
                      <span className="text-[12px] text-primary">Uploading...</span>
                    </div>
                  )}

                  {draft.brandLogo && !uploadingLogo && (
                    <div className="mt-3 flex items-center gap-3 bg-muted/30 rounded-lg p-3">
                      <img
                        src={draft.brandLogo}
                        alt="Brand logo"
                        className="w-16 h-16 object-contain rounded border border-border bg-white"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-semibold text-foreground">Current logo</p>
                        <p className="text-[10px] text-muted-foreground truncate">{draft.brandLogo}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => set('brandLogo', '')}
                        className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Favicon */}
                <div>
                  <label className="text-[13px] font-medium text-gray-700 block mb-2">Favicon</label>
                  <div
                    className="border-2 border-dashed border-primary/40 rounded-xl p-5 text-center cursor-pointer hover:bg-primary/5 transition-colors"
                    onClick={() => faviconInputRef.current?.click()}
                  >
                    <input
                      ref={faviconInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={e => e.target.files?.[0] && handleFaviconUpload(e.target.files[0])}
                    />
                    <Upload size={24} className="mx-auto text-primary mb-2" />
                    <p className="text-[13px] font-semibold text-foreground">Click to upload favicon</p>
                    <p className="text-[11px] text-muted-foreground mt-1">32x32 or 64x64 PNG • Shows in browser tab</p>
                  </div>

                  {uploadingFavicon && (
                    <div className="mt-3 flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                      <Loader2 size={14} className="animate-spin text-primary" />
                      <span className="text-[12px] text-primary">Uploading...</span>
                    </div>
                  )}

                  {draft.brandFavicon && !uploadingFavicon && (
                    <div className="mt-3 flex items-center gap-3 bg-muted/30 rounded-lg p-3">
                      <img
                        src={draft.brandFavicon}
                        alt="Favicon"
                        className="w-8 h-8 object-contain rounded border border-border bg-white"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-semibold text-foreground">Current favicon</p>
                        <p className="text-[10px] text-muted-foreground truncate">{draft.brandFavicon}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => set('brandFavicon', '')}
                        className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── WhatsApp ─────────────────────────────────────────────────── */}
            {activeSection === 'whatsapp' && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <MessageCircle size={20} className="text-[#25D366]" />
                  <h2 className="text-[16px] font-bold">WhatsApp Configuration</h2>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-xl p-3">
                  <p className="text-[12px] text-green-800">
                    This number is used for the "Chat on WhatsApp" button on every product page. Customers are sent directly to this number with a pre-filled message containing the product name and price.
                  </p>
                </div>

                <div>
                  <label className="text-[13px] font-medium text-gray-700 block mb-1.5">
                    WhatsApp Number <span className="text-muted-foreground font-normal">(country code, no + or spaces)</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-muted-foreground select-none">+</span>
                    <Input
                      value={draft.whatsappNumber}
                      onChange={e => {
                        // Strip non-digits
                        const clean = e.target.value.replace(/\D/g, '');
                        set('whatsappNumber', clean);
                        // Keep supportWhatsapp in sync if they were the same
                        if (draft.supportWhatsapp === draft.whatsappNumber) {
                          set('supportWhatsapp', clean);
                        }
                      }}
                      placeholder="2348165405958"
                      className="h-10 rounded-xl pl-7"
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1.5">
                    Current: <span className="font-mono font-semibold text-foreground">+{draft.whatsappNumber}</span>
                    {' '}— customers tap "Chat on WhatsApp" and land directly here.
                  </p>
                </div>

                <div>
                  <label className="text-[13px] font-medium text-gray-700 block mb-1.5">
                    Support WhatsApp <span className="text-muted-foreground font-normal">(shown in footer / support pages)</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-muted-foreground select-none">+</span>
                    <Input
                      value={draft.supportWhatsapp ?? ''}
                      onChange={e => set('supportWhatsapp', e.target.value.replace(/\D/g, ''))}
                      placeholder="2348165405958"
                      className="h-10 rounded-xl pl-7"
                    />
                  </div>
                </div>

                {/* Live test link */}
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex items-center justify-between">
                  <div>
                    <p className="text-[12px] font-semibold text-gray-700">Test this number</p>
                    <p className="text-[11px] text-muted-foreground">Opens WhatsApp with a test message</p>
                  </div>
                  <a
                    href={`https://wa.me/${draft.whatsappNumber}?text=${encodeURIComponent('Hi Jewaco, I have a question about a product.')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 bg-[#25D366] text-white text-[12px] font-bold px-3 py-1.5 rounded-lg hover:bg-[#1ebe5d] transition-colors"
                  >
                    <MessageCircle size={13} />
                    Test on WhatsApp
                  </a>
                </div>
              </div>
            )}

            {/* ── Payments ─────────────────────────────────────────────────── */}
            {activeSection === 'payments' && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-[16px] font-bold">Payment Configuration</h2>
                  <button
                    type="button"
                    onClick={() => setShowKeys(!showKeys)}
                    className="flex items-center gap-1 text-[12px] text-muted-foreground"
                  >
                    {showKeys ? <EyeOff size={14} /> : <Eye size={14} />}
                    {showKeys ? 'Hide' : 'Show'} keys
                  </button>
                </div>

                {/* Paystack */}
                <div className="border border-gray-100 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CreditCard size={16} className="text-blue-600" />
                      <span className="text-[14px] font-semibold">Paystack</span>
                    </div>
                    <Toggle on={isOn('paystackEnabled')} onToggle={() => toggle('paystackEnabled')} />
                  </div>
                  <div>
                    <label className="text-[11px] text-muted-foreground">Public Key (pk_live_… / pk_test_…)</label>
                    <Input
                      type={showKeys ? 'text' : 'password'}
                      value={draft.paystackPublicKey ?? ''}
                      onChange={e => set('paystackPublicKey', e.target.value)}
                      placeholder="pk_live_xxxxxxxxxxxxxxxx"
                      className="h-9 rounded-lg text-[13px] mt-1 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-muted-foreground">Secret Key (sk_live_… / sk_test_…)</label>
                    <Input
                      type={showKeys ? 'text' : 'password'}
                      value={draft.paystackSecretKey ?? ''}
                      onChange={e => set('paystackSecretKey', e.target.value)}
                      placeholder="Enter a new key; blank keeps the saved key"
                      className="h-9 rounded-lg text-[13px] mt-1 font-mono"
                    />
                  </div>
                </div>

                {/* Bank Transfer */}
                <div className="border border-gray-100 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CreditCard size={16} className="text-green-600" />
                      <span className="text-[14px] font-semibold">Bank Transfer</span>
                    </div>
                    <Toggle on={isOn('bankTransferEnabled')} onToggle={() => toggle('bankTransferEnabled')} />
                  </div>
                  <div>
                    <label className="text-[11px] text-muted-foreground">Bank Name</label>
                    <Input
                      value={draft.bankName ?? ''}
                      onChange={e => set('bankName', e.target.value)}
                      placeholder="First Bank Nigeria"
                      className="h-9 rounded-lg text-[13px] mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-muted-foreground">Account Name</label>
                    <Input
                      value={draft.bankAccountName ?? ''}
                      onChange={e => set('bankAccountName', e.target.value)}
                      placeholder="Jewaco Electronics Ltd"
                      className="h-9 rounded-lg text-[13px] mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-muted-foreground">Account Number</label>
                    <Input
                      value={draft.bankAccountNumber ?? ''}
                      onChange={e => set('bankAccountNumber', e.target.value.replace(/\D/g, ''))}
                      placeholder="0123456789"
                      className="h-9 rounded-lg text-[13px] font-mono mt-1"
                    />
                  </div>
                </div>

                {/* Crypto toggle */}
                <div className="flex items-center justify-between py-2 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <Bitcoin size={16} className="text-amber-500" />
                    <div>
                      <p className="text-[13px] font-semibold">Crypto Payments</p>
                      <p className="text-[11px] text-muted-foreground">Manual confirmation only</p>
                    </div>
                  </div>
                  <Toggle on={isOn('cryptoEnabled')} onToggle={() => toggle('cryptoEnabled')} />
                </div>
              </div>
            )}

            {/* ── Crypto Wallets ───────────────────────────────────────────── */}
            {activeSection === 'crypto' && (
              <div className="space-y-4">
                {/* FX Rates */}
                <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <Globe size={20} className="text-blue-500" />
                    <h2 className="text-[16px] font-bold">FX Rates (NGN per 1 coin)</h2>
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
                    <p className="text-[12px] text-blue-800">
                      These rates are used to auto-calculate the exact crypto amount customers need to send at checkout. Update them regularly to reflect current market prices.
                    </p>
                  </div>
                  {[
                    { key: 'fxRateBTC'  as const, label: 'Bitcoin (BTC)', placeholder: 'e.g. 95000000', hint: '₦ per 1 BTC', color: 'text-amber-500' },
                    { key: 'fxRateETH'  as const, label: 'Ethereum (ETH)', placeholder: 'e.g. 5200000', hint: '₦ per 1 ETH', color: 'text-blue-500' },
                    { key: 'fxRateUSDT' as const, label: 'USDT (TRC-20)', placeholder: 'e.g. 1650', hint: '₦ per 1 USDT', color: 'text-green-600' },
                  ].map(r => (
                    <div key={r.key} className="border border-gray-100 rounded-xl p-4 space-y-2">
                      <p className={`text-[13px] font-bold ${r.color}`}>{r.label}</p>
                      <label className="text-[11px] text-muted-foreground">{r.hint}</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] font-bold text-muted-foreground">₦</span>
                        <Input
                          type="number"
                          value={draft[r.key] ?? ''}
                          onChange={e => set(r.key, e.target.value)}
                          placeholder={r.placeholder}
                          className="h-9 rounded-lg text-[13px] pl-7 mt-1"
                        />
                      </div>
                      {draft[r.key] && (
                        <p className="text-[11px] text-muted-foreground">
                          1 {r.label.split(' ')[0]} = <span className="font-semibold text-foreground">₦{Number(draft[r.key]).toLocaleString()}</span>
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                {/* Wallet Addresses */}
                <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <Bitcoin size={20} className="text-amber-500" />
                    <h2 className="text-[16px] font-bold">Wallet Addresses</h2>
                  </div>
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                    <p className="text-[12px] text-amber-700">
                      ⚠️ Crypto payments are NEVER auto-confirmed. Every submission requires manual review and approval by Super Admin.
                    </p>
                  </div>
                  {[
                    { key: 'cryptoWalletBTC'  as const, label: 'Bitcoin (BTC)',  color: 'text-amber-500' },
                    { key: 'cryptoWalletETH'  as const, label: 'Ethereum (ETH)', color: 'text-blue-500'  },
                    { key: 'cryptoWalletUSDT' as const, label: 'USDT (TRC-20)',  color: 'text-green-600' },
                  ].map(w => (
                    <div key={w.key} className="border border-gray-100 rounded-xl p-4 space-y-2">
                      <p className={`text-[13px] font-bold ${w.color}`}>{w.label}</p>
                      <label className="text-[11px] text-muted-foreground">Wallet Address</label>
                      <Input
                        value={draft[w.key] ?? ''}
                        onChange={e => set(w.key, e.target.value)}
                        placeholder="Paste wallet address…"
                        className="h-9 rounded-lg text-[12px] font-mono mt-1"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Negotiation ──────────────────────────────────────────────── */}
            {activeSection === 'negotiation' && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
                <h2 className="text-[16px] font-bold">Negotiation Settings</h2>
                <div>
                  <label className="text-[13px] font-medium text-gray-700 block mb-1.5">Suggested Offer Percentages</label>
                  <p className="text-[11px] text-muted-foreground mb-2">Comma-separated percentages shown as quick-pick chips in the offer modal</p>
                  <Input
                    value={draft.offerSuggestedPercentages ?? '90, 85, 80'}
                    onChange={e => set('offerSuggestedPercentages', e.target.value)}
                    placeholder="90, 85, 80"
                    className="h-10 rounded-xl"
                  />
                </div>
              </div>
            )}

            {/* ── Alert Ticker ─────────────────────────────────────────────── */}
            {activeSection === 'ticker' && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
                <h2 className="text-[16px] font-bold">Alert Ticker Messages</h2>
                <p className="text-[12px] text-muted-foreground">These messages rotate in the security ticker shown to all customers.</p>
                {tickerMessages.map((msg, i) => (
                  <div key={i} className="flex gap-2">
                    <Input
                      value={msg}
                      onChange={e => {
                        const next = [...tickerMessages];
                        next[i] = e.target.value;
                        setTickerMessages(next);
                      }}
                      className="h-10 rounded-xl flex-1 text-[13px]"
                    />
                    <button
                      type="button"
                      onClick={() => setTickerMessages(tickerMessages.filter((_, j) => j !== i))}
                      className="w-10 h-10 flex items-center justify-center rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition-colors text-[18px] font-bold"
                    >
                      ×
                    </button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setTickerMessages([...tickerMessages, ''])}
                  className="w-full h-10 rounded-xl text-[13px] border-dashed"
                >
                  + Add Message
                </Button>
              </div>
            )}

            {/* ── SEO ──────────────────────────────────────────────────────── */}
            {activeSection === 'seo' && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Globe size={18} className="text-blue-600" />
                  <h2 className="text-[16px] font-bold">SEO Settings</h2>
                </div>
                <div>
                  <label className="text-[13px] font-medium text-gray-700 block mb-1.5">SEO Title</label>
                  <Input
                    value={draft.metaTitle ?? ''}
                    onChange={e => set('metaTitle', e.target.value)}
                    placeholder="Jewaco — Premium Electronics Nigeria"
                    className="h-10 rounded-xl"
                  />
                  <p className="text-[11px] text-muted-foreground mt-1">{(draft.metaTitle ?? '').length}/60 characters</p>
                </div>
                <div>
                  <label className="text-[13px] font-medium text-gray-700 block mb-1.5">Meta Description</label>
                  <textarea
                    value={draft.metaDescription ?? ''}
                    onChange={e => set('metaDescription', e.target.value)}
                    placeholder="Shop premium electronics, fashion, cars and more at the best prices in Nigeria."
                    className="w-full h-20 bg-muted rounded-xl px-3 py-2.5 text-[13px] outline-none border border-transparent focus:border-primary resize-none"
                  />
                  <p className="text-[11px] text-muted-foreground">{(draft.metaDescription ?? '').length}/160 characters</p>
                </div>
              </div>
            )}

            {/* ── SMTP ─────────────────────────────────────────────────────── */}
            {activeSection === 'smtp' && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Bell size={18} className="text-purple-600" />
                  <h2 className="text-[16px] font-bold">Email / SMTP Settings</h2>
                </div>
                {[
                  { label: 'SMTP Host',     key: 'smtpHost' as const, placeholder: 'smtp.gmail.com' },
                  { label: 'SMTP Port',     key: 'smtpPort' as const, placeholder: '587' },
                  { label: 'SMTP Username', key: 'smtpUser' as const, placeholder: 'your@email.com' },
                ].map(field => (
                  <div key={field.key}>
                    <label className="text-[13px] font-medium text-gray-700 block mb-1.5">{field.label}</label>
                    <Input
                      value={draft[field.key] ?? ''}
                      onChange={e => set(field.key, e.target.value)}
                      placeholder={field.placeholder}
                      className="h-10 rounded-xl"
                    />
                  </div>
                ))}
                <div>
                  <label className="text-[13px] font-medium text-gray-700 block mb-1.5">SMTP Password</label>
                  <Input
                    type={showKeys ? 'text' : 'password'}
                    value={draft.smtpPass ?? ''}
                    onChange={e => set('smtpPass' as keyof AppSettings, e.target.value)}
                    placeholder="••••••••"
                    className="h-10 rounded-xl"
                  />
                </div>
              </div>
            )}

          </main>
          </div>
        </div>
      </AdminLayout>
    </>
  );
}
