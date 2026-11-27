/**
 * GET /api/admin/categories
 * Returns all categories ordered by sortOrder, name.
 * Accessible by store_keeper, manager, super_admin.
 */
import type { Request, Response } from 'express';
import { db } from '../../../../server/db/client.js';
import { category } from '../../../../server/db/schema.js';
import { asc } from 'drizzle-orm';
import { auth } from '../../../../lib/auth/auth.js';

const STAFF_ROLES = ['store_keeper', 'manager', 'super_admin'];

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const me = session.user as { role?: string };
    if (!STAFF_ROLES.includes(me.role ?? '')) return res.status(403).json({ error: 'Forbidden' });

    const rows = await db
      .select()
      .from(category)
      .orderBy(asc(category.sortOrder), asc(category.name));

    return res.json({ categories: rows });
  } catch (error) {
    console.error('[admin/categories GET]', error);
    return res.status(500).json({ error: 'Failed to fetch categories', detail: String(error) });
  }
}
