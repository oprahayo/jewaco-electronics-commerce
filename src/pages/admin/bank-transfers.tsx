/**
 * /admin/bank-transfers — Bank Transfer Proof Queue
 *
 * Admin page for reviewing, approving, and rejecting bank transfer receipts.
 * Desktop: two-column (list left, detail right).
 * Mobile: list → full-screen detail.
 */
import { useState } from 'react';
import { Link } from "react-router";
import { Search, RefreshCw, AlertCircle, ChevronRight, ChevronLeft, X, Loader2, CheckCircle, XCircle, Clock, ExternalLink, Copy, CheckCircle2, ShoppingBag, Building2, ArrowLeft } from 'lucide-react';
import AdminLayout from '@/components/jewaco/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAdminBankTransfers, type BankTransferSubmission } from '@/hooks/useAdminBankTransfers';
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
  return days < 30 ? `${days}d ago` : new Date(iso).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}
function formatDate(iso: string) {
  return new Date(iso).toLocaleString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// ── Status badge ──────────────────────────────────────────────────────────────
function StatusBadge({
  status
}: {
  status: BankTransferSubmission['status'];
}) {
  const map = {
    pending_review: {
      label: 'Pending Review',
      bg: 'bg-amber-100',
      color: 'text-amber-700',
      icon: Clock
    },
    approved: {
      label: 'Approved',
      bg: 'bg-green-100',
      color: 'text-green-700',
      icon: CheckCircle
    },
    rejected: {
      label: 'Rejected',
      bg: 'bg-red-100',
      color: 'text-red-700',
      icon: XCircle
    }
  };
  const m = map[status];
  return <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${m.bg} ${m.color}`}>
      <m.icon size={10} />
      {m.label}
    </span>;
}

// ── Review modal ──────────────────────────────────────────────────────────────
function ReviewModal({
  submission,
  action,
  onClose,
  onConfirm
}: {
  submission: BankTransferSubmission;
  action: 'approve' | 'reject';
  onClose: () => void;
  onConfirm: (adminNote: string) => Promise<void>;
}) {
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const isApprove = action === 'approve';
  const handleConfirm = async () => {
    if (!isApprove && !note.trim()) {
      setError('Please provide a reason for rejection');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await onConfirm(note.trim());
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed');
    } finally {
      setLoading(false);
    }
  };
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="text-[15px] font-bold">{isApprove ? 'Approve Transfer' : 'Reject Transfer'}</h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"><X size={16} /></button>
        </div>

        <div className="px-5 py-4 space-y-4">
          <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center shrink-0">
              <Building2 size={18} className="text-green-600" />
            </div>
            <div>
              <p className="text-[13px] font-bold">{submission.amountSent}</p>
              <p className="text-[11px] text-muted-foreground">Order: {submission.order?.orderNumber ?? submission.orderId}</p>
              {submission.senderName && <p className="text-[11px] text-muted-foreground">From: {submission.senderName}</p>}
            </div>
          </div>

          <div className={`rounded-xl p-3 border ${isApprove ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
            <p className={`text-[12px] ${isApprove ? 'text-green-800' : 'text-red-800'}`}>
              {isApprove ? 'Approving will mark the order as Confirmed and notify the customer.' : 'Rejecting will revert the order to Pending Payment and notify the customer.'}
            </p>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-foreground mb-1.5">
              {isApprove ? 'Admin Note (Optional)' : 'Rejection Reason *'}
            </label>
            <textarea value={note} onChange={e => setNote(e.target.value)} placeholder={isApprove ? 'e.g. Verified in bank statement' : 'e.g. Amount does not match order total'} className="w-full h-20 px-3 py-2 rounded-xl border border-gray-200 text-[13px] resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
          </div>

          {error && <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              <AlertCircle size={13} className="text-red-500 shrink-0" />
              <p className="text-[12px] text-red-600">{error}</p>
            </div>}
        </div>

        <div className="px-5 pb-5 flex gap-2">
          <Button variant="outline" onClick={onClose} className="flex-1 h-10 rounded-xl text-[13px]">Cancel</Button>
          <Button onClick={handleConfirm} disabled={loading} className={`flex-1 h-10 rounded-xl text-[13px] font-bold text-white disabled:opacity-50 ${isApprove ? 'bg-green-600 hover:bg-green-700' : 'bg-red-500 hover:bg-red-600'}`}>
            {loading && <Loader2 size={14} className="animate-spin mr-1" />}
            {loading ? 'Saving…' : isApprove ? 'Approve' : 'Reject'}
          </Button>
        </div>
      </div>
    </div>;
}

// ── Detail panel ──────────────────────────────────────────────────────────────
function SubmissionDetail({
  submission,
  onBack,
  onReview,
  inline = false
}: {
  submission: BankTransferSubmission;
  onBack: () => void;
  onReview: (id: string, action: 'approve' | 'reject', note: string) => Promise<{
    success: boolean;
    error?: string;
  }>;
  inline?: boolean;
}) {
  const [local, setLocal] = useState(submission);
  const [copied, setCopied] = useState<string | null>(null);
  const [reviewAction, setReviewAction] = useState<'approve' | 'reject' | null>(null);
  if (submission.id !== local.id) setLocal(submission);
  function copy(text: string, key: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    });
  }
  const handleReviewConfirm = async (note: string) => {
    if (!reviewAction) return;
    const result = await onReview(local.id, reviewAction, note);
    if (!result.success) throw new Error(result.error ?? 'Failed');
    setLocal(prev => ({
      ...prev,
      status: reviewAction === 'approve' ? 'approved' : 'rejected',
      adminNote: note || null
    }));
  };
  const isPending = local.status === 'pending_review';
  const content = <div className="space-y-4">
      {/* Header card */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center shrink-0">
            <Building2 size={26} className="text-green-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[18px] font-black">{local.amountSent}</p>
            <p className="text-[12px] text-muted-foreground">Bank Transfer · {formatDate(local.createdAt)}</p>
            <div className="mt-1.5 flex items-center gap-2 flex-wrap">
              <StatusBadge status={local.status} />
              <span className="text-[11px] text-muted-foreground font-mono">{local.submissionRef}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      {isPending && <div className="grid grid-cols-2 gap-3">
          <button onClick={() => setReviewAction('approve')} className="h-11 rounded-2xl bg-green-600 hover:bg-green-700 text-white font-bold text-[13px] flex items-center justify-center gap-2 transition-colors">
            <CheckCircle size={16} /> Approve
          </button>
          <button onClick={() => setReviewAction('reject')} className="h-11 rounded-2xl bg-red-500 hover:bg-red-600 text-white font-bold text-[13px] flex items-center justify-center gap-2 transition-colors">
            <XCircle size={16} /> Reject
          </button>
        </div>}

      {/* Admin note */}
      {!isPending && local.adminNote && <div className={`rounded-2xl border p-4 ${local.status === 'approved' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
          <p className="text-[12px] font-semibold mb-1">Admin Note</p>
          <p className="text-[13px]">{local.adminNote}</p>
        </div>}

      {/* Transfer details */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
          <p className="text-[13px] font-bold">Transfer Details</p>
        </div>
        {[{
        label: 'Amount Sent',
        value: local.amountSent,
        key: 'amount'
      }, {
        label: 'Sender Name',
        value: local.senderName,
        key: 'sender'
      }, {
        label: 'Sender Bank',
        value: local.senderBank,
        key: 'bank'
      }, {
        label: 'Bank Ref / Session ID',
        value: local.transferRef,
        key: 'ref'
      }, {
        label: 'Submitted',
        value: timeAgo(local.createdAt),
        key: null
      }, ...(local.reviewedAt ? [{
        label: 'Reviewed',
        value: timeAgo(local.reviewedAt),
        key: null
      }] : [])].filter(r => r.value).map(row => <div key={row.label} className="flex items-center justify-between px-4 py-3 border-b border-gray-100 last:border-0">
            <span className="text-[12px] text-muted-foreground shrink-0">{row.label}</span>
            <div className="flex items-center gap-2 max-w-[60%]">
              <span className="text-[12px] font-semibold text-foreground truncate text-right">{row.value}</span>
              {row.key && row.value && <button onClick={() => copy(row.value!, row.key!)} className="shrink-0 w-6 h-6 flex items-center justify-center rounded-lg hover:bg-gray-100 text-muted-foreground">
                  {copied === row.key ? <CheckCircle2 size={12} className="text-green-500" /> : <Copy size={12} />}
                </button>}
            </div>
          </div>)}
      </div>

      {/* Receipt screenshot */}
      {local.receiptUrl && <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
            <p className="text-[13px] font-bold">Receipt Screenshot</p>
            <a href={local.receiptUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[12px] text-primary font-semibold">
              Open <ExternalLink size={12} />
            </a>
          </div>
          <div className="p-3">
            <img src={local.receiptUrl} alt="Receipt" className="w-full rounded-xl object-contain max-h-64 bg-gray-50" />
          </div>
        </div>}

      {/* No receipt notice */}
      {!local.receiptUrl && <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
          <p className="text-[12px] text-amber-800">No receipt screenshot uploaded. Verify via WhatsApp or bank statement.</p>
        </div>}

      {/* Customer + order */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
          <p className="text-[13px] font-bold">Customer & Order</p>
        </div>
        {[{
        label: 'Customer',
        value: local.customer?.name ?? '—'
      }, {
        label: 'Email',
        value: local.customer?.email ?? '—'
      }, {
        label: 'Order Number',
        value: local.order?.orderNumber ?? local.orderId
      }, {
        label: 'Order Total',
        value: local.order?.total ? formatNGN(Number(local.order.total)) : '—'
      }, {
        label: 'Order Status',
        value: local.order?.status ?? '—'
      }].map(row => <div key={row.label} className="flex items-center justify-between px-4 py-3 border-b border-gray-100 last:border-0">
            <span className="text-[12px] text-muted-foreground shrink-0">{row.label}</span>
            <span className="text-[12px] font-semibold text-foreground truncate max-w-[55%] text-right">{row.value}</span>
          </div>)}
      </div>

      {local.order && <Link to={`/admin/orders?q=${encodeURIComponent(local.order.orderNumber)}`} className="flex items-center justify-between bg-white rounded-2xl border border-gray-200 px-4 py-3.5 hover:border-primary transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
              <ShoppingBag size={15} className="text-blue-600" />
            </div>
            <p className="text-[13px] font-semibold">View Order</p>
          </div>
          <ChevronRight size={16} className="text-muted-foreground" />
        </Link>}
    </div>;
  if (inline) {
    return <>
        <div className="overflow-y-auto h-full px-5 py-5">{content}</div>
        {reviewAction && <ReviewModal submission={local} action={reviewAction} onClose={() => setReviewAction(null)} onConfirm={handleReviewConfirm} />}
      </>;
  }
  return <>
      <title>{local.amountSent} Proof — Admin Bank Transfers</title>
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 flex items-center px-4 h-14 sticky top-0 z-30">
          <button onClick={onBack} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 mr-2"><ArrowLeft size={20} /></button>
          <div className="flex-1 min-w-0">
            <p className="text-[14px] font-bold truncate">{local.amountSent}</p>
            <p className="text-[11px] text-muted-foreground">{local.order?.orderNumber ?? local.orderId}</p>
          </div>
          <StatusBadge status={local.status} />
        </div>
        <div className="max-w-2xl mx-auto px-4 py-5 space-y-4">{content}</div>
      </div>
      {reviewAction && <ReviewModal submission={local} action={reviewAction} onClose={() => setReviewAction(null)} onConfirm={handleReviewConfirm} />}
    </>;
}

// ── Submission row ────────────────────────────────────────────────────────────
function SubmissionRow({
  sub,
  selected,
  onClick
}: {
  sub: BankTransferSubmission;
  selected: boolean;
  onClick: () => void;
}) {
  return <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3.5 transition-colors border-b border-gray-100 last:border-0 text-left ${selected ? 'bg-green-50 border-l-2 border-l-green-500' : 'hover:bg-gray-50'}`}>
      <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center shrink-0">
        <Building2 size={18} className="text-green-600" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-[14px] font-bold text-foreground">{sub.amountSent}</p>
          <StatusBadge status={sub.status} />
        </div>
        <p className="text-[12px] text-muted-foreground truncate">
          {sub.customer?.name ?? 'Unknown'} · {sub.order?.orderNumber ?? sub.orderId}
        </p>
        {sub.senderName && <p className="text-[11px] text-muted-foreground truncate">From: {sub.senderName} {sub.senderBank ? `(${sub.senderBank})` : ''}</p>}
      </div>
      <div className="text-right shrink-0">
        <p className="text-[11px] text-muted-foreground">{timeAgo(sub.createdAt)}</p>
        <div className={`w-2 h-2 rounded-full mt-1 ml-auto ${sub.receiptUrl ? 'bg-green-400' : 'bg-gray-300'}`} title={sub.receiptUrl ? 'Has receipt' : 'No receipt'} />
      </div>
    </button>;
}

// ── Main page ─────────────────────────────────────────────────────────────────
const LIMIT = 30;
const STATUS_TABS = [{
  value: '',
  label: 'All'
}, {
  value: 'pending_review',
  label: 'Pending'
}, {
  value: 'approved',
  label: 'Approved'
}, {
  value: 'rejected',
  label: 'Rejected'
}];
export default function AdminBankTransfers() {
  const {
    submissions,
    total,
    loading,
    error,
    page,
    setPage,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    refresh,
    reviewSubmission
  } = useAdminBankTransfers();
  const [selected, setSelected] = useState<BankTransferSubmission | null>(null);
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));
  const stats = {
    total,
    pending: submissions.filter(s => s.status === 'pending_review').length,
    approved: submissions.filter(s => s.status === 'approved').length,
    rejected: submissions.filter(s => s.status === 'rejected').length
  };
  const toolbar = <>
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by order, sender, bank, customer…" className="pl-9 h-9 rounded-xl text-[13px]" />
          {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              <X size={14} />
            </button>}
        </div>
      </div>
      <div className="bg-white border-b border-gray-200 px-4 overflow-x-auto">
        <div className="flex gap-1 py-2 min-w-max">
          {STATUS_TABS.map(tab => <button key={tab.value} onClick={() => setStatusFilter(tab.value)} className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold whitespace-nowrap transition-colors ${statusFilter === tab.value ? 'bg-green-600 text-white' : 'text-muted-foreground hover:bg-gray-100'}`}>
              {tab.label}
            </button>)}
        </div>
      </div>
    </>;
  const listColumn = <div className="flex flex-col flex-1 min-h-0 overflow-y-auto">
      {error && <div className="m-4 flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          <AlertCircle size={16} className="text-red-500 shrink-0" />
          <p className="text-[13px] text-red-600">{error}</p>
          <button onClick={refresh} className="ml-auto text-[12px] text-red-500 underline">Retry</button>
        </div>}

      {loading && submissions.length === 0 && <div className="bg-white border-b border-gray-100">
          {Array.from({
        length: 8
      }).map((_, i) => <div key={i} className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-100 last:border-0">
              <div className="w-10 h-10 rounded-full bg-gray-100 animate-pulse shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-gray-100 rounded animate-pulse w-1/3" />
                <div className="h-2.5 bg-gray-100 rounded animate-pulse w-2/3" />
              </div>
            </div>)}
        </div>}

      {!loading && submissions.length === 0 && !error && <div className="flex flex-col items-center justify-center py-20 text-center px-4">
          <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mb-4">
            <Building2 size={28} className="text-green-500" />
          </div>
          <p className="text-[15px] font-bold">No submissions found</p>
          <p className="text-[13px] text-muted-foreground mt-1">
            {search || statusFilter ? 'Try adjusting your filters' : 'Bank transfer proofs will appear here'}
          </p>
          {(search || statusFilter) && <button onClick={() => {
        setSearch('');
        setStatusFilter('');
      }} className="mt-4 text-[13px] text-primary font-semibold">
              Clear filters
            </button>}
        </div>}

      {submissions.length > 0 && <div className="bg-white border-b border-gray-100">
          {submissions.map(s => <SubmissionRow key={s.id} sub={s} selected={selected?.id === s.id} onClick={() => setSelected(s)} />)}
        </div>}

      {totalPages > 1 && <div className="flex items-center justify-between px-4 py-4">
          <Button variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page <= 1} className="h-9 rounded-xl text-[13px]">
            <ChevronLeft size={14} className="mr-1" /> Prev
          </Button>
          <span className="text-[13px] text-muted-foreground">Page {page} of {totalPages}</span>
          <Button variant="outline" size="sm" onClick={() => setPage(page + 1)} disabled={page >= totalPages} className="h-9 rounded-xl text-[13px]">
            Next <ChevronRight size={14} className="ml-1" />
          </Button>
        </div>}
    </div>;
  return <>
      <title>Bank Transfers — Jewaco Admin</title>
      <AdminLayout title="Bank Transfers" subtitle={`${total.toLocaleString()} submissions`}>
        {/* Stats bar */}
        <div className="bg-white border-b border-gray-200 px-4 py-3 shrink-0 md:px-6">
          <div className="grid grid-cols-4 gap-4 max-w-sm md:max-w-md">
            {[{
            label: 'Total',
            value: total,
            color: 'text-foreground'
          }, {
            label: 'Pending',
            value: stats.pending,
            color: 'text-amber-600'
          }, {
            label: 'Approved',
            value: stats.approved,
            color: 'text-green-600'
          }, {
            label: 'Rejected',
            value: stats.rejected,
            color: 'text-red-500'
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
            <SubmissionDetail submission={selected} onBack={() => setSelected(null)} onReview={reviewSubmission} />
          </div>}

        {/* MOBILE: list */}
        {!selected && <div className="md:hidden flex flex-col flex-1">
            {toolbar}
            {listColumn}
          </div>}

        {/* DESKTOP: two-column */}
        <div className="hidden md:flex flex-1 overflow-hidden" style={{
        height: 'calc(100vh - 64px - 72px - 44px)'
      }}>
          <div className="w-[420px] xl:w-[460px] shrink-0 flex flex-col border-r border-gray-200 bg-white overflow-hidden">
            {toolbar}
            {listColumn}
          </div>
          <div className="flex-1 bg-gray-50 overflow-hidden">
            {selected ? <SubmissionDetail submission={selected} onBack={() => setSelected(null)} onReview={reviewSubmission} inline /> : <div className="flex flex-col items-center justify-center h-full text-center px-8">
                <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mb-4">
                  <Building2 size={36} className="text-green-500" />
                </div>
                <p className="text-[15px] font-bold text-foreground">Select a submission</p>
                <p className="text-[13px] text-muted-foreground mt-1">
                  Click any bank transfer proof to review, approve, or reject it.
                </p>
              </div>}
          </div>
        </div>
      </AdminLayout>
    </>;
}
