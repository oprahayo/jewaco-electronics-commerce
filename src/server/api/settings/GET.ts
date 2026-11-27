/**
 * GET /api/settings
 *
 * Returns storefront settings from the app_setting table.
 * This endpoint is public. Credentials and private configuration must never
 * be returned, including when the caller is an administrator.
 *
 * Returns: Record<string, string>
 */
import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { appSetting } from '../../db/schema.js';

// Fallback defaults if DB row is missing
const DEFAULTS: Record<string, string> = {
  whatsappNumber:      '2348165405958',
  supportWhatsapp:     '2348165405958',
  siteName:            'Jewaco',
  supportEmail:        'support@jewaco.ng',
  supportPhone:        '+2348165405958',
  paystackEnabled:     'true',
  bankTransferEnabled: 'true',
  cryptoEnabled:       'true',
  maintenanceMode:     'false',
};

// Explicit allowlist so newly added server settings stay private by default.
const PUBLIC_KEYS = new Set([
  ...Object.keys(DEFAULTS),
  'bankName', 'bankAccountName', 'bankAccountNumber',
  'cryptoWalletBTC', 'cryptoWalletETH', 'cryptoWalletUSDT',
  'fxRateBTC', 'fxRateETH', 'fxRateUSDT',
  'alertTickerMessages', 'offerSuggestedPercentages',
  'metaTitle', 'metaDescription', 'brandLogo', 'brandFavicon',
  'paystackPublicKey',
]);

export default async function handler(_req: Request, res: Response) {
  try {
    const rows = await db.select().from(appSetting);
    const map: Record<string, string> = { ...DEFAULTS };
    for (const row of rows) {
      if (PUBLIC_KEYS.has(row.key)) map[row.key] = row.value;
    }
    return res.json(map);
  } catch (error) {
    console.error('[settings GET]', error);
    // Return defaults on DB error so the site still works
    return res.json(DEFAULTS);
  }
}
