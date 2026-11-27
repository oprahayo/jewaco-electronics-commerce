/**
 * POST /api/notifications/create
 *
 * Internal endpoint — creates a notification.
 * Callable from other API routes (offer accept, order placed, etc.)
 * or directly by admin users.
 *
 * Body:
 *   userId?   — target user id (null = admin broadcast)
 *   audience  — 'user' | 'admin'
 *   type      — NotificationType
 *   title     — short title
 *   body      — longer description
 *   link?     — deep-link path
 *   icon?     — icon override
 *
 * Returns: { notification }
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { notification } from '../../../db/schema.js';
import { randomUUID } from 'crypto';
import { auth } from '../../../../lib/auth/auth.js';
import type { NotificationType, NotificationAudience, NotificationIcon } from '../../../../lib/notifications.js';
import { notifIcon } from '../../../../lib/notifications.js';

const ADMIN_ROLES = ['manager', 'super_admin', 'store_keeper'];

export default async function handler(req: Request, res: Response) {
  try {
    // Must be authenticated admin to call this directly
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

    const me = session.user as { id: string; role?: string };
    if (!ADMIN_ROLES.includes(me.role ?? '')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const body = req.body as {
      userId?:   string | null;
      audience:  NotificationAudience;
      type:      NotificationType;
      title:     string;
      body:      string;
      link?:     string;
      icon?:     NotificationIcon;
    };

    if (!body.type || !body.title || !body.body || !body.audience) {
      return res.status(400).json({ error: 'type, title, body, audience are required' });
    }

    const id  = randomUUID();
    const now = new Date();

    await db.insert(notification).values({
      id,
      userId:    body.userId ?? null,
      audience:  body.audience,
      type:      body.type,
      title:     body.title,
      body:      body.body,
      link:      body.link ?? null,
      read:      false,
      icon:      body.icon ?? notifIcon(body.type),
      createdAt: now,
    });

    return res.status(201).json({
      notification: {
        id,
        userId:    body.userId ?? null,
        audience:  body.audience,
        type:      body.type,
        title:     body.title,
        body:      body.body,
        link:      body.link ?? null,
        read:      false,
        icon:      body.icon ?? notifIcon(body.type),
        createdAt: now.toISOString(),
      },
    });
  } catch (error) {
    console.error('[notifications create POST]', error);
    return res.status(500).json({ error: 'Failed to create notification', detail: String(error) });
  }
}
