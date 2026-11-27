import { lazy } from 'react';
import { RouteObject } from "react-router";
import { ProtectedRoute, AdminRoute, ManagerRoute, SuperAdminRoute } from '@/lib/auth/auth-client';

// ── Auth pages ────────────────────────────────────────────────────────────────
const LoginPage = lazy(() => import('./pages/login'));
const SignupPage = lazy(() => import('./pages/signup'));

// ── Payment callback ──────────────────────────────────────────────────────────
const PaystackCallback = lazy(() => import('./pages/checkout/callback'));

// ── Customer pages ────────────────────────────────────────────────────────────
const ShopHome = lazy(() => import('./pages/index'));
const SearchPage = lazy(() => import('./pages/search'));
const CartPage = lazy(() => import('./pages/cart'));
const WishlistPage = lazy(() => import('./pages/wishlist'));
const HistoryPage = lazy(() => import('./pages/history'));
const AccountPage = lazy(() => import('./pages/account'));
const KYCPage = lazy(() => import('./pages/account/kyc'));
const EditProfilePage = lazy(() => import('./pages/account/edit'));
const WalletPage = lazy(() => import('./pages/account/wallet'));
const AddressesPage = lazy(() => import('./pages/account/addresses'));
const CardsPage = lazy(() => import('./pages/account/cards'));
const BanksPage = lazy(() => import('./pages/account/banks'));
const ReferralPage = lazy(() => import('./pages/account/referral'));
const LegalPage = lazy(() => import('./pages/account/legal'));
const OffersPage = lazy(() => import('./pages/offers/index'));
const CheckoutPage = lazy(() => import('./pages/checkout'));
const ProductDetail = lazy(() => import('./pages/products/[slug]'));
const NotificationsPage = lazy(() => import('./pages/notifications'));
const PrivacyPage = lazy(() => import('./pages/privacy'));
const TermsPage = lazy(() => import('./pages/terms'));
const FAQPage = lazy(() => import('./pages/faq'));
const AboutPage = lazy(() => import('./pages/about'));

// ── Admin pages ───────────────────────────────────────────────────────────────
const AdminDashboard = lazy(() => import('./pages/admin/index'));
const AdminSettings = lazy(() => import('./pages/admin/settings'));
const AdminOffers = lazy(() => import('./pages/admin/offers'));
const AdminProducts = lazy(() => import('./pages/admin/products'));
const AdminScraperDemo = lazy(() => import('./pages/admin/scraper-demo'));
const AdminCategories = lazy(() => import('./pages/admin/categories'));
const AdminBrands = lazy(() => import('./pages/admin/brands'));
const AdminHeroBanners = lazy(() => import('./pages/admin/hero-banners'));
const AdminOrders = lazy(() => import('./pages/admin/orders'));
const AdminCustomers = lazy(() => import('./pages/admin/customers'));
const AdminCrypto = lazy(() => import('./pages/admin/crypto'));
const AdminBankTransfers = lazy(() => import('./pages/admin/bank-transfers'));
const AdminFAQs = lazy(() => import('./pages/admin/faqs'));
const AdminSupport = lazy(() => import('./pages/admin/support'));
const AdminPWATest = lazy(() => import('./pages/admin/pwa-test'));

