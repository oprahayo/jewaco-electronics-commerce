/**
 * PATCH /api/cart/:itemId
 * Update quantity of a cart item.
 * Body: { quantity: number }
 */
import type { Request, Response } from 'express';
import { db } from '../../../../server/db/client.js';
import { cartItem } from '../../../../server/db/schema.js';
import { eq, and } from 'drizzle-orm';
import { auth } from '../../../../lib/auth/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const userId = session.user.id;

    const { itemId } = req.params as { itemId: string };
    const { quantity } = req.body as { quantity: number };
    if (!quantity || quantity < 1) return res.status(400).json({ error: 'quantity must be >= 1' });

    const [item] = await db.select().from(cartItem)
      .where(and(eq(cartItem.id, itemId), eq(cartItem.userId, userId))).limit(1);
    if (!item) return res.status(404).json({ error: 'Cart item not found' });

    await db.update(cartItem).set({ quantity, updatedAt: new Date() }).where(eq(cartItem.id, itemId));
    return res.json({ success: true });
  } catch (error) {
    console.error('[cart PATCH]', error);
    return res.status(500).json({ error: 'Failed to update cart', detail: String(error) });
  }
}
