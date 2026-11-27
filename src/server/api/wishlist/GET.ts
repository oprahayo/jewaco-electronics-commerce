/**
 * GET /api/wishlist
 * 
 * Get current user's wishlist items with product details
 */
import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { wishlist, product } from '../../db/schema.js';
import { eq, and, isNull } from 'drizzle-orm';
import { auth } from '../../../lib/auth/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const userId = session.user.id;

    // Get wishlist items with product details
    const items = await db
      .select({
        id: wishlist.id,
        productId: wishlist.productId,
        createdAt: wishlist.createdAt,
        product: {
          id: product.id,
          name: product.name,
          slug: product.slug,
          subtitle: product.subtitle,
          price: product.price,
          oldPrice: product.oldPrice,
          images: product.images,
          stockStatus: product.stockStatus,
          negotiationEnabled: product.negotiationEnabled,
          brand: product.brand,
        },
      })
      .from(wishlist)
      .innerJoin(product, eq(wishlist.productId, product.id))
      .where(and(
        eq(wishlist.userId, userId),
        isNull(product.deletedAt) // Only show non-deleted products
      ))
      .orderBy(wishlist.createdAt);

    // Format response
    const formattedItems = items.map(item => ({
      id: item.id,
      productId: item.productId,
      createdAt: item.createdAt,
      product: {
        ...item.product,
        price: Number(item.product.price),
        oldPrice: item.product.oldPrice ? Number(item.product.oldPrice) : undefined,
        images: typeof item.product.images === 'string' 
          ? JSON.parse(item.product.images) 
          : item.product.images,
      },
    }));

    return res.json({ items: formattedItems });
  } catch (error) {
    console.error('[wishlist GET]', error);
    return res.status(500).json({ error: 'Failed to fetch wishlist', detail: String(error) });
  }
}
