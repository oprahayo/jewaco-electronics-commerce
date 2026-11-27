// Jewaco - Central data store (simulates backend API)
// In production this connects to Laravel API endpoints

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  slug: string;
  price: number;
  oldPrice?: number;
  images: string[];
  category: string;
  brand: string;
  sku: string;
  stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock';
  stockQty: number;
  negotiationEnabled: boolean;
  featured: boolean;
  description: string;
  specifications: { label: string; value: string }[];
  tags: string[];
  rating: number;
  reviewCount: number;
}

export interface Car {
  id: string;
  title: string;
  make: string;
  model: string;
  year: number;
  mileage: number;
  transmission: 'automatic' | 'manual';
  fuel: 'petrol' | 'diesel' | 'electric' | 'hybrid';
  condition: 'new' | 'used' | 'foreign_used';
  location: string;
  price: number;
  negotiable: boolean;
  images: string[];
  description: string;
  color: string;
  slug: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  productCount: number;
  image?: string;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo?: string;
}

export interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
}

export interface WishlistItem {
  productId: string;
  product: Product;
  addedAt: string;
}

export interface Offer {
  id: string;
  productId: string;
  product: Product;
  amount: number;
  status: 'submitted' | 'pending_review' | 'countered' | 'accepted' | 'rejected' | 'expired';
  counterAmount?: number;
  events: OfferEvent[];
  createdAt: string;
  expiresAt?: string;
}

export interface OfferEvent {
  id: string;
  type: 'submitted' | 'countered' | 'accepted' | 'rejected' | 'expired' | 'note';
  amount?: number;
  note?: string;
  by: 'customer' | 'manager' | 'system';
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  items: CartItem[];
  total: number;
  status: 'pending_payment' | 'awaiting_confirmation' | 'paid' | 'processing' | 'packed' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  paymentMethod: 'paystack' | 'flutterwave' | 'bank_transfer' | 'crypto';
  createdAt: string;
  address?: Address;
}

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  isDefault: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: 'customer' | 'store_keeper' | 'manager' | 'super_admin';
  score: number;
  referralCode: string;
  moneyboxBalance: number;
  createdAt: string;
}

export interface AppSettings {
  siteName: string;
  logo?: string;
  whatsappNumber: string;
  supportWhatsapp: string;
  supportEmail: string;
  supportPhone: string;
  alertTickerMessages: string[];
  heroSlides: HeroSlide[];
  featuredSections: FeaturedSection[];
  negotiationEnabled: boolean;
  offerExpiryHours: number;
  offerSuggestedPercentages: number[];
  cryptoWallets: CryptoWallet[];
  paystackEnabled: boolean;
  flutterwaveEnabled: boolean;
  bankTransferEnabled: boolean;
  cryptoEnabled: boolean;
  bankTransferDetails: { bankName: string; accountName: string; accountNumber: string }[];
  moneyboxEnabled: boolean;
  referralRewardText: string;
}

export interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  ctaText: string;
  ctaLink: string;
  bgColor: string;
}

export interface FeaturedSection {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  link: string;
  bgColor: string;
}

export interface CryptoWallet {
  id: string;
  coin: string;
  symbol: string;
  address: string;
  network: string;
  instructions: string;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  link?: string;
}

// ─── DEMO DATA ────────────────────────────────────────────────────────────────

