/**
 * Drizzle ORM schema — Jewaco Electronics
 *
 * Tables:
 *  - user         : BetterAuth users + Jewaco role column
 *  - session      : BetterAuth sessions
 *  - account      : BetterAuth OAuth accounts
 *  - verification : BetterAuth email verification tokens
 *  - notification : In-app notifications
 *  - product      : Product catalogue
 *  - cart_item    : Per-user cart (server-side)
 *  - order        : Customer orders
 *  - order_item   : Line items per order
 *  - offer        : Price negotiation offers
 *  - offer_event  : Offer timeline events
 *  - wishlist     : User's saved/bookmarked products
 *  - app_setting  : Key-value store for admin-configurable settings
 *
 * After modifying this file:
 *  1. npx drizzle-kit generate
 *  2. npx drizzle-kit migrate
 */

import {
  mysqlTable,
  varchar,
  text,
  boolean,
  timestamp,
  int,
  decimal,
  json,
} from 'drizzle-orm/mysql-core';

// ── User ──────────────────────────────────────────────────────────────────────
export const user = mysqlTable('user', {
  id:            varchar('id', { length: 36 }).primaryKey(),
  name:          varchar('name', { length: 255 }).notNull(),
  email:         varchar('email', { length: 255 }).notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image:         text('image'),
  role:          varchar('role', { length: 32 }).notNull().default('customer'),
  createdAt:     timestamp('created_at').notNull(),
  updatedAt:     timestamp('updated_at').notNull(),
});

// ── Session ───────────────────────────────────────────────────────────────────
export const session = mysqlTable('session', {
  id:             varchar('id', { length: 36 }).primaryKey(),
  expiresAt:      timestamp('expires_at').notNull(),
  token:          varchar('token', { length: 255 }).notNull().unique(),
  createdAt:      timestamp('created_at').notNull(),
  updatedAt:      timestamp('updated_at').notNull(),
  ipAddress:      text('ip_address'),
  userAgent:      text('user_agent'),
  userId:         varchar('user_id', { length: 36 }).notNull().references(() => user.id, { onDelete: 'cascade' }),
});

// ── Account (OAuth) ───────────────────────────────────────────────────────────
export const account = mysqlTable('account', {
  id:                    varchar('id', { length: 36 }).primaryKey(),
  accountId:             text('account_id').notNull(),
  providerId:            text('provider_id').notNull(),
  userId:                varchar('user_id', { length: 36 }).notNull().references(() => user.id, { onDelete: 'cascade' }),
  accessToken:           text('access_token'),
  refreshToken:          text('refresh_token'),
  idToken:               text('id_token'),
  accessTokenExpiresAt:  timestamp('access_token_expires_at'),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
  scope:                 text('scope'),
  password:              text('password'),
  createdAt:             timestamp('created_at').notNull(),
  updatedAt:             timestamp('updated_at').notNull(),
});

// ── Verification ──────────────────────────────────────────────────────────────
export const verification = mysqlTable('verification', {
  id:         varchar('id', { length: 36 }).primaryKey(),
  identifier: text('identifier').notNull(),
  value:      text('value').notNull(),
  expiresAt:  timestamp('expires_at').notNull(),
  createdAt:  timestamp('created_at'),
  updatedAt:  timestamp('updated_at'),
});

// ── Notifications ─────────────────────────────────────────────────────────────
export const notification = mysqlTable('notification', {
  id:        varchar('id', { length: 36 }).primaryKey(),
  userId:    varchar('user_id', { length: 36 }),
  audience:  varchar('audience', { length: 16 }).notNull().default('user'),
  type:      varchar('type', { length: 64 }).notNull(),
  title:     varchar('title', { length: 255 }).notNull(),
  body:      text('body').notNull(),
  link:      varchar('link', { length: 512 }),
  read:      boolean('read').notNull().default(false),
  icon:      varchar('icon', { length: 32 }),
  createdAt: timestamp('created_at').notNull(),
});

