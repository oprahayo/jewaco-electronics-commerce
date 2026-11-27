/**
 * GET /api/admin/customers
 *
 * Admin: returns all users with order stats.
 *
 * Query params:
 *   q      - search by name or email
 *   role   - filter by role (customer | store_keeper | manager | super_admin)
 *   page   - default 1
 *   limit  - default 30
 *
 * Returns: { customers: CustomerRow[], total: number }
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { user, order } from '../../../db/schema.js';
import { eq, desc, sql, like, and, or } from 'drizzle-orm';
import { auth } from '../../../../lib/auth/auth.js';

const ADMIN_ROLES = ['store_keeper', 'manager', 'super_admin'];

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const me = session.user as { role?: string };
    if (!ADMIN_ROLES.includes(me.role ?? '')) return res.status(403).json({ error: 'Forbidden' });

    const { q = '', role = '', page = '1', limit = '30' } = req.query as Record<string, string>;
    const pageNum  = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));

    const conditions = [];
    if (role) conditions.push(eq(user.role, role));
    if (q) {
      conditions.push(
        or(
          like(user.name, `%${q}%`),
          like(user.email, `%${q}%`),
        )!
      );
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, [{ count }]] = await Promise.all([
      db.select().from(user).where(where).orderBy(desc(user.createdAt)).limit(limitNum).offset((pageNum - 1) * limitNum),
      db.select({ count: sql<number>`count(*)` }).from(user).where(where),
    ]);

    // Enrich each user with order stats
    const enriched = await Promise.all(rows.map(async u => {
      const [stats] = await db
        .select({
          orderCount: sql<number>`count(*)`,
          totalSpent: sql<number>`coalesce(sum(cast(total as decimal(12,2))), 0)`,
          lastOrderAt: sql<string>`max(created_at)`,
        })
        .from(order)
        .where(eq(order.userId, u.id));

      return {
        id:           u.id,
        name:         u.name,
        email:        u.email,
        emailVerified: u.emailVerified,
        role:         u.role,
        image:        u.image,
        createdAt:    u.createdAt,
        updatedAt:    u.updatedAt,
        orderCount:   Number(stats?.orderCount ?? 0),
        totalSpent:   Number(stats?.totalSpent ?? 0),
        lastOrderAt:  stats?.lastOrderAt ?? null,
      };
    }));

    return res.json({ customers: enriched, total: Number(count) });
  } catch (error) {
    console.error('[admin/customers GET]', error);
    return res.status(500).json({ error: 'Failed to fetch customers', detail: String(error) });
  }
}
