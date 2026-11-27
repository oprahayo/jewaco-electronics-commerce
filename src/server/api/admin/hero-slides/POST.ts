import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { heroSlide } from '../../../db/schema.js';

/**
 * POST /api/admin/hero-slides
 * Create a new hero slide
 */
export default async function handler(req: Request, res: Response) {
  try {
    const { title, subtitle, image, ctaText, ctaLink, bgColor, sortOrder } = req.body;

    if (!title || !image) {
      return res.status(400).json({ error: 'Title and image are required' });
    }

    const [slide] = await db.insert(heroSlide).values({
      title,
      subtitle: subtitle || '',
      image,
      ctaText: ctaText || 'Shop Now',
      ctaLink: ctaLink || '/products',
      bgColor: bgColor || '#1a1a2e',
      sortOrder: sortOrder ?? 0,
    });

    return res.json({ slide, success: true });
  } catch (error) {
    console.error('[POST /api/admin/hero-slides]', error);
    return res.status(500).json({ error: 'Failed to create slide' });
  }
}
