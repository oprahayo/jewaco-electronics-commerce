/**
 * PATCH /api/admin/products/:id
 *
 * Currently supports:
 *   { restore: true }  — clears deleted_at, making the product active again
 */
import type { Request, Response } from 'express';
import { db } from '../../../../../server/db/client.js';
import { product } from '../../../../../server/db/schema.js';
import { eq } from 'drizzle-orm';
import { auth } from '../../../../../lib/auth/auth.js';

const ADMIN_ROLES = ['store_keeper', 'manager', 'super_admin'];

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const me = session.user as { role?: string };
    if (!ADMIN_ROLES.includes(me.role ?? '')) return res.status(403).json({ error: 'Forbidden' });

    const { id } = req.params as { id: string };
    const body = req.body as { restore?: boolean };

    const [existing] = await db
      .select({ id: product.id, deletedAt: product.deletedAt })
      .from(product)
      .where(eq(product.id, id))
      .limit(1);

    if (!existing) return res.status(404).json({ error: 'Product not found' });

    if (body.restore) {
      if (!existing.deletedAt) {
        return res.status(400).json({ error: 'Product is not deleted' });
      }
      await db
        .update(product)
        .set({ deletedAt: null, updatedAt: new Date() })
        .where(eq(product.id, id));

      const [restored] = await db.select().from(product).where(eq(product.id, id));
      return res.json({
        success: true,
        product: {
          ...restored,
          price:    Number(restored.price),
          oldPrice: restored.oldPrice ? Number(restored.oldPrice) : undefined,
          rating:   Number(restored.rating),
        },
      });
    }

    return res.status(400).json({ error: 'No valid operation specified' });
  } catch (error) {
    console.error('[admin/products PATCH]', error);
    return res.status(500).json({ error: 'Failed to update product', detail: String(error) });
  }
}