// ── Product ───────────────────────────────────────────────────────────────────
// images, specifications, tags stored as JSON arrays/objects
export const product = mysqlTable('product', {
  id:                  varchar('id', { length: 36 }).primaryKey(),
  name:                varchar('name', { length: 255 }).notNull(),
  subtitle:            varchar('subtitle', { length: 255 }).notNull().default(''),
  slug:                varchar('slug', { length: 255 }).notNull().unique(),
  sku:                 varchar('sku', { length: 100 }).notNull().unique(),
  price:               decimal('price', { precision: 12, scale: 2 }).notNull(),
  oldPrice:            decimal('old_price', { precision: 12, scale: 2 }),
  // JSON array of image URLs
  images:              json('images').notNull().$type<string[]>().default([]),
  category:            varchar('category', { length: 100 }).notNull(),
  brand:               varchar('brand', { length: 100 }).notNull(),
  stockStatus:         varchar('stock_status', { length: 32 }).notNull().default('in_stock'),
  stockQty:            int('stock_qty').notNull().default(0),
  negotiationEnabled:  boolean('negotiation_enabled').notNull().default(false),
  featured:            boolean('featured').notNull().default(false),
  description:         text('description').notNull().default(''),
  // JSON array of { label, value }
  specifications:      json('specifications').notNull().$type<{ label: string; value: string }[]>().default([]),
  // JSON array of strings
  tags:                json('tags').notNull().$type<string[]>().default([]),
  rating:              decimal('rating', { precision: 3, scale: 2 }).notNull().default('0'),
  reviewCount:         int('review_count').notNull().default(0),
  createdAt:           timestamp('created_at').notNull(),
  updatedAt:           timestamp('updated_at').notNull(),
  // Soft-delete: null = active, timestamp = deleted
  deletedAt:           timestamp('deleted_at'),
});

// ── Cart Item ─────────────────────────────────────────────────────────────────
export const cartItem = mysqlTable('cart_item', {
  id:        varchar('id', { length: 36 }).primaryKey(),
  userId:    varchar('user_id', { length: 36 }).notNull().references(() => user.id, { onDelete: 'cascade' }),
  productId: varchar('product_id', { length: 36 }).notNull().references(() => product.id, { onDelete: 'cascade' }),
  quantity:  int('quantity').notNull().default(1),
  offerId:   varchar('offer_id', { length: 36 }), // Link to accepted offer for special pricing
  createdAt: timestamp('created_at').notNull(),
  updatedAt: timestamp('updated_at').notNull(),
});

// ── Order ─────────────────────────────────────────────────────────────────────
export const order = mysqlTable('order', {
  id:            varchar('id', { length: 36 }).primaryKey(),
  orderNumber:   varchar('order_number', { length: 32 }).notNull().unique(),
  userId:        varchar('user_id', { length: 36 }).notNull().references(() => user.id),
  status:        varchar('status', { length: 32 }).notNull().default('pending_payment'),
  paymentMethod: varchar('payment_method', { length: 32 }).notNull(),
  // Paystack / bank / crypto reference
  paymentRef:    varchar('payment_ref', { length: 255 }),
  subtotal:      decimal('subtotal', { precision: 12, scale: 2 }).notNull(),
  deliveryFee:   decimal('delivery_fee', { precision: 12, scale: 2 }).notNull().default('0'),
  total:         decimal('total', { precision: 12, scale: 2 }).notNull(),
  // JSON snapshot of delivery address
  address:       json('address').$type<{
    fullName: string; phone: string;
    street: string; city: string; state: string;
  }>(),
  notes:         text('notes'),
  createdAt:     timestamp('created_at').notNull(),
  updatedAt:     timestamp('updated_at').notNull(),
});

// ── Order Item ────────────────────────────────────────────────────────────────
export const orderItem = mysqlTable('order_item', {
  id:           varchar('id', { length: 36 }).primaryKey(),
  orderId:      varchar('order_id', { length: 36 }).notNull().references(() => order.id, { onDelete: 'cascade' }),
  productId:    varchar('product_id', { length: 36 }).notNull().references(() => product.id),
  // Snapshot of product name + image at time of order
  productName:  varchar('product_name', { length: 255 }).notNull(),
  productImage: varchar('product_image', { length: 512 }),
  quantity:     int('quantity').notNull(),
  unitPrice:    decimal('unit_price', { precision: 12, scale: 2 }).notNull(),
  lineTotal:    decimal('line_total', { precision: 12, scale: 2 }).notNull(),
});

// ── Offer ─────────────────────────────────────────────────────────────────────
export const offer = mysqlTable('offer', {
  id:            varchar('id', { length: 36 }).primaryKey(),
  userId:        varchar('user_id', { length: 36 }).notNull().references(() => user.id),
  productId:     varchar('product_id', { length: 36 }).notNull().references(() => product.id),
  amount:        decimal('amount', { precision: 12, scale: 2 }).notNull(),
  counterAmount: decimal('counter_amount', { precision: 12, scale: 2 }),
  status:        varchar('status', { length: 32 }).notNull().default('submitted'),
  note:          text('note'),
  adminMessage:  text('admin_message'),
  expiresAt:     timestamp('expires_at'),
  createdAt:     timestamp('created_at').notNull(),
  updatedAt:     timestamp('updated_at').notNull(),
});

