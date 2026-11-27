import { Link, useLocation } from "react-router";
import { ShoppingBag, ShoppingCart, Clock, Heart, User, LayoutDashboard } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { useSession } from '@/lib/auth/auth-client';
import { useAdminPendingStats } from '@/hooks/useAdminPendingStats';
import { useWishlist } from '@/hooks/useWishlist';
const STAFF_ROLES = ['store_keeper', 'manager', 'super_admin'];
const tabs = [{
  label: 'Shop',
  icon: ShoppingBag,
  path: '/'
}, {
  label: 'Cart',
  icon: ShoppingCart,
  path: '/cart'
}, {
  label: 'History',
  icon: Clock,
  path: '/history'
}, {
  label: 'Wishlist',
  icon: Heart,
  path: '/wishlist'
}, {
  label: 'Account',
  icon: User,
  path: '/account'
}];
export default function BottomNav() {
  const location = useLocation();
  const {
    items
  } = useCart();
  const {
    data: session
  } = useSession();
  const role = (session?.user as {
    role?: string;
  } | undefined)?.role ?? '';
  const isStaff = STAFF_ROLES.includes(role);
  const {
    total: pendingTotal
  } = useAdminPendingStats();
  const {
    items: wishlistItems
  } = useWishlist();
  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const wishlistCount = wishlistItems.length;
  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };
  return <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-50 bg-white border-t border-border shadow-lg" style={{
    paddingBottom: 'env(safe-area-inset-bottom, 0px)'
  }}>
      <div className="flex items-center justify-around h-16">
        {tabs.map(tab => {
        const active = isActive(tab.path);
        return <Link key={tab.path} to={tab.path} className="flex flex-col items-center justify-center gap-0.5 flex-1 h-full touch-target transition-colors">
              <div className={`relative flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200 ${active ? 'bg-blue-50' : ''}`}>
                <tab.icon size={20} className={`transition-colors duration-200 ${active ? 'text-primary' : 'text-gray-400'}`} strokeWidth={active ? 2.5 : 1.8} />
                {tab.label === 'Cart' && cartCount > 0 && <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center leading-none px-1">
                    {cartCount > 99 ? '99+' : cartCount}
                  </span>}
                {tab.label === 'Wishlist' && wishlistCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center leading-none">
                    {wishlistCount > 9 ? '9+' : wishlistCount}
                  </span>}
              </div>
              <span className={`text-[10px] font-medium transition-colors duration-200 ${active ? 'text-primary' : 'text-gray-400'}`}>
                {tab.label}
              </span>
            </Link>;
      })}

        {/* Admin shortcut — staff only */}
        {isStaff && <Link to="/admin" className="flex flex-col items-center justify-center gap-0.5 flex-1 h-full touch-target transition-colors">
            <div className={`relative flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200 ${location.pathname.startsWith('/admin') ? 'bg-orange-50' : ''}`}>
              <LayoutDashboard size={20} className={`transition-colors duration-200 ${location.pathname.startsWith('/admin') ? 'text-primary' : 'text-gray-400'}`} strokeWidth={location.pathname.startsWith('/admin') ? 2.5 : 1.8} />
              {pendingTotal > 0 && <span className="absolute -top-1 -right-1 min-w-[16px] h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center px-0.5 leading-none">
                  {pendingTotal > 99 ? '99+' : pendingTotal}
                </span>}
            </div>
            <span className={`text-[10px] font-medium transition-colors duration-200 ${location.pathname.startsWith('/admin') ? 'text-primary' : 'text-gray-400'}`}>
              Admin
            </span>
          </Link>}
      </div>
    </nav>;
}
