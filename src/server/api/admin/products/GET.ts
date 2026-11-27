/**
 * GET /api/admin/products
 *
 * Query params:
 *   q        - search term (name / sku / subtitle)
 *   category - filter by category slug
 *   brand    - filter by brand name
 *   status   - in_stock | low_stock | out_of_stock
 *   trash    - "true" → return only soft-deleted products
 *   page     - page number (default 1)
 *   limit    - per page (default 20, max 100)
 *
 * Returns: { products, total, page, totalPages }
 */
import type { Request, Response } from 'express';
import { db } from '../../../../server/db/client.js';
import { product } from '../../../../server/db/schema.js';
import { like, eq, or, and, desc, sql, isNull, isNotNull } from 'drizzle-orm';
import { auth } from '../../../../lib/auth/auth.js';

const ADMIN_ROLES = ['store_keeper', 'manager', 'super_admin'];

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const me = session.user as { role?: string };
    if (!ADMIN_ROLES.includes(me.role ?? '')) return res.status(403).json({ error: 'Forbidden' });

    const {
      q = '', category = '', brand = '', status = '', trash = 'false',
      page = '1', limit = '20',
    } = req.query as Record<string, string>;

    const pageNum   = Math.max(1, parseInt(page, 10));
    const limitNum  = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const trashMode = trash === 'true';

    // Build WHERE conditions
    const conditions = [];

    // Soft-delete filter: trash mode shows deleted, normal mode hides deleted
    conditions.push(trashMode ? isNotNull(product.deletedAt) : isNull(product.deletedAt));

    if (q) {
      const term = `%${q}%`;
      conditions.push(or(
        like(product.name, term),
        like(product.sku, term),
        like(product.subtitle, term),
      ));
    }
    if (category) conditions.push(eq(product.category, category));
    if (brand)    conditions.push(eq(product.brand, brand));
    if (status)   conditions.push(eq(product.stockStatus, status));

    const where = and(...conditions);

    const [rows, [{ count }]] = await Promise.all([
      db.select().from(product)
        .where(where)
        .orderBy(desc(trashMode ? product.deletedAt : product.createdAt))
        .limit(limitNum)
        .offset((pageNum - 1) * limitNum),
      db.select({ count: sql<number>`count(*)` }).from(product).where(where),
    ]);

    const total      = Number(count);
    const totalPages = Math.ceil(total / limitNum);

    // Normalise decimal strings → numbers
    const products = rows.map(p => ({
      ...p,
      price:    Number(p.price),
      oldPrice: p.oldPrice ? Number(p.oldPrice) : undefined,
      rating:   Number(p.rating),
    }));

    return res.json({ products, total, page: pageNum, totalPages });
  } catch (error) {
    console.error('[admin/products GET]', error);
    return res.status(500).json({ error: 'Failed to fetch products', detail: String(error) });
  }
}
