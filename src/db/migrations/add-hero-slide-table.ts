/**
 * Migration: Add hero_slide table
 * Run: npx tsx src/db/migrations/add-hero-slide-table.ts
 */
import { db } from '../../server/db/client.js';
import { sql } from 'drizzle-orm';

async function migrate() {
  console.log('🚀 Creating hero_slide table...');

  try {
    // Create hero_slide table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS hero_slide (
        id VARCHAR(36) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        subtitle VARCHAR(255) NOT NULL DEFAULT '',
        image TEXT NOT NULL,
        cta_text VARCHAR(64) NOT NULL DEFAULT 'Shop Now',
        cta_link VARCHAR(255) NOT NULL DEFAULT '/products',
        bg_color VARCHAR(16) NOT NULL DEFAULT '#1a1a2e',
        sort_order INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    console.log('✅ hero_slide table created');

    // Insert default slides
    console.log('📝 Inserting default slides...');

    await db.execute(sql`
      INSERT IGNORE INTO hero_slide (id, title, subtitle, image, cta_text, cta_link, bg_color, sort_order)
      VALUES
        (
          UUID(),
          'Premium Electronics',
          'Up to 40% off on selected items',
          'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1200&q=80',
          'Shop Now',
          '/products',
          '#1a1a2e',
          0
        ),
        (
          UUID(),
          'Latest Smartphones',
          'iPhone, Samsung, Tecno & more',
          'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1200&q=80',
          'Explore Phones',
          '/?category=phones',
          '#0f2027',
          1
        ),
        (
          UUID(),
          'Gaming Laptops',
          'High-performance machines for gamers',
          'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=1200&q=80',
          'View Laptops',
          '/?category=laptops',
          '#16213e',
          2
        )
    `);

    console.log('✅ Default slides inserted');
    console.log('🎉 Migration complete!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    process.exit(0);
  }
}

migrate();
