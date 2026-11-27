/**
 * DELETE /api/admin/categories/:id
 * Deletes a category. Warns if products still use it.
 */
import type { Request, Response } from 'express';
import { db } from '../../../../../server/db/client.js';
import { category, product } from '../../../../../server/db/schema.js';
import { eq, and, isNull } from 'drizzle-orm';
import { auth } from '../../../../../lib/auth/auth.js';

const STAFF_ROLES = ['store_keeper', 'manager', 'super_admin'];

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const me = session.user as { role?: string };
    if (!STAFF_ROLES.includes(me.role ?? '')) return res.status(403).json({ error: 'Forbidden' });

    const { id } = req.params as { id: string };
    const [existing] = await db.select().from(category).where(eq(category.id, id)).limit(1);
    if (!existing) return res.status(404).json({ error: 'Category not found' });

    // Count active products using this category
    const activeProducts = await db
      .select({ id: product.id })
      .from(product)
      .where(and(eq(product.category, existing.name), isNull(product.deletedAt)));

    if (activeProducts.length > 0) {
      return res.status(409).json({
        error: `Cannot delete — ${activeProducts.length} active product(s) still use this category. Reassign them first.`,
      });
    }

    await db.delete(category).where(eq(category.id, id));
    return res.json({ success: true });
  } catch (error) {
    console.error('[admin/categories DELETE]', error);
    return res.status(500).json({ error: 'Failed to delete category', detail: String(error) });
  }
}