// ── Offer Event ───────────────────────────────────────────────────────────────
export const offerEvent = mysqlTable('offer_event', {
  id:        varchar('id', { length: 36 }).primaryKey(),
  offerId:   varchar('offer_id', { length: 36 }).notNull().references(() => offer.id, { onDelete: 'cascade' }),
  type:      varchar('type', { length: 32 }).notNull(),
  amount:    decimal('amount', { precision: 12, scale: 2 }),
  note:      text('note'),
  by:        varchar('by', { length: 32 }).notNull().default('system'),
  createdAt: timestamp('created_at').notNull(),
});

// ── Bank Transfer Proof ───────────────────────────────────────────────────────
// Stores receipt/proof submissions from customers for manual admin review.
export const bankTransferProof = mysqlTable('bank_transfer_proof', {
  id:             varchar('id', { length: 36 }).primaryKey(),
  orderId:        varchar('order_id', { length: 36 }).notNull().references(() => order.id),
  userId:         varchar('user_id', { length: 36 }).notNull().references(() => user.id),
  amountSent:     varchar('amount_sent', { length: 64 }).notNull(),   // e.g. "₦150,000"
  senderName:     varchar('sender_name', { length: 255 }),            // name on the bank account
  senderBank:     varchar('sender_bank', { length: 128 }),            // customer's bank name
  transferRef:    varchar('transfer_ref', { length: 255 }),           // bank reference / narration
  receiptUrl:     text('receipt_url'),                                // uploaded screenshot
  status:         varchar('status', { length: 32 }).notNull().default('pending_review'), // pending_review | approved | rejected
  adminNote:      text('admin_note'),
  reviewedBy:     varchar('reviewed_by', { length: 36 }),
  reviewedAt:     timestamp('reviewed_at'),
  submissionRef:  varchar('submission_ref', { length: 128 }).notNull(),
  createdAt:      timestamp('created_at').notNull(),
  updatedAt:      timestamp('updated_at').notNull(),
});

// ── Crypto Payment ────────────────────────────────────────────────────────────
// Stores proof submissions from customers for manual admin review.
export const cryptoPayment = mysqlTable('crypto_payment', {
  id:              varchar('id', { length: 36 }).primaryKey(),
  orderId:         varchar('order_id', { length: 36 }).notNull().references(() => order.id),
  userId:          varchar('user_id', { length: 36 }).notNull().references(() => user.id),
  coin:            varchar('coin', { length: 16 }).notNull(),          // BTC / ETH / USDT
  walletAddress:   varchar('wallet_address', { length: 255 }).notNull(),
  txHash:          varchar('tx_hash', { length: 255 }).notNull(),
  amountSent:      varchar('amount_sent', { length: 64 }).notNull(),   // e.g. "0.00045 BTC"
  screenshotUrl:   text('screenshot_url'),                             // optional proof image
  status:          varchar('status', { length: 32 }).notNull().default('pending_review'), // pending_review | approved | rejected
  adminNote:       text('admin_note'),
  reviewedBy:      varchar('reviewed_by', { length: 36 }),
  reviewedAt:      timestamp('reviewed_at'),
  submissionRef:   varchar('submission_ref', { length: 128 }).notNull(),
  createdAt:       timestamp('created_at').notNull(),
  updatedAt:       timestamp('updated_at').notNull(),
});

// ── User Address ──────────────────────────────────────────────────────────────
// Saved delivery addresses per user.
export const userAddress = mysqlTable('user_address', {
  id:         varchar('id', { length: 36 }).primaryKey(),
  userId:     varchar('user_id', { length: 36 }).notNull().references(() => user.id, { onDelete: 'cascade' }),
  label:      varchar('label', { length: 64 }).notNull().default('Home'),   // Home / Work / Other
  fullName:   varchar('full_name', { length: 255 }).notNull(),
  phone:      varchar('phone', { length: 32 }).notNull(),
  street:     varchar('street', { length: 512 }).notNull(),
  city:       varchar('city', { length: 128 }).notNull(),
  state:      varchar('state', { length: 128 }).notNull(),
  isDefault:  boolean('is_default').notNull().default(false),
  createdAt:  timestamp('created_at').notNull(),
  updatedAt:  timestamp('updated_at').notNull(),
});

// ── Category ──────────────────────────────────────────────────────────────────
export const category = mysqlTable('category', {
  id:        varchar('id', { length: 36 }).primaryKey(),
  name:      varchar('name', { length: 128 }).notNull().unique(),
  slug:      varchar('slug', { length: 128 }).notNull().unique(),
  icon:      varchar('icon', { length: 8 }).notNull().default('📦'),
  sortOrder: int('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').notNull(),
  updatedAt: timestamp('updated_at').notNull(),
});

// ── Brand ─────────────────────────────────────────────────────────────────────
export const brand = mysqlTable('brand', {
  id:        varchar('id', { length: 36 }).primaryKey(),
  name:      varchar('name', { length: 128 }).notNull().unique(),
  slug:      varchar('slug', { length: 128 }).notNull().unique(),
  logo:      text('logo'),
  sortOrder: int('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').notNull(),
  updatedAt: timestamp('updated_at').notNull(),
});

