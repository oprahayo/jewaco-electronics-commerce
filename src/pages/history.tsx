import { useState } from 'react';
import { Link, useNavigate } from "react-router";
import { ArrowLeft, Package, Clock, CheckCircle, XCircle, Truck, CreditCard, MapPin, ShoppingBag, Building2, Bitcoin, Receipt, Calendar } from 'lucide-react';
import BottomNav from '@/components/jewaco/BottomNav';
import AlertTicker from '@/components/jewaco/AlertTicker';
import StatusBadge from '@/components/jewaco/StatusBadge';
import EmptyState from '@/components/jewaco/EmptyState';
import { useOrders, type Order } from '@/hooks/useOrders';
import { DEMO_SETTINGS, formatNGN } from '@/lib/store';

// ── Constants ─────────────────────────────────────────────────────────────────
const STATUS_TABS = [{
  key: 'all',
  label: 'All',
  icon: <Package size={13} />,
  statuses: []
}, {
  key: 'in_progress',
  label: 'In Progress',
  icon: <Clock size={13} />,
  statuses: ['pending_payment', 'awaiting_confirmation', 'paid', 'processing', 'packed', 'shipped']
}, {
  key: 'completed',
  label: 'Completed',
  icon: <CheckCircle size={13} />,
  statuses: ['delivered', 'refunded']
}, {
  key: 'cancelled',
  label: 'Cancelled',
  icon: <XCircle size={13} />,
  statuses: ['cancelled']
}];
const PROGRESS_STEPS = [{
  key: 'pending_payment',
  label: 'Order Placed',
  short: 'Placed'
}, {
  key: 'awaiting_confirmation',
  label: 'Awaiting Confirmation',
  short: 'Confirming'
}, {
  key: 'paid',
  label: 'Payment Confirmed',
  short: 'Paid'
}, {
  key: 'processing',
  label: 'Processing',
  short: 'Processing'
}, {
  key: 'packed',
  label: 'Packed',
  short: 'Packed'
}, {
  key: 'shipped',
  label: 'Shipped',
  short: 'Shipped'
}, {
  key: 'delivered',
  label: 'Delivered',
  short: 'Delivered'
}];
function progressPct(status: string): number {
  const idx = PROGRESS_STEPS.findIndex(s => s.key === status);
  if (idx < 0) return 0;
  return Math.round((idx + 1) / PROGRESS_STEPS.length * 100);
}
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}
function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}
function paymentIcon(method: string) {
  if (method.includes('bank')) return <Building2 size={13} />;
  if (method.includes('crypto')) return <Bitcoin size={13} />;
  return <CreditCard size={13} />;
}

