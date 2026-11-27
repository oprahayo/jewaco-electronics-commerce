/**
 * AdminLayout — wraps every admin page.
 *
 * Provides:
 *  - Collapsible desktop sidebar (persisted in localStorage)
 *  - Mobile drawer sidebar
 *  - Top header bar with hamburger (mobile), collapse toggle hint, and actions
 */
import { useState, ReactNode } from 'react';
import { Link } from "react-router";
import { Menu, Bell, ExternalLink } from 'lucide-react';
import AdminSidebar from './AdminSidebar';
import { useSession } from '@/lib/auth/auth-client';
interface AdminLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}
function getInitials(name?: string | null): string {
  if (!name) return 'A';
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}
export default function AdminLayout({
  children,
  title,
  subtitle
}: AdminLayoutProps) {
  const {
    data: session
  } = useSession();
  const user = session?.user as {
    name?: string;
    role?: string;
  } | undefined;
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('admin-sidebar-collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  function toggleCollapsed() {
    setCollapsed(prev => {
      const next = !prev;
      try {
        localStorage.setItem('admin-sidebar-collapsed', String(next));
      } catch {/* ignore */}
      return next;
    });
  }
  return <div className="min-h-screen bg-gray-50 flex overflow-x-clip">
      {/* Sidebar */}
      <AdminSidebar collapsed={collapsed} onToggle={toggleCollapsed} mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />

      {/* Main column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 md:px-6 sticky top-0 z-30 shrink-0">
          <div className="flex items-center gap-3">
            {/* Mobile hamburger */}
            <button onClick={() => setMobileOpen(true)} className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100">
              <Menu size={18} />
            </button>
            <div>
              <h1 className="text-[16px] font-bold text-foreground leading-tight">{title}</h1>
              {subtitle && <p className="text-[11px] text-muted-foreground">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="relative w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-100">
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <Link to="/" className="hidden sm:flex items-center gap-1.5 text-[12px] text-primary font-semibold px-3 py-1.5 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors">
              <ExternalLink size={12} />
              View Store
            </Link>
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white text-[11px] font-bold shrink-0">
              {getInitials(user?.name)}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>;
}
