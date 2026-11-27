/**
 * Seed script: Populate categories and brands tables
 * Run: npx tsx src/db/seed-categories-brands.ts
 */
import { db } from '../server/db/client';
import { category, brand } from '../server/db/schema';
import { randomUUID } from 'crypto';

const CATEGORIES = [
  // Electronics
  { name: 'Smartphones', slug: 'smartphones', icon: '📱', description: 'Mobile phones and accessories' },
  { name: 'Laptops', slug: 'laptops', icon: '💻', description: 'Notebooks, ultrabooks, and gaming laptops' },
  { name: 'Tablets', slug: 'tablets', icon: '📲', description: 'iPads, Android tablets, and e-readers' },
  { name: 'Smartwatches', slug: 'smartwatches', icon: '⌚', description: 'Wearable tech and fitness trackers' },
  { name: 'Headphones', slug: 'headphones', icon: '🎧', description: 'Earbuds, over-ear, and wireless headphones' },
  { name: 'Speakers', slug: 'speakers', icon: '🔊', description: 'Bluetooth speakers and sound systems' },
  { name: 'Cameras', slug: 'cameras', icon: '📷', description: 'Digital cameras, DSLRs, and action cams' },
  { name: 'Gaming', slug: 'gaming', icon: '🎮', description: 'Consoles, controllers, and gaming accessories' },
  { name: 'TVs', slug: 'tvs', icon: '📺', description: 'Smart TVs, LED, OLED, and projectors' },
  { name: 'Home Audio', slug: 'home-audio', icon: '🎵', description: 'Home theater systems and soundbars' },
  
  // Computer Accessories
  { name: 'Keyboards', slug: 'keyboards', icon: '⌨️', description: 'Mechanical, wireless, and gaming keyboards' },
  { name: 'Mice', slug: 'mice', icon: '🖱️', description: 'Wireless, gaming, and ergonomic mice' },
  { name: 'Monitors', slug: 'monitors', icon: '🖥️', description: 'LED, curved, and gaming monitors' },
  { name: 'Storage', slug: 'storage', icon: '💾', description: 'SSDs, HDDs, flash drives, and memory cards' },
  { name: 'Networking', slug: 'networking', icon: '📡', description: 'Routers, modems, and WiFi extenders' },
  { name: 'Printers', slug: 'printers', icon: '🖨️', description: 'Inkjet, laser, and 3D printers' },
  
  // Home Appliances
  { name: 'Refrigerators', slug: 'refrigerators', icon: '🧊', description: 'Single door, double door, and mini fridges' },
  { name: 'Washing Machines', slug: 'washing-machines', icon: '🧺', description: 'Top load, front load, and washer-dryers' },
  { name: 'Air Conditioners', slug: 'air-conditioners', icon: '❄️', description: 'Split, window, and portable ACs' },
  { name: 'Fans', slug: 'fans', icon: '🌀', description: 'Ceiling, standing, and table fans' },
  { name: 'Microwaves', slug: 'microwaves', icon: '📻', description: 'Solo, grill, and convection microwaves' },
  { name: 'Blenders', slug: 'blenders', icon: '🥤', description: 'Hand blenders, juicers, and food processors' },
  { name: 'Irons', slug: 'irons', icon: '🔥', description: 'Steam irons and dry irons' },
  { name: 'Vacuum Cleaners', slug: 'vacuum-cleaners', icon: '🧹', description: 'Upright, handheld, and robot vacuums' },
  
  // Power & Energy
  { name: 'Generators', slug: 'generators', icon: '⚡', description: 'Petrol, diesel, and inverter generators' },
  { name: 'Solar Panels', slug: 'solar-panels', icon: '☀️', description: 'Solar kits, panels, and inverters' },
  { name: 'UPS', slug: 'ups', icon: '🔋', description: 'Uninterruptible power supplies' },
  { name: 'Power Banks', slug: 'power-banks', icon: '🔌', description: 'Portable chargers and battery packs' },
  { name: 'Stabilizers', slug: 'stabilizers', icon: '⚙️', description: 'Voltage regulators and stabilizers' },
  
  // Accessories
  { name: 'Phone Cases', slug: 'phone-cases', icon: '📱', description: 'Protective cases and covers' },
  { name: 'Screen Protectors', slug: 'screen-protectors', icon: '🛡️', description: 'Tempered glass and film protectors' },
  { name: 'Chargers', slug: 'chargers', icon: '🔌', description: 'Fast chargers, wireless chargers, and cables' },
  { name: 'Cables', slug: 'cables', icon: '🔗', description: 'USB, HDMI, and audio cables' },
  { name: 'Adapters', slug: 'adapters', icon: '🔄', description: 'Power adapters and converters' },
  
  // Other
  { name: 'Security', slug: 'security', icon: '🔒', description: 'CCTV cameras and security systems' },
  { name: 'Lighting', slug: 'lighting', icon: '💡', description: 'LED bulbs, lamps, and smart lighting' },
  { name: 'Office Equipment', slug: 'office-equipment', icon: '📎', description: 'Scanners, shredders, and office supplies' },
];

