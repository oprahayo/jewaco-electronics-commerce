/**
 * Migration: Add wallet tables
 * Run: npx tsx src/db/migrations/add-wallet-tables.ts
 */
import { db } from '../../server/db/client.js';
import { sql } from 'drizzle-orm';
import { user } from '../../server/db/schema.js';

async function migrate() {
  console.log('🔄 Adding wallet tables...');

  try {
    // Create wallet table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS wallet (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL UNIQUE,
        balance DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
        created_at TIMESTAMP NOT NULL,
        updated_at TIMESTAMP NOT NULL,
        FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Created wallet table');

    // Create wallet_transaction table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS wallet_transaction (
        id VARCHAR(36) PRIMARY KEY,
        wallet_id VARCHAR(36) NOT NULL,
        user_id VARCHAR(36) NOT NULL,
        type VARCHAR(32) NOT NULL,
        amount DECIMAL(12, 2) NOT NULL,
        balance_before DECIMAL(12, 2) NOT NULL,
        balance_after DECIMAL(12, 2) NOT NULL,
        description TEXT NOT NULL,
        reference VARCHAR(128),
        status VARCHAR(32) NOT NULL DEFAULT 'completed',
        metadata JSON,
        created_at TIMESTAMP NOT NULL,
        FOREIGN KEY (wallet_id) REFERENCES wallet(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES user(id)
      )
    `);
    console.log('✅ Created wallet_transaction table');

    // Create wallet_topup table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS wallet_topup (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL,
        amount DECIMAL(12, 2) NOT NULL,
        payment_method VARCHAR(32) NOT NULL,
        proof_url TEXT,
        reference VARCHAR(128) NOT NULL UNIQUE,
        status VARCHAR(32) NOT NULL DEFAULT 'pending',
        admin_note TEXT,
        reviewed_by VARCHAR(36),
        reviewed_at TIMESTAMP,
        created_at TIMESTAMP NOT NULL,
        updated_at TIMESTAMP NOT NULL,
        FOREIGN KEY (user_id) REFERENCES user(id)
      )
    `);
    console.log('✅ Created wallet_topup table');

    // Create wallets for existing users
    const users = await db.select({ id: user.id }).from(user);
    for (const u of users) {
      const walletId = crypto.randomUUID();
      const now = new Date();
      
      await db.execute(sql`
        INSERT IGNORE INTO wallet (id, user_id, balance, created_at, updated_at)
        VALUES (${walletId}, ${u.id}, 0.00, ${now}, ${now})
      `);
    }
    console.log(`✅ Created wallets for ${users.length} existing users`);

    console.log('✅ Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  }
}

migrate()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
