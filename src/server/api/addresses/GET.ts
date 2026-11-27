/**
 * GET /api/addresses
 * Returns all saved delivery addresses for the authenticated user.
 */
import type { Request, Response } from 'express';
import { db } from '../../../server/db/client.js';
import { userAddress } from '../../../server/db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { auth } from '../../../lib/auth/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

    const addresses = await db
      .select()
      .from(userAddress)
      .where(eq(userAddress.userId, session.user.id))
      .orderBy(desc(userAddress.isDefault), desc(userAddress.createdAt));

    res.json({ addresses });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch addresses', message: String(error) });
  }
}
