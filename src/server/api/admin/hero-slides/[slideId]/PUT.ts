import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { heroSlide } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';

/**
 * PUT /api/admin/hero-slides/:slideId
 * Update a hero slide
 */
export default async function handler(req: Request, res: Response) {
  try {
    const { slideId } = req.params;
    const { title, subtitle, image, ctaText, ctaLink, bgColor, sortOrder } = req.body;

    if (!title || !image) {
      return res.status(400).json({ error: 'Title and image are required' });
    }

    await db
      .update(heroSlide)
      .set({
        title,
        subtitle: subtitle || '',
        image,
        ctaText: ctaText || 'Shop Now',
        ctaLink: ctaLink || '/products',
        bgColor: bgColor || '#1a1a2e',
        sortOrder: sortOrder ?? 0,
        updatedAt: new Date(),
      })
      .where(eq(heroSlide.id, slideId));

    return res.json({ success: true });
  } catch (error) {
    console.error('[PUT /api/admin/hero-slides/:slideId]', error);
    return res.status(500).json({ error: 'Failed to update slide' });
  }
}
