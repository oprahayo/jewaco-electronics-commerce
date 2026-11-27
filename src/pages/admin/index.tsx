import { useState, useEffect, useCallback } from 'react';
import { Link } from "react-router";
import { ShoppingBag, Bitcoin, Tag, Building2, TrendingUp, AlertCircle, Users, ChevronRight, RefreshCw, Clock } from 'lucide-react';
import AdminLayout from '@/components/jewaco/admin/AdminLayout';

// ── Types ──────────────────────────────────────────────────────────────────────
interface OverviewStats {
  orders: {
    total: number;
    today: number;
    month: number;
    pending: number;
    processing: number;
    delivered: number;
    cancelled: number;
  };
  revenue: {
    total: number;
    today: number;
    month: number;
  };
  customers: {
    total: number;
  };
  pending: {
    bankTransfers: number;
    crypto: number;
    offers: number;
  };
}

// ── Helpers ────────────────────────────────────────────────────────────────────
function fmt(n: number) {
  if (n >= 1_000_000_000) return `₦${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `₦${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `₦${(n / 1_000).toFixed(0)}K`;
  return `₦${n.toLocaleString()}`;
}
function fmtTime(d: Date) {
  return d.toLocaleTimeString('en-NG', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

// ── Skeleton card ──────────────────────────────────────────────────────────────
function SkeletonCard() {
  return <div className="bg-white rounded-2xl border border-gray-200 p-4 animate-pulse">
      <div className="w-10 h-10 rounded-xl bg-gray-100 mb-3" />
      <div className="h-7 w-20 bg-gray-100 rounded mb-1" />
      <div className="h-3 w-24 bg-gray-100 rounded" />
    </div>;
}

// ── Main component ─────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [spinning, setSpinning] = useState(false);
  const fetchStats = useCallback(async (manual = false) => {
    if (manual) setSpinning(true);
    try {
      const res = await fetch('/api/admin/stats/overview');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: OverviewStats = await res.json();
      setStats(data);
      setLastUpdated(new Date());
      setError('');
    } catch (e) {
      setError('Failed to load stats');
      console.error(e);
    } finally {
      setLoading(false);
      if (manual) setTimeout(() => setSpinning(false), 600);
    }
  }, []);

  // Initial load + auto-refresh every 30s
  useEffect(() => {
    fetchStats();
    const id = setInterval(() => fetchStats(), 30_000);
    return () => clearInterval(id);
  }, [fetchStats]);
  const p = stats?.pending;
  const o = stats?.orders;
  const r = stats?.revenue;
  const c = stats?.customers;
  const statCards = stats ? [{
    label: 'Total Orders',
    value: o!.total.toLocaleString(),
    sub: `${o!.today} today · ${o!.month} this month`,
    icon: ShoppingBag,
    color: 'bg-blue-50 text-blue-600'
  }, {
    label: 'Revenue (all time)',
    value: fmt(r!.total),
    sub: `${fmt(r!.today)} today · ${fmt(r!.month)} this month`,
    icon: TrendingUp,
    color: 'bg-green-50 text-green-600'
  }, {
    label: 'Pending Crypto',
    value: p!.crypto.toString(),
    sub: p!.crypto > 0 ? 'needs review' : 'all clear',
    icon: Bitcoin,
    color: 'bg-amber-50 text-amber-600'
  }, {
    label: 'Open Offers',
    value: p!.offers.toString(),
    sub: p!.offers > 0 ? 'awaiting review' : 'none pending',
    icon: Tag,
    color: 'bg-purple-50 text-purple-600'
  }] : null;
  const orderBreakdown = stats ? [{
    label: 'Pending payment',
    value: o!.pending,
    color: 'text-amber-600',
    bg: 'bg-amber-50'
  }, {
    label: 'Processing',
    value: o!.processing,
    color: 'text-blue-600',
    bg: 'bg-blue-50'
  }, {
    label: 'Delivered',
    value: o!.delivered,
    color: 'text-green-600',
    bg: 'bg-green-50'
  }, {
    label: 'Cancelled',
    value: o!.cancelled,
    color: 'text-red-500',
    bg: 'bg-red-50'
  }] : null;
  return <>
      <title>Admin Dashboard — Jewaco</title>
      <AdminLayout title="Dashboard" subtitle="Real-time overview">
        <div className="p-4 md:p-6 space-y-6">

          {/* Last updated bar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
              <Clock size={12} />
              {lastUpdated ? <span>Updated {fmtTime(lastUpdated)} · auto-refreshes every 30s</span> : <span>Loading…</span>}
            </div>
            <button onClick={() => fetchStats(true)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-muted-foreground transition-colors" title="Refresh now">
              <RefreshCw size={14} className={spinning ? 'animate-spin' : ''} />
            </button>
          </div>

          {/* Error banner */}
          {error && <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-[13px] text-red-600">
              <AlertCircle size={15} />
              {error}
            </div>}

          {/* Stat cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {loading || !statCards ? Array.from({
            length: 4
          }).map((_, i) => <SkeletonCard key={i} />) : statCards.map(stat => <div key={stat.label} className="bg-white rounded-2xl border border-gray-200 p-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${stat.color}`}>
                    <stat.icon size={20} />
                  </div>
                  <p className="text-[22px] font-black text-foreground leading-none mb-1">{stat.value}</p>
                  <p className="text-[12px] text-muted-foreground">{stat.label}</p>
                  <p className="text-[11px] text-muted-foreground/70 mt-1">{stat.sub}</p>
                </div>)}
          </div>

          <div className="grid lg:grid-cols-3 gap-6">

            {/* Left: order breakdown + customers */}
            <div className="lg:col-span-2 space-y-4">

              {/* Order status breakdown */}
              <div className="bg-white rounded-2xl border border-gray-200 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-[15px] font-bold">Order Status Breakdown</h2>
                  <Link to="/admin/orders" className="text-[12px] text-primary font-semibold hover:underline">
                    View all →
                  </Link>
                </div>
                {loading || !orderBreakdown ? <div className="grid grid-cols-2 gap-3">
                    {Array.from({
                  length: 4
                }).map((_, i) => <div key={i} className="h-16 rounded-xl bg-gray-100 animate-pulse" />)}
                  </div> : <div className="grid grid-cols-2 gap-3">
                    {orderBreakdown.map(s => <div key={s.label} className={`rounded-xl px-4 py-3 ${s.bg}`}>
                        <p className={`text-[24px] font-black ${s.color}`}>{s.value.toLocaleString()}</p>
                        <p className="text-[12px] text-muted-foreground">{s.label}</p>
                      </div>)}
                  </div>}
              </div>

              {/* Customers + revenue summary */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-2xl border border-gray-200 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-cyan-50 flex items-center justify-center">
                      <Users size={16} className="text-cyan-600" />
                    </div>
                    <h3 className="text-[14px] font-bold">Customers</h3>
                  </div>
                  {loading || !c ? <div className="h-8 w-16 bg-gray-100 rounded animate-pulse" /> : <>
                      <p className="text-[28px] font-black text-foreground leading-none">{c.total.toLocaleString()}</p>
                      <p className="text-[12px] text-muted-foreground mt-1">registered users</p>
                    </>}
                  <Link to="/admin/customers" className="mt-3 flex items-center gap-1 text-[12px] text-primary font-semibold hover:underline">
                    Manage <ChevronRight size={12} />
                  </Link>
                </div>

                <div className="bg-white rounded-2xl border border-gray-200 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center">
                      <TrendingUp size={16} className="text-green-600" />
                    </div>
                    <h3 className="text-[14px] font-bold">Revenue</h3>
                  </div>
                  {loading || !r ? <div className="h-8 w-20 bg-gray-100 rounded animate-pulse" /> : <>
                      <p className="text-[22px] font-black text-foreground leading-none">{fmt(r.month)}</p>
                      <p className="text-[12px] text-muted-foreground mt-1">this month</p>
                      <p className="text-[11px] text-muted-foreground/70 mt-0.5">{fmt(r.total)} all time</p>
                    </>}
                  <Link to="/admin/orders" className="mt-3 flex items-center gap-1 text-[12px] text-primary font-semibold hover:underline">
                    View orders <ChevronRight size={12} />
                  </Link>
                </div>
              </div>
            </div>

            {/* Right: action queues */}
            <div className="space-y-4">

              {/* Crypto queue */}
              <div className="bg-white rounded-2xl border border-gray-200 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-[14px] font-bold">Crypto Queue</h3>
                  {loading || !p ? <div className="h-5 w-16 bg-gray-100 rounded-full animate-pulse" /> : <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${p.crypto > 0 ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-500'}`}>
                      {p.crypto} pending
                    </span>}
                </div>
                <p className="text-[12px] text-muted-foreground mb-3">Manual confirmation required for crypto payments</p>
                <Link to="/admin/crypto" className="flex items-center justify-between bg-amber-50 rounded-xl px-3 py-2.5">
                  <span className="text-[13px] font-semibold text-amber-700">Review Submissions</span>
                  <ChevronRight size={14} className="text-amber-500" />
                </Link>
              </div>

              {/* Bank transfers queue */}
              <div className="bg-white rounded-2xl border border-gray-200 p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-green-100 flex items-center justify-center">
                      <Building2 size={14} className="text-green-600" />
                    </div>
                    <h3 className="text-[14px] font-bold">Bank Transfers</h3>
                  </div>
                  {loading || !p ? <div className="h-5 w-16 bg-gray-100 rounded-full animate-pulse" /> : <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${p.bankTransfers > 0 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {p.bankTransfers} pending
                    </span>}
                </div>
                <p className="text-[12px] text-muted-foreground mb-3">Review customer bank transfer receipts and confirm payments</p>
                <Link to="/admin/bank-transfers" className="flex items-center justify-between bg-green-50 rounded-xl px-3 py-2.5">
                  <span className="text-[13px] font-semibold text-green-700">Review Proofs</span>
                  <ChevronRight size={14} className="text-green-500" />
                </Link>
              </div>

              {/* Offers queue */}
              <div className="bg-white rounded-2xl border border-gray-200 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-[14px] font-bold">Offer Negotiations</h3>
                  {loading || !p ? <div className="h-5 w-16 bg-gray-100 rounded-full animate-pulse" /> : <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${p.offers > 0 ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-500'}`}>
                      {p.offers} open
                    </span>}
                </div>
                <p className="text-[12px] text-muted-foreground mb-3">Customer offers awaiting review</p>
                <Link to="/admin/offers" className="flex items-center justify-between bg-purple-50 rounded-xl px-3 py-2.5">
                  <span className="text-[13px] font-semibold text-purple-700">Review Offers</span>
                  <ChevronRight size={14} className="text-purple-500" />
                </Link>
              </div>

              {/* CMS quick links */}
              <div className="bg-white rounded-2xl border border-gray-200 p-4">
                <h3 className="text-[14px] font-bold mb-3">Quick Links</h3>
                <div className="space-y-2">
                  {[{
                  label: 'Manage Products',
                  href: '/admin/products'
                }, {
                  label: 'WhatsApp Number',
                  href: '/admin/settings'
                }, {
                  label: 'Crypto Wallets',
                  href: '/admin/settings'
                }, {
                  label: 'Bank Account Details',
                  href: '/admin/settings'
                }, {
                  label: 'View Customers',
                  href: '/admin/customers'
                }].map(link => <Link key={link.label} to={link.href} className="flex items-center justify-between py-2 text-[13px] text-foreground hover:text-primary transition-colors">
                      {link.label}
                      <ChevronRight size={13} className="text-muted-foreground" />
                    </Link>)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </AdminLayout>
    </>;
}
