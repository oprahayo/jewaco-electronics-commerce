/**
 * POST /api/cart
 * Add a product to cart (or increment qty if already present).
 * Body: { productId: string, quantity?: number, offerId?: string }
 */
import type { Request, Response } from 'express';
import { db } from '../../../server/db/client.js';
import { cartItem, product } from '../../../server/db/schema.js';
import { eq, and } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { auth } from '../../../lib/auth/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const userId = session.user.id;

    const { productId, quantity = 1, offerId } = req.body as { productId: string; quantity?: number; offerId?: string };
    if (!productId) return res.status(400).json({ error: 'productId required' });

    // Verify product exists
    const [prod] = await db.select({ id: product.id }).from(product).where(eq(product.id, productId)).limit(1);
    if (!prod) return res.status(404).json({ error: 'Product not found' });

    // Check if already in cart
    const [existing] = await db.select().from(cartItem)
      .where(and(eq(cartItem.userId, userId), eq(cartItem.productId, productId))).limit(1);

    const now = new Date();
    if (existing) {
      await db.update(cartItem)
        .set({
          quantity: existing.quantity + quantity,
          offerId: offerId ?? existing.offerId, // Update offerId if provided
          updatedAt: now,
        })
        .where(eq(cartItem.id, existing.id));
    } else {
      await db.insert(cartItem).values({
        id: randomUUID(), userId, productId,
        quantity,
        offerId: offerId ?? null,
        createdAt: now,
        updatedAt: now,
      });
    }

    return res.json({ success: true });
  } catch (error) {
    console.error('[cart POST]', error);
    return res.status(500).json({ error: 'Failed to add to cart', detail: String(error) });
  }
}
