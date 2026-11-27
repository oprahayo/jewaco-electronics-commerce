import { useState, useDeferredValue, useCallback } from 'react';
import {
  ArrowLeft, Search, RefreshCw, AlertCircle, Package,
  ChevronRight, CheckCircle, Truck, X, CreditCard,
  MapPin, Phone, User, Hash, Clock, ChevronDown,
} from 'lucide-react';
import AdminLayout from '@/components/jewaco/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  useAdminOrders,
  ORDER_STATUSES,
  type AdminOrder,
  type OrderStatus,
} from '@/hooks/useAdminOrders';
import { formatNGN } from '@/lib/store';

// ── Status config ─────────────────────────────────────────────────────────────
const STATUS_META: Record<string, { label: string; color: string; bg: string; border: string; icon: typeof Package }> = {
  pending_payment:      { label: 'Pending Payment',   color: 'text-amber-700',  bg: 'bg-amber-50',  border: 'border-amber-200', icon: Clock       },
  awaiting_confirmation:{ label: 'Awaiting Confirm',  color: 'text-orange-700', bg: 'bg-orange-50', border: 'border-orange-200',icon: Clock       },
  paid:                 { label: 'Paid',               color: 'text-blue-700',   bg: 'bg-blue-50',   border: 'border-blue-200',  icon: CreditCard  },
  processing:           { label: 'Processing',         color: 'text-indigo-700', bg: 'bg-indigo-50', border: 'border-indigo-200',icon: Package     },
  packed:               { label: 'Packed',             color: 'text-purple-700', bg: 'bg-purple-50', border: 'border-purple-200',icon: Package     },
  shipped:              { label: 'Shipped',            color: 'text-cyan-700',   bg: 'bg-cyan-50',   border: 'border-cyan-200',  icon: Truck       },
  delivered:            { label: 'Delivered',          color: 'text-green-700',  bg: 'bg-green-50',  border: 'border-green-200', icon: CheckCircle },
  cancelled:            { label: 'Cancelled',          color: 'text-red-700',    bg: 'bg-red-50',    border: 'border-red-200',   icon: X           },
  refunded:             { label: 'Refunded',           color: 'text-gray-600',   bg: 'bg-gray-50',   border: 'border-gray-200',  icon: RefreshCw   },
};

function metaFor(status: string) {
  return STATUS_META[status] ?? STATUS_META['pending_payment'];
}

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  paystack:      'Paystack',
  bank_transfer: 'Bank Transfer',
  crypto:        'Crypto',
};

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-NG', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

