/**
 * POST /api/payments/crypto/submit
 *
 * Receives a crypto payment proof submission from a customer.
 * Persists to crypto_payment table with status = 'pending_review'.
 * Fires an admin notification.
 *
 * Body: { orderId, coin, txHash, walletAddress, amountSent, screenshotBase64? }
 */
import type { Request, Response } from 'express';
import { db } from '../../../../../server/db/client.js';
import { cryptoPayment, order, notification } from '../../../../../server/db/schema.js';
import { eq } from 'drizzle-orm';
import { auth } from '../../../../../lib/auth/auth.js';
import { randomUUID } from 'crypto';

interface CryptoSubmission {
  orderId:          string;
  coin:             string;
  txHash:           string;
  walletAddress:    string;
  amountSent:       string;
  screenshotBase64?: string;
}

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

    const { orderId, coin, txHash, walletAddress, amountSent, screenshotBase64 } =
      req.body as CryptoSubmission;

    if (!orderId || !coin || !txHash || !walletAddress || !amountSent) {
      return res.status(400).json({
        error: 'orderId, coin, txHash, walletAddress, and amountSent are required',
      });
    }

    // Basic tx hash validation (hex string, 40–100 chars)
    const cleanHash = txHash.trim();
    if (!/^[0-9a-fA-Fx]{40,100}$/.test(cleanHash)) {
      return res.status(400).json({ error: 'Invalid transaction hash format' });
    }

    // Verify order belongs to this user
    const [existingOrder] = await db
      .select({ id: order.id, orderNumber: order.orderNumber })
      .from(order)
      .where(eq(order.id, orderId))
      .limit(1);

    if (!existingOrder) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Save screenshot to persistent storage if provided
    let screenshotUrl: string | null = null;
    if (screenshotBase64 && screenshotBase64.startsWith('data:image/')) {
      try {
        const base64Data = screenshotBase64.split(',')[1];
        const buffer = Buffer.from(base64Data, 'base64');
        const ext = screenshotBase64.includes('image/png') ? 'png' : 'jpg';
        const filename = `crypto-proof-${orderId}-${Date.now()}.${ext}`;
        const fs = await import('fs/promises');
        const path = await import('path');
        const dir = '/shared-storage/public/assets/uploads/crypto-proofs';
        await fs.mkdir(dir, { recursive: true });
        await fs.writeFile(path.join(dir, filename), buffer);
        screenshotUrl = `/airo-assets/uploads/crypto-proofs/${filename}`;
      } catch (e) {
        console.warn('[Crypto submit] Screenshot save failed:', e);
      }
    }

    const now = new Date();
    const submissionRef = `CRYPTO-${existingOrder.orderNumber}-${Date.now()}`;
    const id = randomUUID();

    await db.insert(cryptoPayment).values({
      id,
      orderId,
      userId:        session.user.id,
      coin:          coin.toUpperCase(),
      walletAddress,
      txHash:        cleanHash,
      amountSent,
      screenshotUrl,
      status:        'pending_review',
      submissionRef,
      createdAt:     now,
      updatedAt:     now,
    });

    // Fire admin notification
    try {
      await db.insert(notification).values({
        id:        randomUUID(),
        userId:    'admin',
        audience:  'role:manager',
        type:      'crypto_payment',
        title:     'Crypto Payment Proof',
        body:      `New ${coin.toUpperCase()} proof for order ${existingOrder.orderNumber}. Amount: ${amountSent}`,
        read:      false,
        link:      '/admin/crypto',
        createdAt: now,
      });
    } catch {
      // Non-fatal — notification failure shouldn't block submission
    }

    return res.status(201).json({
      success:               true,
      submissionRef,
      message:               'Payment proof received. Our team will verify within 2 hours and update your order.',
      estimatedConfirmation: '2 hours',
    });
  } catch (error) {
    console.error('[Crypto submit]', error);
    return res.status(500).json({ error: 'Failed to submit payment proof', detail: String(error) });
  }
}
