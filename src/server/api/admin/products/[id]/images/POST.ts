/**
 * POST /api/admin/products/:id/images
 * Appends image URLs to a product.
 * Body: { urls: string[] }
 */
import type { Request, Response } from 'express';
import { db } from '../../../../../../server/db/client.js';
import { product } from '../../../../../../server/db/schema.js';
import { eq } from 'drizzle-orm';
import { auth } from '../../../../../../lib/auth/auth.js';

const ADMIN_ROLES = ['store_keeper', 'manager', 'super_admin'];

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const me = session.user as { role?: string };
    if (!ADMIN_ROLES.includes(me.role ?? '')) return res.status(403).json({ error: 'Forbidden' });

    const { id } = req.params as { id: string };
    const { urls } = req.body as { urls: string[] };
    if (!Array.isArray(urls) || urls.length === 0) return res.status(400).json({ error: 'urls array required' });

    const [row] = await db.select({ images: product.images }).from(product).where(eq(product.id, id)).limit(1);
    if (!row) return res.status(404).json({ error: 'Product not found' });

    const merged = [...(row.images as string[]), ...urls];
    await db.update(product).set({ images: merged, updatedAt: new Date() }).where(eq(product.id, id));
    return res.json({ images: merged });
  } catch (error) {
    console.error('[admin/products images POST]', error);
    return res.status(500).json({ error: 'Failed to add images', detail: String(error) });
  }
}
