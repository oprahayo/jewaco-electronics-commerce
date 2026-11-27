/**
 * GET /api/offers
 *
 * Customer: returns their own offers.
 * Admin: returns all offers (with optional filters).
 *
 * Query params:
 *   status  - filter by status
 *   q       - search product name (admin only)
 *   page    - default 1
 *   limit   - default 20
 *
 * Returns: { offers, total }
 */
import type { Request, Response } from 'express';
import { db } from '../../../server/db/client.js';
import { offer, offerEvent, product, user } from '../../../server/db/schema.js';
import { eq, and, desc, sql } from 'drizzle-orm';
import { auth } from '../../../lib/auth/auth.js';

const ADMIN_ROLES = ['store_keeper', 'manager', 'super_admin'];

function normaliseOffer(o: typeof offer.$inferSelect) {
  return {
    ...o,
    amount:        Number(o.amount),
    counterAmount: o.counterAmount ? Number(o.counterAmount) : undefined,
  };
}

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const me = session.user as { id: string; role?: string };
    const isAdmin = ADMIN_ROLES.includes(me.role ?? '');

    const { status = '', q = '', page = '1', limit = '20' } = req.query as Record<string, string>;
    const pageNum  = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));

    const conditions = [];
    if (!isAdmin) conditions.push(eq(offer.userId, me.id));
    if (status)   conditions.push(eq(offer.status, status));

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, [{ count }]] = await Promise.all([
      db.select().from(offer).where(where).orderBy(desc(offer.createdAt)).limit(limitNum).offset((pageNum - 1) * limitNum),
      db.select({ count: sql<number>`count(*)` }).from(offer).where(where),
    ]);

    // Enrich with product + events + user (admin)
    const enriched = await Promise.all(rows.map(async o => {
      const [prod] = await db.select().from(product).where(eq(product.id, o.productId)).limit(1);
      const events = await db.select().from(offerEvent).where(eq(offerEvent.offerId, o.id)).orderBy(offerEvent.createdAt);

      let customerName: string | undefined;
      if (isAdmin) {
        const [u] = await db.select({ name: user.name, email: user.email }).from(user).where(eq(user.id, o.userId)).limit(1);
        customerName = u ? `${u.name} (${u.email})` : undefined;
      }

      return {
        ...normaliseOffer(o),
        product: prod ? { ...prod, price: Number(prod.price), oldPrice: prod.oldPrice ? Number(prod.oldPrice) : undefined, rating: Number(prod.rating) } : null,
        events:  events.map(e => ({ ...e, amount: e.amount ? Number(e.amount) : undefined })),
        customerName,
      };
    }));

    // Filter by product name search (admin)
    const filtered = q
      ? enriched.filter(o => o.product?.name.toLowerCase().includes(q.toLowerCase()))
      : enriched;

    return res.json({ offers: filtered, total: Number(count) });
  } catch (error) {
    console.error('[offers GET]', error);
    return res.status(500).json({ error: 'Failed to fetch offers', detail: String(error) });
  }
}
