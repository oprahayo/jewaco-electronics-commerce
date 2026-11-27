import { useState } from 'react';
import { X, Tag, ChevronRight, MessageCircle, Loader2, AlertCircle } from 'lucide-react';
import { type Product, formatNGN } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface OfferModalProps {
  isOpen: boolean;
  onClose: () => void;
  product?: Product;
  suggestedPercentages?: number[];
  onSubmit?: (amount: number, note?: string) => Promise<void>;
}

export default function OfferModal({
  isOpen,
  onClose,
  product,
  suggestedPercentages = [90, 85, 80],
  onSubmit,
}: OfferModalProps) {
  const [bidAmount, setBidAmount] = useState('');
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const listingPrice = product?.price ?? 0;
  const name = product?.name ?? '';

  const suggestedAmounts = suggestedPercentages.map((pct) => ({
    pct,
    amount: Math.round(listingPrice * (pct / 100)),
  }));

  const numericBid = parseInt(bidAmount.replace(/[^0-9]/g, ''), 10);
  const isValid = !isNaN(numericBid) && numericBid > 0 && numericBid < listingPrice;

  const savings = isValid ? listingPrice - numericBid : 0;
  const savingsPct = isValid ? Math.round((savings / listingPrice) * 100) : 0;

  const handleChipClick = (amount: number) => {
    setBidAmount(amount.toLocaleString());
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9]/g, '');
    if (raw === '') { setBidAmount(''); return; }
    setBidAmount(parseInt(raw, 10).toLocaleString());
  };

  const handleSubmit = async () => {
    if (!isValid) return;
    setSubmitError('');
    setSubmitting(true);
    try {
      await onSubmit?.(numericBid, note || undefined);
      setSubmitted(true);
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : 'Failed to submit offer. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setBidAmount('');
    setNote('');
    setSubmitted(false);
    setSubmitting(false);
    setSubmitError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center">
      {/* Overlay */}
      <div className="absolute inset-0 sheet-overlay" onClick={handleClose} />

      {/* Sheet */}
      <div className="relative w-full max-w-[480px] bg-white rounded-t-3xl shadow-2xl slide-up max-h-[90vh] overflow-y-auto">
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1 sticky top-0 bg-white z-10">
          <div className="w-10 h-1 bg-gray-200 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-border sticky top-5 bg-white z-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center">
              <Tag size={16} className="text-primary" />
            </div>
            <div>
              <h2 className="text-[16px] font-bold text-foreground">Make an Offer</h2>
              <p className="text-[10px] text-muted-foreground">Negotiate your best price</p>
            </div>
          </div>
          <button onClick={handleClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-4">
          {!submitted ? (
            <>
              {/* Product info */}
              <div className="bg-muted rounded-2xl p-3.5 flex items-center gap-3">
                {product?.images[0] && (
                  <img src={product.images[0]} alt={name} className="w-14 h-14 rounded-xl object-cover shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] text-muted-foreground mb-0.5">Listing price</p>
                  <p className="text-[13px] font-semibold text-foreground line-clamp-1">{name}</p>
                  <p className="text-[18px] font-black text-primary">{formatNGN(listingPrice)}</p>
                </div>
              </div>

              {/* Suggested chips */}
              <div>
                <p className="text-[12px] font-semibold text-muted-foreground mb-2">Quick offer suggestions</p>
                <div className="flex gap-2 flex-wrap">
                  {suggestedAmounts.map(({ pct, amount }) => (
                    <button
                      key={pct}
                      onClick={() => handleChipClick(amount)}
                      className={`flex-1 min-w-[80px] px-3 py-2.5 rounded-xl border text-center transition-all duration-150 ${
                        bidAmount === amount.toLocaleString()
                          ? 'bg-primary text-white border-primary shadow-md'
                          : 'bg-white text-foreground border-border hover:border-primary hover:text-primary'
                      }`}
                    >
                      <span className={`block text-[10px] font-medium mb-0.5 ${bidAmount === amount.toLocaleString() ? 'text-white/80' : 'text-muted-foreground'}`}>
                        {pct}% of price
                      </span>
                      <span className="text-[13px] font-bold">{formatNGN(amount)}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom bid */}
              <div>
                <label className="text-[12px] font-semibold text-muted-foreground block mb-1.5">
                  Or enter your own offer
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[15px] font-bold text-muted-foreground">₦</span>
                  <Input
                    type="text"
                    inputMode="numeric"
                    value={bidAmount}
                    onChange={handleInputChange}
                    placeholder="0"
                    className="pl-8 text-[17px] font-bold h-13 rounded-xl border-border focus:border-primary"
                    style={{ height: 52 }}
                  />
                </div>
                {/* Savings indicator */}
                {isValid && (
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 bg-green-50 border border-green-200 rounded-lg px-3 py-1.5">
                      <p className="text-[11px] text-green-700 font-medium">
                        You save {formatNGN(savings)} ({savingsPct}% off listing price)
                      </p>
                    </div>
                  </div>
                )}
                {bidAmount && !isValid && numericBid >= listingPrice && (
                  <p className="text-[11px] text-red-500 mt-1.5">Offer must be less than the listing price</p>
                )}
              </div>

              {/* Optional note */}
              <div>
                <label className="text-[12px] font-semibold text-muted-foreground block mb-1.5">
                  Add a note (optional)
                </label>
                <Textarea
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  placeholder="e.g. I'm a returning customer, can you do better?"
                  className="rounded-xl text-[13px] resize-none border-border focus:border-primary"
                  rows={2}
                />
              </div>

              {/* Info note */}
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-3">
                <p className="text-[11px] text-blue-700 leading-relaxed">
                  💡 Your offer will be reviewed by our team. You'll be notified when it's accepted, rejected, or countered. Accepted offers expire in 48 hours.
                </p>
              </div>

              {/* Error */}
              {submitError && (
                <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5">
                  <AlertCircle size={14} className="text-red-500 shrink-0 mt-0.5" />
                  <p className="text-[12px] text-red-700">{submitError}</p>
                </div>
              )}

              {/* Submit */}
              <Button
                onClick={handleSubmit}
                disabled={!isValid || submitting}
                className="w-full h-14 rounded-2xl text-[15px] font-black bg-primary hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
              >
                {submitting ? (
                  <><Loader2 size={16} className="mr-2 animate-spin" /> Sending Offer…</>
                ) : isValid ? (
                  <>Send Offer — {formatNGN(numericBid)}</>
                ) : (
                  'Enter an offer amount'
                )}
              </Button>
            </>
          ) : (
            /* Success state */
            <div className="py-6 text-center space-y-4">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <Tag size={32} className="text-green-500" />
              </div>
              <div>
                <h3 className="text-[20px] font-black text-foreground mb-1">Offer Sent!</h3>
                <p className="text-[14px] text-muted-foreground">
                  Your offer of <strong className="text-primary">{formatNGN(numericBid)}</strong> has been submitted.
                </p>
              </div>

              {/* Offer timeline preview */}
              <div className="bg-white border border-border rounded-2xl p-4 text-left space-y-3">
                <p className="text-[13px] font-bold text-foreground">What happens next?</p>
                {[
                  { step: '1', label: 'Offer submitted', done: true, time: 'Just now' },
                  { step: '2', label: 'Team reviews your offer', done: false, time: 'Within 24 hrs' },
                  { step: '3', label: 'You get notified (accept/counter/reject)', done: false, time: 'After review' },
                  { step: '4', label: 'Proceed to checkout if accepted', done: false, time: 'Offer valid 48 hrs' },
                ].map(item => (
                  <div key={item.step} className="flex items-start gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold ${item.done ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-400'}`}>
                      {item.done ? '✓' : item.step}
                    </div>
                    <div className="flex-1">
                      <p className={`text-[12px] font-semibold ${item.done ? 'text-green-700' : 'text-foreground'}`}>{item.label}</p>
                      <p className="text-[10px] text-muted-foreground">{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={handleClose}
                  className="flex-1 h-12 rounded-xl border-2 font-bold"
                >
                  Close
                </Button>
                <Button
                  onClick={() => { handleClose(); }}
                  className="flex-1 h-12 rounded-xl font-bold bg-primary hover:bg-blue-700 flex items-center gap-1.5"
                >
                  <MessageCircle size={16} />
                  Track Offer <ChevronRight size={14} />
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Safe area */}
        <div style={{ height: 'env(safe-area-inset-bottom, 16px)' }} />
      </div>
    </div>
  );
}
