/**
 * POST /api/admin/products
 * Creates a new product.
 */
import type { Request, Response } from 'express';
import { db } from '../../../../server/db/client.js';
import { product } from '../../../../server/db/schema.js';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { auth } from '../../../../lib/auth/auth.js';

const ADMIN_ROLES = ['store_keeper', 'manager', 'super_admin'];

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const me = session.user as { role?: string };
    if (!ADMIN_ROLES.includes(me.role ?? '')) return res.status(403).json({ error: 'Forbidden' });

    const body = req.body as {
      name: string; subtitle?: string; sku: string; category: string; brand: string;
      price: number; oldPrice?: number; stockStatus?: string; stockQty?: number;
      negotiationEnabled?: boolean; featured?: boolean; description?: string;
      images?: string[]; specifications?: { label: string; value: string }[]; tags?: string[];
    };

    if (!body.name || !body.sku || !body.category || !body.brand || !body.price) {
      return res.status(400).json({ error: 'name, sku, category, brand, price are required' });
    }

    // SKU uniqueness check
    const existing = await db.select({ id: product.id }).from(product).where(eq(product.sku, body.sku.toUpperCase())).limit(1);
    if (existing.length > 0) return res.status(409).json({ error: 'SKU already exists' });

    const id  = randomUUID();
    const now = new Date();
    const slug = slugify(body.name);

    await db.insert(product).values({
      id, slug,
      name:               body.name,
      subtitle:           body.subtitle ?? '',
      sku:                body.sku.toUpperCase(),
      price:              String(body.price),
      oldPrice:           body.oldPrice ? String(body.oldPrice) : null,
      images:             body.images ?? [],
      category:           body.category,
      brand:              body.brand,
      stockStatus:        body.stockStatus ?? 'in_stock',
      stockQty:           body.stockQty ?? 0,
      negotiationEnabled: body.negotiationEnabled ?? false,
      featured:           body.featured ?? false,
      description:        body.description ?? '',
      specifications:     body.specifications ?? [],
      tags:               body.tags ?? [],
      rating:             '0',
      reviewCount:        0,
      createdAt:          now,
      updatedAt:          now,
    });

    const [row] = await db.select().from(product).where(eq(product.id, id)).limit(1);
    return res.status(201).json({ product: { ...row, price: Number(row.price), oldPrice: row.oldPrice ? Number(row.oldPrice) : undefined, rating: Number(row.rating) } });
  } catch (error) {
    console.error('[admin/products POST]', error);
    return res.status(500).json({ error: 'Failed to create product', detail: String(error) });
  }
}
