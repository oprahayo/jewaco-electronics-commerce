/**
 * POST /api/offers
 * Customer submits a price offer on a product.
 * Body: { productId, amount, note? }
 */
import type { Request, Response } from 'express';
import { db } from '../../../server/db/client.js';
import { offer, offerEvent, product, notification } from '../../../server/db/schema.js';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { auth } from '../../../lib/auth/auth.js';
import { notifIcon } from '../../../lib/notifications.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const userId = session.user.id;

    const { productId, amount, note } = req.body as { productId: string; amount: number; note?: string };
    if (!productId || !amount) return res.status(400).json({ error: 'productId and amount required' });

    const [prod] = await db.select().from(product).where(eq(product.id, productId)).limit(1);
    if (!prod) return res.status(404).json({ error: 'Product not found' });
    if (!prod.negotiationEnabled) return res.status(400).json({ error: 'Negotiation not enabled for this product' });

    const now      = new Date();
    const offerId  = randomUUID();
    const expiresAt = new Date(now.getTime() + 48 * 3600 * 1000); // 48h

    await db.insert(offer).values({
      id: offerId, userId, productId,
      amount:        String(amount),
      counterAmount: null,
      status:        'submitted',
      note:          note ?? null,
      adminMessage:  null,
      expiresAt,
      createdAt:     now,
      updatedAt:     now,
    });

    await db.insert(offerEvent).values({
      id:        randomUUID(),
      offerId,
      type:      'submitted',
      amount:    String(amount),
      note:      note ?? null,
      by:        'customer',
      createdAt: now,
    });

    // Notify admins
    const fmt = new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',minimumFractionDigits:0}).format;
    await db.insert(notification).values({
      id:        randomUUID(),
      userId:    null,
      audience:  'admin',
      type:      'offer_received',
      title:     'New offer submitted',
      body:      `Customer bid ${fmt(amount)} on ${prod.name} (SKU: ${prod.sku})`,
      link:      '/admin/offers',
      read:      false,
      icon:      notifIcon('offer_received'),
      createdAt: now,
    });

    const [created] = await db.select().from(offer).where(eq(offer.id, offerId)).limit(1);
    return res.status(201).json({
      offer: { ...created, amount: Number(created.amount), counterAmount: created.counterAmount ? Number(created.counterAmount) : undefined },
    });
  } catch (error) {
    console.error('[offers POST]', error);
    return res.status(500).json({ error: 'Failed to submit offer', detail: String(error) });
  }
}
