/**
 * POST /api/wishlist
 * 
 * Add a product to the user's wishlist
 * Body: { productId: string }
 */
import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { wishlist, product } from '../../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { auth } from '../../../lib/auth/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { productId } = req.body;
    if (!productId) {
      return res.status(400).json({ error: 'Product ID is required' });
    }

    const userId = session.user.id;

    // Check if product exists
    const [prod] = await db.select().from(product).where(eq(product.id, productId)).limit(1);
    if (!prod) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Check if already in wishlist
    const [existing] = await db
      .select()
      .from(wishlist)
      .where(and(
        eq(wishlist.userId, userId),
        eq(wishlist.productId, productId)
      ))
      .limit(1);

    if (existing) {
      return res.status(200).json({ 
        success: true, 
        message: 'Product already in wishlist',
        id: existing.id 
      });
    }

    // Add to wishlist
    const id = crypto.randomUUID();
    await db.insert(wishlist).values({
      id,
      userId,
      productId,
      createdAt: new Date(),
    });

    return res.status(201).json({ 
      success: true, 
      message: 'Product added to wishlist',
      id 
    });
  } catch (error) {
    console.error('[wishlist POST]', error);
    return res.status(500).json({ error: 'Failed to add to wishlist', detail: String(error) });
  }
}
