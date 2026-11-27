import { useState, useCallback } from 'react';
import { useNavigate, Link } from "react-router";
import { ArrowLeft, Tag, CheckCircle, XCircle, MessageSquare, ChevronRight, RefreshCw, ShoppingCart, Clock, AlertCircle, TrendingDown, Package, Inbox } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BottomNav from '@/components/jewaco/BottomNav';
import AlertTicker from '@/components/jewaco/AlertTicker';
import { useOffers, type Offer } from '@/hooks/useOffers';
import { DEMO_SETTINGS, formatNGN } from '@/lib/store';

// ── Status config ──────────────────────────────────────────────────────────────
const STATUS_CONFIG: Record<string, {
  label: string;
  color: string;
  bg: string;
  dot: string;
}> = {
  submitted: {
    label: 'Submitted',
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    dot: 'bg-amber-400'
  },
  pending_review: {
    label: 'Under Review',
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    dot: 'bg-amber-400'
  },
  countered: {
    label: 'Countered',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    dot: 'bg-blue-500'
  },
  accepted: {
    label: 'Accepted',
    color: 'text-green-600',
    bg: 'bg-green-50',
    dot: 'bg-green-500'
  },
  rejected: {
    label: 'Rejected',
    color: 'text-red-600',
    bg: 'bg-red-50',
    dot: 'bg-red-400'
  },
  expired: {
    label: 'Expired',
    color: 'text-gray-500',
    bg: 'bg-gray-50',
    dot: 'bg-gray-300'
  }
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
const FILTER_TABS: {
  key: string;
  label: string;
  statuses: string[];
}[] = [{
  key: 'all',
  label: 'All',
  statuses: []
}, {
  key: 'active',
  label: 'Active',
  statuses: ['submitted', 'pending_review', 'countered']
}, {
  key: 'resolved',
  label: 'Resolved',
  statuses: ['accepted', 'rejected', 'expired']
}];

// ── Offer row (shared between mobile + desktop list) ──────────────────────────
function OfferRow({
  offer,
  selected,
  onClick
}: {
  offer: Offer;
  selected: boolean;
  onClick: () => void;
}) {
  const cfg = cfgFor(offer.status);
  return <button onClick={onClick} className={`w-full text-left rounded-2xl border p-4 transition-all ${selected ? 'border-primary bg-primary/5 shadow-md' : 'border-border bg-white hover:border-primary/50 hover:shadow-sm'}`}>
      <div className="flex items-start gap-3">
        {/* Product image */}
        <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-50 shrink-0">
          {offer.product?.images[0] ? <img src={offer.product.images[0]} alt={offer.product.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><Package size={18} className="text-gray-300" /></div>}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-0.5">
            <p className="text-[13px] font-semibold text-foreground line-clamp-1">
              {offer.product?.name ?? 'Product'}
            </p>
            <span className={`shrink-0 flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
              {cfg.label}
            </span>
          </div>

          <div className="flex items-center gap-2 text-[12px]">
            <span className="font-bold text-foreground">{formatNGN(offer.amount)}</span>
            {offer.product && <span className="text-muted-foreground text-[11px]">of {formatNGN(offer.product.price)}</span>}
            {offer.counterAmount && <>
                <span className="text-muted-foreground">→</span>
                <span className="font-bold text-blue-600">{formatNGN(offer.counterAmount)}</span>
              </>}
          </div>

          <div className="flex items-center justify-between mt-1.5">
            <span className="text-[10px] text-muted-foreground font-mono">
              {offer.id.slice(0, 8).toUpperCase()} · {timeAgo(offer.updatedAt)}
            </span>
            {offer.status === 'countered' && <span className="text-[10px] text-blue-600 font-semibold flex items-center gap-1">
                <MessageSquare size={10} /> Action needed
              </span>}
            {offer.status === 'accepted' && <span className="text-[10px] text-green-600 font-semibold flex items-center gap-1">
                <ShoppingCart size={10} /> Checkout ready
              </span>}
          </div>
        </div>
      </div>
    </button>;
}

// ── Offer detail panel ─────────────────────────────────────────────────────────
function OfferDetailPanel({
  offer,
  onBack,
  onRefresh,
  isDesktop
}: {
  offer: Offer;
  onBack: () => void;
  onRefresh: () => void;
  isDesktop?: boolean;
}) {
  const navigate = useNavigate();
  const cfg = cfgFor(offer.status);
  const [accepting, setAccepting] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState('');
  const handleAcceptCounter = useCallback(async () => {
    setActionLoading(true);
    setActionError('');
    try {
      // Step 1: Accept the counter-offer
      const res = await fetch(`/api/offers/${offer.id}/action`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: 'accept',
          message: 'Customer accepted counter offer'
        })
      });
      const data = (await res.json()) as {
        success?: boolean;
        error?: string;
      };
      if (!res.ok) {
        setActionError(data.error ?? 'Failed to accept');
        return;
      }

      // Step 2: Add product to cart with counter-offer price
      if (offer.product && offer.counterAmount) {
        const cartRes = await fetch('/api/cart', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            productId: offer.product.id,
            quantity: 1,
            offerId: offer.id // Link to offer for special pricing
          })
        });
        if (!cartRes.ok) {
          setActionError('Failed to add to cart');
          return;
        }
      }
      setAccepting(true);
      onRefresh();
      setTimeout(() => navigate('/checkout'), 1800);
    } finally {
      setActionLoading(false);
    }
  }, [offer.id, offer.product, offer.counterAmount, navigate, onRefresh]);
  const handleProceedToCheckout = useCallback(async () => {
    // Safety check: ensure product exists
    if (!offer.product) {
      setActionError('Product no longer available');
      return;
    }
    setActionLoading(true);
    setActionError('');
    try {
      // Add product to cart with accepted offer price
      const cartRes = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          productId: offer.product.id,
          quantity: 1,
          offerId: offer.id // Link to offer for special pricing
        })
      });
      if (!cartRes.ok) {
        const data = (await cartRes.json()) as {
          error?: string;
        };
        setActionError(data.error ?? 'Failed to add to cart');
        return;
      }

      // Navigate to checkout
      navigate('/checkout');
    } catch (error) {
      console.error('Failed to add to cart:', error);
      setActionError('Failed to add to cart');
    } finally {
      setActionLoading(false);
    }
  }, [offer.id, offer.product, navigate]);
  const timeline = offer.events.length > 0 ? offer.events.map(e => ({
    label: e.type === 'submitted' ? 'Offer submitted' : e.type === 'accepted' ? 'Offer accepted!' : e.type === 'rejected' ? 'Offer declined' : e.type === 'countered' ? `Counter offer: ${e.amount ? formatNGN(e.amount) : ''}` : e.type,
    time: e.createdAt,
    done: true,
    by: e.by === 'customer' ? 'You' : 'Jewaco Team'
  })) : [{
    label: 'Offer submitted',
    time: offer.createdAt,
    done: true,
    by: 'You'
  }, {
    label: 'Under review by team',
    time: offer.status !== 'submitted' && offer.status !== 'pending_review' ? offer.updatedAt : null,
    done: offer.status !== 'submitted' && offer.status !== 'pending_review',
    by: 'Jewaco Team'
  }];
  const content = <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] text-muted-foreground font-mono font-semibold">
            OFFER #{offer.id.slice(0, 8).toUpperCase()}
          </p>
          <p className="text-[12px] text-muted-foreground mt-0.5">{timeAgo(offer.updatedAt)}</p>
        </div>
        <span className={`flex items-center gap-1.5 text-[12px] font-bold px-3 py-1.5 rounded-full ${cfg.bg} ${cfg.color}`}>
          <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
          {cfg.label}
        </span>
      </div>

      {/* Product card */}
      {offer.product && <div className="bg-muted/40 rounded-2xl border border-border p-3 flex items-center gap-3 cursor-pointer hover:border-primary transition-colors" onClick={() => navigate(`/products/${offer.product!.slug}`)}>
          <div className="w-14 h-14 rounded-xl overflow-hidden bg-white shrink-0">
            {offer.product.images[0] ? <img src={offer.product.images[0]} alt={offer.product.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><Package size={20} className="text-gray-300" /></div>}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-bold text-foreground line-clamp-2">{offer.product.name}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">Listed at {formatNGN(offer.product.price)}</p>
          </div>
          <ChevronRight size={14} className="text-muted-foreground shrink-0" />
        </div>}

      {/* Offer summary */}
      <div className="bg-white rounded-2xl border border-border overflow-hidden">
        <div className="px-4 py-2.5 border-b border-border bg-muted/30">
          <p className="text-[12px] font-bold text-muted-foreground uppercase tracking-wide">Offer Summary</p>
        </div>
        {[{
        label: 'Your Offer',
        value: formatNGN(offer.amount),
        highlight: false
      }, {
        label: 'Listing Price',
        value: offer.product ? formatNGN(offer.product.price) : '—',
        highlight: false
      }, {
        label: 'Potential Saving',
        value: offer.product ? formatNGN(offer.product.price - offer.amount) : '—',
        highlight: false
      }, ...(offer.counterAmount ? [{
        label: 'Counter Offer',
        value: formatNGN(offer.counterAmount),
        highlight: true
      }] : [])].map((row, i) => <div key={i} className={`flex items-center justify-between px-4 py-3 border-b border-border last:border-0 ${row.highlight ? 'bg-blue-50/60' : ''}`}>
            <span className="text-[12px] text-muted-foreground">{row.label}</span>
            <span className={`text-[13px] font-bold ${row.highlight ? 'text-primary' : 'text-foreground'}`}>{row.value}</span>
          </div>)}
      </div>

      {/* Customer note */}
      {offer.note && <div className="bg-muted/40 rounded-xl p-3 border border-border">
          <p className="text-[10px] font-bold text-muted-foreground mb-1 uppercase tracking-wide">Your Note</p>
          <p className="text-[13px] text-foreground italic">"{offer.note}"</p>
        </div>}

      {/* Admin message */}
      {offer.adminMessage && <div className={`rounded-2xl p-4 border ${offer.status === 'accepted' ? 'bg-green-50 border-green-200' : offer.status === 'rejected' ? 'bg-red-50 border-red-200' : 'bg-blue-50 border-blue-200'}`}>
          <p className="text-[10px] font-bold text-muted-foreground mb-1 uppercase tracking-wide">Message from Jewaco Team</p>
          <p className={`text-[13px] font-medium ${offer.status === 'accepted' ? 'text-green-700' : offer.status === 'rejected' ? 'text-red-700' : 'text-blue-700'}`}>
            "{offer.adminMessage}"
          </p>
        </div>}

      {/* Timeline */}
      <div className="bg-white rounded-2xl border border-border p-4">
        <p className="text-[12px] font-bold text-muted-foreground uppercase tracking-wide mb-4">Timeline</p>
        <div className="space-y-0">
          {timeline.map((event, i) => <div key={i} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${event.done ? 'bg-primary' : 'bg-gray-100'}`}>
                  {event.done ? <CheckCircle size={12} className="text-white" /> : <div className="w-1.5 h-1.5 bg-gray-300 rounded-full" />}
                </div>
                {i < timeline.length - 1 && <div className={`w-0.5 flex-1 my-1 ${event.done ? 'bg-primary/30' : 'bg-gray-100'}`} style={{
              minHeight: 20
            }} />}
              </div>
              <div className="pb-4 flex-1">
                <p className={`text-[12px] font-semibold ${event.done ? 'text-foreground' : 'text-muted-foreground'}`}>{event.label}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] text-muted-foreground">{event.by}</span>
                  {event.time && <span className="text-[10px] text-muted-foreground">· {timeAgo(event.time)}</span>}
                </div>
              </div>
            </div>)}
        </div>
      </div>

      {/* Expiry notice */}
      {offer.expiresAt && ['submitted', 'pending_review', 'countered'].includes(offer.status) && <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5">
          <Clock size={13} className="text-amber-500 shrink-0" />
          <p className="text-[12px] text-amber-700">
            Expires {new Date(offer.expiresAt).toLocaleDateString('en-NG', {
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit'
        })}
          </p>
        </div>}

      {/* Action error */}
      {actionError && <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5">
          <AlertCircle size={13} className="text-red-500 shrink-0" />
          <p className="text-[12px] text-red-700">{actionError}</p>
        </div>}

      {/* CTA buttons */}
      {offer.status === 'countered' && !accepting && <div className="space-y-2">
          <Button onClick={handleAcceptCounter} disabled={actionLoading} className="w-full h-12 rounded-2xl text-[14px] font-black bg-primary hover:bg-blue-700">
            <CheckCircle size={16} className="mr-2" />
            Accept Counter — {formatNGN(offer.counterAmount!)}
          </Button>
          <Button variant="outline" className="w-full h-10 rounded-2xl text-[13px] font-bold border-2 border-red-200 text-red-600 hover:bg-red-50">
            <XCircle size={15} className="mr-2" />
            Decline Counter
          </Button>
        </div>}

      {offer.status === 'accepted' && <>
          {!offer.product && <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5 mb-3">
              <AlertCircle size={13} className="text-red-500 shrink-0" />
              <p className="text-[12px] text-red-700">Product no longer available</p>
            </div>}
          <Button onClick={handleProceedToCheckout} disabled={actionLoading || !offer.product} className="w-full h-12 rounded-2xl text-[14px] font-black bg-green-500 hover:bg-green-600 disabled:opacity-50">
            <ShoppingCart size={16} className="mr-2" />
            {actionLoading ? 'Adding to cart...' : 'Proceed to Checkout'}
          </Button>
        </>}

      {(offer.status === 'rejected' || offer.status === 'expired') && offer.product && <Link to={`/products/${offer.product.slug}`}>
          <Button className="w-full h-11 rounded-2xl text-[13px] font-bold bg-primary hover:bg-blue-700">
            <RefreshCw size={15} className="mr-2" />
            Make Another Offer
          </Button>
        </Link>}

      {accepting && <div className="bg-green-50 border border-green-200 rounded-2xl p-4 text-center">
          <CheckCircle size={24} className="text-green-500 mx-auto mb-2" />
          <p className="text-[13px] font-bold text-green-700">Counter offer accepted!</p>
          <p className="text-[12px] text-green-600 mt-1">Redirecting to checkout…</p>
        </div>}
    </div>;

  // Mobile: full-screen with back button
  if (!isDesktop) {
    return <>
        <title>Offer — Jewaco</title>
        <div className="app-shell pb-safe">
          <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-border flex items-center px-4 h-14">
            <button onClick={onBack} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted mr-2 transition-colors">
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-[15px] font-bold flex-1 font-mono truncate">{offer.id.slice(0, 8).toUpperCase()}</h1>
            <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${cfg.bg} ${cfg.color}`}>
              {cfg.label}
            </span>
          </div>
          <div className="overflow-y-auto px-4 py-4">
            {content}
          </div>
          <AlertTicker messages={DEMO_SETTINGS.alertTickerMessages} />
          <BottomNav />
        </div>
      </>;
  }

  // Desktop: just the content (rendered inside the right panel)
  return content;
}

// ── Empty state ────────────────────────────────────────────────────────────────
function EmptyDetail() {
  return <div className="flex flex-col items-center justify-center h-full text-center py-20">
      <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
        <TrendingDown size={28} className="text-muted-foreground" />
      </div>
      <p className="text-[15px] font-bold text-foreground">Select an offer</p>
      <p className="text-[13px] text-muted-foreground mt-1 max-w-[200px]">
        Click any offer on the left to view its details
      </p>
    </div>;
}

// ── Main page ──────────────────────────────────────────────────────────────────
export default function OffersPage() {
  const navigate = useNavigate();
  const {
    offers,
    loading,
    error,
    refresh
  } = useOffers();
  const [selected, setSelected] = useState<Offer | null>(null);
  const [activeTab, setActiveTab] = useState('all');

  // Mobile: full-screen detail
  if (selected) {
    return <OfferDetailPanel offer={selected} onBack={() => setSelected(null)} onRefresh={refresh} isDesktop={false} />;
  }
  const tab = FILTER_TABS.find(t => t.key === activeTab)!;
  const filtered = tab.statuses.length === 0 ? offers : offers.filter(o => tab.statuses.includes(o.status));
  const activeCount = offers.filter(o => ['submitted', 'pending_review', 'countered'].includes(o.status)).length;
  const selectedId = (selected as Offer | null)?.id ?? null;

  // ── Stats for desktop right panel ──────────────────────────────────────────
  const totalSaving = offers.filter(o => o.status === 'accepted' && o.product).reduce((sum, o) => sum + (o.product!.price - o.amount), 0);
  const stats = [{
    label: 'Total Offers',
    value: offers.length,
    color: 'text-foreground',
    bg: 'bg-muted/60'
  }, {
    label: 'Active',
    value: activeCount,
    color: 'text-amber-600',
    bg: 'bg-amber-50'
  }, {
    label: 'Accepted',
    value: offers.filter(o => o.status === 'accepted').length,
    color: 'text-green-600',
    bg: 'bg-green-50'
  }, {
    label: 'Total Saved',
    value: totalSaving > 0 ? formatNGN(totalSaving) : '₦0',
    color: 'text-primary',
    bg: 'bg-blue-50'
  }];
  return <>
      <title>My Offers — Jewaco</title>

      {/* ── MOBILE layout ──────────────────────────────────────────────────────── */}
      <div className="md:hidden app-shell pb-safe">
        {/* Header */}
        <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-border">
          <div className="flex items-center px-4 h-14">
            <button onClick={() => navigate(-1)} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted mr-2 transition-colors">
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-[16px] font-bold flex-1">My Offers</h1>
            <div className="flex items-center gap-2">
              {activeCount > 0 && <span className="bg-amber-100 text-amber-700 text-[11px] font-bold px-2 py-0.5 rounded-full">
                  {activeCount} active
                </span>}
              <button onClick={refresh} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted transition-colors">
                <RefreshCw size={15} className={loading ? 'animate-spin text-primary' : 'text-muted-foreground'} />
              </button>
            </div>
          </div>
          {/* Filter tabs */}
          <div className="flex px-4 pb-3 gap-2">
            {FILTER_TABS.map(t => {
            const count = t.statuses.length === 0 ? offers.length : offers.filter(o => t.statuses.includes(o.status)).length;
            return <button key={t.key} onClick={() => setActiveTab(t.key)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-semibold transition-all ${activeTab === t.key ? 'bg-primary text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>
                  {t.label}
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${activeTab === t.key ? 'bg-white/20 text-white' : 'bg-white text-muted-foreground'}`}>{count}</span>
                </button>;
          })}
          </div>
        </div>

        {/* List */}
        <div className="overflow-y-auto px-4 py-4 space-y-3">
          {loading ? <div className="py-16 text-center">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-[13px] text-muted-foreground mt-3">Loading offers…</p>
            </div> : error ? <div className="py-12 text-center">
              <AlertCircle size={32} className="text-red-400 mx-auto mb-3" />
              <p className="text-[14px] font-bold">Failed to load offers</p>
              <button onClick={refresh} className="mt-4 text-[13px] text-primary font-semibold hover:underline">Try again</button>
            </div> : filtered.length === 0 ? <div className="text-center py-16">
              <Inbox size={40} className="text-gray-300 mx-auto mb-3" />
              <p className="text-[15px] font-bold">{activeTab === 'all' ? 'No offers yet' : `No ${tab.label.toLowerCase()} offers`}</p>
              <p className="text-[13px] text-muted-foreground mt-1">Browse products and negotiate your best price</p>
              <Link to="/" className="inline-block mt-4 bg-primary text-white text-[13px] font-bold px-5 py-2.5 rounded-full">
                Browse Products
              </Link>
            </div> : filtered.map(offer => <OfferRow key={offer.id} offer={offer} selected={false} onClick={() => setSelected(offer)} />)}
        </div>

        <AlertTicker messages={DEMO_SETTINGS.alertTickerMessages} />
        <BottomNav />
      </div>

      {/* ── DESKTOP layout ─────────────────────────────────────────────────────── */}
      <div className="hidden md:block min-h-screen bg-gray-50">

        {/* Page header bar */}
        <div className="bg-white border-b border-gray-200 px-8 py-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                <Tag size={17} className="text-primary" />
              </div>
              <div>
                <h1 className="text-[18px] font-black text-foreground">My Offers</h1>
                <p className="text-[12px] text-muted-foreground">Track and manage your price negotiations</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {activeCount > 0 && <span className="bg-amber-100 text-amber-700 text-[12px] font-bold px-3 py-1 rounded-full">
                  {activeCount} active
                </span>}
              <button onClick={refresh} className="flex items-center gap-2 text-[13px] text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-xl hover:bg-muted">
                <RefreshCw size={14} className={loading ? 'animate-spin text-primary' : ''} />
                Refresh
              </button>
            </div>
          </div>
        </div>

        {/* Two-column body */}
        <div className="max-w-6xl mx-auto px-8 py-6">
          <div className="flex gap-6 items-start">

            {/* ── Left column: list ────────────────────────────────────────────── */}
            <div className="w-[400px] xl:w-[440px] shrink-0 flex flex-col gap-4">

              {/* Filter tabs */}
              <div className="bg-white rounded-2xl border border-border p-1.5 flex gap-1">
                {FILTER_TABS.map(t => {
                const count = t.statuses.length === 0 ? offers.length : offers.filter(o => t.statuses.includes(o.status)).length;
                return <button key={t.key} onClick={() => setActiveTab(t.key)} className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[12px] font-semibold transition-all ${activeTab === t.key ? 'bg-primary text-white shadow-sm' : 'text-muted-foreground hover:bg-muted'}`}>
                      {t.label}
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${activeTab === t.key ? 'bg-white/20 text-white' : 'bg-muted text-muted-foreground'}`}>{count}</span>
                    </button>;
              })}
              </div>

              {/* Offer list */}
              <div className="space-y-2 max-h-[calc(100vh-220px)] overflow-y-auto pr-1">
                {loading ? <div className="py-16 text-center">
                    <div className="w-7 h-7 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-[13px] text-muted-foreground mt-3">Loading offers…</p>
                  </div> : error ? <div className="py-12 text-center">
                    <AlertCircle size={28} className="text-red-400 mx-auto mb-3" />
                    <p className="text-[13px] font-bold">Failed to load offers</p>
                    <button onClick={refresh} className="mt-3 text-[12px] text-primary font-semibold hover:underline">Try again</button>
                  </div> : filtered.length === 0 ? <div className="text-center py-16">
                    <Inbox size={36} className="text-gray-300 mx-auto mb-3" />
                    <p className="text-[14px] font-bold">{activeTab === 'all' ? 'No offers yet' : `No ${tab.label.toLowerCase()} offers`}</p>
                    <p className="text-[12px] text-muted-foreground mt-1">Browse products and negotiate your best price</p>
                    <Link to="/" className="inline-block mt-4 bg-primary text-white text-[12px] font-bold px-4 py-2 rounded-full">
                      Browse Products
                    </Link>
                  </div> : filtered.map(offer => <OfferRow key={offer.id} offer={offer} selected={selectedId === offer.id} onClick={() => setSelected(offer)} />)}
              </div>
            </div>

            {/* ── Right column: detail + stats ─────────────────────────────────── */}
            <div className="flex-1 min-w-0 space-y-4">

              {/* Stats grid */}
              <div className="grid grid-cols-4 gap-3">
                {stats.map(s => <div key={s.label} className={`${s.bg} rounded-2xl p-4 text-center`}>
                    <p className={`text-[18px] font-black ${s.color}`}>{s.value}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{s.label}</p>
                  </div>)}
              </div>

              {/* Detail panel */}
              <div className="bg-white rounded-2xl border border-border p-5 sticky top-6 max-h-[calc(100vh-200px)] overflow-y-auto">
                {selected ? <OfferDetailPanel offer={selected} onBack={() => setSelected(null)} onRefresh={refresh} isDesktop={true} /> : <EmptyDetail />}
              </div>
            </div>

          </div>
        </div>
      </div>
    </>;
}
