/**
 * POST /api/payments/paystack/initialize
 *
 * Initializes a Paystack transaction.
 * Body: { email, amount (kobo), orderId, callbackUrl }
 * Returns: { authorization_url, access_code, reference }
 */
import type { Request, Response } from 'express';
import { getSecret } from '#airo/secrets';
import { db } from '../../../../db/client.js';
import { appSetting } from '../../../../db/schema.js';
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
    const { email, amount, orderId, callbackUrl } = req.body as {
      email: string;
      amount: number;       // in kobo (NGN × 100)
      orderId: string;
      callbackUrl: string;
    };

    if (!email || !amount || !orderId) {
      return res.status(400).json({ error: 'email, amount, and orderId are required' });
    }

    const secretKey = await getPaystackSecretKey();
    if (!secretKey) {
      return res.status(500).json({ error: 'Paystack secret key not configured. Set it in Admin → Settings → Payments.' });
    }

    const response = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        amount: Math.round(amount), // kobo
        reference: `JWCO-${orderId}-${Date.now()}`,
        callback_url: callbackUrl,
        metadata: {
          orderId,
          custom_fields: [
            { display_name: 'Order ID', variable_name: 'order_id', value: orderId },
          ],
        },
        channels: ['card', 'bank', 'ussd', 'qr', 'mobile_money', 'bank_transfer'],
      }),
    });

    const data = await response.json() as {
      status: boolean;
      message: string;
      data?: { authorization_url: string; access_code: string; reference: string };
    };

    if (!data.status || !data.data) {
      return res.status(400).json({ error: data.message || 'Paystack initialization failed' });
    }

    return res.json({
      authorization_url: data.data.authorization_url,
      access_code: data.data.access_code,
      reference: data.data.reference,
    });
  } catch (error) {
    console.error('[Paystack initialize]', error);
    return res.status(500).json({ error: 'Failed to initialize payment', detail: String(error) });
  }
}
