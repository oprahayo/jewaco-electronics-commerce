/**
 * /checkout/callback
 *
 * Paystack redirects here after payment with ?reference=JWCO-xxx
 * We verify the reference server-side and show success or failure.
 */
import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from "react-router";
import { CheckCircle2, XCircle, Loader2, ArrowRight, Home } from 'lucide-react';
import { Zap } from 'lucide-react';
type VerifyState = 'loading' | 'success' | 'failed' | 'error';
interface VerifyResult {
  status: string;
  amount: number;
  email: string;
  orderId?: string;
  paidAt?: string;
}
export default function PaystackCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const reference = searchParams.get('reference') || searchParams.get('trxref');
  const [state, setState] = useState<VerifyState>('loading');
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  useEffect(() => {
    if (!reference) {
      setState('error');
      setErrorMsg('No payment reference found in URL.');
      return;
    }
    (async () => {
      try {
        const res = await fetch(`/api/payments/paystack/verify/${encodeURIComponent(reference)}`);
        const data = (await res.json()) as VerifyResult & {
          error?: string;
        };
        if (!res.ok || data.error) {
          setState('error');
          setErrorMsg(data.error || 'Verification request failed');
          return;
        }
        if (data.status === 'success') {
          setState('success');
          setResult(data);
          // Auto-redirect to order history after 5s
          setTimeout(() => navigate('/history'), 5000);
        } else {
          setState('failed');
          setResult(data);
        }
      } catch (err) {
        setState('error');
        setErrorMsg(String(err));
      }
    })();
  }, [reference, navigate]);
  return <>
      <title>
        {state === 'loading' ? 'Verifying Payment…' : state === 'success' ? 'Payment Successful' : 'Payment Failed'} — Jewaco
      </title>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center px-4">
        <div className="w-full max-w-[420px]">

          {/* Logo */}
          <div className="flex justify-center mb-8">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow">
                <Zap size={18} className="text-white" fill="white" />
              </div>
              <span className="text-[20px] font-black text-foreground">Jewaco</span>
            </Link>
          </div>

          <div className="bg-white rounded-3xl shadow-xl border border-border p-8 text-center">

            {/* Loading */}
            {state === 'loading' && <>
                <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-5">
                  <Loader2 size={36} className="text-primary animate-spin" />
                </div>
                <h1 className="text-[20px] font-black text-foreground mb-2">Verifying Payment</h1>
                <p className="text-[14px] text-muted-foreground">
                  Please wait while we confirm your transaction…
                </p>
                <p className="text-[12px] text-muted-foreground mt-2 font-mono break-all">{reference}</p>
              </>}

            {/* Success */}
            {state === 'success' && result && <>
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
                  <CheckCircle2 size={40} className="text-green-500" />
                </div>
                <h1 className="text-[22px] font-black text-foreground mb-2">Payment Successful!</h1>
                <p className="text-[14px] text-muted-foreground mb-5">
                  Your order has been confirmed and is being processed.
                </p>

                <div className="bg-green-50 border border-green-200 rounded-2xl p-4 mb-6 text-left space-y-2">
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted-foreground">Amount paid</span>
                    <span className="font-bold text-green-700">₦{result.amount.toLocaleString()}</span>
                  </div>
                  {result.orderId && <div className="flex justify-between text-[13px]">
                      <span className="text-muted-foreground">Order ID</span>
                      <span className="font-semibold font-mono">{result.orderId}</span>
                    </div>}
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted-foreground">Reference</span>
                    <span className="font-mono text-[11px] text-muted-foreground break-all">{reference}</span>
                  </div>
                </div>

                <p className="text-[12px] text-muted-foreground mb-4">
                  Redirecting to your orders in 5 seconds…
                </p>

                <Link to="/history" className="flex items-center justify-center gap-2 w-full h-12 bg-primary text-white font-bold text-[14px] rounded-2xl hover:bg-blue-700 transition-colors">
                  View My Orders <ArrowRight size={16} />
                </Link>
              </>}

            {/* Failed */}
            {state === 'failed' && <>
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-5">
                  <XCircle size={40} className="text-red-500" />
                </div>
                <h1 className="text-[22px] font-black text-foreground mb-2">Payment Failed</h1>
                <p className="text-[14px] text-muted-foreground mb-6">
                  Your payment was not completed. No charge was made to your account.
                </p>
                <div className="flex flex-col gap-3">
                  <button onClick={() => navigate('/checkout')} className="w-full h-12 bg-primary text-white font-bold text-[14px] rounded-2xl hover:bg-blue-700 transition-colors">
                    Try Again
                  </button>
                  <Link to="/" className="flex items-center justify-center gap-2 w-full h-12 border-2 border-border text-foreground font-semibold text-[14px] rounded-2xl hover:bg-muted transition-colors">
                    <Home size={16} /> Back to Shop
                  </Link>
                </div>
              </>}

            {/* Error */}
            {state === 'error' && <>
                <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-5">
                  <XCircle size={40} className="text-amber-500" />
                </div>
                <h1 className="text-[22px] font-black text-foreground mb-2">Verification Error</h1>
                <p className="text-[14px] text-muted-foreground mb-2">
                  We couldn't verify your payment. Please contact support if you were charged.
                </p>
                {errorMsg && <p className="text-[12px] text-red-500 font-mono bg-red-50 rounded-xl px-3 py-2 mb-5 break-all">{errorMsg}</p>}
                <div className="flex flex-col gap-3">
                  <a href={`https://wa.me/2348012345678?text=Payment%20verification%20issue%20-%20Ref:%20${reference}`} target="_blank" rel="noopener noreferrer" className="w-full h-12 bg-[#25D366] text-white font-bold text-[14px] rounded-2xl hover:bg-green-600 transition-colors flex items-center justify-center gap-2">
                    Contact Support on WhatsApp
                  </a>
                  <Link to="/" className="flex items-center justify-center gap-2 w-full h-12 border-2 border-border text-foreground font-semibold text-[14px] rounded-2xl hover:bg-muted transition-colors">
                    <Home size={16} /> Back to Shop
                  </Link>
                </div>
              </>}
          </div>
        </div>
      </div>
    </>;
}
