/**
 * PUT /api/addresses/:id
 * Update a delivery address owned by the authenticated user.
 */
import type { Request, Response } from 'express';
import { db } from '../../../../server/db/client.js';
import { userAddress } from '../../../../server/db/schema.js';
import { eq, and } from 'drizzle-orm';
import { auth } from '../../../../lib/auth/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

    const { id } = req.params;
    const { label, fullName, phone, street, city, state, isDefault } = req.body as {
      label?: string;
      fullName?: string;
      phone?: string;
      street?: string;
      city?: string;
      state?: string;
      isDefault?: boolean;
    };

    const now = new Date();

    const [existing] = await db
      .select()
      .from(userAddress)
      .where(and(eq(userAddress.id, id), eq(userAddress.userId, session.user.id)));

    if (!existing) return res.status(404).json({ error: 'Address not found' });

    if (isDefault) {
      await db
        .update(userAddress)
        .set({ isDefault: false, updatedAt: now })
        .where(eq(userAddress.userId, session.user.id));
    }

    await db
      .update(userAddress)
      .set({
        ...(label     !== undefined && { label }),
        ...(fullName  !== undefined && { fullName }),
        ...(phone     !== undefined && { phone }),
        ...(street    !== undefined && { street }),
        ...(city      !== undefined && { city }),
        ...(state     !== undefined && { state }),
        ...(isDefault !== undefined && { isDefault }),
        updatedAt: now,
      })
      .where(eq(userAddress.id, id));

    const [updated] = await db.select().from(userAddress).where(eq(userAddress.id, id));
    res.json({ address: updated });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update address', message: String(error) });
  }
}
