import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { heroSlide } from '../../../db/schema.js';
import { asc } from 'drizzle-orm';

/**
 * GET /api/admin/hero-slides
 * Fetch all hero slides ordered by sortOrder
 */
export default async function handler(req: Request, res: Response) {
  try {
    const slides = await db
      .select()
      .from(heroSlide)
      .orderBy(asc(heroSlide.sortOrder));

    return res.json({ slides });
  } catch (error) {
    console.error('[GET /api/admin/hero-slides]', error);
    return res.status(500).json({ error: 'Failed to fetch slides' });
  }
}
