/**
 * GET /api/orders
 *
 * Returns orders for the current user with their line items.
 *
 * Query params:
 *   status  - filter by status
 *   page    - default 1
 *   limit   - default 20
 *
 * Returns: { orders, total }
 */
import type { Request, Response } from 'express';
import { db } from '../../../server/db/client.js';
import { order, orderItem } from '../../../server/db/schema.js';
import { eq, and, desc, sql } from 'drizzle-orm';
import { auth } from '../../../lib/auth/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const userId = session.user.id;

    const { status = '', page = '1', limit = '20' } = req.query as Record<string, string>;
    const pageNum  = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));

    const conditions = [eq(order.userId, userId)];
    if (status) conditions.push(eq(order.status, status));
    const where = and(...conditions);

    const [rows, [{ count }]] = await Promise.all([
      db.select().from(order).where(where).orderBy(desc(order.createdAt)).limit(limitNum).offset((pageNum - 1) * limitNum),
      db.select({ count: sql<number>`count(*)` }).from(order).where(where),
    ]);

    // Fetch items for each order
    const ordersWithItems = await Promise.all(rows.map(async o => {
      const items = await db.select().from(orderItem).where(eq(orderItem.orderId, o.id));
      return {
        ...o,
        subtotal:    Number(o.subtotal),
        deliveryFee: Number(o.deliveryFee),
        total:       Number(o.total),
        items:       items.map(i => ({
          ...i,
          unitPrice: Number(i.unitPrice),
          lineTotal: Number(i.lineTotal),
        })),
      };
    }));

    return res.json({ orders: ordersWithItems, total: Number(count) });
  } catch (error) {
    console.error('[orders GET]', error);
    return res.status(500).json({ error: 'Failed to fetch orders', detail: String(error) });
  }
}
