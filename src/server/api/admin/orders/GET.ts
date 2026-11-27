/**
 * GET /api/admin/orders
 *
 * Admin: returns all orders with customer info and line items.
 *
 * Query params:
 *   status   - filter by status
 *   q        - search by order number, customer name/email
 *   page     - default 1
 *   limit    - default 30
 *
 * Returns: { orders, total }
 */
import type { Request, Response } from 'express';
import { db } from '../../../../server/db/client.js';
import { order, orderItem, user } from '../../../../server/db/schema.js';
import { eq, and, desc, sql, like } from 'drizzle-orm';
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
    if (status) conditions.push(eq(order.status, status));
    if (q)      conditions.push(like(order.orderNumber, `%${q}%`));

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, [{ count }]] = await Promise.all([
      db.select().from(order).where(where).orderBy(desc(order.createdAt)).limit(limitNum).offset((pageNum - 1) * limitNum),
      db.select({ count: sql<number>`count(*)` }).from(order).where(where),
    ]);

    // Enrich with items + customer
    const enriched = await Promise.all(rows.map(async o => {
      const [items, [customer]] = await Promise.all([
        db.select().from(orderItem).where(eq(orderItem.orderId, o.id)),
        db.select({ id: user.id, name: user.name, email: user.email }).from(user).where(eq(user.id, o.userId)).limit(1),
      ]);

      return {
        ...o,
        subtotal:    Number(o.subtotal),
        deliveryFee: Number(o.deliveryFee),
        total:       Number(o.total),
        items: items.map(i => ({
          ...i,
          unitPrice: Number(i.unitPrice),
          lineTotal: Number(i.lineTotal),
        })),
        customer: customer ?? null,
      };
    }));

    // If q is a customer name/email search, filter in-memory after enrichment
    const filtered = q
      ? enriched.filter(o =>
          o.orderNumber.toLowerCase().includes(q.toLowerCase()) ||
          o.customer?.name?.toLowerCase().includes(q.toLowerCase()) ||
          o.customer?.email?.toLowerCase().includes(q.toLowerCase())
        )
      : enriched;

    return res.json({ orders: filtered, total: Number(count) });
  } catch (error) {
    console.error('[admin/orders GET]', error);
    return res.status(500).json({ error: 'Failed to fetch orders', detail: String(error) });
  }
}
