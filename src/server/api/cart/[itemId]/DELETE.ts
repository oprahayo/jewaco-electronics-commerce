/**
 * DELETE /api/cart/:itemId
 * Remove an item from the cart.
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
    await db.delete(cartItem).where(and(eq(cartItem.id, itemId), eq(cartItem.userId, userId)));
    return res.json({ success: true });
  } catch (error) {
    console.error('[cart DELETE]', error);
    return res.status(500).json({ error: 'Failed to remove from cart', detail: String(error) });
  }
}
