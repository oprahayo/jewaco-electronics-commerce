/**
 * useAdminBankTransfers — fetches and manages bank transfer proof submissions for admin.
 */
import { useState, useEffect, useDeferredValue } from 'react';

export interface BankTransferSubmission {
  id:            string;
  orderId:       string;
  userId:        string;
  amountSent:    string;
  senderName:    string | null;
  senderBank:    string | null;
  transferRef:   string | null;
  receiptUrl:    string | null;
  status:        'pending_review' | 'approved' | 'rejected';
  adminNote:     string | null;
  reviewedBy:    string | null;
  reviewedAt:    string | null;
  submissionRef: string;
  createdAt:     string;
  updatedAt:     string;
  order: {
    id:          string;
    orderNumber: string;
    total:       string;
    status:      string;
  } | null;
  customer: {
    id:    string;
    name:  string;
    email: string;
  } | null;
}

const LIMIT = 30;

export function useAdminBankTransfers() {
  const [submissions, setSubmissions] = useState<BankTransferSubmission[]>([]);
  const [total,       setTotal]       = useState(0);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState('');
  const [page,        setPage]        = useState(1);
  const [search,      setSearch]      = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const deferredSearch = useDeferredValue(search);

  const fetchData = async (p: number, q: string, status: string) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ page: String(p), limit: String(LIMIT) });
      if (q)      params.set('q', q);
      if (status) params.set('status', status);
      const res  = await fetch(`/api/admin/bank-transfers?${params}`);
      const data = await res.json() as { submissions: BankTransferSubmission[]; total: number; error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Failed to fetch');
      setSubmissions(data.submissions);
      setTotal(data.total);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load submissions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { setPage(1); }, [deferredSearch, statusFilter]);
  useEffect(() => { fetchData(page, deferredSearch, statusFilter); }, [page, deferredSearch, statusFilter]);

  const refresh = () => fetchData(page, deferredSearch, statusFilter);

  const reviewSubmission = async (
    id: string,
    action: 'approve' | 'reject',
    adminNote?: string,
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const res  = await fetch(`/api/admin/bank-transfers/${id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ action, adminNote }),
      });
      const data = await res.json() as { success?: boolean; error?: string; status?: string };
      if (!res.ok || !data.success) return { success: false, error: data.error ?? 'Failed' };
      setSubmissions(prev => prev.map(s =>
        s.id === id
          ? { ...s, status: data.status as BankTransferSubmission['status'], adminNote: adminNote ?? null }
          : s
      ));
      return { success: true };
    } catch (e) {
      return { success: false, error: e instanceof Error ? e.message : 'Network error' };
    }
  };

  return {
    submissions, total, loading, error,
    page, setPage,
    search, setSearch,
    statusFilter, setStatusFilter,
    refresh,
    reviewSubmission,
  };
}
