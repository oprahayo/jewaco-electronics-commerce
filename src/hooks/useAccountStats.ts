/**
 * useAccountStats — fetches real order + offer counts for the account overview.
 * Fires two parallel requests: GET /api/orders?limit=1 and GET /api/offers?limit=1
 * Both return { total } which is all we need.
 */
import { useState, useEffect } from 'react';

interface AccountStats {
  orderCount: number | null;
  offerCount:  number | null;
  loading:     boolean;
}

export function useAccountStats(): AccountStats {
  const [orderCount, setOrderCount] = useState<number | null>(null);
  const [offerCount,  setOfferCount]  = useState<number | null>(null);
  const [loading,     setLoading]     = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const [ordersRes, offersRes] = await Promise.all([
          fetch('/api/orders?limit=1&page=1'),
          fetch('/api/offers?limit=1&page=1'),
        ]);

        const [ordersData, offersData] = await Promise.all([
          ordersRes.json() as Promise<{ total?: number }>,
          offersRes.json()  as Promise<{ total?: number }>,
        ]);

        if (!cancelled) {
          setOrderCount(typeof ordersData.total === 'number' ? ordersData.total : null);
          setOfferCount(typeof offersData.total  === 'number' ? offersData.total  : null);
        }
      } catch {
        // Leave as null — UI shows '—'
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  return { orderCount, offerCount, loading };
}
