/**
 * Checkout Page — Jewaco Electronics
 *
 * Flow:
 *  1. Review order summary (from cart)
 *  2. Select / confirm delivery address
 *  3. Choose payment method
 *  4. Place order:
 *     - Paystack  → initialize API → redirect to Paystack hosted page
 *     - Bank Transfer → show bank details + manual confirmation
 *     - Crypto    → open CryptoPaymentModal
 */
import { useState, useId, useRef, useEffect } from 'react';
import { useNavigate, Link } from "react-router";
import { ArrowLeft, MapPin, CreditCard, Bitcoin, Building2, ChevronDown, ChevronUp, Loader2, CheckCircle2, Copy, AlertCircle, ShieldCheck, X, ImageIcon, Send, Plus, Home, Briefcase } from 'lucide-react';
import BottomNav from '@/components/jewaco/BottomNav';
import CryptoPaymentModal from '@/components/jewaco/CryptoPaymentModal';
import { useCart } from '@/hooks/useCart';
import { formatNGN, type CryptoWallet } from '@/lib/store';
import { useSettings } from '@/hooks/useSettings';
import { useSession } from '@/lib/auth/auth-client';
import { useAddresses, type UserAddress } from '@/hooks/useAddresses';
type PaymentMethod = 'paystack' | 'bank_transfer' | 'crypto';
type CheckoutStep = 'review' | 'processing' | 'bank_pending' | 'bank_proof_sent' | 'success';
const PAYMENT_METHODS: {
  id: PaymentMethod;
  label: string;
  description: string;
  icon: typeof CreditCard;
  color: string;
  settingKey: string;
}[] = [{
  id: 'paystack',
  label: 'Paystack',
  description: 'Card, bank transfer, USSD, QR',
  icon: CreditCard,
  color: 'text-blue-600',
  settingKey: 'paystackEnabled'
}, {
  id: 'bank_transfer',
  label: 'Bank Transfer',
  description: 'Direct deposit to our account',
  icon: Building2,
  color: 'text-green-600',
  settingKey: 'bankTransferEnabled'
}, {
  id: 'crypto',
  label: 'Cryptocurrency',
  description: 'BTC, USDT — manual confirmation',
  icon: Bitcoin,
  color: 'text-amber-500',
  settingKey: 'cryptoEnabled'
}];
function generateOrderId() {
  return `JW${Date.now().toString(36).toUpperCase()}`;
}
export default function CheckoutPage() {
  const navigate = useNavigate();
  const {
    data: session
  } = useSession();
  const {
    items,
    subtotal,
    deliveryFee,
    total
  } = useCart();
  const orderId = useId().replace(/:/g, '').slice(0, 10).toUpperCase() || generateOrderId();
  const {
    addresses,
    loading: addrLoading
  } = useAddresses();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('paystack');
  const [notes, setNotes] = useState('');
  const [summaryOpen, setSummaryOpen] = useState(true);
  const [step, setStep] = useState<CheckoutStep>('review');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cryptoOpen, setCryptoOpen] = useState(false);
  const [bankCopied, setBankCopied] = useState(false);
  const [createdOrderNumber, setCreatedOrderNumber] = useState('');
  const [createdOrderId, setCreatedOrderId] = useState('');
  const [showAddressPicker, setShowAddressPicker] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<UserAddress | null>(null);

  // Auto-select default address when addresses load
  useEffect(() => {
    if (addresses.length > 0 && !selectedAddress) {
      const def = addresses.find(a => a.isDefault) ?? addresses[0];
      setSelectedAddress(def);
    }
  }, [addresses, selectedAddress]);

  // Bank proof upload state
  const [proofSenderName, setProofSenderName] = useState('');
  const [proofSenderBank, setProofSenderBank] = useState('');
  const [proofTransferRef, setProofTransferRef] = useState('');
  const [proofReceiptBase64, setProofReceiptBase64] = useState<string | null>(null);
  const [proofReceiptPreview, setProofReceiptPreview] = useState<string | null>(null);
  const [proofSubmitting, setProofSubmitting] = useState(false);
  const [proofError, setProofError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    settings
  } = useSettings();

  // ── Bank details from DB settings ─────────────────────────────────────────
  const bankDetails = {
    bankName: settings.bankName || 'GTBank',
    accountName: settings.bankAccountName || 'Jewaco Nigeria Ltd',
    accountNumber: settings.bankAccountNumber || '0123456789'
  };

  // ── Crypto wallets from DB settings ───────────────────────────────────────
  const cryptoWallets: CryptoWallet[] = [settings.cryptoWalletBTC ? {
    id: 'btc',
    coin: 'Bitcoin',
    symbol: 'BTC',
    address: settings.cryptoWalletBTC,
    network: 'Bitcoin Network',
    instructions: 'Send BTC to the address above. Minimum 1 confirmation required.'
  } : null, settings.cryptoWalletETH ? {
    id: 'eth',
    coin: 'Ethereum',
    symbol: 'ETH',
    address: settings.cryptoWalletETH,
    network: 'ERC-20',
    instructions: 'Send ETH to the address above. Minimum 12 confirmations required.'
  } : null, settings.cryptoWalletUSDT ? {
    id: 'usdt',
    coin: 'Tether',
    symbol: 'USDT',
    address: settings.cryptoWalletUSDT,
    network: 'TRC-20 (Tron)',
    instructions: 'Send USDT (TRC-20) to the address above. Minimum 20 confirmations required.'
  } : null].filter(Boolean) as CryptoWallet[];
  function copyBankAccount() {
    navigator.clipboard.writeText(bankDetails.accountNumber).then(() => {
      setBankCopied(true);
      setTimeout(() => setBankCopied(false), 2000);
    });
  }

  /** Create the order in DB, returns { orderNumber, orderId } */
  async function createOrder(): Promise<{
    orderNumber: string;
    orderId: string;
  } | null> {
    if (!selectedAddress) {
      setError('Please select a delivery address before placing your order.');
      return null;
    }
    const address = {
      fullName: selectedAddress.fullName,
      phone: selectedAddress.phone,
      street: selectedAddress.street,
      city: selectedAddress.city,
      state: selectedAddress.state
    };
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        paymentMethod,
        address,
        notes: notes || undefined
      })
    });
    if (!res.ok) {
      const d = (await res.json()) as {
        error?: string;
      };
      setError(d.error ?? 'Failed to create order');
      return null;
    }
    const d = (await res.json()) as {
      order: {
        orderNumber: string;
        id: string;
      };
    };
    return {
      orderNumber: d.order.orderNumber,
      orderId: d.order.id
    };
  }
  async function handlePlaceOrder() {
    setError('');

    // ── Paystack ──────────────────────────────────────────────────────────────
    if (paymentMethod === 'paystack') {
      setLoading(true);
      try {
        const result = await createOrder();
        if (!result) return;
        setCreatedOrderNumber(result.orderNumber);
        setCreatedOrderId(result.orderId);
        const email = session?.user?.email || 'guest@jewaco.ng';
        const callbackUrl = `${window.location.origin}/checkout/callback`;
        const res = await fetch('/api/payments/paystack/initialize', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email,
            amount: total * 100,
            orderId: result.orderNumber,
            callbackUrl
          })
        });
        const data = (await res.json()) as {
          authorization_url?: string;
          error?: string;
        };
        if (!res.ok || !data.authorization_url) {
          setError(data.error || 'Could not initialize Paystack payment. Please try again.');
          return;
        }
        window.location.href = data.authorization_url;
      } catch {
        setError('Network error. Please check your connection and try again.');
      } finally {
        setLoading(false);
      }
      return;
    }

    // ── Bank Transfer ─────────────────────────────────────────────────────────
    if (paymentMethod === 'bank_transfer') {
      setLoading(true);
      try {
        const result = await createOrder();
        if (!result) return;
        setCreatedOrderNumber(result.orderNumber);
        setCreatedOrderId(result.orderId);
        setStep('bank_pending');
      } finally {
        setLoading(false);
      }
      return;
    }

    // ── Crypto ────────────────────────────────────────────────────────────────
    if (paymentMethod === 'crypto') {
      setLoading(true);
      try {
        const result = await createOrder();
        if (!result) return;
        setCreatedOrderNumber(result.orderNumber);
        setCreatedOrderId(result.orderId);
        setCryptoOpen(true);
      } finally {
        setLoading(false);
      }
      return;
    }
  }

  // ── Success screen ────────────────────────────────────────────────────────
  if (step === 'success') {
    return <div className="app-shell flex items-center justify-center min-h-screen px-6">
        <div className="text-center max-w-[320px]">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 size={40} className="text-green-500" />
          </div>
          <h2 className="text-[22px] font-black text-foreground mb-2">Order Placed!</h2>
          <p className="text-[14px] text-muted-foreground mb-1">Your order has been received.</p>
          <p className="text-[13px] text-muted-foreground mb-6">Order: <span className="font-mono font-semibold">{createdOrderNumber || orderId}</span></p>
          <Link to="/history" className="block w-full h-12 bg-primary text-white font-bold text-[14px] rounded-2xl hover:bg-blue-700 transition-colors flex items-center justify-center">
            View My Orders
          </Link>
        </div>
      </div>;
  }

  // ── Bank Transfer Proof Sent screen ──────────────────────────────────────
  if (step === 'bank_proof_sent') {
    return <div className="app-shell flex items-center justify-center min-h-screen px-6">
        <div className="text-center max-w-[320px]">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 size={40} className="text-green-500" />
          </div>
          <h2 className="text-[22px] font-black text-foreground mb-2">Proof Submitted!</h2>
          <p className="text-[14px] text-muted-foreground mb-1">
            Your payment proof has been received.
          </p>
          <p className="text-[13px] text-muted-foreground mb-6">
            Order: <span className="font-mono font-semibold">{createdOrderNumber}</span>
            <br />Our team will verify within 30 minutes during business hours.
          </p>
          <Link to="/history" className="block w-full h-12 bg-primary text-white font-bold text-[14px] rounded-2xl hover:bg-blue-700 transition-colors flex items-center justify-center">
            View My Orders
          </Link>
        </div>
      </div>;
  }

  // ── Bank Transfer Pending screen ──────────────────────────────────────────
  if (step === 'bank_pending') {
    function handleReceiptFile(e: React.ChangeEvent<HTMLInputElement>) {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) {
        setProofError('Image must be under 5 MB');
        return;
      }
      const reader = new FileReader();
      reader.onload = ev => {
        const result = ev.target?.result as string;
        setProofReceiptBase64(result);
        setProofReceiptPreview(result);
        setProofError('');
      };
      reader.readAsDataURL(file);
    }
    async function handleSubmitProof() {
      setProofError('');
      setProofSubmitting(true);
      try {
        const res = await fetch('/api/payments/bank-transfer/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            orderId: createdOrderId,
            amountSent: formatNGN(total),
            senderName: proofSenderName || undefined,
            senderBank: proofSenderBank || undefined,
            transferRef: proofTransferRef || undefined,
            receiptBase64: proofReceiptBase64 || undefined
          })
        });
        const data = (await res.json()) as {
          success?: boolean;
          error?: string;
        };
        if (!res.ok || !data.success) throw new Error(data.error ?? 'Failed to submit proof');
        setStep('bank_proof_sent');
      } catch (e) {
        setProofError(e instanceof Error ? e.message : 'Failed to submit. Please try again.');
      } finally {
        setProofSubmitting(false);
      }
    }
    return <>
        <title>Bank Transfer — Jewaco</title>
        <div className="app-shell pb-safe">
          <div className="sticky top-0 z-30 bg-white border-b border-border flex items-center px-4 h-14">
            <button onClick={() => setStep('review')} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted mr-2">
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-[16px] font-bold">Bank Transfer Details</h1>
          </div>

          <div className="overflow-y-auto px-4 py-4 space-y-4">
            {/* Instruction banner */}
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
              <p className="text-[13px] text-blue-800 font-medium">
                Transfer exactly <strong>{formatNGN(total)}</strong> to the account below, then upload your receipt below for fast confirmation.
              </p>
            </div>

            {/* Bank details card */}
            <div className="bg-white rounded-2xl border border-border p-5 space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-border">
                <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                  <Building2 size={20} className="text-green-600" />
                </div>
                <div>
                  <p className="text-[14px] font-bold">{bankDetails.bankName}</p>
                  <p className="text-[12px] text-muted-foreground">Bank Transfer</p>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wide mb-1">Account Name</p>
                  <p className="text-[15px] font-bold text-foreground">{bankDetails.accountName}</p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wide mb-1">Account Number</p>
                  <div className="flex items-center gap-3">
                    <p className="text-[22px] font-black text-foreground font-mono tracking-widest">{bankDetails.accountNumber}</p>
                    <button onClick={copyBankAccount} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-semibold border-2 transition-all ${bankCopied ? 'border-green-500 bg-green-50 text-green-700' : 'border-border hover:border-primary hover:bg-blue-50 text-foreground'}`}>
                      {bankCopied ? <><CheckCircle2 size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
                    </button>
                  </div>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wide mb-1">Amount</p>
                  <p className="text-[20px] font-black text-primary">{formatNGN(total)}</p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wide mb-1">Reference / Narration</p>
                  <p className="text-[14px] font-mono font-semibold text-foreground">{createdOrderNumber || orderId}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">Use this as your payment narration</p>
                </div>
              </div>
            </div>

            {/* ── Proof upload section ── */}
            <div className="bg-white rounded-2xl border border-border p-5 space-y-4">
              <div>
                <h3 className="text-[14px] font-bold mb-0.5">Upload Payment Proof</h3>
                <p className="text-[12px] text-muted-foreground">Attach your receipt screenshot for faster verification</p>
              </div>

              {/* Receipt image upload */}
              <div>
                <p className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wide mb-2">Receipt Screenshot</p>
                {proofReceiptPreview ? <div className="relative rounded-xl overflow-hidden border border-border">
                    <img src={proofReceiptPreview} alt="Receipt" className="w-full max-h-48 object-contain bg-gray-50" />
                    <button onClick={() => {
                  setProofReceiptBase64(null);
                  setProofReceiptPreview(null);
                }} className="absolute top-2 right-2 w-7 h-7 bg-black/60 rounded-full flex items-center justify-center">
                      <X size={13} className="text-white" />
                    </button>
                  </div> : <button onClick={() => fileInputRef.current?.click()} className="w-full h-24 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center gap-2 hover:border-primary hover:bg-blue-50 transition-colors">
                    <ImageIcon size={22} className="text-muted-foreground" />
                    <span className="text-[12px] text-muted-foreground">Tap to upload receipt (JPG/PNG, max 5 MB)</span>
                  </button>}
                <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleReceiptFile} />
              </div>

              {/* Optional fields */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-muted-foreground font-semibold uppercase tracking-wide mb-1.5">Your Name on Account</label>
                  <input value={proofSenderName} onChange={e => setProofSenderName(e.target.value)} placeholder="e.g. Adebayo Okonkwo" className="w-full h-10 px-3 rounded-xl border border-gray-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
                </div>
                <div>
                  <label className="block text-[11px] text-muted-foreground font-semibold uppercase tracking-wide mb-1.5">Your Bank</label>
                  <input value={proofSenderBank} onChange={e => setProofSenderBank(e.target.value)} placeholder="e.g. Access Bank" className="w-full h-10 px-3 rounded-xl border border-gray-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-muted-foreground font-semibold uppercase tracking-wide mb-1.5">Bank Reference / Session ID (Optional)</label>
                <input value={proofTransferRef} onChange={e => setProofTransferRef(e.target.value)} placeholder="e.g. 090405123456" className="w-full h-10 px-3 rounded-xl border border-gray-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
              </div>

              {proofError && <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                  <AlertCircle size={13} className="text-red-500 shrink-0" />
                  <p className="text-[12px] text-red-600">{proofError}</p>
                </div>}

              <button onClick={handleSubmitProof} disabled={proofSubmitting} className="w-full h-12 bg-green-600 hover:bg-green-700 text-white font-bold text-[14px] rounded-2xl flex items-center justify-center gap-2 transition-colors disabled:opacity-60">
                {proofSubmitting ? <><Loader2 size={16} className="animate-spin" /> Submitting…</> : <><Send size={16} /> Submit Payment Proof</>}
              </button>
            </div>

            {/* WhatsApp fallback */}
            <div className="bg-gray-50 rounded-2xl border border-border p-4">
              <p className="text-[12px] text-muted-foreground mb-3 text-center">Prefer to send via WhatsApp instead?</p>
              <a href={`https://wa.me/${settings.supportWhatsapp}?text=Hi%2C%20I%20just%20made%20a%20bank%20transfer%20for%20order%20${createdOrderNumber || orderId}.%20Amount%3A%20${formatNGN(total)}.%20Please%20confirm.`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 w-full h-11 bg-[#25D366] text-white font-bold text-[13px] rounded-xl hover:bg-green-600 transition-colors">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
                Send Receipt on WhatsApp
              </a>
            </div>

            <p className="text-center text-[11px] text-muted-foreground pb-4">
              Your order will be confirmed once payment is verified (usually within 30 minutes during business hours)
            </p>
          </div>
          <BottomNav />
        </div>
      </>;
  }

  // ── Main checkout form ────────────────────────────────────────────────────
  return <>
      <title>Checkout — Jewaco</title>

      <div className="app-shell pb-safe">
        {/* Header */}
        <div className="sticky top-0 z-30 bg-white border-b border-border flex items-center px-4 h-14">
          <button onClick={() => navigate(-1)} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted mr-2">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-[16px] font-bold flex-1">Checkout</h1>
          <span className="text-[13px] font-semibold text-primary">{formatNGN(total)}</span>
        </div>

        <div className="overflow-y-auto px-4 py-4 space-y-4">

          {/* ── Order Summary ── */}
          <div className="bg-white rounded-2xl border border-border overflow-hidden">
            <button onClick={() => setSummaryOpen(!summaryOpen)} className="w-full flex items-center justify-between px-4 py-3.5">
              <h2 className="text-[14px] font-bold flex items-center gap-2">
                <span className="w-5 h-5 bg-primary rounded-full text-white text-[10px] font-black flex items-center justify-center">1</span>
                Order Summary
              </h2>
              <div className="flex items-center gap-1 text-[12px] text-primary font-semibold">
                {items.length} items · {formatNGN(subtotal)}
                {summaryOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </div>
            </button>

            {summaryOpen && <div className="px-4 pb-4 border-t border-border space-y-3 pt-3">
                {items.map(item => <div key={item.productId} className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-gray-50 shrink-0">
                      <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] text-muted-foreground line-clamp-1">{item.product.subtitle}</p>
                      <p className="text-[13px] font-semibold line-clamp-1">{item.product.name}</p>
                      <p className="text-[11px] text-muted-foreground">Qty: {item.quantity}</p>
                    </div>
                    <span className="text-[13px] font-bold shrink-0">{formatNGN(item.product.price * item.quantity)}</span>
                  </div>)}

                <div className="border-t border-border pt-3 space-y-1.5">
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatNGN(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted-foreground">Delivery</span>
                    <span className={deliveryFee === 0 ? 'text-green-600 font-semibold' : ''}>
                      {deliveryFee === 0 ? 'FREE' : formatNGN(deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[15px] font-bold pt-1 border-t border-border">
                    <span>Total</span>
                    <span className="text-primary">{formatNGN(total)}</span>
                  </div>
                </div>
              </div>}
          </div>

          {/* ── Delivery Address ── */}
          <div className="bg-white rounded-2xl border border-border p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[14px] font-bold flex items-center gap-2">
                <span className="w-5 h-5 bg-primary rounded-full text-white text-[10px] font-black flex items-center justify-center">2</span>
                Delivery Address
              </h2>
              <button onClick={() => setShowAddressPicker(true)} className="text-[12px] text-primary font-semibold hover:underline">
                {selectedAddress ? 'Change' : 'Select'}
              </button>
            </div>

            {addrLoading ? <div className="bg-muted rounded-xl p-3 flex items-center gap-2">
                <Loader2 size={14} className="animate-spin text-muted-foreground" />
                <span className="text-[12px] text-muted-foreground">Loading addresses…</span>
              </div> : selectedAddress ? <div className="bg-muted rounded-xl p-3 flex items-start gap-3">
                <MapPin size={16} className="text-primary shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-[13px] font-semibold">{selectedAddress.fullName}</p>
                    <span className="text-[10px] bg-primary/10 text-primary font-bold px-1.5 py-0.5 rounded-full">{selectedAddress.label}</span>
                  </div>
                  <p className="text-[12px] text-muted-foreground mt-0.5">{selectedAddress.street}, {selectedAddress.city}</p>
                  <p className="text-[12px] text-muted-foreground">{selectedAddress.state} · {selectedAddress.phone}</p>
                </div>
              </div> : <div className="border-2 border-dashed border-primary/30 rounded-xl p-4 text-center">
                <MapPin size={20} className="text-muted-foreground mx-auto mb-2" />
                <p className="text-[13px] text-muted-foreground mb-2">No delivery address selected</p>
                <button onClick={() => setShowAddressPicker(true)} className="text-[12px] text-primary font-bold hover:underline flex items-center gap-1 mx-auto">
                  <Plus size={12} /> Add or select an address
                </button>
              </div>}
          </div>

          {/* ── Payment Method ── */}
          <div className="bg-white rounded-2xl border border-border p-4">
            <h2 className="text-[14px] font-bold mb-3 flex items-center gap-2">
              <span className="w-5 h-5 bg-primary rounded-full text-white text-[10px] font-black flex items-center justify-center">3</span>
              Payment Method
            </h2>
            <div className="space-y-2">
              {PAYMENT_METHODS.map(method => {
              const enabled = settings[method.settingKey] !== 'false';
              return <button key={method.id} onClick={() => enabled && setPaymentMethod(method.id)} disabled={!enabled} className={`w-full flex items-center gap-3 p-3.5 rounded-xl border-2 transition-all text-left ${!enabled ? 'border-border bg-gray-50 opacity-50 cursor-not-allowed' : paymentMethod === method.id ? 'border-primary bg-blue-50' : 'border-border bg-white hover:border-gray-300'}`}>
                  <div className={`w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center ${method.color}`}>
                    <method.icon size={20} />
                  </div>
                  <div className="flex-1">
                    <p className="text-[13px] font-semibold text-foreground">
                      {method.label}
                      {!enabled && <span className="ml-2 text-[10px] text-muted-foreground font-normal">(unavailable)</span>}
                    </p>
                    <p className="text-[11px] text-muted-foreground">{method.description}</p>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all shrink-0 ${paymentMethod === method.id ? 'border-primary bg-primary' : 'border-gray-300'}`}>
                    {paymentMethod === method.id && <div className="w-2 h-2 bg-white rounded-full" />}
                  </div>
                </button>;
            })}
            </div>

            {/* Contextual info banners */}
            {paymentMethod === 'crypto' && <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2">
                <AlertCircle size={14} className="text-amber-600 shrink-0 mt-0.5" />
                <p className="text-[11px] text-amber-800">
                  Crypto payments require manual confirmation. Your order will be held for up to 2 hours while our team verifies your transaction.
                </p>
              </div>}
            {paymentMethod === 'bank_transfer' && <div className="mt-3 bg-green-50 border border-green-200 rounded-xl p-3 flex items-start gap-2">
                <Building2 size={14} className="text-green-600 shrink-0 mt-0.5" />
                <p className="text-[11px] text-green-800">
                  Bank details will be shown after placing your order. Send your receipt via WhatsApp for faster confirmation.
                </p>
              </div>}
            {paymentMethod === 'paystack' && <div className="mt-3 bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-start gap-2">
                <ShieldCheck size={14} className="text-blue-600 shrink-0 mt-0.5" />
                <p className="text-[11px] text-blue-800">
                  You'll be redirected to Paystack's secure checkout. Supports card, bank transfer, USSD, and more.
                </p>
              </div>}
          </div>

          {/* ── Order Notes ── */}
          <div className="bg-white rounded-2xl border border-border p-4">
            <h2 className="text-[14px] font-bold mb-2">Order Notes (Optional)</h2>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Any special instructions for your order..." className="w-full h-20 bg-muted rounded-xl px-3 py-2.5 text-[13px] outline-none border border-transparent focus:border-primary resize-none" />
          </div>

          {/* ── Error ── */}
          {error && <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-2xl px-4 py-3">
              <AlertCircle size={15} className="text-red-500 shrink-0 mt-0.5" />
              <p className="text-[13px] text-red-700">{error}</p>
            </div>}

          {/* ── CTA ── */}
          <button onClick={handlePlaceOrder} disabled={loading} className="w-full h-14 rounded-2xl text-[16px] font-black bg-primary hover:bg-blue-700 text-white shadow-lg transition-all disabled:opacity-60 flex items-center justify-center gap-2">
            {loading ? <><Loader2 size={20} className="animate-spin" /> Redirecting to Paystack…</> : <>
                {paymentMethod === 'paystack' && 'Pay with Paystack · '}
                {paymentMethod === 'bank_transfer' && 'Get Bank Details · '}
                {paymentMethod === 'crypto' && 'Pay with Crypto · '}
                {formatNGN(total)}
              </>}
          </button>

          <p className="text-center text-[11px] text-muted-foreground pb-4 flex items-center justify-center gap-1">
            <ShieldCheck size={12} className="text-green-500" />
            Your payment information is encrypted and secure
          </p>
        </div>

        <BottomNav />
      </div>

      {/* Crypto modal */}
      <CryptoPaymentModal isOpen={cryptoOpen} onClose={() => setCryptoOpen(false)} orderId={createdOrderId || orderId} totalNGN={total} wallets={cryptoWallets} fxRates={{
      BTC: settings.fxRateBTC ? Number(settings.fxRateBTC) : undefined,
      ETH: settings.fxRateETH ? Number(settings.fxRateETH) : undefined,
      USDT: settings.fxRateUSDT ? Number(settings.fxRateUSDT) : undefined
    }} onSuccess={() => {
      setCryptoOpen(false);
      setStep('success');
    }} />

      {/* Address picker bottom sheet */}
      {showAddressPicker && <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-[480px] bg-white rounded-t-3xl max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
              <h3 className="text-[16px] font-black">Select Delivery Address</h3>
              <button onClick={() => setShowAddressPicker(false)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted">
                <X size={18} />
              </button>
            </div>
            <div className="overflow-y-auto px-5 py-4 space-y-3 flex-1">
              {addresses.length === 0 ? <div className="text-center py-8">
                  <MapPin size={32} className="text-gray-300 mx-auto mb-3" />
                  <p className="text-[14px] font-bold mb-1">No saved addresses</p>
                  <p className="text-[12px] text-muted-foreground mb-4">Add a delivery address to continue</p>
                  <Link to="/account/addresses" className="inline-flex items-center gap-2 bg-primary text-white text-[13px] font-bold px-5 py-2.5 rounded-xl" onClick={() => setShowAddressPicker(false)}>
                    <Plus size={14} /> Add Address
                  </Link>
                </div> : <>
                  {addresses.map(addr => {
              const LabelIcon = addr.label === 'Home' ? Home : addr.label === 'Work' ? Briefcase : MapPin;
              const isSelected = selectedAddress?.id === addr.id;
              return <button key={addr.id} onClick={() => {
                setSelectedAddress(addr);
                setShowAddressPicker(false);
              }} className={`w-full text-left rounded-2xl border-2 p-4 transition-all ${isSelected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'}`}>
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center shrink-0 text-primary">
                            <LabelIcon size={15} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="text-[13px] font-bold">{addr.fullName}</span>
                              <span className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded-full font-semibold">{addr.label}</span>
                              {addr.isDefault && <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full font-bold">Default</span>}
                            </div>
                            <p className="text-[12px] text-muted-foreground">{addr.street}, {addr.city}</p>
                            <p className="text-[12px] text-muted-foreground">{addr.state} · {addr.phone}</p>
                          </div>
                          <div className={`w-5 h-5 rounded-full border-2 shrink-0 mt-1 flex items-center justify-center ${isSelected ? 'border-primary bg-primary' : 'border-gray-300'}`}>
                            {isSelected && <div className="w-2 h-2 bg-white rounded-full" />}
                          </div>
                        </div>
                      </button>;
            })}
                  <Link to="/account/addresses" className="flex items-center justify-center gap-2 w-full h-11 rounded-xl border-2 border-dashed border-primary/30 text-primary text-[13px] font-semibold hover:bg-primary/5 transition-colors" onClick={() => setShowAddressPicker(false)}>
                    <Plus size={14} /> Add New Address
                  </Link>
                </>}
            </div>
          </div>
        </div>}
    </>;
}
