/**
 * GET /api/products
 *
 * Public product listing with search, filter, sort, pagination.
 *
 * Query params:
 *   q          - search term
 *   category   - category slug
 *   brand      - brand name
 *   featured   - '1' for featured only
 *   sort       - price_asc | price_desc | newest | rating (default: newest)
 *   page       - default 1
 *   limit      - default 12, max 48
 *
 * Returns: { products, total, page, totalPages }
 */
import type { Request, Response } from 'express';
import { db } from '../../../server/db/client.js';
import { product } from '../../../server/db/schema.js';
import { like, eq, or, and, desc, asc, sql, isNull, SQL } from 'drizzle-orm';

function normalise(p: typeof product.$inferSelect) {
  return {
    ...p,
    price:    Number(p.price),
    oldPrice: p.oldPrice ? Number(p.oldPrice) : undefined,
    rating:   Number(p.rating),
  };
}

export default async function handler(req: Request, res: Response) {
  try {
    const {
      q = '', category = '', brand = '', featured = '',
      sort = 'newest', page = '1', limit = '12',
    } = req.query as Record<string, string>;

    const pageNum  = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(48, Math.max(1, parseInt(limit, 10)));

    const conditions: SQL[] = [isNull(product.deletedAt)];  // always exclude soft-deleted
    if (q) {
      const term = `%${q}%`;
      const searchOr = or(like(product.name, term), like(product.sku, term), like(product.subtitle, term));
      if (searchOr) conditions.push(searchOr);
    }
    if (category) conditions.push(eq(product.category, category));
    if (brand)    conditions.push(eq(product.brand, brand));
    if (featured === '1') conditions.push(eq(product.featured, true));

    const where = and(...conditions);

    const orderBy =
      sort === 'price_asc'  ? asc(product.price)  :
      sort === 'price_desc' ? desc(product.price) :
      sort === 'rating'     ? desc(product.rating) :
      desc(product.createdAt);

    const [rows, [{ count }]] = await Promise.all([
      db.select().from(product).where(where).orderBy(orderBy).limit(limitNum).offset((pageNum - 1) * limitNum),
      db.select({ count: sql<number>`count(*)` }).from(product).where(where),
    ]);

    return res.json({
      products:   rows.map(normalise),
      total:      Number(count),
      page:       pageNum,
      totalPages: Math.ceil(Number(count) / limitNum),
    });
  } catch (error) {
    console.error('[products GET]', error);
    return res.status(500).json({ error: 'Failed to fetch products', detail: String(error) });
  }
}
