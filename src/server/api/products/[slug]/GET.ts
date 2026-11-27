/**
 * GET /api/products/:slug
 * Returns a single product by slug.
 */
import type { Request, Response } from 'express';
import { db } from '../../../../server/db/client.js';
import { product } from '../../../../server/db/schema.js';
import { eq, and, isNull } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    const { slug } = req.params as { slug: string };
    const [row] = await db
      .select()
      .from(product)
      .where(and(eq(product.slug, slug), isNull(product.deletedAt)))
      .limit(1);
    if (!row) return res.status(404).json({ error: 'Product not found' });

    return res.json({
      ...row,
      price:    Number(row.price),
      oldPrice: row.oldPrice ? Number(row.oldPrice) : undefined,
      rating:   Number(row.rating),
    });
  } catch (error) {
    console.error('[products/:slug GET]', error);
    return res.status(500).json({ error: 'Failed to fetch product', detail: String(error) });
  }
}
