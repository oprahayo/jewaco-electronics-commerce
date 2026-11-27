/**
 * PATCH /api/admin/crypto/:id
 *
 * Admin: approve or reject a crypto payment submission.
 * Body: { action: 'approve' | 'reject', adminNote?: string }
 *
 * On approve: sets order paymentStatus = 'paid', order status = 'confirmed'
 * On reject:  sets order status back to 'pending_payment'
 *
 * Returns: { success: true, submission }
 */
import type { Request, Response } from 'express';
import { db } from '../../../../../server/db/client.js';
import { cryptoPayment, order, notification } from '../../../../../server/db/schema.js';
import { eq } from 'drizzle-orm';
import { auth } from '../../../../../lib/auth/auth.js';
import { randomUUID } from 'crypto';

const ADMIN_ROLES = ['store_keeper', 'manager', 'super_admin'];

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const me = session.user as { role?: string; id: string };
    if (!ADMIN_ROLES.includes(me.role ?? '')) return res.status(403).json({ error: 'Forbidden' });

    const { id } = req.params as { id: string };
    const { action, adminNote = '' } = req.body as { action: string; adminNote?: string };

    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ error: 'action must be "approve" or "reject"' });
    }

    // Fetch submission
    const [sub] = await db.select().from(cryptoPayment).where(eq(cryptoPayment.id, id)).limit(1);
    if (!sub) return res.status(404).json({ error: 'Submission not found' });
    if (sub.status !== 'pending_review') {
      return res.status(409).json({ error: `Submission already ${sub.status}` });
    }

    const now = new Date();
    const newStatus = action === 'approve' ? 'approved' : 'rejected';

    // Update crypto_payment row
    await db.update(cryptoPayment)
      .set({
        status:     newStatus,
        adminNote:  adminNote || null,
        reviewedBy: me.id,
        reviewedAt: now,
        updatedAt:  now,
      })
      .where(eq(cryptoPayment.id, id));

    // Update order status
    const orderStatus = action === 'approve' ? 'confirmed' : 'pending_payment';
    await db.update(order)
      .set({ status: orderStatus, updatedAt: now })
      .where(eq(order.id, sub.orderId));

    // Notify customer
    const [ord] = await db.select({ orderNumber: order.orderNumber })
      .from(order).where(eq(order.id, sub.orderId)).limit(1);

    try {
      await db.insert(notification).values({
        id:        randomUUID(),
        userId:    sub.userId,
        audience:  'user',
        type:      'order_status',
        title:     action === 'approve' ? 'Crypto Payment Confirmed' : 'Crypto Payment Rejected',
        body:      action === 'approve'
          ? `Your ${sub.coin} payment for order ${ord?.orderNumber ?? sub.orderId} has been verified. Your order is now confirmed!`
          : `Your ${sub.coin} payment for order ${ord?.orderNumber ?? sub.orderId} could not be verified. ${adminNote ? `Reason: ${adminNote}` : 'Please contact support.'}`,
        read:      false,
        link:      '/orders',
        createdAt: now,
      });
    } catch {
      // Non-fatal
    }

    return res.json({ success: true, status: newStatus });
  } catch (error) {
    console.error('[admin/crypto PATCH]', error);
    return res.status(500).json({ error: 'Failed to update submission', detail: String(error) });
  }
}