// ── Status update modal ───────────────────────────────────────────────────────
function StatusModal({
  order,
  onClose,
  onConfirm,
}: {
  order: AdminOrder;
  onClose: () => void;
  onConfirm: (status: OrderStatus, paymentRef?: string) => Promise<void>;
}) {
  const [selected, setSelected] = useState<OrderStatus>(order.status as OrderStatus);
  const [paymentRef, setPaymentRef] = useState(order.paymentRef ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleConfirm = async () => {
    setError('');
    setLoading(true);
    try {
      await onConfirm(selected, paymentRef || undefined);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  // Status flow: which statuses make sense as "next" from current
  const FLOW: Record<string, OrderStatus[]> = {
    pending_payment:       ['awaiting_confirmation', 'paid', 'cancelled'],
    awaiting_confirmation: ['paid', 'cancelled'],
    paid:                  ['processing', 'cancelled', 'refunded'],
    processing:            ['packed', 'cancelled'],
    packed:                ['shipped', 'cancelled'],
    shipped:               ['delivered'],
    delivered:             ['refunded'],
    cancelled:             [],
    refunded:              [],
  };

  const suggested = FLOW[order.status] ?? [];
  const allStatuses = ORDER_STATUSES.filter(s => s !== order.status);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white rounded-t-3xl md:rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-[16px] font-bold">Update Order Status</h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Current status */}
        <div className="bg-gray-50 rounded-xl p-3 flex items-center justify-between">
          <div>
            <p className="text-[11px] text-gray-400 font-semibold">Current Status</p>
            <p className="text-[13px] font-bold">{metaFor(order.status).label}</p>
          </div>
          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${metaFor(order.status).bg} ${metaFor(order.status).color}`}>
            {metaFor(order.status).label}
          </span>
        </div>

        {/* Suggested next statuses */}
        {suggested.length > 0 && (
          <div>
            <p className="text-[11px] font-bold text-gray-400 mb-2 uppercase tracking-wide">Suggested Next</p>
            <div className="flex flex-wrap gap-2">
              {suggested.map(s => {
                const m = metaFor(s);
                return (
                  <button
                    key={s}
                    onClick={() => setSelected(s)}
                    className={`flex items-center gap-1.5 text-[12px] font-bold px-3 py-1.5 rounded-xl border-2 transition-all ${
                      selected === s
                        ? `${m.bg} ${m.color} ${m.border}`
                        : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* All statuses dropdown */}
        <div>
          <label className="text-[11px] font-bold text-gray-400 block mb-1.5 uppercase tracking-wide">All Statuses</label>
          <div className="relative">
            <select
              value={selected}
              onChange={e => setSelected(e.target.value as OrderStatus)}
              className="w-full h-11 rounded-xl border border-gray-200 bg-white px-3 pr-8 text-[13px] font-semibold appearance-none focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              {allStatuses.map(s => (
                <option key={s} value={s}>{metaFor(s).label}</option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        </div>

        {/* Payment ref (for paid / awaiting_confirmation) */}
        {(selected === 'paid' || selected === 'awaiting_confirmation') && (
          <div>
            <label className="text-[11px] font-bold text-gray-400 block mb-1.5 uppercase tracking-wide">Payment Reference (optional)</label>
            <Input
              value={paymentRef}
              onChange={e => setPaymentRef(e.target.value)}
              placeholder="e.g. PSK_12345 or bank teller ref"
              className="h-11 rounded-xl"
            />
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
            <AlertCircle size={14} className="text-red-500 shrink-0" />
            <p className="text-[12px] text-red-700">{error}</p>
          </div>
        )}

        <Button
          onClick={handleConfirm}
          disabled={loading || selected === order.status}
          className="w-full h-12 rounded-xl font-bold bg-primary hover:bg-blue-700"
        >
          {loading
            ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            : `Update to "${metaFor(selected).label}"`
          }
        </Button>
      </div>
    </div>
  );
}

// ── Order detail ──────────────────────────────────────────────────────────────
function OrderDetail({
  order,
  onBack,
  onStatusUpdate,
}: {
  order: AdminOrder;
  onBack: () => void;
  onStatusUpdate: (orderId: string, status: OrderStatus, paymentRef?: string) => Promise<{ success: boolean; error?: string }>;
}) {
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [localOrder, setLocalOrder] = useState(order);
  const meta = metaFor(localOrder.status);
  const StatusIcon = meta.icon;

  const handleConfirm = async (status: OrderStatus, paymentRef?: string) => {
    const result = await onStatusUpdate(localOrder.id, status, paymentRef);
    if (!result.success) throw new Error(result.error ?? 'Update failed');
    setLocalOrder(prev => ({ ...prev, status, paymentRef: paymentRef ?? prev.paymentRef }));
    setShowStatusModal(false);
  };

  return (
    <>
      <title>{localOrder.orderNumber} — Admin Orders</title>
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 flex items-center px-4 h-14 sticky top-0 z-30 md:px-8">
          <button onClick={onBack} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 mr-2 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-[15px] font-bold flex-1 font-mono">{localOrder.orderNumber}</h1>
          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${meta.bg} ${meta.color}`}>
            {meta.label}
          </span>
        </div>

        <div className="max-w-2xl mx-auto px-4 py-5 space-y-4 md:px-8">

          {/* Status card */}
          <div className={`rounded-2xl border p-4 flex items-center justify-between ${meta.bg} ${meta.border}`}>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${meta.bg}`}>
                <StatusIcon size={20} className={meta.color} />
              </div>
              <div>
                <p className={`text-[14px] font-black ${meta.color}`}>{meta.label}</p>
                <p className="text-[11px] text-gray-500">Updated {timeAgo(localOrder.updatedAt)}</p>
              </div>
            </div>
            <Button
              onClick={() => setShowStatusModal(true)}
              size="sm"
              className="rounded-xl text-[12px] font-bold bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 shadow-sm"
              variant="outline"
            >
              Update Status
            </Button>
          </div>

          {/* Customer */}
          <div className="bg-white rounded-2xl border border-gray-200 p-4">
            <p className="text-[11px] font-bold text-gray-400 mb-3 uppercase tracking-wide">Customer</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-bold text-[14px] shrink-0">
                {localOrder.customer?.name?.[0]?.toUpperCase() ?? '?'}
              </div>
              <div>
                <p className="text-[14px] font-bold">{localOrder.customer?.name ?? 'Unknown'}</p>
                <p className="text-[12px] text-gray-500">{localOrder.customer?.email ?? '—'}</p>
              </div>
            </div>
          </div>

          {/* Delivery address */}
          {localOrder.address && (
            <div className="bg-white rounded-2xl border border-gray-200 p-4">
              <p className="text-[11px] font-bold text-gray-400 mb-3 uppercase tracking-wide flex items-center gap-1.5">
                <MapPin size={11} /> Delivery Address
              </p>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <User size={13} className="text-gray-400 shrink-0" />
                  <p className="text-[13px] font-semibold">{localOrder.address.fullName}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Phone size={13} className="text-gray-400 shrink-0" />
                  <p className="text-[13px] text-gray-600">{localOrder.address.phone}</p>
                </div>
                <p className="text-[13px] text-gray-600 pl-5">
                  {localOrder.address.street}, {localOrder.address.city}, {localOrder.address.state}
                </p>
              </div>
            </div>
          )}

          {/* Order items */}
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/50">
              <p className="text-[12px] font-bold text-gray-500 uppercase tracking-wide">
                Order Items ({localOrder.items.length})
              </p>
            </div>
            {localOrder.items.map((item, i) => (
              <div key={item.id} className={`flex items-center gap-3 px-4 py-3 ${i < localOrder.items.length - 1 ? 'border-b border-gray-100' : ''}`}>
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-50 shrink-0">
                  {item.productImage
                    ? <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-xl">📦</div>
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold line-clamp-1">{item.productName}</p>
                  <p className="text-[11px] text-gray-500">
                    {formatNGN(item.unitPrice)} × {item.quantity}
                  </p>
                </div>
                <p className="text-[13px] font-bold text-foreground shrink-0">{formatNGN(item.lineTotal)}</p>
              </div>
            ))}
          </div>

          {/* Order summary */}
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/50">
              <p className="text-[12px] font-bold text-gray-500 uppercase tracking-wide">Payment Summary</p>
            </div>
            {[
              { label: 'Subtotal',      value: formatNGN(localOrder.subtotal),    bold: false },
              { label: 'Delivery Fee',  value: localOrder.deliveryFee === 0 ? 'Free' : formatNGN(localOrder.deliveryFee), bold: false },
              { label: 'Total',         value: formatNGN(localOrder.total),       bold: true  },
            ].map((row, i) => (
              <div key={i} className={`flex justify-between items-center px-4 py-3 border-b border-gray-100 last:border-0 ${row.bold ? 'bg-gray-50/50' : ''}`}>
                <span className="text-[13px] text-gray-500">{row.label}</span>
                <span className={`text-[13px] ${row.bold ? 'font-black text-foreground' : 'font-semibold text-foreground'}`}>{row.value}</span>
              </div>
            ))}
            <div className="flex justify-between items-center px-4 py-3 border-t border-gray-100">
              <span className="text-[12px] text-gray-500">Payment Method</span>
              <span className="text-[12px] font-bold text-foreground">
                {PAYMENT_METHOD_LABELS[localOrder.paymentMethod] ?? localOrder.paymentMethod}
              </span>
            </div>
            {localOrder.paymentRef && (
              <div className="flex justify-between items-center px-4 py-3 border-t border-gray-100">
                <span className="text-[12px] text-gray-500 flex items-center gap-1.5"><Hash size={11} /> Payment Ref</span>
                <span className="text-[12px] font-mono text-primary">{localOrder.paymentRef}</span>
              </div>
            )}
          </div>

          {/* Notes */}
          {localOrder.notes && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
              <p className="text-[11px] font-bold text-amber-500 mb-1">Customer Notes</p>
              <p className="text-[13px] text-amber-800">"{localOrder.notes}"</p>
            </div>
          )}

          {/* Metadata */}
          <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-2">
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Order Info</p>
            {[
              { label: 'Order Number', value: localOrder.orderNumber },
              { label: 'Placed',       value: formatDate(localOrder.createdAt) },
              { label: 'Last Updated', value: formatDate(localOrder.updatedAt) },
              { label: 'Order ID',     value: localOrder.id.slice(0, 8).toUpperCase() },
            ].map((row, i) => (
              <div key={i} className="flex justify-between items-center py-1 border-b border-gray-50 last:border-0">
                <span className="text-[12px] text-gray-400">{row.label}</span>
                <span className="text-[12px] font-semibold text-gray-700 font-mono">{row.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showStatusModal && (
        <StatusModal
          order={localOrder}
          onClose={() => setShowStatusModal(false)}
          onConfirm={handleConfirm}
        />
      )}
    </>
  );
}

// ── Status filter tabs ────────────────────────────────────────────────────────
const FILTER_TABS = [
  { key: 'all',       label: 'All'       },
  { key: 'pending_payment',       label: 'Pending'   },
  { key: 'awaiting_confirmation', label: 'Awaiting'  },
  { key: 'paid',      label: 'Paid'      },
  { key: 'processing',label: 'Processing'},
  { key: 'shipped',   label: 'Shipped'   },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
] as const;

// ── Stats bar ─────────────────────────────────────────────────────────────────
function StatsBar({ orders }: { orders: AdminOrder[] }) {
  const total     = orders.length;
  const pending   = orders.filter(o => o.status === 'pending_payment' || o.status === 'awaiting_confirmation').length;
  const active    = orders.filter(o => ['paid','processing','packed','shipped'].includes(o.status)).length;
  const revenue   = orders.filter(o => !['cancelled','refunded'].includes(o.status)).reduce((s, o) => s + o.total, 0);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {[
        { label: 'Total Orders',  value: total,              sub: 'all time',    color: 'text-foreground' },
        { label: 'Pending',       value: pending,            sub: 'need action', color: 'text-amber-600'  },
        { label: 'Active',        value: active,             sub: 'in progress', color: 'text-blue-600'   },
        { label: 'Revenue',       value: formatNGN(revenue), sub: 'excl. cancelled', color: 'text-green-600' },
      ].map((stat, i) => (
        <div key={i} className="bg-white rounded-2xl border border-gray-200 p-4">
          <p className={`text-[20px] font-black ${stat.color}`}>{stat.value}</p>
          <p className="text-[12px] font-semibold text-gray-700">{stat.label}</p>
          <p className="text-[10px] text-gray-400">{stat.sub}</p>
        </div>
      ))}
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function AdminOrdersPage() {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selected, setSelected] = useState<AdminOrder | null>(null);

  const deferredSearch = useDeferredValue(search);

  const { orders, loading, error, refresh, updateStatus } = useAdminOrders({
    status: filterStatus === 'all' ? undefined : filterStatus,
    q: deferredSearch || undefined,
  });

  const handleStatusUpdate = useCallback(async (orderId: string, status: OrderStatus, paymentRef?: string) => {
    return updateStatus(orderId, status, paymentRef);
  }, [updateStatus]);

  if (selected) {
    return (
      <OrderDetail
        order={selected}
        onBack={() => setSelected(null)}
        onStatusUpdate={handleStatusUpdate}
      />
    );
  }

  const pendingCount = orders.filter(o => o.status === 'pending_payment' || o.status === 'awaiting_confirmation').length;

  return (
    <>
      <title>Manage Orders — Admin</title>
      <AdminLayout title="Manage Orders" subtitle={pendingCount > 0 ? `${pendingCount} pending` : undefined}>
        <div className="max-w-4xl mx-auto px-4 py-4 space-y-4 md:px-6">

          {/* Stats */}
          {!loading && !error && <StatsBar orders={orders} />}

          {/* Search */}
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by order number, customer name or email…"
              className="pl-9 h-11 rounded-xl bg-white"
            />
          </div>

          {/* Status filter tabs */}
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
            {FILTER_TABS.map(tab => {
              const count = tab.key === 'all'
                ? orders.length
                : orders.filter(o => o.status === tab.key).length;
              const m = tab.key !== 'all' ? metaFor(tab.key) : null;
              void m; // used for future color hints
              return (
                <button
                  key={tab.key}
                  onClick={() => setFilterStatus(tab.key)}
                  className={`shrink-0 flex items-center gap-1.5 text-[12px] font-semibold px-3 py-1.5 rounded-full border transition-colors ${
                    filterStatus === tab.key
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                    filterStatus === tab.key ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'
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
              <p className="text-[13px] text-gray-500 mt-3">Loading orders…</p>
            </div>
          ) : error ? (
            <div className="py-12 text-center">
              <AlertCircle size={32} className="text-red-400 mx-auto mb-3" />
              <p className="text-[14px] font-bold text-gray-700">Failed to load orders</p>
              <p className="text-[12px] text-gray-500 mt-1">{error}</p>
              <button onClick={refresh} className="mt-4 text-[13px] text-primary font-semibold hover:underline">Try again</button>
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12">
              <Package size={36} className="text-gray-300 mx-auto mb-3" />
              <p className="text-[14px] font-bold text-gray-500">No orders found</p>
              {filterStatus !== 'all' && (
                <button onClick={() => setFilterStatus('all')} className="mt-2 text-[13px] text-primary font-semibold hover:underline">
                  Clear filter
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map(o => {
                const m = metaFor(o.status);
                const isPending = o.status === 'pending_payment' || o.status === 'awaiting_confirmation';
                return (
                  <div
                    key={o.id}
                    onClick={() => setSelected(o)}
                    className="bg-white rounded-2xl border border-gray-200 p-4 cursor-pointer hover:border-primary hover:shadow-md transition-all"
                  >
                    <div className="flex items-start gap-3">
                      {/* First product image */}
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-50 shrink-0">
                        {o.items[0]?.productImage
                          ? <img src={o.items[0].productImage} alt={o.items[0].productName} className="w-full h-full object-cover" />
                          : <div className="w-full h-full flex items-center justify-center"><Package size={18} className="text-gray-300" /></div>
                        }
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <div>
                            <p className="text-[13px] font-black font-mono">{o.orderNumber}</p>
                            <p className="text-[11px] text-gray-500">{o.customer?.name ?? 'Unknown'}</p>
                          </div>
                          <span className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full ${m.bg} ${m.color}`}>
                            {m.label}
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-black text-primary">{formatNGN(o.total)}</span>
                            <span className="text-[11px] text-gray-400">
                              {o.items.length} item{o.items.length !== 1 ? 's' : ''}
                            </span>
                            <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-md font-medium">
                              {PAYMENT_METHOD_LABELS[o.paymentMethod] ?? o.paymentMethod}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-gray-400">{timeAgo(o.createdAt)}</span>
                            <ChevronRight size={14} className="text-gray-300" />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Pending action hint */}
                    {isPending && (
                      <div className="mt-3 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2 flex items-center gap-2">
                        <Clock size={12} className="text-amber-500 shrink-0" />
                        <p className="text-[11px] text-amber-700 font-medium">
                          {o.status === 'awaiting_confirmation' ? 'Awaiting payment confirmation — tap to update' : 'Pending payment — tap to update status'}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </AdminLayout>
    </>
  );
}
