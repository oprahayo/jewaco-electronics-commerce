/**
 * useOrders — fetches orders from /api/orders.
 */
import { useState, useEffect, useCallback } from 'react';

export interface OrderItem {
  id:           string;
  productId:    string;
  productName:  string;
  productImage: string | null;
  quantity:     number;
  unitPrice:    number;
  lineTotal:    number;
}

export interface Order {
  id:            string;
  orderNumber:   string;
  status:        string;
  paymentMethod: string;
  paymentRef:    string | null;
  subtotal:      number;
  deliveryFee:   number;
  total:         number;
  address:       { fullName: string; phone: string; street: string; city: string; state: string } | null;
  notes:         string | null;
  createdAt:     string;
  updatedAt:     string;
  items:         OrderItem[];
}

export function useOrders(status?: string) {
  const [orders, setOrders]   = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal]     = useState(0);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (status) params.set('status', status);
      const res  = await fetch(`/api/orders?${params}`);
      if (res.status === 401) { setOrders([]); return; }
      if (!res.ok) return;
      const data = await res.json() as { orders: Order[]; total: number };
      setOrders(data.orders);
      setTotal(data.total);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  }, [status]);

  useEffect(() => { refresh(); }, [refresh]);

  return { orders, loading, total, refresh };
}
