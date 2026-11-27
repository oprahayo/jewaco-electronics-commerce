import { Link, useLocation } from "react-router";
import { Search, ShoppingCart, Heart, User, Tag, ChevronDown, LayoutDashboard } from 'lucide-react';
import { DEMO_SETTINGS } from '@/lib/store';
import NotificationBell from '@/components/jewaco/NotificationBell';
import { useSession } from '@/lib/auth/auth-client';
import { useAdminPendingStats } from '@/hooks/useAdminPendingStats';
import { useCart } from '@/hooks/useCart';
import Logo from '@/components/jewaco/Logo';
const STAFF_ROLES = ['store_keeper', 'manager', 'super_admin'];
const NAV_LINKS = [{
  label: 'Shop',
  href: '/'
}, {
  label: 'Phones',
  href: '/?category=phones'
}, {
  label: 'Laptops',
  href: '/?category=laptops'
}, {
  label: 'Audio',
  href: '/?category=audio'
}, {
  label: 'Gaming',
  href: '/?category=gaming'
}, {
  label: 'Accessories',
  href: '/?category=accessories'
}];
export default function DesktopNav() {
  const location = useLocation();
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
    items
  } = useCart();
  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  return <header className="desktop-only sticky top-0 z-40 bg-white border-b border-border shadow-sm">
      {/* Top bar */}
      <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center gap-6">
        {/* Logo */}
        <Link to="/" className="flex items-center shrink-0">
          <Logo height={48} maxWidth={180} />
        </Link>

        {/* Search bar */}
        <Link to="/search" className="flex-1 max-w-xl flex items-center gap-2 bg-muted rounded-xl px-4 h-10 text-muted-foreground hover:bg-blue-50 hover:text-primary transition-colors border border-border">
          <Search size={16} />
          <span className="text-[13px]">Search phones, laptops, accessories...</span>
        </Link>

        {/* Right actions */}
        <div className="flex items-center gap-1 ml-auto">
          <Link to="/offers" className="flex items-center gap-1.5 px-3 py-2 rounded-xl hover:bg-muted text-[13px] font-medium text-foreground transition-colors">
            <Tag size={16} className="text-primary" />
            <span>Offers</span>
          </Link>
          <Link to="/wishlist" className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-muted transition-colors relative">
            <Heart size={18} />
          </Link>
          <Link to="/cart" className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-muted transition-colors relative">
            <ShoppingCart size={18} />
            {cartCount > 0 && <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center px-1 leading-none">
                {cartCount > 99 ? '99+' : cartCount}
              </span>}
          </Link>
          {/* Notification bell */}
          <NotificationBell variant="desktop" />
          {/* Admin link — staff only */}
          {isStaff && <Link to="/admin" className="relative flex items-center gap-1.5 px-3 py-2 rounded-xl hover:bg-orange-50 transition-colors border border-primary/20 bg-primary/5">
              <LayoutDashboard size={15} className="text-primary" />
              <span className="text-[13px] font-semibold text-primary">Admin</span>
              {pendingTotal > 0 && <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center px-1 leading-none">
                  {pendingTotal > 99 ? '99+' : pendingTotal}
                </span>}
            </Link>}
          <Link to="/account" className="flex items-center gap-1.5 px-3 py-2 rounded-xl hover:bg-muted transition-colors">
            <div className="w-7 h-7 bg-primary rounded-full flex items-center justify-center">
              <User size={14} className="text-white" />
            </div>
            <span className="text-[13px] font-medium">Account</span>
            <ChevronDown size={12} className="text-muted-foreground" />
          </Link>
        </div>
      </div>

      {/* Category nav strip */}
      <div className="max-w-[1280px] mx-auto px-6 h-10 flex items-center gap-1 border-t border-border/50">
        {NAV_LINKS.map(link => {
        const isActive = location.pathname === link.href || link.href !== '/' && location.search.includes(link.href.split('?')[1] ?? '___');
        return <Link key={link.href} to={link.href} className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors ${isActive ? 'bg-primary text-white' : 'text-muted-foreground hover:text-foreground hover:bg-muted'}`}>
              {link.label}
            </Link>;
      })}
        <div className="ml-auto flex items-center gap-2">
          <a href={`https://wa.me/${DEMO_SETTINGS.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-[11px] font-semibold text-green-600 hover:text-green-700">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            WhatsApp Support
          </a>
        </div>
      </div>
    </header>;
}
