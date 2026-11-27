/**
 * Migration: Add offerId to cart_item table
 * Run: npx tsx src/db/migrations/add-cart-offer-id.ts
 */
import { db } from '../../server/db/client.js';
import { sql } from 'drizzle-orm';

async function migrate() {
  console.log('🚀 Adding offerId column to cart_item table...');

  try {
    await db.execute(sql`
      ALTER TABLE cart_item
      ADD COLUMN offer_id VARCHAR(36) NULL
      AFTER quantity
    `);

    console.log('✅ offerId column added to cart_item');
    console.log('🎉 Migration complete!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    process.exit(0);
  }
}

migrate();