// ── Order list row ────────────────────────────────────────────────────────────
function OrderRow({
  order,
  selected,
  onClick
}: {
  order: Order;
  selected: boolean;
  onClick: () => void;
}) {
  const firstItem = order.items[0];
  const pct = progressPct(order.status);
  const isActive = ['pending_payment', 'awaiting_confirmation', 'paid', 'processing', 'packed', 'shipped'].includes(order.status);
  return <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors border-b border-gray-100 last:border-0 ${selected ? 'bg-blue-50 border-l-2 border-l-primary' : 'hover:bg-gray-50'}`}>
      {/* Thumbnail */}
      <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 shrink-0">
        {firstItem?.productImage ? <img src={firstItem.productImage} alt={firstItem.productName} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center">
            <Package size={18} className="text-gray-400" />
          </div>}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <p className="text-[13px] font-bold text-foreground truncate">
            {firstItem?.productName ?? 'Order'}
            {order.items.length > 1 && <span className="text-muted-foreground font-normal text-[11px]"> +{order.items.length - 1}</span>}
          </p>
          <StatusBadge status={order.status} />
        </div>
        <p className="text-[11px] text-muted-foreground font-mono">{order.orderNumber}</p>
        <div className="flex items-center justify-between mt-1">
          <span className="text-[13px] font-black text-foreground">{formatNGN(order.total)}</span>
          <span className="text-[10px] text-muted-foreground">{formatDate(order.createdAt)}</span>
        </div>
        {/* Mini progress bar for active orders */}
        {isActive && pct > 0 && <div className="mt-1.5 h-1 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full" style={{
          width: `${pct}%`
        }} />
          </div>}
      </div>
    </button>;
}

// ── Order detail panel ────────────────────────────────────────────────────────
function OrderDetail({
  order,
  onBack,
  inline = false
}: {
  order: Order;
  onBack: () => void;
  inline?: boolean;
}) {
  const navigate = useNavigate();
  const pct = progressPct(order.status);
  const currentStepIdx = PROGRESS_STEPS.findIndex(s => s.key === order.status);
  const isActive = ['pending_payment', 'awaiting_confirmation', 'paid', 'processing', 'packed', 'shipped'].includes(order.status);
  const content = <div className="space-y-4">

      {/* Header card */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <p className="text-[11px] text-muted-foreground font-mono mb-1">{order.orderNumber}</p>
            <p className="text-[22px] font-black text-foreground">{formatNGN(order.total)}</p>
            <p className="text-[12px] text-muted-foreground mt-0.5">{formatDateTime(order.createdAt)}</p>
          </div>
          <StatusBadge status={order.status} size="md" />
        </div>

        {/* Payment + delivery row */}
        <div className="flex items-center gap-4 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
            {paymentIcon(order.paymentMethod)}
            <span className="capitalize">{order.paymentMethod.replace(/_/g, ' ')}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
            <Truck size={13} />
            <span>{order.deliveryFee > 0 ? formatNGN(order.deliveryFee) : 'Free delivery'}</span>
          </div>
        </div>
      </div>

      {/* Progress tracker — only for active orders */}
      {isActive && pct > 0 && <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[13px] font-bold">Order Progress</h3>
            <span className="text-[12px] font-bold text-primary">{pct}%</span>
          </div>

          {/* Progress bar */}
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-4">
            <div className="h-full bg-primary rounded-full transition-all duration-500" style={{
          width: `${pct}%`
        }} />
          </div>

          {/* Step list */}
          <div className="space-y-2.5">
            {PROGRESS_STEPS.map((step, i) => {
          const done = i <= currentStepIdx;
          const current = i === currentStepIdx;
          return <div key={step.key} className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors ${done ? 'bg-primary' : 'bg-gray-100'}`}>
                    {done && <CheckCircle size={12} className="text-white" />}
                  </div>
                  <span className={`text-[12px] transition-colors ${current ? 'font-bold text-primary' : done ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                    {step.label}
                    {current && <span className="ml-2 text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full font-semibold">Current</span>}
                  </span>
                </div>;
        })}
          </div>
        </div>}

      {/* Order items */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
          <ShoppingBag size={14} className="text-muted-foreground" />
          <h3 className="text-[13px] font-bold">
            {order.items.length} {order.items.length === 1 ? 'Item' : 'Items'}
          </h3>
        </div>
        <div className="divide-y divide-gray-100">
          {order.items.map(item => <div key={item.id} className="flex items-center gap-3 px-4 py-3">
              <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                {item.productImage ? <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center">
                    <Package size={14} className="text-gray-400" />
                  </div>}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-foreground line-clamp-1">{item.productName}</p>
                <p className="text-[11px] text-muted-foreground">Qty: {item.quantity} × {formatNGN(item.unitPrice)}</p>
              </div>
              <span className="text-[13px] font-bold text-foreground shrink-0">{formatNGN(item.lineTotal)}</span>
            </div>)}
        </div>

        {/* Order totals */}
        <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 space-y-1.5">
          <div className="flex justify-between text-[12px] text-muted-foreground">
            <span>Subtotal</span>
            <span>{formatNGN(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-[12px] text-muted-foreground">
            <span>Delivery</span>
            <span>{order.deliveryFee > 0 ? formatNGN(order.deliveryFee) : 'Free'}</span>
          </div>
          <div className="flex justify-between text-[14px] font-black text-foreground pt-1 border-t border-gray-200">
            <span>Total</span>
            <span className="text-primary">{formatNGN(order.total)}</span>
          </div>
        </div>
      </div>

      {/* Delivery address */}
      {order.address && <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
            <MapPin size={14} className="text-muted-foreground" />
            <h3 className="text-[13px] font-bold">Delivery Address</h3>
          </div>
          <div className="px-4 py-4">
            <p className="text-[13px] font-semibold text-foreground">{order.address.fullName}</p>
            <p className="text-[12px] text-muted-foreground mt-0.5">{order.address.phone}</p>
            <p className="text-[12px] text-muted-foreground mt-1">
              {order.address.street}, {order.address.city}, {order.address.state}
            </p>
          </div>
        </div>}

      {/* Payment reference */}
      {order.paymentRef && <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
            <Receipt size={14} className="text-muted-foreground" />
            <h3 className="text-[13px] font-bold">Payment Reference</h3>
          </div>
          <div className="px-4 py-3">
            <p className="text-[12px] font-mono text-foreground break-all">{order.paymentRef}</p>
          </div>
        </div>}

      {/* Notes */}
      {order.notes && <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
          <p className="text-[11px] font-semibold text-amber-700 mb-1">Order Note</p>
          <p className="text-[12px] text-amber-800">{order.notes}</p>
        </div>}

      {/* Timestamps */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
          <Calendar size={14} className="text-muted-foreground" />
          <h3 className="text-[13px] font-bold">Timeline</h3>
        </div>
        <div className="px-4 py-3 space-y-2">
          <div className="flex justify-between text-[12px]">
            <span className="text-muted-foreground">Placed</span>
            <span className="font-medium">{formatDateTime(order.createdAt)}</span>
          </div>
          <div className="flex justify-between text-[12px]">
            <span className="text-muted-foreground">Last updated</span>
            <span className="font-medium">{formatDateTime(order.updatedAt)}</span>
          </div>
        </div>
      </div>

      {/* CTA */}
      <button onClick={() => navigate('/')} className="w-full h-11 bg-primary text-white text-[13px] font-bold rounded-xl hover:bg-blue-700 transition-colors">
        Continue Shopping
      </button>

    </div>;
  if (inline) {
    return <div className="overflow-y-auto h-full px-5 py-5">{content}</div>;
  }

  // Mobile full-screen
  return <>
      <title>{order.orderNumber} — Jewaco</title>
      <div className="app-shell pb-safe">
        <div className="sticky top-0 z-30 bg-white border-b border-border flex items-center px-4 h-14">
          <button onClick={onBack} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted mr-2">
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1 min-w-0">
            <p className="text-[14px] font-bold truncate">{order.orderNumber}</p>
            <p className="text-[11px] text-muted-foreground">{formatNGN(order.total)}</p>
          </div>
          <StatusBadge status={order.status} />
        </div>
        <div className="overflow-y-auto px-4 py-4 space-y-4">{content}</div>
        <BottomNav />
      </div>
    </>;
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function HistoryPage() {
  const [activeTab, setActiveTab] = useState('all');
  const [selected, setSelected] = useState<Order | null>(null);
  const {
    orders,
    loading
  } = useOrders();
  const tab = STATUS_TABS.find(t => t.key === activeTab)!;
  const filtered = tab.statuses.length === 0 ? orders : orders.filter(o => tab.statuses.includes(o.status));

  // Sidebar stats
  const totalSpent = orders.filter(o => ['paid', 'processing', 'packed', 'shipped', 'delivered'].includes(o.status)).reduce((s, o) => s + o.total, 0);
  const inProgress = orders.filter(o => STATUS_TABS[1].statuses.includes(o.status)).length;
  const completed = orders.filter(o => STATUS_TABS[2].statuses.includes(o.status)).length;

  // ── Toolbar (search + tabs) ──────────────────────────────────────────────
  const toolbar = <>
      {/* Tab bar */}
      <div className="bg-white border-b border-gray-200 px-3 overflow-x-auto">
        <div className="flex gap-1 py-2 min-w-max">
          {STATUS_TABS.map(t => {
          const count = t.statuses.length === 0 ? orders.length : orders.filter(o => t.statuses.includes(o.status)).length;
          return <button key={t.key} onClick={() => setActiveTab(t.key)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold whitespace-nowrap transition-colors ${activeTab === t.key ? 'bg-primary text-white' : 'text-muted-foreground hover:bg-gray-100'}`}>
                {t.icon}
                {t.label}
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${activeTab === t.key ? 'bg-white/20 text-white' : 'bg-gray-100 text-muted-foreground'}`}>
                  {count}
                </span>
              </button>;
        })}
        </div>
      </div>
    </>;

  // ── Order list column ────────────────────────────────────────────────────
  const listColumn = <div className="flex flex-col flex-1 min-h-0 overflow-y-auto">
      {loading && <div className="bg-white">
          {Array.from({
        length: 6
      }).map((_, i) => <div key={i} className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-100">
              <div className="w-12 h-12 rounded-xl bg-gray-100 animate-pulse shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-gray-100 rounded animate-pulse w-2/3" />
                <div className="h-2.5 bg-gray-100 rounded animate-pulse w-1/3" />
                <div className="h-2 bg-gray-100 rounded animate-pulse w-full" />
              </div>
            </div>)}
        </div>}

      {!loading && filtered.length === 0 && <div className="flex flex-col items-center justify-center py-20 text-center px-4">
          <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mb-4">
            <Package size={28} className="text-blue-400" />
          </div>
          <p className="text-[15px] font-bold">No {tab.label.toLowerCase()} orders</p>
          {activeTab === 'all' && <Link to="/" className="mt-4 text-[13px] text-primary font-semibold">Start Shopping</Link>}
        </div>}

      {!loading && filtered.length > 0 && <div className="bg-white">
          {filtered.map(order => <OrderRow key={order.id} order={order} selected={selected?.id === order.id} onClick={() => setSelected(order)} />)}
        </div>}
    </div>;

  // ── Mobile: full-screen detail ───────────────────────────────────────────
  if (selected) {
    return <div className="md:hidden">
        <OrderDetail order={selected} onBack={() => setSelected(null)} />
      </div>;
  }
  return <>
      <title>Order History — Jewaco Electronics</title>
      <div className="app-shell pb-safe">

        {/* Header */}
        <header className="bg-white border-b border-gray-200 h-14 flex items-center justify-between px-4 sticky top-0 z-30 md:h-16 md:px-8">
          <div className="flex items-center gap-3">
            <Link to="/account" className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100">
              <ArrowLeft size={20} />
            </Link>
            <h1 className="text-[16px] font-bold">Order History</h1>
            {!loading && <span className="text-[12px] text-muted-foreground bg-gray-100 px-2 py-0.5 rounded-full font-medium">
                {orders.length}
              </span>}
          </div>
        </header>

        {/* Empty state (no orders at all) */}
        {!loading && orders.length === 0 && <div className="px-4 py-8 md:px-8">
            <EmptyState icon={<Package size={36} className="text-gray-300" />} title="No orders yet" description="Your orders will appear here once you make a purchase" action={{
          label: 'Start Shopping',
          href: '/'
        }} />
          </div>}

        {/* ── MOBILE list (hidden on desktop) ── */}
        {(loading || orders.length > 0) && <div className="md:hidden flex flex-col flex-1">
            {toolbar}
            {listColumn}
            <AlertTicker messages={DEMO_SETTINGS.alertTickerMessages} />
            <BottomNav />
          </div>}

        {/* ── DESKTOP two-column ── */}
        {(loading || orders.length > 0) && <div className="hidden md:flex flex-1 overflow-hidden" style={{
        height: 'calc(100dvh - 64px)'
      }}>

            {/* Left: list */}
            <div className="w-[400px] xl:w-[440px] shrink-0 flex flex-col border-r border-gray-200 bg-white overflow-hidden">
              {toolbar}
              {listColumn}
            </div>

            {/* Right: detail or stats */}
            <div className="flex-1 bg-gray-50 overflow-hidden">
              {selected ? <OrderDetail order={selected} onBack={() => setSelected(null)} inline /> : <div className="h-full overflow-y-auto px-6 py-6">
                  {/* Stats cards */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    {[{
                label: 'Total Orders',
                value: orders.length,
                color: 'text-foreground',
                bg: 'bg-white'
              }, {
                label: 'In Progress',
                value: inProgress,
                color: 'text-blue-600',
                bg: 'bg-blue-50'
              }, {
                label: 'Completed',
                value: completed,
                color: 'text-green-600',
                bg: 'bg-green-50'
              }, {
                label: 'Total Spent',
                value: formatNGN(totalSpent),
                color: 'text-primary',
                bg: 'bg-white'
              }].map(s => <div key={s.label} className={`${s.bg} rounded-2xl border border-gray-200 p-4 text-center`}>
                        <p className={`text-[22px] font-black ${s.color}`}>{s.value}</p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">{s.label}</p>
                      </div>)}
                  </div>

                  {/* Placeholder */}
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center mb-4">
                      <ShoppingBag size={36} className="text-blue-400" />
                    </div>
                    <p className="text-[15px] font-bold text-foreground">Select an order</p>
                    <p className="text-[13px] text-muted-foreground mt-1 max-w-xs">
                      Click any order on the left to see full details, progress tracking, and items.
                    </p>
                  </div>
                </div>}
            </div>

          </div>}

      </div>
    </>;
}
