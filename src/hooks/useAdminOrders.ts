/**
 * useAdminOrders — admin hook
 * Fetches all orders from GET /api/admin/orders.
 * Exposes updateStatus to change an order's status.
 */
import { useState, useEffect, useCallback } from 'react';

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  productImage?: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderAddress {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  userId: string;
  status: string;
  paymentMethod: string;
  paymentRef?: string | null;
  subtotal: number;
  deliveryFee: number;
  total: number;
  address?: OrderAddress | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  customer: { id: string; name: string; email: string } | null;
}

export const ORDER_STATUSES = [
  'pending_payment',
  'awaiting_confirmation',
  'paid',
  'processing',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
] as const;

export type OrderStatus = typeof ORDER_STATUSES[number];

interface UseAdminOrdersResult {
  orders: AdminOrder[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
  updateStatus: (orderId: string, status: OrderStatus, paymentRef?: string) => Promise<{ success: boolean; error?: string }>;
}

export function useAdminOrders(params?: { status?: string; q?: string }): UseAdminOrdersResult {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ limit: '100' });
      if (params?.status) qs.set('status', params.status);
      if (params?.q)      qs.set('q', params.q);
      const res = await fetch(`/api/admin/orders?${qs}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json() as { orders: AdminOrder[] };
      setOrders(data.orders ?? []);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, [params?.status, params?.q]);

  useEffect(() => { load(); }, [load]);

  const updateStatus = useCallback(async (orderId: string, status: OrderStatus, paymentRef?: string) => {
    try {
      const body: Record<string, unknown> = { status };
      if (paymentRef) body.paymentRef = paymentRef;
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json() as { success?: boolean; error?: string };
      if (!res.ok) return { success: false, error: data.error ?? 'Update failed' };
      // Optimistic update
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
      return { success: true };
    } catch (e) {
      return { success: false, error: String(e) };
    }
  }, []);

  return { orders, loading, error, refresh: load, updateStatus };
}
