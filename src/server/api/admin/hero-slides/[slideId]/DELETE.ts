import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { heroSlide } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';

/**
 * DELETE /api/admin/hero-slides/:slideId
 * Delete a hero slide
 */
export default async function handler(req: Request, res: Response) {
  try {
    const { slideId } = req.params;

    await db.delete(heroSlide).where(eq(heroSlide.id, slideId));

    return res.json({ success: true });
  } catch (error) {
    console.error('[DELETE /api/admin/hero-slides/:slideId]', error);
    return res.status(500).json({ error: 'Failed to delete slide' });
  }
}
