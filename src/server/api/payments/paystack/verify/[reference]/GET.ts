/**
 * GET /api/payments/paystack/verify/:reference
 *
 * Verifies a Paystack transaction by reference.
 * Returns: { status, amount, email, orderId, paidAt }
 */
import type { Request, Response } from 'express';
import { getSecret } from '#airo/secrets';
import { db } from '../../../../../../server/db/client.js';
import { appSetting } from '../../../../../../server/db/schema.js';
import { eq } from 'drizzle-orm';

async function getPaystackSecretKey(): Promise<string | null> {
  // 1. DB-stored key takes priority (set via Admin → Settings → Payments)
  try {
    const rows = await db.select().from(appSetting).where(eq(appSetting.key, 'paystackSecretKey'));
    const val = rows[0]?.value;
    if (typeof val === 'string' && val) return val;
  } catch { /* fall through */ }
  // 2. Fall back to environment secret
  const envKey = getSecret('PAYSTACK_SECRET_KEY') as string | null | undefined;
  return envKey ?? null;
}

export default async function handler(req: Request, res: Response) {
  try {
    const { reference } = req.params as { reference: string };

    if (!reference) {
      return res.status(400).json({ error: 'reference is required' });
    }

    const secretKey = await getPaystackSecretKey();
    if (!secretKey) {
      return res.status(500).json({ error: 'Paystack secret key not configured. Set it in Admin → Settings → Payments.' });
    }

    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: { Authorization: `Bearer ${secretKey}` },
      }
    );

    const data = await response.json() as {
      status: boolean;
      message: string;
      data?: {
        status: string;
        amount: number;
        currency: string;
        paid_at: string;
        customer: { email: string };
        metadata?: { orderId?: string };
      };
    };

    if (!data.status || !data.data) {
      return res.status(400).json({ error: data.message || 'Verification failed' });
    }

    const tx = data.data;

    return res.json({
      status: tx.status,           // 'success' | 'failed' | 'abandoned'
      amount: tx.amount / 100,     // back to NGN
      currency: tx.currency,
      email: tx.customer.email,
      orderId: tx.metadata?.orderId,
      paidAt: tx.paid_at,
    });
  } catch (error) {
    console.error('[Paystack verify]', error);
    return res.status(500).json({ error: 'Failed to verify payment', detail: String(error) });
  }
}
