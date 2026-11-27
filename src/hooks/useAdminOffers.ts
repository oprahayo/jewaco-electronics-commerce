/**
 * useAdminOffers — admin hook
 * Fetches all offers from GET /api/offers (admin sees all).
 * Exposes performAction to accept / reject / counter.
 */
import { useState, useEffect, useCallback } from 'react';
import type { Offer, OfferStatus } from './useOffers.js';

export type { Offer, OfferStatus };

export interface AdminOffer extends Offer {
  customerName?: string; // "Name (email)" — enriched by API for admins
}

interface UseAdminOffersResult {
  offers: AdminOffer[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
  performAction: (
    offerId: string,
    action: 'accept' | 'reject' | 'counter',
    opts?: { counterAmount?: number; message?: string }
  ) => Promise<{ success: boolean; error?: string }>;
}

export function useAdminOffers(params?: { status?: string; q?: string }): UseAdminOffersResult {
  const [offers, setOffers] = useState<AdminOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ limit: '100' });
      if (params?.status) qs.set('status', params.status);
      if (params?.q)      qs.set('q', params.q);
      const res = await fetch(`/api/offers?${qs}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json() as { offers: AdminOffer[] };
      setOffers(data.offers ?? []);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, [params?.status, params?.q]);

  useEffect(() => { load(); }, [load]);

  const performAction = useCallback(async (
    offerId: string,
    action: 'accept' | 'reject' | 'counter',
    opts: { counterAmount?: number; message?: string } = {}
  ) => {
    try {
      const res = await fetch(`/api/offers/${offerId}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, counterAmount: opts.counterAmount, message: opts.message }),
      });
      const data = await res.json() as { success?: boolean; error?: string; status?: string };
      if (!res.ok) return { success: false, error: data.error ?? 'Action failed' };
      // Optimistically update local state
      setOffers(prev => prev.map(o => {
        if (o.id !== offerId) return o;
        const newStatus: OfferStatus = action === 'accept' ? 'accepted' : action === 'reject' ? 'rejected' : 'countered';
        return {
          ...o,
          status: newStatus,
          counterAmount: opts.counterAmount ?? o.counterAmount,
          adminMessage: opts.message ?? o.adminMessage,
        };
      }));
      return { success: true };
    } catch (e) {
      return { success: false, error: String(e) };
    }
  }, []);

  return { offers, loading, error, refresh: load, performAction };
}
