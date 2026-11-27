/**
 * DELETE /api/addresses/:id
 * Delete a delivery address owned by the authenticated user.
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

    const [existing] = await db
      .select()
      .from(userAddress)
      .where(and(eq(userAddress.id, id), eq(userAddress.userId, session.user.id)));

    if (!existing) return res.status(404).json({ error: 'Address not found' });

    await db.delete(userAddress).where(eq(userAddress.id, id));

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete address', message: String(error) });
  }
}
