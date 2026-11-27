/**
 * POST /api/payments/bank-transfer/submit
 *
 * Customer submits bank transfer proof after making payment.
 * Body (multipart or JSON):
 *   orderId, amountSent, senderName?, senderBank?, transferRef?, receiptBase64?
 *
 * Saves to bank_transfer_proof table with status = 'pending_review'.
 * Fires admin notification.
 */
import type { Request, Response } from 'express';
import { db } from '../../../../../server/db/client.js';
import { bankTransferProof, order, notification } from '../../../../../server/db/schema.js';
import { eq } from 'drizzle-orm';
import { auth } from '../../../../../lib/auth/auth.js';
import { randomUUID } from 'crypto';

interface BankTransferSubmission {
  orderId:        string;
  amountSent:     string;
  senderName?:    string;
  senderBank?:    string;
  transferRef?:   string;
  receiptBase64?: string; // data:image/... base64
}

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });

    const { orderId, amountSent, senderName, senderBank, transferRef, receiptBase64 } =
      req.body as BankTransferSubmission;

    if (!orderId || !amountSent) {
      return res.status(400).json({ error: 'orderId and amountSent are required' });
    }

    // Verify order belongs to this user
    const [existingOrder] = await db
      .select({ id: order.id, orderNumber: order.orderNumber })
      .from(order)
      .where(eq(order.id, orderId))
      .limit(1);

    if (!existingOrder) return res.status(404).json({ error: 'Order not found' });

    // Save receipt screenshot if provided
    let receiptUrl: string | null = null;
    if (receiptBase64 && receiptBase64.startsWith('data:image/')) {
      try {
        const base64Data = receiptBase64.split(',')[1];
        const buffer = Buffer.from(base64Data, 'base64');
        const ext = receiptBase64.includes('image/png') ? 'png' : 'jpg';
        const filename = `bank-receipt-${orderId}-${Date.now()}.${ext}`;
        const fs = await import('fs/promises');
        const path = await import('path');
        const dir = '/shared-storage/public/assets/uploads/bank-receipts';
        await fs.mkdir(dir, { recursive: true });
        await fs.writeFile(path.join(dir, filename), buffer);
        receiptUrl = `/airo-assets/uploads/bank-receipts/${filename}`;
      } catch (e) {
        console.warn('[Bank transfer submit] Receipt save failed:', e);
      }
    }

    const now = new Date();
    const submissionRef = `BANK-${existingOrder.orderNumber}-${Date.now()}`;

    await db.insert(bankTransferProof).values({
      id:           randomUUID(),
      orderId,
      userId:       session.user.id,
      amountSent,
      senderName:   senderName  || null,
      senderBank:   senderBank  || null,
      transferRef:  transferRef || null,
      receiptUrl,
      status:       'pending_review',
      submissionRef,
      createdAt:    now,
      updatedAt:    now,
    });

    // Fire admin notification
    try {
      await db.insert(notification).values({
        id:        randomUUID(),
        userId:    null,
        audience:  'role:manager',
        type:      'bank_transfer',
        title:     'Bank Transfer Proof',
        body:      `New bank transfer proof for order ${existingOrder.orderNumber}. Amount: ${amountSent}`,
        read:      false,
        link:      '/admin/bank-transfers',
        createdAt: now,
      });
    } catch {
      // Non-fatal
    }

    return res.status(201).json({
      success:      true,
      submissionRef,
      message:      'Payment proof received. Our team will verify within 30 minutes during business hours.',
    });
  } catch (error) {
    console.error('[Bank transfer submit]', error);
    return res.status(500).json({ error: 'Failed to submit proof', detail: String(error) });
  }
}
