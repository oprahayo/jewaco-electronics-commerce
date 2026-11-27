/**
 * POST /api/orders
 *
 * Creates an order from the current user's cart.
 * Clears cart after order creation.
 *
 * Body:
 *   paymentMethod  - 'paystack' | 'bank_transfer' | 'crypto'
 *   address        - { fullName, phone, street, city, state }
 *   notes?         - optional delivery notes
 *
 * Returns: { order }
 */
import type { Request, Response } from 'express';
import { db } from '../../../server/db/client.js';
import { cartItem, product, order, orderItem, notification } from '../../../server/db/schema.js';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { auth } from '../../../lib/auth/auth.js';
import { notifIcon } from '../../../lib/notifications.js';

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const seq = Math.floor(Math.random() * 9000) + 1000;
  return `JW-${y}-${seq}`;
}

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const userId = session.user.id;

    const { paymentMethod, address, notes } = req.body as {
      paymentMethod: string;
      address: { fullName: string; phone: string; street: string; city: string; state: string };
      notes?: string;
    };

    if (!paymentMethod || !address) {
      return res.status(400).json({ error: 'paymentMethod and address are required' });
    }

    // Fetch cart
    const cartRows = await db
      .select({ ci: cartItem, p: product })
      .from(cartItem)
      .innerJoin(product, eq(cartItem.productId, product.id))
      .where(eq(cartItem.userId, userId));

    if (cartRows.length === 0) return res.status(400).json({ error: 'Cart is empty' });

    // Calculate totals
    const subtotal = cartRows.reduce((s, r) => s + Number(r.p.price) * r.ci.quantity, 0);
    const deliveryFee = subtotal >= 50000 ? 0 : 3500;
    const total = subtotal + deliveryFee;

    const orderId      = randomUUID();
    const orderNumber  = generateOrderNumber();
    const now          = new Date();

    // Create order
    await db.insert(order).values({
      id:            orderId,
      orderNumber,
      userId,
      status:        'pending_payment',
      paymentMethod,
      subtotal:      String(subtotal),
      deliveryFee:   String(deliveryFee),
      total:         String(total),
      address,
      notes:         notes ?? null,
      createdAt:     now,
      updatedAt:     now,
    });

    // Create order items
    for (const r of cartRows) {
      const lineTotal = Number(r.p.price) * r.ci.quantity;
      await db.insert(orderItem).values({
        id:           randomUUID(),
        orderId,
        productId:    r.p.id,
        productName:  r.p.name,
        productImage: (r.p.images as string[])[0] ?? null,
        quantity:     r.ci.quantity,
        unitPrice:    String(Number(r.p.price)),
        lineTotal:    String(lineTotal),
      });
    }

    // Clear cart
    await db.delete(cartItem).where(eq(cartItem.userId, userId));

    // Notify customer
    await db.insert(notification).values({
      id:        randomUUID(),
      userId,
      audience:  'user',
      type:      'order_placed',
      title:     'Order placed!',
      body:      `Your order ${orderNumber} for ${new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',minimumFractionDigits:0}).format(total)} has been received.`,
      link:      '/history',
      read:      false,
      icon:      notifIcon('order_placed'),
      createdAt: now,
    });

    // Notify admins
    await db.insert(notification).values({
      id:        randomUUID(),
      userId:    null,
      audience:  'admin',
      type:      'order_placed',
      title:     'New order placed',
      body:      `Order ${orderNumber} — ${new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',minimumFractionDigits:0}).format(total)} via ${paymentMethod}`,
      link:      '/admin/orders',
      read:      false,
      icon:      notifIcon('order_placed'),
      createdAt: now,
    });

    const [createdOrder] = await db.select().from(order).where(eq(order.id, orderId)).limit(1);
    return res.status(201).json({
      order: {
        ...createdOrder,
        subtotal:    Number(createdOrder.subtotal),
        deliveryFee: Number(createdOrder.deliveryFee),
        total:       Number(createdOrder.total),
      },
    });
  } catch (error) {
    console.error('[orders POST]', error);
    return res.status(500).json({ error: 'Failed to create order', detail: String(error) });
  }
}
