import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { heroSlide } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';

/**
 * POST /api/admin/hero-slides/reorder
 * Update sortOrder for multiple slides
 */
export default async function handler(req: Request, res: Response) {
  try {
    const { slides } = req.body as { slides: { id: string; sortOrder: number }[] };

    if (!Array.isArray(slides)) {
      return res.status(400).json({ error: 'Invalid slides array' });
    }

    // Update each slide's sortOrder
    await Promise.all(
      slides.map(s =>
        db
          .update(heroSlide)
          .set({ sortOrder: s.sortOrder, updatedAt: new Date() })
          .where(eq(heroSlide.id, s.id))
      )
    );

    return res.json({ success: true });
  } catch (error) {
    console.error('[POST /api/admin/hero-slides/reorder]', error);
    return res.status(500).json({ error: 'Failed to reorder slides' });
  }
}
