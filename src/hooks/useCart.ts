/**
 * useCart — server-side cart backed by /api/cart.
 *
 * Falls back gracefully when user is not logged in (returns empty cart).
 */
import { useState, useEffect, useCallback } from 'react';
import type { Product } from '@/lib/store';

export interface CartItem {
  id:        string;
  productId: string;
  quantity:  number;
  offerId?:  string | null;
  product:   Product;
}

export function useCart() {
  const [items, setItems]   = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/cart');
      if (res.status === 401) { setItems([]); setLoading(false); return; }
      if (!res.ok) return;
      const data = await res.json() as { items: CartItem[] };
      setItems(data.items);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const addToCart = useCallback(async (productId: string, quantity = 1) => {
    await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, quantity }),
    });
    await refresh();
  }, [refresh]);

  const updateQty = useCallback(async (itemId: string, quantity: number) => {
    setItems(prev => prev.map(i => i.id === itemId ? { ...i, quantity } : i));
    await fetch(`/api/cart/${itemId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity }),
    });
  }, []);

  const removeItem = useCallback(async (itemId: string) => {
    setItems(prev => prev.filter(i => i.id !== itemId));
    await fetch(`/api/cart/${itemId}`, { method: 'DELETE' });
  }, []);

  const subtotal   = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const deliveryFee = subtotal >= 50000 ? 0 : (items.length > 0 ? 3500 : 0);
  const total      = subtotal + deliveryFee;

  return { items, loading, addToCart, updateQty, removeItem, refresh, subtotal, deliveryFee, total };
}
