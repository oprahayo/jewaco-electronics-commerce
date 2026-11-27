/**
 * GET /api/cart
 * Returns the current user's cart with product details and offer pricing.
 */
import type { Request, Response } from 'express';
import { db } from '../../../server/db/client.js';
import { cartItem, product, offer } from '../../../server/db/schema.js';
import { eq, inArray } from 'drizzle-orm';
import { auth } from '../../../lib/auth/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const userId = session.user.id;

    const rows = await db
      .select({
        id:        cartItem.id,
        quantity:  cartItem.quantity,
        productId: cartItem.productId,
        offerId:   cartItem.offerId,
        product:   product,
      })
      .from(cartItem)
      .innerJoin(product, eq(cartItem.productId, product.id))
      .where(eq(cartItem.userId, userId));

    // Fetch offer details for items with offerId
    const offerIds = rows.filter(r => r.offerId).map(r => r.offerId!);
    const offers = offerIds.length > 0
      ? await db.select().from(offer).where(inArray(offer.id, offerIds))
      : [];

    const offerMap = new Map(offers.map(o => [o.id, o]));

    const items = rows.map(r => {
      const offerData = r.offerId ? offerMap.get(r.offerId) : null;
      const price = offerData?.counterAmount
        ? Number(offerData.counterAmount)
        : Number(r.product.price);

      return {
        id:        r.id,
        quantity:  r.quantity,
        productId: r.productId,
        offerId:   r.offerId,
        product: {
          ...r.product,
          price,    // Use counter-offer price if available
          oldPrice: offerData ? Number(r.product.price) : (r.product.oldPrice ? Number(r.product.oldPrice) : undefined),
          rating:   Number(r.product.rating),
        },
      };
    });

    return res.json({ items });
  } catch (error) {
    console.error('[cart GET]', error);
    return res.status(500).json({ error: 'Failed to fetch cart', detail: String(error) });
  }
}
