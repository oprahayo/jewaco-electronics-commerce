/**
 * AdminSidebar — collapsible sidebar for all admin pages.
 *
 * Props:
 *   collapsed   — whether the sidebar is in icon-only mode
 *   onToggle    — called when the collapse/expand button is clicked
 *   mobileOpen  — whether the mobile drawer is open
 *   onMobileClose — called to close the mobile drawer
 *
 * Live pending counts are fetched from /api/admin/stats/pending every 60s.
 */
import { useEffect, useState } from 'react';
import { Link, useLocation } from "react-router";
import { LayoutDashboard, Package, Tag, ShoppingBag, Bitcoin, Building2, Users, Settings, HelpCircle, MessageSquare, Zap, ChevronLeft, ChevronRight, Image, Smartphone } from 'lucide-react';
import { useSession } from '@/lib/auth/auth-client';
import Logo from '@/components/jewaco/Logo';
interface PendingStats {
  bankTransfers: number;
  crypto: number;
  offers: number;
}
const NAV_ITEMS = [{
  label: 'Dashboard',
  icon: LayoutDashboard,
  href: '/admin',
  roles: ['store_keeper', 'manager', 'super_admin']
}, {
  label: 'Products',
  icon: Package,
  href: '/admin/products',
  roles: ['store_keeper', 'manager', 'super_admin']
}, {
  label: 'Categories',
  icon: Tag,
  href: '/admin/categories',
  roles: ['store_keeper', 'manager', 'super_admin']
}, {
  label: 'Brands',
  icon: Zap,
  href: '/admin/brands',
  roles: ['store_keeper', 'manager', 'super_admin']
}, {
  label: 'Hero Banners',
  icon: Image,
  href: '/admin/hero-banners',
  roles: ['manager', 'super_admin']
}, {
  label: 'Offers',
  icon: Tag,
  href: '/admin/offers',
  roles: ['manager', 'super_admin'],
  pendingKey: 'offers'
}, {
  label: 'Orders',
  icon: ShoppingBag,
  href: '/admin/orders',
  roles: ['store_keeper', 'manager', 'super_admin']
}, {
  label: 'Crypto Queue',
  icon: Bitcoin,
  href: '/admin/crypto',
  roles: ['manager', 'super_admin'],
  pendingKey: 'crypto'
}, {
  label: 'Bank Transfers',
  icon: Building2,
  href: '/admin/bank-transfers',
  roles: ['manager', 'super_admin'],
  pendingKey: 'bankTransfers'
}, {
  label: 'Customers',
  icon: Users,
  href: '/admin/customers',
  roles: ['manager', 'super_admin']
}, {
  label: 'FAQs',
  icon: HelpCircle,
  href: '/admin/faqs',
  roles: ['manager', 'super_admin']
}, {
  label: 'Support',
  icon: MessageSquare,
  href: '/admin/support',
  roles: ['manager', 'super_admin']
}, {
  label: 'PWA Test',
  icon: Smartphone,
  href: '/admin/pwa-test',
  roles: ['store_keeper', 'manager', 'super_admin']
}, {
  label: 'Settings',
  icon: Settings,
  href: '/admin/settings',
  roles: ['super_admin']
}] as const;
type PendingKey = 'offers' | 'crypto' | 'bankTransfers';
interface AdminSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}
export default function AdminSidebar({
  collapsed,
  onToggle,
  mobileOpen,
  onMobileClose
}: AdminSidebarProps) {
  const location = useLocation();
  const {
    data: session
  } = useSession();
  const userRole = (session?.user as {
    role?: string;
  })?.role ?? 'customer';
  const [pending, setPending] = useState<PendingStats>({
    bankTransfers: 0,
    crypto: 0,
    offers: 0
  });

  // Filter nav items by role
  const visibleItems = NAV_ITEMS.filter(item => item.roles.includes(userRole as any));
  useEffect(() => {
    let cancelled = false;
    async function fetchPending() {
      try {
        const res = await fetch('/api/admin/stats/pending');
        if (!res.ok) return;
        const json = (await res.json()) as PendingStats;
        if (!cancelled) setPending(json);
      } catch {/* ignore */}
    }
    fetchPending();
    const interval = setInterval(fetchPending, 60_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);
  function NavItem({
    item,
    forceExpanded = false
  }: {
    item: typeof NAV_ITEMS[number];
    forceExpanded?: boolean;
  }) {
    const isActive = item.href === '/admin' ? location.pathname === '/admin' : location.pathname.startsWith(item.href);
    const badge = 'pendingKey' in item && item.pendingKey ? pending[item.pendingKey as PendingKey] : 0;
    const isCollapsed = collapsed && !forceExpanded;
    return <Link to={item.href} onClick={forceExpanded ? onMobileClose : undefined} title={isCollapsed ? item.label : undefined} className={`relative flex items-center gap-3 py-2.5 text-[13px] font-medium transition-all duration-200 rounded-lg mx-2 ${isCollapsed ? 'justify-center px-2' : 'px-3'} ${isActive ? 'bg-blue-50 text-primary font-semibold' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}>
        {/* Active indicator bar */}
        {isActive && !isCollapsed && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-r-full -ml-2" />}

        <item.icon size={17} className="shrink-0" />

        {!isCollapsed && <>
            <span className="flex-1 truncate">{item.label}</span>
            {badge > 0 && <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center ${isActive ? 'bg-primary text-white' : 'bg-red-500 text-white'}`}>
                {badge > 99 ? '99+' : badge}
              </span>}
          </>}

        {/* Collapsed badge dot */}
        {isCollapsed && badge > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />}
      </Link>;
  }
  const sidebarWidth = collapsed ? 'w-[60px]' : 'w-64';
  return <>
      {/* ── DESKTOP SIDEBAR ── */}
      <aside className={`hidden lg:flex flex-col shrink-0 bg-white border-r border-gray-200 transition-all duration-300 ${sidebarWidth} h-screen sticky top-0`}>
        {/* Logo + toggle */}
        <div className={`flex items-center h-16 border-b border-gray-200 shrink-0 ${collapsed ? 'justify-center px-2' : 'px-4 gap-2'}`}>
          {!collapsed && <Logo height={36} maxWidth={140} />}
          {collapsed && <Logo height={32} maxWidth={40} alt="Jewaco" />}
          <button onClick={onToggle} className={`w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500 transition-colors shrink-0 ${collapsed ? 'mt-0' : ''}`} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 overflow-x-hidden">
          {visibleItems.map(item => <NavItem key={item.href} item={item} />)}
        </nav>
      </aside>

      {/* ── MOBILE DRAWER OVERLAY ── */}
      {mobileOpen && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={onMobileClose} />}

      {/* ── MOBILE DRAWER ── */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 flex flex-col transform transition-transform duration-300 lg:hidden ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center gap-2 px-4 h-16 border-b border-gray-200 shrink-0">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Zap size={14} className="text-white" fill="white" />
          </div>
          <span className="text-[15px] font-black text-foreground flex-1">Jewaco Admin</span>
        </div>
        <nav className="flex-1 overflow-y-auto py-3">
          {visibleItems.map(item => <NavItem key={item.href} item={item} forceExpanded />)}
        </nav>
      </aside>
    </>;
}
