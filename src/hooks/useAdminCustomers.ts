/**
 * useAdminCustomers — fetches all customers from /api/admin/customers.
 * Supports search, role filter, and pagination.
 */
import { useState, useEffect, useCallback, useDeferredValue } from 'react';

export interface AdminCustomer {
  id:            string;
  name:          string;
  email:         string;
  emailVerified: boolean;
  role:          string;
  image:         string | null;
  createdAt:     string;
  updatedAt:     string;
  orderCount:    number;
  totalSpent:    number;
  lastOrderAt:   string | null;
}

export const CUSTOMER_ROLES = ['customer', 'store_keeper', 'manager', 'super_admin'] as const;
export type CustomerRole = typeof CUSTOMER_ROLES[number];

export const ROLE_META: Record<string, { label: string; color: string; bg: string }> = {
  customer:     { label: 'Customer',     color: 'text-gray-700',   bg: 'bg-gray-100'   },
  store_keeper: { label: 'Store Keeper', color: 'text-blue-700',   bg: 'bg-blue-100'   },
  manager:      { label: 'Manager',      color: 'text-purple-700', bg: 'bg-purple-100' },
  super_admin:  { label: 'Super Admin',  color: 'text-red-700',    bg: 'bg-red-100'    },
};

interface UseAdminCustomersResult {
  customers:    AdminCustomer[];
  total:        number;
  loading:      boolean;
  error:        string | null;
  page:         number;
  setPage:      (p: number) => void;
  search:       string;
  setSearch:    (s: string) => void;
  roleFilter:   string;
  setRoleFilter:(r: string) => void;
  refresh:      () => void;
  updateRole:   (id: string, role: string) => Promise<{ success: boolean; error?: string }>;
  verifyEmail:  (id: string, verified: boolean) => Promise<{ success: boolean; error?: string }>;
}

const LIMIT = 30;

export function useAdminCustomers(): UseAdminCustomersResult {
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [total, setTotal]         = useState(0);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState<string | null>(null);
  const [page, setPage]           = useState(1);
  const [search, setSearch]       = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [tick, setTick]           = useState(0);

  const deferredSearch = useDeferredValue(search);

  const refresh = useCallback(() => setTick(t => t + 1), []);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const params = new URLSearchParams({
      page:  String(page),
      limit: String(LIMIT),
    });
    if (deferredSearch) params.set('q', deferredSearch);
    if (roleFilter)     params.set('role', roleFilter);

    fetch(`/api/admin/customers?${params}`)
      .then(r => r.ok ? r.json() : r.json().then((e: { error?: string }) => Promise.reject(e.error ?? 'Failed')))
      .then(data => {
        setCustomers((data as { customers: AdminCustomer[]; total: number }).customers);
        setTotal((data as { customers: AdminCustomer[]; total: number }).total);
      })
      .catch(e => setError(String(e)))
      .finally(() => setLoading(false));
  }, [deferredSearch, roleFilter, page, tick]);

  // Reset to page 1 when filters change
  useEffect(() => { setPage(1); }, [deferredSearch, roleFilter]);

  const patchCustomer = useCallback(async (id: string, body: object) => {
    try {
      const res = await fetch(`/api/admin/customers/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Unknown error' }));
        return { success: false, error: (err as { error?: string }).error ?? 'Update failed' };
      }
      const data = await res.json() as { user: AdminCustomer };
      setCustomers(prev => prev.map(c => c.id === id ? { ...c, ...data.user } : c));
      return { success: true };
    } catch (e) {
      return { success: false, error: String(e) };
    }
  }, []);

  const updateRole  = useCallback((id: string, role: string) => patchCustomer(id, { role }), [patchCustomer]);
  const verifyEmail = useCallback((id: string, verified: boolean) => patchCustomer(id, { emailVerified: verified }), [patchCustomer]);

  return {
    customers, total, loading, error,
    page, setPage,
    search, setSearch,
    roleFilter, setRoleFilter,
    refresh,
    updateRole,
    verifyEmail,
  };
}
