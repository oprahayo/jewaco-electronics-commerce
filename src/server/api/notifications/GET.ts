/**
 * GET /api/notifications
 *
 * Returns notifications for the authenticated user.
 *
 * Rules:
 *  - Customer: rows where userId = me  (audience = 'user')
 *  - Admin/Manager/Super_admin: rows where audience = 'admin'
 *    PLUS rows where userId = me (their personal notifications)
 *
 * Query params:
 *   unread_only  = '1'  — only unread
 *   limit        = 30   (max 100)
 *   page         = 1
 *
 * Returns: { notifications: AppNotification[], unreadCount: number, total: number }
 */
import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { notification } from '../../db/schema.js';
import { eq, or, and, desc, sql } from 'drizzle-orm';
import { auth } from '../../../lib/auth/auth.js';
import type { AppNotification } from '../../../lib/notifications.js';

const ADMIN_ROLES = ['manager', 'super_admin', 'store_keeper'];

export default async function handler(req: Request, res: Response) {
  try {
    // ── Auth ──────────────────────────────────────────────────────────────────
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

    const me = session.user as { id: string; role?: string };
    const isAdmin = ADMIN_ROLES.includes(me.role ?? '');

    const { unread_only = '', limit = '30', page = '1' } = req.query as Record<string, string>;
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const pageNum  = Math.max(1, parseInt(page, 10));
    const offset   = (pageNum - 1) * limitNum;

    // ── Build WHERE ───────────────────────────────────────────────────────────
    // Admin sees: admin-broadcast rows + their own user rows
    // Customer sees: only their own user rows
    const audienceFilter = isAdmin
      ? or(
          eq(notification.audience, 'admin'),
          eq(notification.userId, me.id)
        )
      : eq(notification.userId, me.id);

    const whereClause = unread_only === '1'
      ? and(audienceFilter, eq(notification.read, false))
      : audienceFilter;

    // ── Query ─────────────────────────────────────────────────────────────────
    const rows = await db
      .select()
      .from(notification)
      .where(whereClause)
      .orderBy(desc(notification.createdAt))
      .limit(limitNum)
      .offset(offset);

    // Unread count (always full, not filtered by unread_only)
    const [{ count: unreadCount }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(notification)
      .where(and(audienceFilter, eq(notification.read, false)));

    const [{ count: total }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(notification)
      .where(whereClause);

    const notifications: AppNotification[] = rows.map(r => ({
      id:        r.id,
      userId:    r.userId,
      audience:  r.audience as AppNotification['audience'],
      type:      r.type as AppNotification['type'],
      title:     r.title,
      body:      r.body,
      link:      r.link,
      read:      r.read,
      icon:      r.icon as AppNotification['icon'],
      createdAt: r.createdAt.toISOString(),
    }));

    return res.json({ notifications, unreadCount: Number(unreadCount), total: Number(total) });
  } catch (error) {
    console.error('[notifications GET]', error);
    return res.status(500).json({ error: 'Failed to fetch notifications', detail: String(error) });
  }
}
