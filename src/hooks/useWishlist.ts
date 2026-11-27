/**
 * useWishlist — Hook for managing user's wishlist/bookmarks
 *
 * Features:
 * - Fetch wishlist items (only when authenticated)
 * - Optimistic toggle (instant UI feedback)
 * - Add / remove products
 * - isInWishlist check
 * - Returns `requiresAuth` flag so callers can show AuthPromptModal
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { useSession } from '@/lib/auth/auth-client';

export interface WishlistProduct {
  id: string;
  name: string;
  slug: string;
  subtitle?: string;
  price: number;
  oldPrice?: number;
  images: string[];
  stockStatus: string;
  negotiationEnabled: boolean;
  brand?: string;
}

export interface WishlistItem {
  id: string;
  productId: string;
  createdAt: string;
  product: WishlistProduct;
}

interface UseWishlistResult {
  items: WishlistItem[];
  loading: boolean;
  error: string | null;
  requiresAuth: boolean;
  addToWishlist: (productId: string) => Promise<boolean>;
  removeFromWishlist: (wishlistItemId: string) => Promise<boolean>;
  toggleWishlist: (productId: string) => Promise<boolean>;
  isInWishlist: (productId: string) => boolean;
  getWishlistItemId: (productId: string) => string | undefined;
  refresh: () => void;
}

export function useWishlist(): UseWishlistResult {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const { data: session, isPending: sessionPending } = useSession();
  const abortRef = useRef<AbortController | null>(null);

  const refresh = useCallback(() => setTick(t => t + 1), []);

  // Fetch wishlist whenever session or tick changes
  useEffect(() => {
    if (sessionPending) return; // wait for session to resolve
    if (!session?.user) {
      setItems([]);
      setLoading(false);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    fetch('/api/wishlist', { signal: controller.signal, credentials: 'include' })
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<{ items?: WishlistItem[]; error?: string }>;
      })
      .then(d => {
        if (controller.signal.aborted) return;
        setItems(d.items ?? []);
      })
      .catch(err => {
        if ((err as Error).name === 'AbortError') return;
        console.error('[useWishlist] fetch error:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch wishlist');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [session, sessionPending, tick]);

  const isInWishlist = useCallback(
    (productId: string) => items.some(i => i.productId === productId),
    [items],
  );

  const getWishlistItemId = useCallback(
    (productId: string) => items.find(i => i.productId === productId)?.id,
    [items],
  );

  const addToWishlist = useCallback(async (productId: string): Promise<boolean> => {
    if (!session?.user) return false;

    // Optimistic: add a placeholder so isInWishlist returns true immediately
    const tempId = `temp-${productId}`;
    setItems(prev => {
      if (prev.some(i => i.productId === productId)) return prev;
      return [...prev, {
        id: tempId,
        productId,
        createdAt: new Date().toISOString(),
        product: { id: productId, name: '', slug: '', images: [], price: 0, stockStatus: '', negotiationEnabled: false },
      }];
    });

    try {
      const res = await fetch('/api/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ productId }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      // Refresh to get real data (product details etc.)
      refresh();
      return true;
    } catch (err) {
      console.error('[useWishlist] add error:', err);
      // Rollback optimistic update
      setItems(prev => prev.filter(i => i.id !== tempId));
      return false;
    }
  }, [session, refresh]);

  const removeFromWishlist = useCallback(async (wishlistItemId: string): Promise<boolean> => {
    if (!session?.user) return false;

    // Optimistic remove
    setItems(prev => prev.filter(i => i.id !== wishlistItemId));

    try {
      const res = await fetch(`/api/wishlist/${wishlistItemId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return true;
    } catch (err) {
      console.error('[useWishlist] remove error:', err);
      // Refresh to restore correct state
      refresh();
      return false;
    }
  }, [session, refresh]);

  const toggleWishlist = useCallback(async (productId: string): Promise<boolean> => {
    if (!session?.user) return false;
    const existingId = getWishlistItemId(productId);
    if (existingId) {
      return removeFromWishlist(existingId);
    }
    return addToWishlist(productId);
  }, [session, getWishlistItemId, addToWishlist, removeFromWishlist]);

  return {
    items,
    loading,
    error,
    requiresAuth: !sessionPending && !session?.user,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    isInWishlist,
    getWishlistItemId,
    refresh,
  };
}
