/**
 * GET /api/admin/stats/overview
 *
 * Real-time dashboard stats:
 *   - orders: total, today, pending, processing, delivered, cancelled
 *   - revenue: total (all time), today, this month
 *   - customers: total registered users
 *   - pending queues: bankTransfers, crypto, offers
 */
import type { Request, Response } from 'express';
import { db } from '../../../../../server/db/client.js';
import { order, user, bankTransferProof, cryptoPayment, offer } from '../../../../../server/db/schema.js';
import { eq, sql, and, gte } from 'drizzle-orm';
import { auth } from '../../../../../lib/auth/auth.js';

const ADMIN_ROLES = ['store_keeper', 'manager', 'super_admin'];

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const me = session.user as { role?: string };
    if (!ADMIN_ROLES.includes(me.role ?? '')) return res.status(403).json({ error: 'Forbidden' });

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      [totalOrdersRow],
      [todayOrdersRow],
      [monthOrdersRow],
      pendingOrders,
      processingOrders,
      deliveredOrders,
      cancelledOrders,
      [totalRevenueRow],
      [todayRevenueRow],
      [monthRevenueRow],
      [totalCustomersRow],
      [btRow],
      [cryptoRow],
      [offerRow],
    ] = await Promise.all([
      // order counts
      db.select({ count: sql<number>`count(*)` }).from(order),
      db.select({ count: sql<number>`count(*)` }).from(order).where(gte(order.createdAt, todayStart)),
      db.select({ count: sql<number>`count(*)` }).from(order).where(gte(order.createdAt, monthStart)),
      db.select({ count: sql<number>`count(*)` }).from(order).where(eq(order.status, 'pending_payment')),
      db.select({ count: sql<number>`count(*)` }).from(order).where(eq(order.status, 'processing')),
      db.select({ count: sql<number>`count(*)` }).from(order).where(eq(order.status, 'delivered')),
      db.select({ count: sql<number>`count(*)` }).from(order).where(eq(order.status, 'cancelled')),
      // revenue (only paid/delivered orders)
      db.select({ sum: sql<string>`coalesce(sum(total), 0)` }).from(order).where(
        sql`status NOT IN ('pending_payment', 'cancelled')`
      ),
      db.select({ sum: sql<string>`coalesce(sum(total), 0)` }).from(order).where(
        and(gte(order.createdAt, todayStart), sql`status NOT IN ('pending_payment', 'cancelled')`)
      ),
      db.select({ sum: sql<string>`coalesce(sum(total), 0)` }).from(order).where(
        and(gte(order.createdAt, monthStart), sql`status NOT IN ('pending_payment', 'cancelled')`)
      ),
      // customers
      db.select({ count: sql<number>`count(*)` }).from(user),
      // pending queues
      db.select({ count: sql<number>`count(*)` }).from(bankTransferProof).where(eq(bankTransferProof.status, 'pending_review')),
      db.select({ count: sql<number>`count(*)` }).from(cryptoPayment).where(eq(cryptoPayment.status, 'pending_review')),
      db.select({ count: sql<number>`count(*)` }).from(offer).where(eq(offer.status, 'submitted')),
    ]);

    return res.json({
      orders: {
        total:      Number(totalOrdersRow.count),
        today:      Number(todayOrdersRow.count),
        month:      Number(monthOrdersRow.count),
        pending:    Number(pendingOrders[0].count),
        processing: Number(processingOrders[0].count),
        delivered:  Number(deliveredOrders[0].count),
        cancelled:  Number(cancelledOrders[0].count),
      },
      revenue: {
        total: Number(totalRevenueRow.sum),
        today: Number(todayRevenueRow.sum),
        month: Number(monthRevenueRow.sum),
      },
      customers: {
        total: Number(totalCustomersRow.count),
      },
      pending: {
        bankTransfers: Number(btRow.count),
        crypto:        Number(cryptoRow.count),
        offers:        Number(offerRow.count),
      },
    });
  } catch (error) {
    console.error('[admin/stats/overview GET]', error);
    return res.status(500).json({ error: 'Failed to fetch overview stats', detail: String(error) });
  }
}