// ── 404 ───────────────────────────────────────────────────────────────────────
const NotFound = lazy(() => import('./pages/_404'));
export const routes: RouteObject[] = [
// ── Public ──────────────────────────────────────────────────────────────────
{
  path: '/login',
  element: <LoginPage />
}, {
  path: '/signup',
  element: <SignupPage />
}, {
  path: '/',
  element: <ShopHome />
}, {
  path: '/search',
  element: <SearchPage />
}, {
  path: '/products/:slug',
  element: <ProductDetail />
}, {
  path: '/privacy',
  element: <PrivacyPage />
}, {
  path: '/terms',
  element: <TermsPage />
}, {
  path: '/faq',
  element: <FAQPage />
}, {
  path: '/about',
  element: <AboutPage />
},
// Paystack callback — public (Paystack redirects here, no auth cookie yet)
{
  path: '/checkout/callback',
  element: <PaystackCallback />
},
// ── Protected: any logged-in user ───────────────────────────────────────────
{
  path: '/cart',
  element: <ProtectedRoute><CartPage /></ProtectedRoute>
}, {
  path: '/wishlist',
  element: <ProtectedRoute><WishlistPage /></ProtectedRoute>
}, {
  path: '/history',
  element: <ProtectedRoute><HistoryPage /></ProtectedRoute>
}, {
  path: '/account',
  element: <ProtectedRoute><AccountPage /></ProtectedRoute>
}, {
  path: '/account/kyc',
  element: <ProtectedRoute><KYCPage /></ProtectedRoute>
}, {
  path: '/account/edit',
  element: <ProtectedRoute><EditProfilePage /></ProtectedRoute>
}, {
  path: '/account/wallet',
  element: <ProtectedRoute><WalletPage /></ProtectedRoute>
}, {
  path: '/account/addresses',
  element: <ProtectedRoute><AddressesPage /></ProtectedRoute>
}, {
  path: '/account/cards',
  element: <ProtectedRoute><CardsPage /></ProtectedRoute>
}, {
  path: '/account/banks',
  element: <ProtectedRoute><BanksPage /></ProtectedRoute>
}, {
  path: '/account/referral',
  element: <ProtectedRoute><ReferralPage /></ProtectedRoute>
}, {
  path: '/account/legal',
  element: <ProtectedRoute><LegalPage /></ProtectedRoute>
}, {
  path: '/account/faqs',
  element: <ProtectedRoute><FAQPage /></ProtectedRoute>
}, {
  path: '/offers',
  element: <ProtectedRoute><OffersPage /></ProtectedRoute>
}, {
  path: '/checkout',
  element: <ProtectedRoute><CheckoutPage /></ProtectedRoute>
}, {
  path: '/notifications',
  element: <ProtectedRoute><NotificationsPage /></ProtectedRoute>
},
// ── Admin: all staff (store_keeper, manager, super_admin) ───────────────────
{
  path: '/admin',
  element: <AdminRoute><AdminDashboard /></AdminRoute>
}, {
  path: '/admin/products',
  element: <AdminRoute><AdminProducts /></AdminRoute>
}, {
  path: '/admin/scraper-demo',
  element: <AdminRoute><AdminScraperDemo /></AdminRoute>
}, {
  path: '/admin/categories',
  element: <AdminRoute><AdminCategories /></AdminRoute>
}, {
  path: '/admin/brands',
  element: <AdminRoute><AdminBrands /></AdminRoute>
}, {
  path: '/admin/hero-banners',
  element: <ManagerRoute><AdminHeroBanners /></ManagerRoute>
}, {
  path: '/admin/orders',
  element: <AdminRoute><AdminOrders /></AdminRoute>
},
// ── Manager+ (manager, super_admin) ──────────────────────────────────────────
{
  path: '/admin/offers',
  element: <ManagerRoute><AdminOffers /></ManagerRoute>
}, {
  path: '/admin/crypto',
  element: <ManagerRoute><AdminCrypto /></ManagerRoute>
}, {
  path: '/admin/bank-transfers',
  element: <ManagerRoute><AdminBankTransfers /></ManagerRoute>
}, {
  path: '/admin/customers',
  element: <ManagerRoute><AdminCustomers /></ManagerRoute>
}, {
  path: '/admin/faqs',
  element: <ManagerRoute><AdminFAQs /></ManagerRoute>
}, {
  path: '/admin/support',
  element: <ManagerRoute><AdminSupport /></ManagerRoute>
}, {
  path: '/admin/pwa-test',
  element: <AdminRoute><AdminPWATest /></AdminRoute>
},
// ── Super Admin only ──────────────────────────────────────────────────────────
{
  path: '/admin/settings',
  element: <SuperAdminRoute><AdminSettings /></SuperAdminRoute>
},
// ── 404 ─────────────────────────────────────────────────────────────────────
{
  path: '*',
  element: <NotFound />
}];
