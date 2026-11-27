/**
 * POST /api/notifications/mark-read
 *
 * Marks one or all notifications as read for the current user.
 *
 * Body:
 *   { id: string }        — mark single notification read
 *   { all: true }         — mark ALL unread as read
 *
 * Returns: { success: true, updated: number }
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { notification } from '../../../db/schema.js';
import { eq, and, or } from 'drizzle-orm';
import { auth } from '../../../../lib/auth/auth.js';

const ADMIN_ROLES = ['manager', 'super_admin', 'store_keeper'];

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

    const me = session.user as { id: string; role?: string };
    const isAdmin = ADMIN_ROLES.includes(me.role ?? '');

    const body = req.body as { id?: string; all?: boolean };

    // Audience filter — same logic as GET
    const audienceFilter = isAdmin
      ? or(eq(notification.audience, 'admin'), eq(notification.userId, me.id))
      : eq(notification.userId, me.id);

    if (body.all) {
      // Mark all unread as read
      const result = await db
        .update(notification)
        .set({ read: true })
        .where(and(audienceFilter, eq(notification.read, false)));

      return res.json({ success: true, updated: (result as unknown as { affectedRows: number }).affectedRows ?? 0 });
    }

    if (body.id) {
      // Mark single notification read (must belong to this user's scope)
      await db
        .update(notification)
        .set({ read: true })
        .where(and(eq(notification.id, body.id), audienceFilter));

      return res.json({ success: true, updated: 1 });
    }

    return res.status(400).json({ error: 'Provide id or all:true' });
  } catch (error) {
    console.error('[notifications mark-read POST]', error);
    return res.status(500).json({ error: 'Failed to mark read', detail: String(error) });
  }
}
