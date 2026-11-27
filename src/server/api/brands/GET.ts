/**
 * GET /api/brands
 * Public — returns all brands for product form selects & catalogue filters.
 */
import type { Request, Response } from 'express';
import { db } from '../../../server/db/client.js';
import { brand } from '../../../server/db/schema.js';
import { asc } from 'drizzle-orm';

export default async function handler(_req: Request, res: Response) {
  try {
    const rows = await db.select().from(brand).orderBy(asc(brand.sortOrder), asc(brand.name));
    return res.json({ brands: rows });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch brands', detail: String(error) });
  }
}
