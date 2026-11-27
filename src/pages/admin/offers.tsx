import { useState, useCallback, useDeferredValue } from 'react';
import {
  ArrowLeft, Tag, CheckCircle, XCircle, MessageSquare,
  Search, Send, X, AlertCircle, User,
} from 'lucide-react';
import AdminLayout from '@/components/jewaco/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAdminOffers, type AdminOffer } from '@/hooks/useAdminOffers';
import { formatNGN } from '@/lib/store';

// ── Types ─────────────────────────────────────────────────────────────────────
const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  submitted:      { label: 'Pending',   color: 'text-amber-700', bg: 'bg-amber-50' },
  pending_review: { label: 'Pending',   color: 'text-amber-700', bg: 'bg-amber-50' },
  countered:      { label: 'Countered', color: 'text-blue-700',  bg: 'bg-blue-50'  },
  accepted:       { label: 'Accepted',  color: 'text-green-700', bg: 'bg-green-50' },
  rejected:       { label: 'Rejected',  color: 'text-red-700',   bg: 'bg-red-50'   },
  expired:        { label: 'Expired',   color: 'text-gray-500',  bg: 'bg-gray-50'  },
};

function cfgFor(status: string) {
  return STATUS_CONFIG[status] ?? STATUS_CONFIG['submitted'];
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

// ── Action modal ──────────────────────────────────────────────────────────────
function ActionModal({
  type,
  offer,
  onClose,
  onConfirm,
}: {
  type: 'accept' | 'reject' | 'counter';
  offer: AdminOffer;
  onClose: () => void;
  onConfirm: (opts: { counterAmount?: number; message?: string }) => Promise<void>;
}) {
  const [counterAmount, setCounterAmount] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleConfirm = async () => {
    setError('');
    setLoading(true);
    try {
      const amt = type === 'counter' ? parseInt(counterAmount.replace(/[^0-9]/g, ''), 10) : undefined;
      await onConfirm({ counterAmount: amt, message: message || undefined });
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white rounded-t-3xl md:rounded-2xl p-5 space-y-4 slide-up">
        <div className="flex items-center justify-between">
          <h3 className="text-[16px] font-bold">
            {type === 'accept' ? 'Accept Offer' : type === 'reject' ? 'Reject Offer' : 'Send Counter Offer'}
          </h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Offer context */}
        <div className="bg-muted/40 rounded-xl p-3 flex items-center gap-3">
          {offer.product?.images[0] && (
            <img src={offer.product.images[0]} alt={offer.product.name} className="w-10 h-10 rounded-lg object-cover shrink-0" />
          )}
          <div className="min-w-0">
            <p className="text-[12px] font-semibold line-clamp-1">{offer.product?.name ?? 'Product'}</p>
            <p className="text-[11px] text-muted-foreground">
              Offer: <span className="font-bold text-foreground">{formatNGN(offer.amount)}</span>
              {offer.product && <span> of {formatNGN(offer.product.price)}</span>}
            </p>
          </div>
        </div>

        {type === 'counter' && (
          <div>
            <label className="text-[12px] font-semibold text-muted-foreground block mb-1.5">Counter Amount (NGN)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[14px] font-bold text-muted-foreground">₦</span>
              <Input
                type="text"
                inputMode="numeric"
                value={counterAmount}
                onChange={e => {
                  const raw = e.target.value.replace(/[^0-9]/g, '');
                  setCounterAmount(raw ? parseInt(raw).toLocaleString() : '');
                }}
                placeholder="Enter counter amount"
                className="pl-7 h-12 rounded-xl text-[15px] font-bold"
              />
            </div>
          </div>
        )}

        <div>
          <label className="text-[12px] font-semibold text-muted-foreground block mb-1.5">
            Message to customer {type !== 'counter' ? '(required)' : '(optional)'}
          </label>
          <Textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            placeholder={
              type === 'accept' ? 'e.g. Offer accepted! Please complete payment within 48 hours.' :
              type === 'reject' ? 'e.g. Sorry, this offer is below our minimum price.' :
              'e.g. Best we can do is this amount…'
            }
            className="rounded-xl resize-none"
            rows={3}
          />
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
            <AlertCircle size={14} className="text-red-500 shrink-0" />
            <p className="text-[12px] text-red-700">{error}</p>
          </div>
        )}

        <Button
          onClick={handleConfirm}
          disabled={loading || (type === 'counter' && !counterAmount) || (type !== 'counter' && !message)}
          className={`w-full h-12 rounded-xl font-bold ${
            type === 'accept' ? 'bg-green-500 hover:bg-green-600' :
            type === 'reject' ? 'bg-red-500 hover:bg-red-600' :
            'bg-primary hover:bg-blue-700'
          }`}
        >
          {loading
            ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            : <><Send size={16} className="mr-2" />
              {type === 'accept' ? 'Confirm Accept' : type === 'reject' ? 'Confirm Reject' : 'Send Counter'}
            </>
          }
        </Button>
      </div>
    </div>
  );
}

