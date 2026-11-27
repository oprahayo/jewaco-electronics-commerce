/**
 * Migration: Add wishlist table
 * Auto-run on server startup via ensureWishlistTable()
 */
import { db } from '../../server/db/client.js';
import { sql } from 'drizzle-orm';

export async function ensureWishlistTable(): Promise<void> {
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS wishlist (
        id          VARCHAR(36)  PRIMARY KEY,
        user_id     VARCHAR(36)  NOT NULL,
        product_id  VARCHAR(36)  NOT NULL,
        created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uq_wishlist_user_product (user_id, product_id),
        CONSTRAINT fk_wishlist_user    FOREIGN KEY (user_id)    REFERENCES user(id)    ON DELETE CASCADE,
        CONSTRAINT fk_wishlist_product FOREIGN KEY (product_id) REFERENCES product(id) ON DELETE CASCADE
      )
    `);
    console.log('[migration] wishlist table ready');
  } catch (err) {
    // Table likely already exists — not fatal
    console.warn('[migration] wishlist table check:', String(err).split('\n')[0]);
  }
}

// Allow direct execution: npx tsx src/db/migrations/add-wishlist-table.ts
if (process.argv[1]?.includes('add-wishlist-table')) {
  ensureWishlistTable().then(() => process.exit(0)).catch(() => process.exit(1));
}
