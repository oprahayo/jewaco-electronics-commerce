/**
 * useAdminPendingStats
 *
 * Polls /api/admin/stats/pending every 60s and returns the total
 * pending count (bankTransfers + crypto + offers).
 *
 * Returns 0 immediately and stays 0 if the user is not staff
 * (the API will return 403 and the hook silently ignores it).
 */
import { useEffect, useState } from 'react';

interface PendingStats {
  bankTransfers: number;
  crypto:        number;
  offers:        number;
}

export function useAdminPendingStats() {
  const [stats, setStats] = useState<PendingStats>({ bankTransfers: 0, crypto: 0, offers: 0 });

  useEffect(() => {
    let cancelled = false;

    async function fetchPending() {
      try {
        const res = await fetch('/api/admin/stats/pending');
        if (!res.ok) return; // 401/403 for non-staff — silently ignore
        const json = await res.json() as PendingStats;
        if (!cancelled) setStats(json);
      } catch { /* network error — ignore */ }
    }

    fetchPending();
    const id = setInterval(fetchPending, 60_000);
    return () => { cancelled = true; clearInterval(id); };
  }, []);

  const total = stats.bankTransfers + stats.crypto + stats.offers;
  return { stats, total };
}
