import { useState } from 'react';
import { Link } from "react-router";
import { ArrowLeft, Search, RefreshCw, AlertCircle, Users, ChevronRight, CheckCircle, XCircle, ShoppingBag, Shield, ChevronLeft, X, Loader2 } from 'lucide-react';
import AdminLayout from '@/components/jewaco/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAdminCustomers, CUSTOMER_ROLES, ROLE_META, type AdminCustomer } from '@/hooks/useAdminCustomers';
import { formatNGN } from '@/lib/store';

// ── Helpers ───────────────────────────────────────────────────────────────────
function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

// ── Avatar ────────────────────────────────────────────────────────────────────
function Avatar({
  name,
  image,
  size = 36
}: {
  name: string;
  image: string | null;
  size?: number;
}) {
  const initials = name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const colors = ['bg-blue-500', 'bg-purple-500', 'bg-green-500', 'bg-amber-500', 'bg-rose-500', 'bg-cyan-500'];
  const color = colors[name.charCodeAt(0) % colors.length];
  if (image) {
    return <img src={image} alt={name} className="rounded-full object-cover shrink-0" style={{
      width: size,
      height: size
    }} />;
  }
  return <div className={`${color} rounded-full flex items-center justify-center shrink-0 text-white font-bold`} style={{
    width: size,
    height: size,
    fontSize: size * 0.35
  }}>
      {initials}
    </div>;
}

// ── Role badge ────────────────────────────────────────────────────────────────
function RoleBadge({
  role
}: {
  role: string;
}) {
  const meta = ROLE_META[role] ?? ROLE_META['customer'];
  return <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${meta.bg} ${meta.color}`}>
      {meta.label}
    </span>;
}

// ── Role change modal ─────────────────────────────────────────────────────────
function RoleModal({
  customer,
  onClose,
  onConfirm
}: {
  customer: AdminCustomer;
  onClose: () => void;
  onConfirm: (role: string) => Promise<void>;
}) {
  const [selected, setSelected] = useState(customer.role);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const handleConfirm = async () => {
    if (selected === customer.role) {
      onClose();
      return;
    }
    setLoading(true);
    setError('');
    try {
      await onConfirm(selected);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update role');
    } finally {
      setLoading(false);
    }
  };
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="text-[15px] font-bold">Change Role</h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100">
            <X size={16} />
          </button>
        </div>

        <div className="px-5 py-4 space-y-3">
          <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
            <Avatar name={customer.name} image={customer.image} size={40} />
            <div>
              <p className="text-[14px] font-bold">{customer.name}</p>
              <p className="text-[12px] text-muted-foreground">{customer.email}</p>
            </div>
          </div>

          <p className="text-[12px] text-muted-foreground">Select the new role for this user:</p>

          <div className="space-y-2">
            {CUSTOMER_ROLES.map(role => {
            const meta = ROLE_META[role];
            return <button key={role} onClick={() => setSelected(role)} className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border-2 transition-all text-left ${selected === role ? 'border-primary bg-orange-50' : 'border-gray-100 hover:border-gray-200'}`}>
                  <div className="flex items-center gap-2">
                    <span className={`text-[12px] font-bold px-2 py-0.5 rounded-full ${meta.bg} ${meta.color}`}>
                      {meta.label}
                    </span>
                    {role === customer.role && <span className="text-[11px] text-muted-foreground">(current)</span>}
                  </div>
                  {selected === role && <CheckCircle size={16} className="text-primary" />}
                </button>;
          })}
          </div>

          {error && <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              <AlertCircle size={14} className="text-red-500 shrink-0" />
              <p className="text-[12px] text-red-600">{error}</p>
            </div>}
        </div>

        <div className="px-5 pb-5 flex gap-2">
          <Button variant="outline" onClick={onClose} className="flex-1 h-10 rounded-xl text-[13px]">
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={loading || selected === customer.role} className="flex-1 h-10 rounded-xl text-[13px] font-bold bg-primary hover:bg-orange-600 disabled:opacity-50">
            {loading && <Loader2 size={14} className="animate-spin mr-1" />}
            {loading ? 'Saving…' : 'Confirm'}
          </Button>
        </div>
      </div>
    </div>;
}

