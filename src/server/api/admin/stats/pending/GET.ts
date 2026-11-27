/**
 * GET /api/admin/stats/pending
 *
 * Returns pending counts for admin nav badges.
 * Lightweight — used by the sidebar on every admin page.
 *
 * Returns: { bankTransfers: number, crypto: number, offers: number }
 */
import type { Request, Response } from 'express';
import { db } from '../../../../../server/db/client.js';
import { bankTransferProof, cryptoPayment, offer } from '../../../../../server/db/schema.js';
import { eq, sql } from 'drizzle-orm';
import { auth } from '../../../../../lib/auth/auth.js';

const ADMIN_ROLES = ['store_keeper', 'manager', 'super_admin'];

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const me = session.user as { role?: string };
    if (!ADMIN_ROLES.includes(me.role ?? '')) return res.status(403).json({ error: 'Forbidden' });

    const [[btRow], [cryptoRow], [offerRow]] = await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(bankTransferProof).where(eq(bankTransferProof.status, 'pending_review')),
      db.select({ count: sql<number>`count(*)` }).from(cryptoPayment).where(eq(cryptoPayment.status, 'pending_review')),
      db.select({ count: sql<number>`count(*)` }).from(offer).where(eq(offer.status, 'submitted')),
    ]);

    return res.json({
      bankTransfers: Number(btRow.count),
      crypto:        Number(cryptoRow.count),
      offers:        Number(offerRow.count),
    });
  } catch (error) {
    console.error('[admin/stats/pending GET]', error);
    return res.status(500).json({ error: 'Failed to fetch pending stats', detail: String(error) });
  }
}
