/**
 * PUT /api/admin/categories/:id
 * Updates a category.
 * Body: { name?, icon?, sortOrder? }
 */
import type { Request, Response } from 'express';
import { db } from '../../../../../server/db/client.js';
import { category } from '../../../../../server/db/schema.js';
import { eq, and, ne } from 'drizzle-orm';
import { auth } from '../../../../../lib/auth/auth.js';

const STAFF_ROLES = ['store_keeper', 'manager', 'super_admin'];

function slugify(str: string) {
  return str.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const me = session.user as { role?: string };
    if (!STAFF_ROLES.includes(me.role ?? '')) return res.status(403).json({ error: 'Forbidden' });

    const { id } = req.params as { id: string };
    const [existing] = await db.select().from(category).where(eq(category.id, id)).limit(1);
    if (!existing) return res.status(404).json({ error: 'Category not found' });

    const { name, icon, sortOrder } = req.body as { name?: string; icon?: string; sortOrder?: number };

    const updates: Partial<typeof existing> = { updatedAt: new Date() };
    if (name !== undefined) {
      const slug = slugify(name.trim());
      // Check slug uniqueness (excluding self)
      const [dup] = await db.select({ id: category.id }).from(category)
        .where(and(eq(category.slug, slug), ne(category.id, id))).limit(1);
      if (dup) return res.status(409).json({ error: 'A category with this name already exists' });
      updates.name = name.trim();
      updates.slug = slug;
    }
    if (icon      !== undefined) updates.icon      = icon.trim() || '📦';
    if (sortOrder !== undefined) updates.sortOrder = sortOrder;

    await db.update(category).set(updates).where(eq(category.id, id));
    const [row] = await db.select().from(category).where(eq(category.id, id)).limit(1);
    return res.json({ category: row });
  } catch (error) {
    console.error('[admin/categories PUT]', error);
    return res.status(500).json({ error: 'Failed to update category', detail: String(error) });
  }
}