// ── Customer detail panel ─────────────────────────────────────────────────────
function CustomerDetail({
  customer,
  onBack,
  onRoleChange,
  onVerifyEmail,
  inline = false
}: {
  customer: AdminCustomer;
  onBack: () => void;
  onRoleChange: (id: string, role: string) => Promise<{
    success: boolean;
    error?: string;
  }>;
  onVerifyEmail: (id: string, verified: boolean) => Promise<{
    success: boolean;
    error?: string;
  }>;
  inline?: boolean;
}) {
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [local, setLocal] = useState(customer);
  const [verifyLoading, setVerifyLoading] = useState(false);

  // Sync when parent passes a new customer (desktop inline panel)
  if (customer.id !== local.id) {
    setLocal(customer);
  }
  const handleRoleConfirm = async (role: string) => {
    const result = await onRoleChange(local.id, role);
    if (!result.success) throw new Error(result.error ?? 'Failed');
    setLocal(prev => ({
      ...prev,
      role
    }));
  };
  const handleVerify = async () => {
    setVerifyLoading(true);
    const result = await onVerifyEmail(local.id, !local.emailVerified);
    if (result.success) setLocal(prev => ({
      ...prev,
      emailVerified: !prev.emailVerified
    }));
    setVerifyLoading(false);
  };
  const roleMeta = ROLE_META[local.role] ?? ROLE_META['customer'];
  const content = <div className="space-y-4">
      {/* Profile card */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <div className="flex items-center gap-4">
          <Avatar name={local.name} image={local.image} size={64} />
          <div className="flex-1 min-w-0">
            <p className="text-[17px] font-black truncate">{local.name}</p>
            <p className="text-[13px] text-muted-foreground truncate">{local.email}</p>
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <RoleBadge role={local.role} />
              {local.emailVerified ? <span className="flex items-center gap-1 text-[11px] text-green-600 font-medium"><CheckCircle size={11} /> Verified</span> : <span className="flex items-center gap-1 text-[11px] text-amber-600 font-medium"><XCircle size={11} /> Unverified</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[{
        label: 'Orders',
        value: String(local.orderCount)
      }, {
        label: 'Total Spent',
        value: formatNGN(local.totalSpent)
      }, {
        label: 'Last Order',
        value: local.lastOrderAt ? timeAgo(local.lastOrderAt) : 'Never'
      }].map(stat => <div key={stat.label} className="bg-white rounded-2xl border border-gray-200 p-3 text-center">
            <p className="text-[11px] text-muted-foreground mb-1">{stat.label}</p>
            <p className="text-[13px] font-black text-foreground leading-tight">{stat.value}</p>
          </div>)}
      </div>

      {/* Account info */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
          <p className="text-[13px] font-bold">Account Details</p>
        </div>
        {[{
        label: 'User ID',
        value: local.id,
        mono: true
      }, {
        label: 'Email',
        value: local.email,
        mono: false
      }, {
        label: 'Joined',
        value: formatDate(local.createdAt),
        mono: false
      }, {
        label: 'Last Updated',
        value: timeAgo(local.updatedAt),
        mono: false
      }].map(row => <div key={row.label} className="flex items-center justify-between px-4 py-3 border-b border-gray-100 last:border-0">
            <span className="text-[12px] text-muted-foreground shrink-0">{row.label}</span>
            <span className={`text-[12px] font-semibold text-foreground truncate max-w-[55%] text-right ${row.mono ? 'font-mono text-[11px]' : ''}`}>
              {row.value}
            </span>
          </div>)}
      </div>

      {/* Admin actions */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
          <p className="text-[13px] font-bold">Admin Actions</p>
        </div>

        {/* Change role */}
        <button onClick={() => setShowRoleModal(true)} className="w-full flex items-center justify-between px-4 py-3.5 border-b border-gray-100 hover:bg-gray-50 transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
              <Shield size={15} className="text-purple-600" />
            </div>
            <div className="text-left">
              <p className="text-[13px] font-semibold">Change Role</p>
              <p className="text-[11px] text-muted-foreground">
                Current: <span className={`font-bold ${roleMeta.color}`}>{roleMeta.label}</span>
              </p>
            </div>
          </div>
          <ChevronRight size={16} className="text-muted-foreground" />
        </button>

        {/* Verify / unverify email */}
        <button onClick={handleVerify} disabled={verifyLoading} className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-gray-50 transition-colors disabled:opacity-60">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${local.emailVerified ? 'bg-red-100' : 'bg-green-100'}`}>
              {verifyLoading ? <Loader2 size={15} className="animate-spin text-gray-500" /> : local.emailVerified ? <XCircle size={15} className="text-red-500" /> : <CheckCircle size={15} className="text-green-600" />}
            </div>
            <div className="text-left">
              <p className="text-[13px] font-semibold">
                {local.emailVerified ? 'Mark Email Unverified' : 'Mark Email Verified'}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {local.emailVerified ? 'Remove verification badge' : 'Force-verify without email link'}
              </p>
            </div>
          </div>
          <ChevronRight size={16} className="text-muted-foreground" />
        </button>
      </div>

      {/* View orders link */}
      {local.orderCount > 0 && <Link to={`/admin/orders?q=${encodeURIComponent(local.email)}`} className="flex items-center justify-between bg-white rounded-2xl border border-gray-200 px-4 py-3.5 hover:border-primary transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
              <ShoppingBag size={15} className="text-blue-600" />
            </div>
            <div>
              <p className="text-[13px] font-semibold">View Orders</p>
              <p className="text-[11px] text-muted-foreground">
                {local.orderCount} order{local.orderCount !== 1 ? 's' : ''} · {formatNGN(local.totalSpent)} total
              </p>
            </div>
          </div>
          <ChevronRight size={16} className="text-muted-foreground" />
        </Link>}
    </div>;

  // ── Inline (desktop right panel) ──────────────────────────────────────────
  if (inline) {
    return <>
        <div className="overflow-y-auto h-full px-5 py-5">{content}</div>
        {showRoleModal && <RoleModal customer={local} onClose={() => setShowRoleModal(false)} onConfirm={handleRoleConfirm} />}
      </>;
  }

  // ── Full-screen (mobile) ───────────────────────────────────────────────────
  return <>
      <title>{local.name} — Admin Customers</title>
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 flex items-center px-4 h-14 sticky top-0 z-30">
          <button onClick={onBack} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 mr-2 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-[15px] font-bold flex-1 truncate">{local.name}</h1>
          <RoleBadge role={local.role} />
        </div>
        <div className="max-w-2xl mx-auto px-4 py-5 space-y-4">
          {content}
        </div>
      </div>
      {showRoleModal && <RoleModal customer={local} onClose={() => setShowRoleModal(false)} onConfirm={handleRoleConfirm} />}
    </>;
}

// ── Customer row (list) ───────────────────────────────────────────────────────
function CustomerRow({
  customer,
  selected,
  onClick
}: {
  customer: AdminCustomer;
  selected: boolean;
  onClick: () => void;
}) {
  return <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3.5 transition-colors border-b border-gray-100 last:border-0 text-left ${selected ? 'bg-orange-50 border-l-2 border-l-primary' : 'hover:bg-gray-50'}`}>
      <Avatar name={customer.name} image={customer.image} size={40} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-[14px] font-bold text-foreground truncate">{customer.name}</p>
          <RoleBadge role={customer.role} />
          {customer.emailVerified ? <CheckCircle size={12} className="text-green-500 shrink-0" /> : <XCircle size={12} className="text-amber-400 shrink-0" />}
        </div>
        <p className="text-[12px] text-muted-foreground truncate">{customer.email}</p>
        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
          <span className="text-[11px] text-muted-foreground">{customer.orderCount} orders</span>
          <span className="text-[11px] text-muted-foreground">·</span>
          <span className="text-[11px] text-muted-foreground">{formatNGN(customer.totalSpent)}</span>
          <span className="text-[11px] text-muted-foreground">·</span>
          <span className="text-[11px] text-muted-foreground">Joined {timeAgo(customer.createdAt)}</span>
        </div>
      </div>
      <ChevronRight size={16} className="text-muted-foreground shrink-0" />
    </button>;
}

// ── Main page ─────────────────────────────────────────────────────────────────
const LIMIT = 30;
const ROLE_TABS = [{
  value: '',
  label: 'All'
}, {
  value: 'customer',
  label: 'Customers'
}, {
  value: 'store_keeper',
  label: 'Store Keepers'
}, {
  value: 'manager',
  label: 'Managers'
}, {
  value: 'super_admin',
  label: 'Super Admins'
}];
export default function AdminCustomers() {
  const {
    customers,
    total,
    loading,
    error,
    page,
    setPage,
    search,
    setSearch,
    roleFilter,
    setRoleFilter,
    refresh,
    updateRole,
    verifyEmail
  } = useAdminCustomers();
  const [selected, setSelected] = useState<AdminCustomer | null>(null);
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  // Stats bar (from current page — approximate)
  const stats = {
    total,
    customers: customers.filter(c => c.role === 'customer').length,
    staff: customers.filter(c => c.role !== 'customer').length,
    verified: customers.filter(c => c.emailVerified).length
  };

  // ── Shared toolbar (search + role tabs) ───────────────────────────────────
  const toolbar = <>
      {/* Search */}
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email…" className="pl-9 h-9 rounded-xl text-[13px]" />
          {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              <X size={14} />
            </button>}
        </div>
      </div>

      {/* Role filter tabs */}
      <div className="bg-white border-b border-gray-200 px-4 overflow-x-auto">
        <div className="flex gap-1 py-2 min-w-max">
          {ROLE_TABS.map(tab => <button key={tab.value} onClick={() => setRoleFilter(tab.value)} className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold whitespace-nowrap transition-colors ${roleFilter === tab.value ? 'bg-primary text-white' : 'text-muted-foreground hover:bg-gray-100'}`}>
              {tab.label}
            </button>)}
        </div>
      </div>
    </>;

  // ── Customer list column ───────────────────────────────────────────────────
  const listColumn = <div className="flex flex-col flex-1 min-h-0 overflow-y-auto">
      {/* Error */}
      {error && <div className="m-4 flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          <AlertCircle size={16} className="text-red-500 shrink-0" />
          <p className="text-[13px] text-red-600">{error}</p>
          <button onClick={refresh} className="ml-auto text-[12px] text-red-500 underline">Retry</button>
        </div>}

      {/* Loading skeleton */}
      {loading && customers.length === 0 && <div className="bg-white border-b border-gray-100">
          {Array.from({
        length: 10
      }).map((_, i) => <div key={i} className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-100 last:border-0">
              <div className="w-10 h-10 rounded-full bg-gray-100 animate-pulse shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-gray-100 rounded animate-pulse w-1/3" />
                <div className="h-2.5 bg-gray-100 rounded animate-pulse w-1/2" />
              </div>
            </div>)}
        </div>}

      {/* Empty */}
      {!loading && customers.length === 0 && !error && <div className="flex flex-col items-center justify-center py-20 text-center px-4">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
            <Users size={28} className="text-gray-400" />
          </div>
          <p className="text-[15px] font-bold">No customers found</p>
          <p className="text-[13px] text-muted-foreground mt-1">
            {search || roleFilter ? 'Try adjusting your search or filters' : 'Customers will appear here once they register'}
          </p>
          {(search || roleFilter) && <button onClick={() => {
        setSearch('');
        setRoleFilter('');
      }} className="mt-4 text-[13px] text-primary font-semibold">
              Clear filters
            </button>}
        </div>}

      {/* List */}
      {customers.length > 0 && <div className="bg-white border-b border-gray-100">
          {customers.map(c => <CustomerRow key={c.id} customer={c} selected={selected?.id === c.id} onClick={() => setSelected(c)} />)}
        </div>}

      {/* Pagination */}
      {totalPages > 1 && <div className="flex items-center justify-between px-4 py-4">
          <Button variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page <= 1} className="h-9 rounded-xl text-[13px]">
            <ChevronLeft size={14} className="mr-1" /> Prev
          </Button>
          <span className="text-[13px] text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button variant="outline" size="sm" onClick={() => setPage(page + 1)} disabled={page >= totalPages} className="h-9 rounded-xl text-[13px]">
            Next <ChevronRight size={14} className="ml-1" />
          </Button>
        </div>}
    </div>;
  return <>
      <title>Customers — Jewaco Admin</title>
      <AdminLayout title="Customers" subtitle={`${total.toLocaleString()} registered users`}>
        {/* Stats bar */}
        <div className="bg-white border-b border-gray-200 px-4 py-3 shrink-0 md:px-6">
          <div className="grid grid-cols-4 gap-4 max-w-sm md:max-w-md">
            {[{
            label: 'Total',
            value: total,
            color: 'text-foreground'
          }, {
            label: 'Customers',
            value: stats.customers,
            color: 'text-blue-600'
          }, {
            label: 'Staff',
            value: stats.staff,
            color: 'text-purple-600'
          }, {
            label: 'Verified',
            value: stats.verified,
            color: 'text-green-600'
          }].map(s => <div key={s.label} className="text-center">
                <p className={`text-[18px] font-black ${s.color}`}>{s.value}</p>
                <p className="text-[10px] text-muted-foreground">{s.label}</p>
              </div>)}
          </div>
        </div>

        {/* Refresh button row */}
        <div className="flex justify-end px-4 py-2 md:px-6">
          <button onClick={refresh} className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100 text-muted-foreground">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        {/* MOBILE: full-screen detail */}
        {selected && <div className="md:hidden">
            <CustomerDetail customer={selected} onBack={() => setSelected(null)} onRoleChange={updateRole} onVerifyEmail={verifyEmail} />
          </div>}

        {/* MOBILE: list view */}
        {!selected && <div className="md:hidden flex flex-col flex-1">
            {toolbar}
            {listColumn}
          </div>}

        {/* DESKTOP: two-column layout */}
        <div className="hidden md:flex flex-1 overflow-hidden" style={{
        height: 'calc(100vh - 64px - 72px - 44px)'
      }}>
          {/* Left: list */}
          <div className="w-[400px] xl:w-[440px] shrink-0 flex flex-col border-r border-gray-200 bg-white overflow-hidden">
            {toolbar}
            {listColumn}
          </div>

          {/* Right: detail panel */}
          <div className="flex-1 bg-gray-50 overflow-hidden">
            {selected ? <CustomerDetail customer={selected} onBack={() => setSelected(null)} onRoleChange={updateRole} onVerifyEmail={verifyEmail} inline /> : <div className="flex flex-col items-center justify-center h-full text-center px-8">
                <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                  <Users size={32} className="text-gray-300" />
                </div>
                <p className="text-[15px] font-bold text-foreground">Select a customer</p>
                <p className="text-[13px] text-muted-foreground mt-1">
                  Click any customer from the list to view their profile and manage their account.
                </p>
              </div>}
          </div>
        </div>
      </AdminLayout>
    </>;
}