export const DEMO_SETTINGS: AppSettings = {
  siteName: 'Jewaco',
  whatsappNumber: '2348012345678',
  supportWhatsapp: '2348012345678',
  supportEmail: 'support@jewaco.ng',
  supportPhone: '+234 801 234 5678',
  alertTickerMessages: [
    '🔒 Never share your password or OTP with anyone — Jewaco will never ask for it',
    '⚠️ Beware of fake Jewaco accounts on social media. Only trust jewaco.ng',
    '🛡️ All transactions are secured and monitored for your protection',
    '📦 Free delivery on orders above ₦50,000 within Lagos',
  ],
  heroSlides: [
    {
      id: '1',
      title: 'Premium Electronics',
      subtitle: 'Up to 40% off on selected items',
      image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800&q=80',
      ctaText: 'Shop Now',
      ctaLink: '/products',
      bgColor: '#1a1a2e',
    },
    {
      id: '2',
      title: 'Latest Smartphones',
      subtitle: 'iPhone, Samsung, Tecno & more',
      image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80',
      ctaText: 'Explore Phones',
      ctaLink: '/?category=phones',
      bgColor: '#0f2027',
    },
    {
      id: '3',
      title: 'Laptops & Computers',
      subtitle: 'Work, game, create — find your match',
      image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80',
      ctaText: 'Browse Laptops',
      ctaLink: '/?category=laptops',
      bgColor: '#1a1a2e',
    },
  ],
  featuredSections: [
    { id: '1', title: 'Smartphones', subtitle: 'Top brands', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&q=80', link: '/?category=phones', bgColor: '#1a1a2e' },
    { id: '2', title: 'Laptops', subtitle: 'Work & gaming', image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&q=80', link: '/?category=laptops', bgColor: '#0f2027' },
    { id: '3', title: 'Audio', subtitle: 'Headphones & speakers', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80', link: '/?category=audio', bgColor: '#1a0a2e' },
    { id: '4', title: 'Smart Home', subtitle: 'Gadgets & accessories', image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80', link: '/?category=smart-home', bgColor: '#0a1a2e' },
    { id: '5', title: 'Gaming', subtitle: 'Consoles & accessories', image: 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=400&q=80', link: '/?category=gaming', bgColor: '#1a0a0a' },
  ],
  negotiationEnabled: true,
  offerExpiryHours: 48,
  offerSuggestedPercentages: [90, 85, 80],
  cryptoWallets: [
    { id: '1', coin: 'Bitcoin', symbol: 'BTC', address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh', network: 'Bitcoin Network', instructions: 'Send exact BTC amount. Include transaction hash after payment.' },
    { id: '2', coin: 'USDT', symbol: 'USDT', address: 'TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE', network: 'TRC-20 (Tron)', instructions: 'Send USDT via TRC-20 network only. Do not use ERC-20.' },
  ],
  paystackEnabled: true,
  flutterwaveEnabled: true,
  bankTransferEnabled: true,
  cryptoEnabled: true,
  bankTransferDetails: [
    { bankName: 'GTBank', accountName: 'Jewaco Nigeria Ltd', accountNumber: '0123456789' },
  ],
  moneyboxEnabled: true,
  referralRewardText: 'Earn ₦500 for every friend you refer who makes their first purchase!',
};

export const DEMO_CATEGORIES: Category[] = [
  { id: '1', name: 'Phones', slug: 'phones', icon: '📱', productCount: 32 },
  { id: '2', name: 'Laptops', slug: 'laptops', icon: '💻', productCount: 24 },
  { id: '3', name: 'Audio', slug: 'audio', icon: '🎧', productCount: 18 },
  { id: '4', name: 'TVs', slug: 'tvs', icon: '📺', productCount: 14 },
  { id: '5', name: 'Gaming', slug: 'gaming', icon: '🎮', productCount: 21 },
  { id: '6', name: 'Smart Home', slug: 'smart-home', icon: '🏠', productCount: 16 },
  { id: '7', name: 'Cameras', slug: 'cameras', icon: '📷', productCount: 12 },
  { id: '8', name: 'Accessories', slug: 'accessories', icon: '🔌', productCount: 45 },
];

export const DEMO_BRANDS: Brand[] = [
  { id: '1', name: 'Apple', slug: 'apple' },
  { id: '2', name: 'Samsung', slug: 'samsung' },
  { id: '3', name: 'Sony', slug: 'sony' },
  { id: '4', name: 'LG', slug: 'lg' },
  { id: '5', name: 'Tecno', slug: 'tecno' },
  { id: '6', name: 'Infinix', slug: 'infinix' },
  { id: '7', name: 'HP', slug: 'hp' },
  { id: '8', name: 'Dell', slug: 'dell' },
];

export const DEMO_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'iPhone 15 Pro Max',
    subtitle: '256GB • Natural Titanium',
    slug: 'iphone-15-pro-max',
    price: 1250000,
    oldPrice: 1450000,
    images: [
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&q=80',
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&q=80',
    ],
    category: 'phones',
    brand: 'Apple',
    sku: 'APL-IP15PM-256-NT',
    stockStatus: 'in_stock',
    stockQty: 12,
    negotiationEnabled: true,
    featured: true,
    description: 'The iPhone 15 Pro Max features a titanium design, A17 Pro chip, and the most advanced iPhone camera system ever.',
    specifications: [
      { label: 'Storage', value: '256GB' },
      { label: 'RAM', value: '8GB' },
      { label: 'Display', value: '6.7" Super Retina XDR' },
      { label: 'Camera', value: '48MP + 12MP + 12MP' },
      { label: 'Battery', value: '4422 mAh' },
      { label: 'OS', value: 'iOS 17' },
    ],
    tags: ['apple', 'iphone', 'smartphone', 'flagship'],
    rating: 4.8,
    reviewCount: 124,
  },
  {
    id: '2',
    name: 'Samsung Galaxy S24 Ultra',
    subtitle: '512GB • Titanium Black',
    slug: 'samsung-galaxy-s24-ultra',
    price: 980000,
    oldPrice: 1100000,
    images: [
      'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600&q=80',
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&q=80',
    ],
    category: 'phones',
    brand: 'Samsung',
    sku: 'SAM-S24U-512-TB',
    stockStatus: 'in_stock',
    stockQty: 8,
    negotiationEnabled: true,
    featured: true,
    description: 'Samsung Galaxy S24 Ultra with built-in S Pen, 200MP camera, and AI-powered features.',
    specifications: [
      { label: 'Storage', value: '512GB' },
      { label: 'RAM', value: '12GB' },
      { label: 'Display', value: '6.8" Dynamic AMOLED 2X' },
      { label: 'Camera', value: '200MP + 12MP + 10MP + 50MP' },
      { label: 'Battery', value: '5000 mAh' },
    ],
    tags: ['samsung', 'android', 'smartphone'],
    rating: 4.7,
    reviewCount: 89,
  },
  {
    id: '3',
    name: 'MacBook Pro 14"',
    subtitle: 'M3 Pro • 18GB RAM • 512GB',
    slug: 'macbook-pro-14-m3',
    price: 2100000,
    oldPrice: 2350000,
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&q=80',
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&q=80',
    ],
    category: 'electronics',
    brand: 'Apple',
    sku: 'APL-MBP14-M3P-18-512',
    stockStatus: 'in_stock',
    stockQty: 5,
    negotiationEnabled: true,
    featured: true,
    description: 'MacBook Pro 14-inch with M3 Pro chip delivers exceptional performance for professionals.',
    specifications: [
      { label: 'Chip', value: 'Apple M3 Pro' },
      { label: 'RAM', value: '18GB Unified Memory' },
      { label: 'Storage', value: '512GB SSD' },
      { label: 'Display', value: '14.2" Liquid Retina XDR' },
      { label: 'Battery', value: 'Up to 18 hours' },
    ],
    tags: ['apple', 'macbook', 'laptop', 'professional'],
    rating: 4.9,
    reviewCount: 67,
  },
  {
    id: '4',
    name: 'Rolex Submariner',
    subtitle: 'Date • Oystersteel • Black',
    slug: 'rolex-submariner-date',
    price: 8500000,
    images: [
      'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=600&q=80',
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80',
    ],
    category: 'watches',
    brand: 'Rolex',
    sku: 'ROL-SUB-DATE-BLK',
    stockStatus: 'in_stock',
    stockQty: 2,
    negotiationEnabled: true,
    featured: true,
    description: 'The Rolex Submariner Date in Oystersteel with black dial and bezel. A timeless icon.',
    specifications: [
      { label: 'Case Material', value: 'Oystersteel' },
      { label: 'Diameter', value: '41mm' },
      { label: 'Water Resistance', value: '300m / 1000ft' },
      { label: 'Movement', value: 'Calibre 3235' },
      { label: 'Power Reserve', value: '70 hours' },
    ],
    tags: ['rolex', 'luxury', 'watch', 'swiss'],
    rating: 5.0,
    reviewCount: 23,
  },
  {
    id: '5',
    name: 'Sony WH-1000XM5',
    subtitle: 'Wireless Noise Cancelling Headphones',
    slug: 'sony-wh-1000xm5',
    price: 185000,
    oldPrice: 220000,
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600&q=80',
    ],
    category: 'electronics',
    brand: 'Sony',
    sku: 'SNY-WH1000XM5-BLK',
    stockStatus: 'in_stock',
    stockQty: 20,
    negotiationEnabled: false,
    featured: false,
    description: 'Industry-leading noise cancellation with exceptional sound quality.',
    specifications: [
      { label: 'Driver', value: '30mm' },
      { label: 'Battery', value: '30 hours' },
      { label: 'Charging', value: 'USB-C, 3 min = 3 hours' },
      { label: 'Connectivity', value: 'Bluetooth 5.2' },
    ],
    tags: ['sony', 'headphones', 'audio', 'wireless'],
    rating: 4.6,
    reviewCount: 201,
  },
  {
    id: '6',
    name: 'Nike Air Jordan 1 Retro',
    subtitle: 'High OG • Chicago • Size 42',
    slug: 'nike-air-jordan-1-chicago',
    price: 145000,
    oldPrice: 175000,
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',
      'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=600&q=80',
    ],
    category: 'shoes',
    brand: 'Nike',
    sku: 'NK-AJ1-CHI-42',
    stockStatus: 'low_stock',
    stockQty: 3,
    negotiationEnabled: true,
    featured: false,
    description: 'The Air Jordan 1 Retro High OG Chicago. An iconic silhouette in the original colorway.',
    specifications: [
      { label: 'Size', value: '42 EU / 8.5 US' },
      { label: 'Material', value: 'Leather upper' },
      { label: 'Sole', value: 'Rubber outsole' },
      { label: 'Condition', value: 'Brand new, deadstock' },
    ],
    tags: ['nike', 'jordan', 'sneakers', 'limited'],
    rating: 4.9,
    reviewCount: 45,
  },
  {
    id: '7',
    name: 'Louis Vuitton Neverfull MM',
    subtitle: 'Monogram Canvas • Beige',
    slug: 'lv-neverfull-mm-monogram',
    price: 1850000,
    images: [
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80',
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80',
    ],
    category: 'bags',
    brand: 'Louis Vuitton',
    sku: 'LV-NF-MM-MON-BEI',
    stockStatus: 'in_stock',
    stockQty: 4,
    negotiationEnabled: true,
    featured: true,
    description: 'The iconic Louis Vuitton Neverfull MM in classic Monogram canvas with beige interior.',
    specifications: [
      { label: 'Material', value: 'Monogram Canvas' },
      { label: 'Dimensions', value: '31 x 28 x 14 cm' },
      { label: 'Lining', value: 'Beige textile' },
      { label: 'Hardware', value: 'Gold-color' },
    ],
    tags: ['louis vuitton', 'luxury', 'bag', 'designer'],
    rating: 4.8,
    reviewCount: 31,
  },
  {
    id: '8',
    name: 'iPad Pro 12.9"',
    subtitle: 'M2 • 256GB • Wi-Fi • Space Grey',
    slug: 'ipad-pro-12-9-m2',
    price: 890000,
    oldPrice: 1050000,
    images: [
      'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&q=80',
      'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=600&q=80',
    ],
    category: 'electronics',
    brand: 'Apple',
    sku: 'APL-IPADPRO-12-M2-256-SG',
    stockStatus: 'out_of_stock',
    stockQty: 0,
    negotiationEnabled: false,
    featured: false,
    description: 'iPad Pro 12.9-inch with M2 chip, Liquid Retina XDR display, and Thunderbolt connectivity.',
    specifications: [
      { label: 'Chip', value: 'Apple M2' },
      { label: 'Display', value: '12.9" Liquid Retina XDR' },
      { label: 'Storage', value: '256GB' },
      { label: 'Connectivity', value: 'Wi-Fi 6E' },
    ],
    tags: ['apple', 'ipad', 'tablet'],
    rating: 4.7,
    reviewCount: 88,
  },
];

export const DEMO_CARS: Car[] = [
  {
    id: '1',
    title: '2022 Toyota Camry XSE',
    make: 'Toyota',
    model: 'Camry XSE',
    year: 2022,
    mileage: 18000,
    transmission: 'automatic',
    fuel: 'petrol',
    condition: 'foreign_used',
    location: 'Lagos, Nigeria',
    price: 28500000,
    negotiable: true,
    images: [
      'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&q=80',
      'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&q=80',
    ],
    description: 'Clean 2022 Toyota Camry XSE V6. Full options, panoramic roof, leather seats. Accident-free. Full customs duty paid.',
    color: 'Midnight Black',
    slug: '2022-toyota-camry-xse',
  },
  {
    id: '2',
    title: '2021 Mercedes-Benz GLE 350',
    make: 'Mercedes-Benz',
    model: 'GLE 350',
    year: 2021,
    mileage: 24000,
    transmission: 'automatic',
    fuel: 'petrol',
    condition: 'foreign_used',
    location: 'Abuja, Nigeria',
    price: 52000000,
    negotiable: true,
    images: [
      'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800&q=80',
      'https://images.unsplash.com/photo-1563720223185-11003d516935?w=800&q=80',
    ],
    description: 'Stunning 2021 Mercedes-Benz GLE 350 4MATIC. AMG package, Burmester sound, 360 camera. Duty paid.',
    color: 'Polar White',
    slug: '2021-mercedes-benz-gle-350',
  },
  {
    id: '3',
    title: '2023 BMW X5 xDrive40i',
    make: 'BMW',
    model: 'X5 xDrive40i',
    year: 2023,
    mileage: 8000,
    transmission: 'automatic',
    fuel: 'petrol',
    condition: 'foreign_used',
    location: 'Lagos, Nigeria',
    price: 68000000,
    negotiable: true,
    images: [
      'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&q=80',
      'https://images.unsplash.com/photo-1617531653332-bd46c16f4d68?w=800&q=80',
    ],
    description: '2023 BMW X5 xDrive40i. M Sport package, panoramic sunroof, Harman Kardon audio. Like new.',
    color: 'Carbon Black Metallic',
    slug: '2023-bmw-x5-xdrive40i',
  },
];

export const DEMO_NOTIFICATIONS: Notification[] = [
  { id: '1', type: 'offer', title: 'Offer Accepted!', message: 'Your offer of ₦1,100,000 for iPhone 15 Pro Max was accepted.', read: false, createdAt: new Date(Date.now() - 3600000).toISOString(), link: '/offers/1' },
  { id: '2', type: 'order', title: 'Order Shipped', message: 'Your order #JW-2024-001 has been shipped.', read: false, createdAt: new Date(Date.now() - 7200000).toISOString(), link: '/history' },
  { id: '3', type: 'promo', title: 'Flash Sale!', message: 'Up to 40% off on electronics. Today only!', read: true, createdAt: new Date(Date.now() - 86400000).toISOString(), link: '/products' },
];

// ─── UTILITY FUNCTIONS ────────────────────────────────────────────────────────

export function formatNGN(amount: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${phone}?text=${encoded}`;
}

export function buildProductWhatsAppMessage(product: Product, url: string): string {
  return `Hi! I'm interested in *${product.name}* priced at *${formatNGN(product.price)}*. Here's the link: ${url}`;
}

export function buildCarWhatsAppMessage(car: Car, url: string): string {
  return `Hi! I'm interested in the *${car.title}* priced at *${formatNGN(car.price)}*. Here's the link: ${url}`;
}