const BRANDS = [
  // Top Global Brands
  { name: 'Apple', slug: 'apple', logoUrl: '', description: 'Premium smartphones, laptops, and accessories', website: 'https://apple.com' },
  { name: 'Samsung', slug: 'samsung', logoUrl: '', description: 'Electronics and home appliances', website: 'https://samsung.com' },
  { name: 'LG', slug: 'lg', logoUrl: '', description: 'TVs, refrigerators, and home appliances', website: 'https://lg.com' },
  { name: 'Sony', slug: 'sony', logoUrl: '', description: 'Cameras, TVs, and audio equipment', website: 'https://sony.com' },
  { name: 'HP', slug: 'hp', logoUrl: '', description: 'Laptops, printers, and computers', website: 'https://hp.com' },
  { name: 'Dell', slug: 'dell', logoUrl: '', description: 'Laptops and desktop computers', website: 'https://dell.com' },
  { name: 'Lenovo', slug: 'lenovo', logoUrl: '', description: 'ThinkPad laptops and tablets', website: 'https://lenovo.com' },
  { name: 'Asus', slug: 'asus', logoUrl: '', description: 'Gaming laptops and motherboards', website: 'https://asus.com' },
  { name: 'Acer', slug: 'acer', logoUrl: '', description: 'Affordable laptops and monitors', website: 'https://acer.com' },
  { name: 'Microsoft', slug: 'microsoft', logoUrl: '', description: 'Surface devices and software', website: 'https://microsoft.com' },
  
  // Mobile Brands
  { name: 'Xiaomi', slug: 'xiaomi', logoUrl: '', description: 'Budget smartphones and smart home devices', website: 'https://mi.com' },
  { name: 'Oppo', slug: 'oppo', logoUrl: '', description: 'Camera-focused smartphones', website: 'https://oppo.com' },
  { name: 'Vivo', slug: 'vivo', logoUrl: '', description: 'Selfie-focused smartphones', website: 'https://vivo.com' },
  { name: 'Realme', slug: 'realme', logoUrl: '', description: 'Youth-focused budget phones', website: 'https://realme.com' },
  { name: 'OnePlus', slug: 'oneplus', logoUrl: '', description: 'Flagship killer smartphones', website: 'https://oneplus.com' },
  { name: 'Google', slug: 'google', logoUrl: '', description: 'Pixel phones and smart home', website: 'https://google.com' },
  { name: 'Huawei', slug: 'huawei', logoUrl: '', description: 'Smartphones and networking equipment', website: 'https://huawei.com' },
  { name: 'Nokia', slug: 'nokia', logoUrl: '', description: 'Durable feature phones and smartphones', website: 'https://nokia.com' },
  { name: 'Tecno', slug: 'tecno', logoUrl: '', description: 'Affordable African market phones', website: 'https://tecno-mobile.com' },
  { name: 'Infinix', slug: 'infinix', logoUrl: '', description: 'Budget smartphones for Africa', website: 'https://infinixmobility.com' },
  { name: 'Itel', slug: 'itel', logoUrl: '', description: 'Ultra-budget smartphones', website: 'https://itel-mobile.com' },
  
  // Audio Brands
  { name: 'Bose', slug: 'bose', logoUrl: '', description: 'Premium audio equipment', website: 'https://bose.com' },
  { name: 'JBL', slug: 'jbl', logoUrl: '', description: 'Speakers and headphones', website: 'https://jbl.com' },
  { name: 'Beats', slug: 'beats', logoUrl: '', description: 'Headphones and earbuds', website: 'https://beatsbydre.com' },
  { name: 'Sennheiser', slug: 'sennheiser', logoUrl: '', description: 'Professional audio equipment', website: 'https://sennheiser.com' },
  { name: 'Anker', slug: 'anker', logoUrl: '', description: 'Chargers, cables, and audio', website: 'https://anker.com' },
  
  // Home Appliance Brands
  { name: 'Hisense', slug: 'hisense', logoUrl: '', description: 'TVs and home appliances', website: 'https://hisense.com' },
  { name: 'TCL', slug: 'tcl', logoUrl: '', description: 'Affordable smart TVs', website: 'https://tcl.com' },
  { name: 'Panasonic', slug: 'panasonic', logoUrl: '', description: 'Home appliances and electronics', website: 'https://panasonic.com' },
  { name: 'Philips', slug: 'philips', logoUrl: '', description: 'Lighting and home appliances', website: 'https://philips.com' },
  { name: 'Bosch', slug: 'bosch', logoUrl: '', description: 'Premium home appliances', website: 'https://bosch.com' },
  { name: 'Whirlpool', slug: 'whirlpool', logoUrl: '', description: 'Washing machines and refrigerators', website: 'https://whirlpool.com' },
  { name: 'Haier', slug: 'haier', logoUrl: '', description: 'Refrigerators and air conditioners', website: 'https://haier.com' },
  { name: 'Midea', slug: 'midea', logoUrl: '', description: 'Air conditioners and appliances', website: 'https://midea.com' },
  { name: 'Thermocool', slug: 'thermocool', logoUrl: '', description: 'Nigerian home appliances brand', website: '' },
  { name: 'Nexus', slug: 'nexus', logoUrl: '', description: 'Nigerian electronics brand', website: '' },
  { name: 'Scanfrost', slug: 'scanfrost', logoUrl: '', description: 'Nigerian home appliances', website: '' },
  
  // Gaming Brands
  { name: 'PlayStation', slug: 'playstation', logoUrl: '', description: 'Sony gaming consoles', website: 'https://playstation.com' },
  { name: 'Xbox', slug: 'xbox', logoUrl: '', description: 'Microsoft gaming consoles', website: 'https://xbox.com' },
  { name: 'Nintendo', slug: 'nintendo', logoUrl: '', description: 'Switch and gaming consoles', website: 'https://nintendo.com' },
  { name: 'Razer', slug: 'razer', logoUrl: '', description: 'Gaming peripherals and laptops', website: 'https://razer.com' },
  { name: 'Logitech', slug: 'logitech', logoUrl: '', description: 'Keyboards, mice, and webcams', website: 'https://logitech.com' },
  
  // Power Brands
  { name: 'Elepaq', slug: 'elepaq', logoUrl: '', description: 'Nigerian generator brand', website: '' },
  { name: 'Sumec Firman', slug: 'sumec-firman', logoUrl: '', description: 'Generators and power equipment', website: '' },
  { name: 'Lutian', slug: 'lutian', logoUrl: '', description: 'Generators and welding machines', website: '' },
  { name: 'Maxi', slug: 'maxi', logoUrl: '', description: 'Solar and power solutions', website: '' },
  { name: 'Felicity', slug: 'felicity', logoUrl: '', description: 'Solar panels and inverters', website: '' },
  
  // Generic
  { name: 'Generic', slug: 'generic', logoUrl: '', description: 'Unbranded products', website: '' },
  { name: 'Other', slug: 'other', logoUrl: '', description: 'Other brands', website: '' },
];

async function seed() {
  console.log('🌱 Seeding categories and brands...\n');

  try {
    // Insert categories
    console.log('📂 Inserting categories...');
    const now = new Date();
    for (const cat of CATEGORIES) {
      await db.insert(category).values({ ...cat, id: randomUUID(), createdAt: now, updatedAt: now }).onDuplicateKeyUpdate({ set: { name: cat.name } });
      console.log(`  ✓ ${cat.icon} ${cat.name}`);
    }
    console.log(`\n✅ Inserted ${CATEGORIES.length} categories\n`);

    // Insert brands
    console.log('🏷️  Inserting brands...');
    for (const b of BRANDS) {
      await db.insert(brand).values({ ...b, id: randomUUID(), createdAt: now, updatedAt: now }).onDuplicateKeyUpdate({ set: { name: b.name } });
      console.log(`  ✓ ${b.name}`);
    }
    console.log(`\n✅ Inserted ${BRANDS.length} brands\n`);

    console.log('🎉 Seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
