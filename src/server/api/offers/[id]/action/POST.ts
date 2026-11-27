/**
 * POST /api/offers/:id/action
 * Admin: accept, reject, or counter an offer.
 *
 * Body:
 *   action        - 'accept' | 'reject' | 'counter'
 *   counterAmount - required when action = 'counter'
 *   message?      - optional admin message to customer
 */
import type { Request, Response } from 'express';
import { db } from '../../../../../server/db/client.js';
import { offer, offerEvent, notification } from '../../../../../server/db/schema.js';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { auth } from '../../../../../lib/auth/auth.js';
import { notifIcon } from '../../../../../lib/notifications.js';

const ADMIN_ROLES = ['store_keeper', 'manager', 'super_admin'];

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const me = session.user as { role?: string; id: string };

    const { id } = req.params as { id: string };
    const { action, counterAmount, message } = req.body as {
      action: 'accept' | 'reject' | 'counter';
      counterAmount?: number;
      message?: string;
    };

    if (!['accept', 'reject', 'counter'].includes(action)) {
      return res.status(400).json({ error: 'action must be accept | reject | counter' });
    }

    const [existing] = await db.select().from(offer).where(eq(offer.id, id)).limit(1);
    if (!existing) return res.status(404).json({ error: 'Offer not found' });

    // Check permissions:
    // - Admins can do any action
    // - Customers can only accept their own countered offers
    const isAdmin = ADMIN_ROLES.includes(me.role ?? '');
    const isOwner = existing.userId === me.id;

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    if (!isAdmin && action !== 'accept') {
      return res.status(403).json({ error: 'Customers can only accept counter-offers' });
    }

    if (!isAdmin && existing.status !== 'countered') {
      return res.status(400).json({ error: 'Can only accept countered offers' });
    }

    if (action === 'counter' && !counterAmount) {
      return res.status(400).json({ error: 'counterAmount required for counter action' });
    }

    const now = new Date();
    const newStatus = action === 'accept' ? 'accepted' : action === 'reject' ? 'rejected' : 'countered';

    await db.update(offer).set({
      status:        newStatus,
      counterAmount: counterAmount ? String(counterAmount) : existing.counterAmount,
      adminMessage:  message ?? null,
      updatedAt:     now,
    }).where(eq(offer.id, id));

    await db.insert(offerEvent).values({
      id:        randomUUID(),
      offerId:   id,
      type:      newStatus,
      amount:    counterAmount ? String(counterAmount) : null,
      note:      message ?? null,
      by:        'manager',
      createdAt: now,
    });

    // Notify customer
    const fmt = new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',minimumFractionDigits:0}).format;
    const notifMap = {
      accepted: { type: 'offer_accepted' as const, title: 'Offer accepted!', body: `Your offer of ${fmt(Number(existing.amount))} was accepted. Proceed to checkout.` },
      rejected: { type: 'offer_rejected' as const, title: 'Offer declined', body: `Your offer of ${fmt(Number(existing.amount))} was not accepted.` },
      countered: { type: 'offer_countered' as const, title: 'Counter-offer received', body: `Admin countered with ${fmt(counterAmount!)}. Check your offers to respond.` },
    };
    const n = notifMap[newStatus as keyof typeof notifMap];
    if (n) {
      await db.insert(notification).values({
        id:        randomUUID(),
        userId:    existing.userId,
        audience:  'user',
        type:      n.type,
        title:     n.title,
        body:      n.body,
        link:      '/offers',
        read:      false,
        icon:      notifIcon(n.type),
        createdAt: now,
      });
    }

    return res.json({ success: true, status: newStatus });
  } catch (error) {
    console.error('[offers action POST]', error);
    return res.status(500).json({ error: 'Failed to process offer action', detail: String(error) });
  }
}
