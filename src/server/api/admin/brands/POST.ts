/**
 * POST /api/admin/brands
 * Creates a new brand.
 * Body: { name, logo?, sortOrder? }
 */
import type { Request, Response } from 'express';
import { db } from '../../../../server/db/client.js';
import { brand } from '../../../../server/db/schema.js';
import { eq } from 'drizzle-orm';
import { auth } from '../../../../lib/auth/auth.js';
import { randomUUID } from 'crypto';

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

    const { name, logo, sortOrder } = req.body as { name?: string; logo?: string; sortOrder?: number };
    if (!name?.trim()) return res.status(400).json({ error: 'name is required' });

    const slug = slugify(name.trim());
    const [existing] = await db.select({ id: brand.id }).from(brand).where(eq(brand.slug, slug)).limit(1);
    if (existing) return res.status(409).json({ error: 'A brand with this name already exists' });

    const now = new Date();
    const id  = randomUUID();
    await db.insert(brand).values({
      id,
      name:      name.trim(),
      slug,
      logo:      logo?.trim() || null,
      sortOrder: sortOrder ?? 0,
      createdAt: now,
      updatedAt: now,
    });

    const [row] = await db.select().from(brand).where(eq(brand.id, id)).limit(1);
    return res.status(201).json({ brand: row });
  } catch (error) {
    console.error('[admin/brands POST]', error);
    return res.status(500).json({ error: 'Failed to create brand', detail: String(error) });
  }
}
