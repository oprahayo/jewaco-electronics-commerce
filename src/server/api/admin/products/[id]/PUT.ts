/**
 * PUT /api/admin/products/:id
 * Updates an existing product.
 */
import type { Request, Response } from 'express';
import { db } from '../../../../../server/db/client.js';
import { product } from '../../../../../server/db/schema.js';
import { eq, and, ne } from 'drizzle-orm';
import { auth } from '../../../../../lib/auth/auth.js';

const ADMIN_ROLES = ['store_keeper', 'manager', 'super_admin'];

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const me = session.user as { role?: string };
    if (!ADMIN_ROLES.includes(me.role ?? '')) return res.status(403).json({ error: 'Forbidden' });

    const { id } = req.params as { id: string };
    const body = req.body as Partial<{
      name: string; subtitle: string; sku: string; category: string; brand: string;
      price: number; oldPrice: number | null; stockStatus: string; stockQty: number;
      negotiationEnabled: boolean; featured: boolean; description: string;
      images: string[]; specifications: { label: string; value: string }[]; tags: string[];
    }>;

    // Check product exists
    const [existing] = await db.select({ id: product.id }).from(product).where(eq(product.id, id)).limit(1);
    if (!existing) return res.status(404).json({ error: 'Product not found' });

    // SKU conflict check (exclude self)
    if (body.sku) {
      const conflict = await db.select({ id: product.id }).from(product)
        .where(and(eq(product.sku, body.sku.toUpperCase()), ne(product.id, id))).limit(1);
      if (conflict.length > 0) return res.status(409).json({ error: 'SKU already in use' });
    }

    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (body.name !== undefined)               updates.name               = body.name;
    if (body.subtitle !== undefined)           updates.subtitle           = body.subtitle;
    if (body.sku !== undefined)                updates.sku                = body.sku.toUpperCase();
    if (body.category !== undefined)           updates.category           = body.category;
    if (body.brand !== undefined)              updates.brand              = body.brand;
    if (body.price !== undefined)              updates.price              = String(body.price);
    if (body.oldPrice !== undefined)           updates.oldPrice           = body.oldPrice ? String(body.oldPrice) : null;
    if (body.stockStatus !== undefined)        updates.stockStatus        = body.stockStatus;
    if (body.stockQty !== undefined)           updates.stockQty           = body.stockQty;
    if (body.negotiationEnabled !== undefined) updates.negotiationEnabled = body.negotiationEnabled;
    if (body.featured !== undefined)           updates.featured           = body.featured;
    if (body.description !== undefined)        updates.description        = body.description;
    if (body.images !== undefined)             updates.images             = body.images;
    if (body.specifications !== undefined)     updates.specifications     = body.specifications;
    if (body.tags !== undefined)               updates.tags               = body.tags;

    await db.update(product).set(updates).where(eq(product.id, id));
    const [row] = await db.select().from(product).where(eq(product.id, id)).limit(1);
    return res.json({ product: { ...row, price: Number(row.price), oldPrice: row.oldPrice ? Number(row.oldPrice) : undefined, rating: Number(row.rating) } });
  } catch (error) {
    console.error('[admin/products PUT]', error);
    return res.status(500).json({ error: 'Failed to update product', detail: String(error) });
  }
}
