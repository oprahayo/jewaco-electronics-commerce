/**
 * POST /api/addresses
 * Create a new delivery address for the authenticated user.
 */
import type { Request, Response } from 'express';
import { db } from '../../../server/db/client.js';
import { userAddress } from '../../../server/db/schema.js';
import { eq } from 'drizzle-orm';
import { auth } from '../../../lib/auth/auth.js';
import { randomUUID } from 'crypto';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

    const { label, fullName, phone, street, city, state, isDefault } = req.body as {
      label?: string;
      fullName: string;
      phone: string;
      street: string;
      city: string;
      state: string;
      isDefault?: boolean;
    };

    if (!fullName || !phone || !street || !city || !state) {
      return res.status(400).json({ error: 'fullName, phone, street, city and state are required' });
    }

    const now = new Date();

    // If setting as default, unset all others first
    if (isDefault) {
      await db
        .update(userAddress)
        .set({ isDefault: false, updatedAt: now })
        .where(eq(userAddress.userId, session.user.id));
    }

    const id = randomUUID();
    await db.insert(userAddress).values({
      id,
      userId:    session.user.id,
      label:     label || 'Home',
      fullName,
      phone,
      street,
      city,
      state,
      isDefault: isDefault ?? false,
      createdAt: now,
      updatedAt: now,
    });

    const [created] = await db
      .select()
      .from(userAddress)
      .where(eq(userAddress.id, id));

    res.status(201).json({ address: created });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create address', message: String(error) });
  }
}
