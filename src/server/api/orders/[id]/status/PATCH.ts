/**
 * PATCH /api/orders/:id/status
 * Admin: update order status + optional paymentRef.
 * Body: { status: string, paymentRef?: string }
 */
import type { Request, Response } from 'express';
import { db } from '../../../../../server/db/client.js';
import { order, notification } from '../../../../../server/db/schema.js';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { auth } from '../../../../../lib/auth/auth.js';
import { notifIcon } from '../../../../../lib/notifications.js';

const ADMIN_ROLES = ['store_keeper', 'manager', 'super_admin'];
const VALID_STATUSES = ['pending_payment','awaiting_confirmation','paid','processing','packed','shipped','delivered','cancelled','refunded'];

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const me = session.user as { role?: string };
    if (!ADMIN_ROLES.includes(me.role ?? '')) return res.status(403).json({ error: 'Forbidden' });

    const { id } = req.params as { id: string };
    const { status, paymentRef } = req.body as { status: string; paymentRef?: string };

    if (!VALID_STATUSES.includes(status)) return res.status(400).json({ error: 'Invalid status' });

    const [existing] = await db.select().from(order).where(eq(order.id, id)).limit(1);
    if (!existing) return res.status(404).json({ error: 'Order not found' });

    const updates: Record<string, unknown> = { status, updatedAt: new Date() };
    if (paymentRef) updates.paymentRef = paymentRef;
    await db.update(order).set(updates).where(eq(order.id, id));

    // Notify customer on key status changes
    const notifyStatuses: Record<string, { title: string; body: string }> = {
      shipped:   { title: 'Order shipped!', body: `Your order ${existing.orderNumber} is on its way.` },
      delivered: { title: 'Order delivered!', body: `Your order ${existing.orderNumber} has been delivered. Enjoy!` },
      cancelled: { title: 'Order cancelled', body: `Your order ${existing.orderNumber} has been cancelled.` },
      paid:      { title: 'Payment confirmed', body: `Payment for order ${existing.orderNumber} has been confirmed.` },
    };

    if (notifyStatuses[status]) {
      const n = notifyStatuses[status];
      const type = status === 'shipped' || status === 'delivered' ? `order_${status}` as const : status === 'paid' ? 'payment_confirmed' as const : 'order_cancelled' as const;
      await db.insert(notification).values({
        id:        randomUUID(),
        userId:    existing.userId,
        audience:  'user',
        type,
        title:     n.title,
        body:      n.body,
        link:      '/history',
        read:      false,
        icon:      notifIcon(type),
        createdAt: new Date(),
      });
    }

    return res.json({ success: true });
  } catch (error) {
    console.error('[orders status PATCH]', error);
    return res.status(500).json({ error: 'Failed to update order status', detail: String(error) });
  }
}
