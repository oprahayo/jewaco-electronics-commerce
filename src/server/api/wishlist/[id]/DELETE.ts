/**
 * DELETE /api/wishlist/:id
 *
 * Remove a wishlist entry by its wishlist row ID.
 * The :id param can be either the wishlist row UUID or a product ID —
 * we try the wishlist row ID first, then fall back to product ID lookup.
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { wishlist } from '../../../db/schema.js';
import { eq, and, or } from 'drizzle-orm';
import { auth } from '../../../../lib/auth/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.params;
    const userId = session.user.id;

    // Find by wishlist row id OR by product_id (convenience)
    const [item] = await db
      .select()
      .from(wishlist)
      .where(and(
        eq(wishlist.userId, userId),
        or(eq(wishlist.id, id), eq(wishlist.productId, id)),
      ))
      .limit(1);

    if (!item) {
      // Idempotent — already removed is fine
      return res.json({ success: true, message: 'Product not in wishlist' });
    }

    await db.delete(wishlist).where(eq(wishlist.id, item.id));

    return res.json({ success: true, message: 'Product removed from wishlist' });
  } catch (error) {
    console.error('[wishlist DELETE]', error);
    return res.status(500).json({ error: 'Failed to remove from wishlist', detail: String(error) });
  }
}
