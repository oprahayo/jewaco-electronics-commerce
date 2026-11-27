/**
 * Clean test/placeholder data from database
 * Run: npx tsx src/db/clean-test-data.ts
 */
import { db } from '../server/db/client.js';
import { 
  product, cartItem, order, orderItem, offer, offerEvent,
  bankTransferProof, cryptoPayment, notification, userAddress
} from '../server/db/schema.js';

async function cleanData() {
  console.log('🧹 Cleaning test/placeholder data...');

  try {
    // Delete all products
    await db.delete(product);
    console.log('✅ Deleted all products');

    // Delete all cart items
    await db.delete(cartItem);
    console.log('✅ Deleted all cart items');

    // Delete all order items
    await db.delete(orderItem);
    console.log('✅ Deleted all order items');
    
    // Delete all orders
    await db.delete(order);
    console.log('✅ Deleted all orders');

    // Delete all offer events
    await db.delete(offerEvent);
    console.log('✅ Deleted all offer events');
    
    // Delete all offers
    await db.delete(offer);
    console.log('✅ Deleted all offers');

    // Delete all bank transfers
    await db.delete(bankTransferProof);
    console.log('✅ Deleted all bank transfers');

    // Delete all crypto payments
    await db.delete(cryptoPayment);
    console.log('✅ Deleted all crypto payments');

    // Delete all notifications
    await db.delete(notification);
    console.log('✅ Deleted all notifications');

    // Delete all addresses
    await db.delete(userAddress);
    console.log('✅ Deleted all addresses');

    // Keep categories and brands (they're needed)
    // Keep users (admin accounts)
    // Keep settings

    console.log('\n✅ Database cleaned successfully!');
    console.log('📝 Kept: Categories, Brands, Users, Settings');
  } catch (error) {
    console.error('❌ Cleaning failed:', error);
    throw error;
  }
}

cleanData()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