// ── Offer detail (admin) ──────────────────────────────────────────────────────
function OfferDetailAdmin({
  offer,
  onBack,
  onAction,
}: {
  offer: AdminOffer;
  onBack: () => void;
  onAction: (type: 'accept' | 'reject' | 'counter', offer: AdminOffer) => void;
}) {
  const cfg = cfgFor(offer.status);
  const isPending = offer.status === 'submitted' || offer.status === 'pending_review';

  // Parse customer name/email from the enriched field
  const [customerName, customerEmail] = offer.customerName
    ? offer.customerName.includes('(')
      ? [offer.customerName.split(' (')[0], offer.customerName.split(' (')[1]?.replace(')', '')]
      : [offer.customerName, '']
    : ['Unknown', ''];

  return (
    <>
      <title>Offer — Admin</title>
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 flex items-center px-4 h-14 sticky top-0 z-30 md:px-8">
          <button onClick={onBack} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 mr-2 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-[16px] font-bold flex-1 font-mono">{offer.id.slice(0, 8).toUpperCase()}</h1>
          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${cfg.bg} ${cfg.color}`}>{cfg.label}</span>
        </div>

        <div className="max-w-2xl mx-auto px-4 py-5 space-y-4 md:px-8">

          {/* Customer */}
          <div className="bg-white rounded-2xl border border-gray-200 p-4">
            <p className="text-[12px] font-bold text-gray-500 mb-3 uppercase tracking-wide">Customer</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-bold text-[14px] shrink-0">
                {customerName[0]?.toUpperCase() ?? '?'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-[14px] font-bold">{customerName}</p>
                  <span className="bg-blue-50 text-blue-600 text-[9px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                    <User size={8} /> Customer
                  </span>
                </div>
                {customerEmail && <p className="text-[12px] text-gray-500">{customerEmail}</p>}
              </div>
            </div>
          </div>

          {/* Product + offer */}
          <div className="bg-white rounded-2xl border border-gray-200 p-4">
            <p className="text-[12px] font-bold text-gray-500 mb-3 uppercase tracking-wide">Product & Offer</p>
            {offer.product && (
              <div className="flex items-center gap-3 mb-4">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-gray-50 shrink-0">
                  {offer.product.images[0]
                    ? <img src={offer.product.images[0]} alt={offer.product.name} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-2xl">📦</div>
                  }
                </div>
                <div>
                  <p className="text-[13px] font-bold">{offer.product.name}</p>
                  <p className="text-[12px] text-gray-500">Listing: {formatNGN(offer.product.price)}</p>
                </div>
              </div>
            )}
            <div className="space-y-2">
              {[
                { label: 'Customer Offer',     value: formatNGN(offer.amount),                                                                                                                   color: 'text-foreground' },
                { label: 'Listing Price',       value: offer.product ? formatNGN(offer.product.price) : '—',                                                                                     color: 'text-gray-500'   },
                { label: 'Discount Requested',  value: offer.product ? `${Math.round(((offer.product.price - offer.amount) / offer.product.price) * 100)}%` : '—',                              color: 'text-red-600'    },
                ...(offer.counterAmount ? [{ label: 'Your Counter', value: formatNGN(offer.counterAmount), color: 'text-blue-600' }] : []),
              ].map((row, i) => (
                <div key={i} className="flex justify-between items-center py-1.5 border-b border-gray-100 last:border-0">
                  <span className="text-[12px] text-gray-500">{row.label}</span>
                  <span className={`text-[13px] font-bold ${row.color}`}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Customer note */}
          {offer.note && (
            <div className="bg-gray-50 rounded-xl p-3 border border-gray-200">
              <p className="text-[11px] font-bold text-gray-400 mb-1">Customer Note</p>
              <p className="text-[13px] text-gray-700 italic">"{offer.note}"</p>
            </div>
          )}

          {/* Admin message */}
          {offer.adminMessage && (
            <div className="bg-blue-50 rounded-xl p-3 border border-blue-200">
              <p className="text-[11px] font-bold text-blue-400 mb-1">Your Previous Response</p>
              <p className="text-[13px] text-blue-700">"{offer.adminMessage}"</p>
            </div>
          )}

          {/* Timeline */}
          {offer.events.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-200 p-4">
              <p className="text-[13px] font-bold mb-4">Offer Timeline</p>
              <div className="space-y-0">
                {offer.events.map((event, i) => (
                  <div key={event.id} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center shrink-0">
                        <CheckCircle size={14} className="text-white" />
                      </div>
                      {i < offer.events.length - 1 && (
                        <div className="w-0.5 flex-1 my-1 bg-primary/30" style={{ minHeight: 24 }} />
                      )}
                    </div>
                    <div className="pb-4 flex-1">
                      <p className="text-[13px] font-semibold text-foreground capitalize">{event.type.replace(/_/g, ' ')}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-muted-foreground capitalize">{event.by}</span>
                        <span className="text-[10px] text-muted-foreground">· {timeAgo(event.createdAt)}</span>
                        {event.amount && <span className="text-[10px] font-semibold text-primary">{formatNGN(event.amount)}</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          {isPending && (
            <div className="space-y-2">
              <Button
                onClick={() => onAction('accept', offer)}
                className="w-full h-12 rounded-xl bg-green-500 hover:bg-green-600 font-bold"
              >
                <CheckCircle size={16} className="mr-2" /> Accept Offer
              </Button>
              <Button
                onClick={() => onAction('counter', offer)}
                className="w-full h-12 rounded-xl bg-primary hover:bg-blue-700 font-bold"
              >
                <MessageSquare size={16} className="mr-2" /> Send Counter Offer
              </Button>
              <Button
                onClick={() => onAction('reject', offer)}
                variant="outline"
                className="w-full h-12 rounded-xl border-2 border-red-200 text-red-600 hover:bg-red-50 font-bold"
              >
                <XCircle size={16} className="mr-2" /> Reject Offer
              </Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// ── Main admin offers list ────────────────────────────────────────────────────
const STATUS_FILTER_TABS = ['all', 'submitted', 'pending_review', 'countered', 'accepted', 'rejected'] as const;

export default function AdminOffersPage() {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<typeof STATUS_FILTER_TABS[number]>('all');
  const [selected, setSelected] = useState<AdminOffer | null>(null);
  const [actionModal, setActionModal] = useState<{ type: 'accept' | 'reject' | 'counter'; offer: AdminOffer } | null>(null);

  const deferredSearch = useDeferredValue(search);

  const { offers, loading, error, refresh, performAction } = useAdminOffers({
    status: filterStatus === 'all' ? undefined : filterStatus,
    q: deferredSearch || undefined,
  });

  const pendingCount = offers.filter(o => o.status === 'submitted' || o.status === 'pending_review').length;

  const handleAction = useCallback((type: 'accept' | 'reject' | 'counter', offer: AdminOffer) => {
    setActionModal({ type, offer });
  }, []);

  const confirmAction = useCallback(async (opts: { counterAmount?: number; message?: string }) => {
    if (!actionModal) return;
    const result = await performAction(actionModal.offer.id, actionModal.type, opts);
    if (!result.success) throw new Error(result.error ?? 'Action failed');
    setActionModal(null);
    setSelected(null);
  }, [actionModal, performAction]);

  if (selected) {
    return (
      <>
        <OfferDetailAdmin
          offer={selected}
          onBack={() => setSelected(null)}
          onAction={handleAction}
        />
        {actionModal && (
          <ActionModal
            type={actionModal.type}
            offer={actionModal.offer}
            onClose={() => setActionModal(null)}
            onConfirm={confirmAction}
          />
        )}
      </>
    );
  }

  return (
    <>
      <title>Manage Offers — Admin</title>
      <AdminLayout title="Manage Offers" subtitle={pendingCount > 0 ? `${pendingCount} pending` : undefined}>
        <div className="max-w-3xl mx-auto px-4 py-4 space-y-3 md:px-6">

          {/* Search */}
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by customer, product, offer ID…"
              className="pl-9 h-11 rounded-xl bg-white"
            />
          </div>

          {/* Status filter tabs */}
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
            {STATUS_FILTER_TABS.map(s => {
              const cfg = s !== 'all' ? cfgFor(s) : null;
              const count = s === 'all'
                ? offers.length
                : offers.filter(o => o.status === s).length;
              return (
                <button
                  key={s}
                  onClick={() => setFilterStatus(s)}
                  className={`shrink-0 flex items-center gap-1.5 text-[12px] font-semibold px-3 py-1.5 rounded-full border transition-colors ${
                    filterStatus === s ? 'bg-primary text-white border-primary' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {s === 'all' ? 'All' : cfg?.label ?? s}
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                    filterStatus === s ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Content */}
          {loading ? (
            <div className="py-16 text-center">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-[13px] text-gray-500 mt-3">Loading offers…</p>
            </div>
          ) : error ? (
            <div className="py-12 text-center">
              <AlertCircle size={32} className="text-red-400 mx-auto mb-3" />
              <p className="text-[14px] font-bold text-gray-700">Failed to load offers</p>
              <p className="text-[12px] text-gray-500 mt-1">{error}</p>
              <button onClick={refresh} className="mt-4 text-[13px] text-primary font-semibold hover:underline">Try again</button>
            </div>
          ) : offers.length === 0 ? (
            <div className="text-center py-12">
              <Tag size={36} className="text-gray-300 mx-auto mb-3" />
              <p className="text-[14px] font-bold text-gray-500">No offers found</p>
            </div>
          ) : (
            offers.map(offer => {
              const cfg = cfgFor(offer.status);
              const isPending = offer.status === 'submitted' || offer.status === 'pending_review';
              const [custName] = offer.customerName
                ? offer.customerName.includes('(')
                  ? [offer.customerName.split(' (')[0]]
                  : [offer.customerName]
                : ['Unknown'];

              return (
                <div
                  key={offer.id}
                  className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm hover:border-primary hover:shadow-md transition-all cursor-pointer"
                  onClick={() => setSelected(offer)}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-50 shrink-0">
                      {offer.product?.images[0]
                        ? <img src={offer.product.images[0]} alt={offer.product.name} className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center text-xl">📦</div>
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div>
                          <p className="text-[13px] font-bold text-foreground">{custName}</p>
                          <p className="text-[11px] text-gray-500 line-clamp-1">{offer.product?.name ?? 'Product'}</p>
                        </div>
                        <span className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>
                          {cfg.label}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-[13px] font-black text-primary">{formatNGN(offer.amount)}</span>
                          {offer.product && (
                            <span className="text-[11px] text-gray-400">of {formatNGN(offer.product.price)}</span>
                          )}
                          {offer.counterAmount && (
                            <span className="text-[11px] text-blue-600 font-semibold">→ {formatNGN(offer.counterAmount)}</span>
                          )}
                        </div>
                        <span className="text-[10px] text-gray-400">{timeAgo(offer.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Inline quick-action buttons for pending offers */}
                  {isPending && (
                    <div className="mt-3 flex gap-2" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => handleAction('accept', offer)}
                        className="flex-1 bg-green-50 text-green-700 text-[11px] font-bold py-1.5 rounded-lg border border-green-200 hover:bg-green-100 transition-colors"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleAction('counter', offer)}
                        className="flex-1 bg-blue-50 text-blue-700 text-[11px] font-bold py-1.5 rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors"
                      >
                        Counter
                      </button>
                      <button
                        onClick={() => handleAction('reject', offer)}
                        className="flex-1 bg-red-50 text-red-700 text-[11px] font-bold py-1.5 rounded-lg border border-red-200 hover:bg-red-100 transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </AdminLayout>

      {/* Action modal */}
      {actionModal && (
        <ActionModal
          type={actionModal.type}
          offer={actionModal.offer}
          onClose={() => setActionModal(null)}
          onConfirm={confirmAction}
        />
      )}
    </>
  );
}
