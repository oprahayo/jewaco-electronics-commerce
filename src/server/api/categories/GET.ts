/**
 * GET /api/categories
 * Public — returns only categories that have at least one active (non-deleted) product.
 * product.category stores the category slug, so we join on that.
 */
import type { Request, Response } from 'express';
import { db } from '../../../server/db/client.js';
import { category, product } from '../../../server/db/schema.js';
import { asc, eq, isNull, sql } from 'drizzle-orm';

export default async function handler(_req: Request, res: Response) {
  try {
    const rows = await db
      .select({
        id: category.id,
        name: category.name,
        slug: category.slug,
        icon: category.icon,
        sortOrder: category.sortOrder,
        productCount: sql<number>`COUNT(${product.id})`.as('productCount'),
      })
      .from(category)
      .innerJoin(product, eq(product.category, category.slug))
      .where(isNull(product.deletedAt))
      .groupBy(category.id)
      .orderBy(asc(category.sortOrder), asc(category.name));

    return res.json({ categories: rows });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch categories', detail: String(error) });
  }
}
