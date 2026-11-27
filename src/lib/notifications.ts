/**
 * Jewaco — Notification types & helpers (shared client + server)
 */

export type NotificationIcon =
  | 'order'
  | 'offer'
  | 'payment'
  | 'stock'
  | 'user'
  | 'crypto'
  | 'system';

export type NotificationAudience = 'user' | 'admin';

export type NotificationType =
  // Customer-facing
  | 'order_placed'
  | 'order_shipped'
  | 'order_delivered'
  | 'order_cancelled'
  | 'offer_accepted'
  | 'offer_rejected'
  | 'offer_countered'
  | 'payment_confirmed'
  | 'payment_failed'
  // Admin-facing
  | 'offer_received'
  | 'crypto_proof_submitted'
  | 'new_customer'
  | 'kyc_submitted'
  | 'low_stock'
  | 'system';

export interface AppNotification {
  id: string;
  userId: string | null;
  audience: NotificationAudience;
  type: NotificationType;
  title: string;
  body: string;
  link?: string | null;
  read: boolean;
  icon?: NotificationIcon | null;
  createdAt: string; // ISO string
}

/** Map notification type → default icon */
export function notifIcon(type: NotificationType): NotificationIcon {
  if (type.startsWith('order_'))   return 'order';
  if (type.startsWith('offer_'))   return 'offer';
  if (type.startsWith('payment_')) return 'payment';
  if (type === 'crypto_proof_submitted') return 'crypto';
  if (type === 'low_stock')        return 'stock';
  if (type === 'new_customer' || type === 'kyc_submitted') return 'user';
  return 'system';
}

/** Relative time string — "2 min ago", "3 hrs ago", "Yesterday" */
export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins  = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days  = Math.floor(diff / 86_400_000);
  if (mins  < 1)   return 'Just now';
  if (mins  < 60)  return `${mins} min ago`;
  if (hours < 24)  return `${hours} hr${hours > 1 ? 's' : ''} ago`;
  if (days  === 1) return 'Yesterday';
  return `${days} days ago`;
}
