/**
 * useOffers — customer-facing hook
 * Fetches the current user's offers from GET /api/offers
 * and exposes a refresh function.
 */
import { useState, useEffect, useCallback } from 'react';

export type OfferStatus = 'submitted' | 'pending_review' | 'countered' | 'accepted' | 'rejected' | 'expired';

export interface OfferEvent {
  id: string;
  offerId: string;
  type: string;
  amount?: number;
  note?: string | null;
  by: string;
  createdAt: string;
}

export interface OfferProduct {
  id: string;
  name: string;
  slug: string;
  images: string[];
  price: number;
  oldPrice?: number;
  subtitle?: string;
  brand?: string;
}

export interface Offer {
  id: string;
  productId: string;
  amount: number;
  counterAmount?: number;
  status: OfferStatus;
  note?: string | null;
  adminMessage?: string | null;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
  product: OfferProduct | null;
  events: OfferEvent[];
}

interface UseOffersResult {
  offers: Offer[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useOffers(): UseOffersResult {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/offers?limit=50');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json() as { offers: Offer[] };
      setOffers(data.offers ?? []);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return { offers, loading, error, refresh: load };
}
