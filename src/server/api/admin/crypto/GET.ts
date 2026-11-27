/**
 * GET /api/admin/crypto
 *
 * Admin: returns all crypto payment submissions enriched with order + customer info.
 *
 * Query params:
 *   status  - filter: pending_review | approved | rejected  (default: all)
 *   q       - search by order number, tx hash, coin, customer name/email
 *   page    - default 1
 *   limit   - default 30
 *
 * Returns: { submissions, total }
 */
import type { Request, Response } from 'express';
import { db } from '../../../../server/db/client.js';
import { cryptoPayment, order, user } from '../../../../server/db/schema.js';
import { eq, desc, sql, like, and } from 'drizzle-orm';
import { auth } from '../../../../lib/auth/auth.js';

const ADMIN_ROLES = ['store_keeper', 'manager', 'super_admin'];

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const me = session.user as { role?: string };
    if (!ADMIN_ROLES.includes(me.role ?? '')) return res.status(403).json({ error: 'Forbidden' });

    const { status = '', q = '', page = '1', limit = '30' } = req.query as Record<string, string>;
    const pageNum  = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));

    const conditions: ReturnType<typeof eq>[] = [];
    if (status) conditions.push(eq(cryptoPayment.status, status));
    if (q)      conditions.push(like(cryptoPayment.txHash, `%${q}%`));

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, [{ count }]] = await Promise.all([
      db.select().from(cryptoPayment)
        .where(where)
        .orderBy(desc(cryptoPayment.createdAt))
        .limit(limitNum)
        .offset((pageNum - 1) * limitNum),
      db.select({ count: sql<number>`count(*)` }).from(cryptoPayment).where(where),
    ]);

    // Enrich with order number + customer
    const enriched = await Promise.all(rows.map(async sub => {
      const [[ord], [customer]] = await Promise.all([
        db.select({ id: order.id, orderNumber: order.orderNumber, total: order.total, status: order.status })
          .from(order).where(eq(order.id, sub.orderId)).limit(1),
        db.select({ id: user.id, name: user.name, email: user.email })
          .from(user).where(eq(user.id, sub.userId)).limit(1),
      ]);
      return {
        ...sub,
        order:    ord    ?? null,
        customer: customer ?? null,
      };
    }));

    // In-memory q filter for customer name/email/order number/coin
    const filtered = q
      ? enriched.filter(s =>
          s.txHash.toLowerCase().includes(q.toLowerCase()) ||
          s.coin.toLowerCase().includes(q.toLowerCase()) ||
          s.order?.orderNumber?.toLowerCase().includes(q.toLowerCase()) ||
          s.customer?.name?.toLowerCase().includes(q.toLowerCase()) ||
          s.customer?.email?.toLowerCase().includes(q.toLowerCase())
        )
      : enriched;

    return res.json({ submissions: filtered, total: Number(count) });
  } catch (error) {
    console.error('[admin/crypto GET]', error);
    return res.status(500).json({ error: 'Failed to fetch crypto submissions', detail: String(error) });
  }
}