// ── Wallet ────────────────────────────────────────────────────────────────────
// User wallet balance and metadata
export const wallet = mysqlTable('wallet', {
  id:        varchar('id', { length: 36 }).primaryKey(),
  userId:    varchar('user_id', { length: 36 }).notNull().unique().references(() => user.id, { onDelete: 'cascade' }),
  balance:   decimal('balance', { precision: 12, scale: 2 }).notNull().default('0.00'),
  createdAt: timestamp('created_at').notNull(),
  updatedAt: timestamp('updated_at').notNull(),
});

// ── Wallet Transaction ────────────────────────────────────────────────────────
// All wallet transactions (credits, debits, top-ups, withdrawals)
export const walletTransaction = mysqlTable('wallet_transaction', {
  id:          varchar('id', { length: 36 }).primaryKey(),
  walletId:    varchar('wallet_id', { length: 36 }).notNull().references(() => wallet.id, { onDelete: 'cascade' }),
  userId:      varchar('user_id', { length: 36 }).notNull().references(() => user.id),
  type:        varchar('type', { length: 32 }).notNull(), // credit | debit | topup | withdrawal | refund | order_payment
  amount:      decimal('amount', { precision: 12, scale: 2 }).notNull(),
  balanceBefore: decimal('balance_before', { precision: 12, scale: 2 }).notNull(),
  balanceAfter:  decimal('balance_after', { precision: 12, scale: 2 }).notNull(),
  description: text('description').notNull(),
  reference:   varchar('reference', { length: 128 }), // Order ID, topup ref, etc.
  status:      varchar('status', { length: 32 }).notNull().default('completed'), // pending | completed | failed | cancelled
  metadata:    json('metadata'), // Additional data (payment method, etc.)
  createdAt:   timestamp('created_at').notNull(),
});

// ── Wallet Top-Up Request ─────────────────────────────────────────────────────
// User requests to add funds to wallet (admin approval required)
export const walletTopup = mysqlTable('wallet_topup', {
  id:            varchar('id', { length: 36 }).primaryKey(),
  userId:        varchar('user_id', { length: 36 }).notNull().references(() => user.id),
  amount:        decimal('amount', { precision: 12, scale: 2 }).notNull(),
  paymentMethod: varchar('payment_method', { length: 32 }).notNull(), // bank_transfer | paystack | crypto
  proofUrl:      text('proof_url'), // Screenshot/receipt
  reference:     varchar('reference', { length: 128 }).notNull().unique(),
  status:        varchar('status', { length: 32 }).notNull().default('pending'), // pending | approved | rejected
  adminNote:     text('admin_note'),
  reviewedBy:    varchar('reviewed_by', { length: 36 }),
  reviewedAt:    timestamp('reviewed_at'),
  createdAt:     timestamp('created_at').notNull(),
  updatedAt:     timestamp('updated_at').notNull(),
});

// ── Hero Slide ────────────────────────────────────────────────────────────────
// Homepage hero carousel slides
export const heroSlide = mysqlTable('hero_slide', {
  id:        varchar('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  title:     varchar('title', { length: 255 }).notNull(),
  subtitle:  varchar('subtitle', { length: 255 }).notNull().default(''),
  image:     text('image').notNull(),
  ctaText:   varchar('cta_text', { length: 64 }).notNull().default('Shop Now'),
  ctaLink:   varchar('cta_link', { length: 255 }).notNull().default('/products'),
  bgColor:   varchar('bg_color', { length: 16 }).notNull().default('#1a1a2e'),
  sortOrder: int('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').notNull().$defaultFn(() => new Date()),
  updatedAt: timestamp('updated_at').notNull().$defaultFn(() => new Date()),
});

// ── App Setting ───────────────────────────────────────────────────────────────
// Generic key-value store for admin-configurable settings.
// key examples: whatsappNumber, supportWhatsapp, siteName, paystackEnabled, etc.
export const appSetting = mysqlTable('app_setting', {
  key:       varchar('key', { length: 128 }).primaryKey(),
  value:     text('value').notNull(),
  updatedAt: timestamp('updated_at').notNull(),
});

// ── Wishlist / Bookmarks ──────────────────────────────────────────────────────
// User's saved/bookmarked products
export const wishlist = mysqlTable('wishlist', {
  id:        varchar('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId:    varchar('user_id', { length: 36 }).notNull().references(() => user.id),
  productId: varchar('product_id', { length: 36 }).notNull().references(() => product.id),
  createdAt: timestamp('created_at').notNull().$defaultFn(() => new Date()),
});
