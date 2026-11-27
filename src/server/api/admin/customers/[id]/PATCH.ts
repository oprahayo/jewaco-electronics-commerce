/**
 * PATCH /api/admin/customers/:id
 *
 * Admin: update a customer's role or emailVerified status.
 * Body: { role?: string; emailVerified?: boolean; banned?: boolean }
 *
 * Returns: { success: true, user: updatedUser }
 */
import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { user } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { auth } from '../../../../../lib/auth/auth.js';

const ADMIN_ROLES = ['store_keeper', 'manager', 'super_admin'];
const ALLOWED_ROLES = ['customer', 'store_keeper', 'manager', 'super_admin'];

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const me = session.user as { role?: string; id: string };
    if (!ADMIN_ROLES.includes(me.role ?? '')) return res.status(403).json({ error: 'Forbidden' });

    const { id } = req.params as { id: string };
    const { role, emailVerified } = req.body as { role?: string; emailVerified?: boolean };

    // Prevent self-demotion
    if (id === me.id && role && role !== me.role) {
      return res.status(400).json({ error: 'You cannot change your own role' });
    }

    // Validate role
    if (role && !ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({ error: `Invalid role. Must be one of: ${ALLOWED_ROLES.join(', ')}` });
    }

    const [existing] = await db.select().from(user).where(eq(user.id, id)).limit(1);
    if (!existing) return res.status(404).json({ error: 'User not found' });

    const updates: Partial<typeof existing> = { updatedAt: new Date() };
    if (role !== undefined) updates.role = role;
    if (emailVerified !== undefined) updates.emailVerified = emailVerified;

    await db.update(user).set(updates).where(eq(user.id, id));

    const [updated] = await db.select().from(user).where(eq(user.id, id)).limit(1);
    return res.json({ success: true, user: updated });
  } catch (error) {
    console.error('[admin/customers PATCH]', error);
    return res.status(500).json({ error: 'Failed to update customer', detail: String(error) });
  }
}
