/**
 * DELETE /api/admin/products/:id
 *
 * Soft-delete: sets deleted_at to now.
 * The product remains in the DB and can be restored via PUT with { restore: true }.
 *
 * Query param:
 *   permanent=true  — permanently removes the row (only if already soft-deleted)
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
    const permanent = req.query.permanent === 'true';

    const [existing] = await db
      .select({ id: product.id, deletedAt: product.deletedAt })
      .from(product)
      .where(eq(product.id, id))
      .limit(1);

    if (!existing) return res.status(404).json({ error: 'Product not found' });

    if (permanent) {
      // Only allow permanent delete if already soft-deleted
      if (!existing.deletedAt) {
        return res.status(400).json({ error: 'Product must be soft-deleted before permanent deletion. Use DELETE without ?permanent=true first.' });
      }
      await db.delete(product).where(eq(product.id, id));
      return res.json({ success: true, permanent: true });
    }

    // Soft-delete
    await db
      .update(product)
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where(eq(product.id, id));

    return res.json({ success: true, permanent: false });
  } catch (error) {
    console.error('[admin/products DELETE]', error);
    return res.status(500).json({ error: 'Failed to delete product', detail: String(error) });
  }
}
