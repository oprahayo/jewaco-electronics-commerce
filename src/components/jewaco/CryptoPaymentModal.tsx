/**
 * CryptoPaymentModal
 *
 * Shown after user selects "Cryptocurrency" and places order.
 * Steps:
 *  1. Select coin (BTC / USDT)
 *  2. Show wallet address + QR placeholder + instructions
 *  3. Enter tx hash + optional screenshot
 *  4. Submit proof → POST /api/payments/crypto/submit
 *  5. Success screen
 */
import { useState, useRef } from 'react';
import { X, Copy, CheckCircle2, Upload, Loader2, AlertCircle, ChevronRight } from 'lucide-react';
import type { CryptoWallet } from '@/lib/store';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  orderId: string;
  totalNGN: number;
  wallets: CryptoWallet[];
  fxRates?: Partial<Record<string, number>>; // symbol → NGN per 1 coin
  onSuccess: () => void;
}

type Step = 'select' | 'address' | 'proof' | 'done';

export default function CryptoPaymentModal({
  isOpen, onClose, orderId, totalNGN, wallets, fxRates = {}, onSuccess,
}: Props) {
  const [step, setStep] = useState<Step>('select');
  const [selectedWallet, setSelectedWallet] = useState<CryptoWallet | null>(null);
  const [txHash, setTxHash] = useState('');
  const [amountSent, setAmountSent] = useState('');
  const [screenshotName, setScreenshotName] = useState('');
  const [screenshotBase64, setScreenshotBase64] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  function copyAddress() {
    if (!selectedWallet) return;
    navigator.clipboard.writeText(selectedWallet.address).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setScreenshotName(file.name);
    const reader = new FileReader();
    reader.onload = ev => setScreenshotBase64((ev.target?.result as string) || '');
    reader.readAsDataURL(file);
  }

  async function handleSubmitProof() {
    if (!selectedWallet) return;
    if (!txHash.trim()) { setError('Please enter the transaction hash'); return; }
    if (!amountSent.trim()) { setError('Please enter the amount you sent'); return; }
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/payments/crypto/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          coin: selectedWallet.symbol,
          txHash: txHash.trim(),
          walletAddress: selectedWallet.address,
          amountSent: amountSent.trim(),
          screenshotBase64,
        }),
      });
      const data = await res.json() as { success?: boolean; error?: string };
      if (!res.ok || !data.success) {
        setError(data.error || 'Submission failed. Please try again.');
        return;
      }
      setStep('done');
    } catch {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  function handleDone() {
    onSuccess();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Sheet */}
      <div className="relative w-full max-w-[480px] bg-white rounded-t-3xl md:rounded-3xl shadow-2xl max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-border flex items-center justify-between px-5 py-4 rounded-t-3xl">
          <div>
            <h2 className="text-[16px] font-black text-foreground">Crypto Payment</h2>
            <p className="text-[12px] text-muted-foreground">Order #{orderId}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted">
            <X size={18} />
          </button>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-1 px-5 py-3 border-b border-border">
          {(['select', 'address', 'proof', 'done'] as Step[]).map((s, i) => (
            <div key={s} className="flex items-center gap-1">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold transition-colors ${
                step === s ? 'bg-primary text-white' :
                (['select', 'address', 'proof', 'done'] as Step[]).indexOf(step) > i ? 'bg-green-500 text-white' :
                'bg-gray-100 text-muted-foreground'
              }`}>
                {(['select', 'address', 'proof', 'done'] as Step[]).indexOf(step) > i ? '✓' : i + 1}
              </div>
              {i < 3 && <div className={`h-0.5 w-6 rounded-full ${(['select', 'address', 'proof', 'done'] as Step[]).indexOf(step) > i ? 'bg-green-500' : 'bg-gray-200'}`} />}
            </div>
          ))}
          <span className="ml-2 text-[12px] text-muted-foreground capitalize">{step === 'select' ? 'Choose coin' : step === 'address' ? 'Send payment' : step === 'proof' ? 'Submit proof' : 'Confirmed'}</span>
        </div>

        <div className="p-5">

          {/* ── Step 1: Select coin ── */}
          {step === 'select' && (
            <div className="space-y-3">
              <p className="text-[13px] text-muted-foreground mb-4">
                Choose the cryptocurrency you want to pay with.
                {Object.keys(fxRates).length > 0
                  ? ' Exact amounts are calculated from our current rates.'
                  : ' The equivalent amount will be calculated at current market rate.'}
              </p>

              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 mb-4">
                <p className="text-[12px] text-amber-800 font-medium">
                  ⚠️ Crypto payments require manual verification. Your order will be held for up to 2 hours while our team confirms your transaction.
                </p>
              </div>

              {wallets.map(wallet => {
                const rate = fxRates[wallet.symbol];
                const cryptoAmt = rate ? totalNGN / rate : null;
                const decimals = wallet.symbol === 'BTC' ? 8 : wallet.symbol === 'ETH' ? 6 : 2;
                return (
                  <button
                    key={wallet.id}
                    onClick={() => { setSelectedWallet(wallet); setStep('address'); }}
                    className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-border hover:border-primary hover:bg-blue-50 transition-all text-left"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center text-[22px] font-black text-amber-700 shrink-0">
                      {wallet.symbol === 'BTC' ? '₿' : '₮'}
                    </div>
                    <div className="flex-1">
                      <p className="text-[14px] font-bold text-foreground">{wallet.coin}</p>
                      <p className="text-[12px] text-muted-foreground">{wallet.network}</p>
                      {cryptoAmt !== null && (
                        <p className="text-[12px] font-semibold text-primary mt-0.5">
                          ≈ {cryptoAmt.toFixed(decimals)} {wallet.symbol}
                        </p>
                      )}
                    </div>
                    <ChevronRight size={18} className="text-muted-foreground" />
                  </button>
                );
              })}
            </div>
          )}

          {/* ── Step 2: Wallet address ── */}
          {step === 'address' && selectedWallet && (
            <div className="space-y-4">
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-amber-100 flex items-center justify-center text-[32px] font-black text-amber-700 mx-auto mb-3">
                  {selectedWallet.symbol === 'BTC' ? '₿' : '₮'}
                </div>
                <h3 className="text-[16px] font-black">{selectedWallet.coin}</h3>
                <p className="text-[12px] text-muted-foreground">{selectedWallet.network}</p>
              </div>

              {/* Amount */}
              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-center">
                <p className="text-[12px] text-muted-foreground mb-1">Amount to pay</p>
                <p className="text-[22px] font-black text-primary">₦{totalNGN.toLocaleString()}</p>
                {fxRates[selectedWallet.symbol] ? (() => {
                  const rate = fxRates[selectedWallet.symbol]!;
                  const cryptoAmt = totalNGN / rate;
                  const decimals = selectedWallet.symbol === 'BTC' ? 8 : selectedWallet.symbol === 'ETH' ? 6 : 2;
                  return (
                    <div className="mt-2 pt-2 border-t border-blue-200">
                      <p className="text-[11px] text-blue-600 mb-0.5">Exact amount to send:</p>
                      <p className="text-[20px] font-black text-blue-700">
                        {cryptoAmt.toFixed(decimals)} {selectedWallet.symbol}
                      </p>
                      <p className="text-[10px] text-blue-500 mt-0.5">
                        Rate: ₦{rate.toLocaleString()} per 1 {selectedWallet.symbol}
                      </p>
                    </div>
                  );
                })() : (
                  <p className="text-[11px] text-muted-foreground mt-1">Convert to {selectedWallet.symbol} at current market rate</p>
                )}
              </div>

              {/* Wallet address */}
              <div>
                <p className="text-[12px] font-semibold text-muted-foreground mb-2">Send to this address:</p>
                <div className="bg-gray-50 border border-border rounded-2xl p-3">
                  <p className="text-[12px] font-mono text-foreground break-all leading-relaxed">{selectedWallet.address}</p>
                </div>
                <button
                  onClick={copyAddress}
                  className={`mt-2 w-full h-10 rounded-xl border-2 text-[13px] font-semibold flex items-center justify-center gap-2 transition-all ${
                    copied ? 'border-green-500 bg-green-50 text-green-700' : 'border-border hover:border-primary hover:bg-blue-50 text-foreground'
                  }`}
                >
                  {copied ? <><CheckCircle2 size={15} /> Copied!</> : <><Copy size={15} /> Copy Address</>}
                </button>
              </div>

              {/* Instructions */}
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3">
                <p className="text-[12px] text-amber-800">{selectedWallet.instructions}</p>
              </div>

              <button
                onClick={() => {
                  // Pre-fill amount sent if FX rate is known
                  if (selectedWallet && fxRates[selectedWallet.symbol]) {
                    const rate = fxRates[selectedWallet.symbol]!;
                    const cryptoAmt = totalNGN / rate;
                    const decimals = selectedWallet.symbol === 'BTC' ? 8 : selectedWallet.symbol === 'ETH' ? 6 : 2;
                    setAmountSent(cryptoAmt.toFixed(decimals));
                  }
                  setStep('proof');
                }}
                className="w-full h-12 bg-primary text-white font-bold text-[14px] rounded-2xl hover:bg-blue-700 transition-colors"
              >
                I've Sent the Payment →
              </button>

              <button onClick={() => setStep('select')} className="w-full text-[13px] text-muted-foreground hover:text-foreground text-center py-1">
                ← Choose a different coin
              </button>
            </div>
          )}

          {/* ── Step 3: Submit proof ── */}
          {step === 'proof' && selectedWallet && (
            <div className="space-y-4">
              <p className="text-[13px] text-muted-foreground">
                Enter your transaction details so our team can verify your payment quickly.
              </p>

              {error && (
                <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5">
                  <AlertCircle size={15} className="text-red-500 shrink-0 mt-0.5" />
                  <p className="text-[12px] text-red-700">{error}</p>
                </div>
              )}

              {/* Coin reminder */}
              <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center text-[18px] font-black text-amber-700">
                  {selectedWallet.symbol === 'BTC' ? '₿' : '₮'}
                </div>
                <div>
                  <p className="text-[13px] font-semibold">{selectedWallet.coin}</p>
                  <p className="text-[11px] font-mono text-muted-foreground truncate max-w-[200px]">{selectedWallet.address}</p>
                </div>
              </div>

              {/* Tx hash */}
              <div>
                <label className="block text-[13px] font-semibold text-foreground mb-1.5">
                  Transaction Hash / ID <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={txHash}
                  onChange={e => setTxHash(e.target.value)}
                  placeholder="e.g. 0x4a3b2c1d..."
                  className="w-full h-11 px-3 rounded-xl border border-border bg-muted/40 text-[13px] font-mono focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                />
              </div>

              {/* Amount sent */}
              <div>
                <label className="block text-[13px] font-semibold text-foreground mb-1.5">
                  Amount Sent ({selectedWallet.symbol}) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={amountSent}
                  onChange={e => setAmountSent(e.target.value)}
                  placeholder={`e.g. 0.00045 ${selectedWallet.symbol}`}
                  className="w-full h-11 px-3 rounded-xl border border-border bg-muted/40 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                />
              </div>

              {/* Screenshot upload */}
              <div>
                <label className="block text-[13px] font-semibold text-foreground mb-1.5">
                  Payment Screenshot (Optional)
                </label>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  onClick={() => fileRef.current?.click()}
                  className="w-full h-11 border-2 border-dashed border-border rounded-xl flex items-center justify-center gap-2 text-[13px] text-muted-foreground hover:border-primary hover:text-primary hover:bg-blue-50 transition-all"
                >
                  <Upload size={15} />
                  {screenshotName || 'Upload screenshot'}
                </button>
              </div>

              <button
                onClick={handleSubmitProof}
                disabled={loading}
                className="w-full h-12 bg-primary text-white font-bold text-[14px] rounded-2xl hover:bg-blue-700 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? <><Loader2 size={16} className="animate-spin" /> Submitting…</> : 'Submit Payment Proof'}
              </button>

              <button onClick={() => setStep('address')} className="w-full text-[13px] text-muted-foreground hover:text-foreground text-center py-1">
                ← Back to wallet address
              </button>
            </div>
          )}

          {/* ── Step 4: Done ── */}
          {step === 'done' && (
            <div className="text-center py-4">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
                <CheckCircle2 size={40} className="text-green-500" />
              </div>
              <h3 className="text-[20px] font-black text-foreground mb-2">Proof Submitted!</h3>
              <p className="text-[14px] text-muted-foreground mb-5">
                Our team will verify your {selectedWallet?.symbol} payment within 2 hours and update your order status.
              </p>

              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-6 text-left space-y-2">
                <div className="flex justify-between text-[13px]">
                  <span className="text-muted-foreground">Order ID</span>
                  <span className="font-mono font-semibold">{orderId}</span>
                </div>
                <div className="flex justify-between text-[13px]">
                  <span className="text-muted-foreground">Coin</span>
                  <span className="font-semibold">{selectedWallet?.coin}</span>
                </div>
                <div className="flex justify-between text-[13px]">
                  <span className="text-muted-foreground">Amount sent</span>
                  <span className="font-semibold">{amountSent} {selectedWallet?.symbol}</span>
                </div>
                <div className="flex justify-between text-[13px]">
                  <span className="text-muted-foreground">Est. confirmation</span>
                  <span className="font-semibold text-amber-600">Within 2 hours</span>
                </div>
              </div>

              <button
                onClick={handleDone}
                className="w-full h-12 bg-primary text-white font-bold text-[14px] rounded-2xl hover:bg-blue-700 transition-colors"
              >
                View My Orders
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
