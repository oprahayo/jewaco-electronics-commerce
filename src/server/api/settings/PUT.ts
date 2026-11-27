/**
 * PUT /api/settings
 *
 * Admin: upsert one or more settings keys.
 * Body: Record<string, string>  (only the keys you want to update)
 *
 * Returns: { success: true, updated: string[] }
 */
import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { appSetting } from '../../db/schema.js';
import { sql } from 'drizzle-orm';
import { auth } from '../../../lib/auth/auth.js';

const ADMIN_ROLES = ['store_keeper', 'manager', 'super_admin'];

// Keys that are allowed to be saved via this endpoint
const ALLOWED_KEYS = new Set([
  'whatsappNumber',
  'supportWhatsapp',
  'siteName',
  'supportEmail',
  'supportPhone',
  'paystackEnabled',
  'bankTransferEnabled',
  'cryptoEnabled',
  'maintenanceMode',
  'bankName',
  'bankAccountName',
  'bankAccountNumber',
  'cryptoWalletBTC',
  'cryptoWalletETH',
  'cryptoWalletUSDT',
  'fxRateBTC',
  'fxRateETH',
  'fxRateUSDT',
  'alertTickerMessages',
  'offerSuggestedPercentages',
  'metaTitle',
  'metaDescription',
  'smtpHost',
  'smtpPort',
  'smtpUser',
  'smtpPass',
  'brandLogo',
  'brandFavicon',
  'paystackPublicKey',
  'paystackSecretKey',
]);

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const me = session.user as { role?: string };
    if (!ADMIN_ROLES.includes(me.role ?? '')) return res.status(403).json({ error: 'Forbidden' });

    const body = req.body as Record<string, unknown>;
    if (!body || typeof body !== 'object') {
      return res.status(400).json({ error: 'Body must be a JSON object' });
    }

    const now = new Date();
    const updated: string[] = [];

    for (const [key, val] of Object.entries(body)) {
      if (!ALLOWED_KEYS.has(key)) continue;
      const value = typeof val === 'string' ? val : JSON.stringify(val);
      await db
        .insert(appSetting)
        .values({ key, value, updatedAt: now })
        .onDuplicateKeyUpdate({ set: { value: sql`VALUES(value)`, updatedAt: now } });
      updated.push(key);
    }

    return res.json({ success: true, updated });
  } catch (error) {
    console.error('[settings PUT]', error);
    return res.status(500).json({ error: 'Failed to save settings', detail: String(error) });
  }
}
