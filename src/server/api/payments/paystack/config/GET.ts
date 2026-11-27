/**
 * GET /api/payments/paystack/config
 *
 * Returns the Paystack public key for the frontend.
 * Tries env secret first, then DB-stored key from admin settings.
 * Safe to call from the browser — only exposes the PUBLIC key.
 */
import type { Request, Response } from 'express';
import { getSecret } from '#airo/secrets';
import { db } from '../../../../db/client.js';
import { appSetting } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';

export default async function handler(_req: Request, res: Response) {
  try {
    // 1. DB-stored key takes priority (set via Admin → Settings → Payments)
    const rows = await db.select().from(appSetting).where(eq(appSetting.key, 'paystackPublicKey'));
    const val = rows[0]?.value;
    if (typeof val === 'string' && val) return res.json({ publicKey: val });

    // 2. Fall back to env secret
    const envKey = getSecret('PAYSTACK_PUBLIC_KEY') as string | null | undefined;
    return res.json({ publicKey: envKey ?? null });
  } catch (error) {
    console.error('[paystack/config GET]', error);
    return res.status(500).json({ error: 'Failed to fetch Paystack config' });
  }
}
