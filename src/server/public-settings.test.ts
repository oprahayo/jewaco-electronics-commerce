import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Request, Response } from 'express';

const { from } = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock('./db/client.js', () => ({
  db: { select: () => ({ from }) },
}));

import handler from './api/settings/GET';

async function getSettings() {
  const json = vi.fn();
  await handler({} as Request, { json } as unknown as Response);
  return json.mock.calls[0][0] as Record<string, string>;
}

describe('public settings endpoint', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns storefront configuration and the public payment key', async () => {
    from.mockResolvedValue([
      { key: 'siteName', value: 'Jewaco' },
      { key: 'paystackPublicKey', value: 'public-key-fixture' },
      { key: 'bankName', value: 'Example bank' },
      { key: 'brandLogo', value: '/logo.png' },
    ]);
    expect(await getSettings()).toMatchObject({
      siteName: 'Jewaco', paystackPublicKey: 'public-key-fixture',
      bankName: 'Example bank', brandLogo: '/logo.png',
    });
  });

  it('does not return stored payment, SMTP, or unknown private settings', async () => {
    from.mockResolvedValue([
      { key: 'paystackSecretKey', value: 'private-payment-fixture' },
      { key: 'smtpPass', value: 'private-mail-fixture' },
      { key: 'smtpUser', value: 'private-user-fixture' },
      { key: 'smtpHost', value: 'private-host-fixture' },
      { key: 'futureApiToken', value: 'private-future-fixture' },
    ]);
    const data = await getSettings();
    expect(data).not.toHaveProperty('paystackSecretKey');
    expect(data).not.toHaveProperty('smtpPass');
    expect(data).not.toHaveProperty('smtpUser');
    expect(data).not.toHaveProperty('smtpHost');
    expect(data).not.toHaveProperty('futureApiToken');
    expect(JSON.stringify(data)).not.toContain('private-');
  });

  it('returns safe storefront defaults if the database is unavailable', async () => {
    from.mockRejectedValue(new Error('database unavailable'));
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const data = await getSettings();
      expect(data.siteName).toBe('Jewaco');
      expect(data).not.toHaveProperty('paystackSecretKey');
    } finally {
      log.mockRestore();
    }
  });
});
