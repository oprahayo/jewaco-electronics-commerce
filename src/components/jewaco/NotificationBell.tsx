/**
 * NotificationBell — bell icon with unread badge + dropdown panel.
 *
 * Used in both DesktopNav and the mobile header.
 * Reads from useNotifications hook (polls every 30s).
 */
import { useState, useRef, useEffect } from 'react';
import { Link } from "react-router";
import { Bell, ShoppingBag, Tag, CreditCard, Bitcoin, Package, User, Settings, CheckCheck, X, ChevronRight } from 'lucide-react';
import { useNotifications } from '@/hooks/useNotifications';
import type { AppNotification, NotificationIcon } from '@/lib/notifications';
import { timeAgo } from '@/lib/notifications';

// ── Icon map ──────────────────────────────────────────────────────────────────
const ICON_MAP: Record<NotificationIcon, React.ElementType> = {
  order: ShoppingBag,
  offer: Tag,
  payment: CreditCard,
  crypto: Bitcoin,
  stock: Package,
  user: User,
  system: Settings
};
const ICON_COLOR: Record<NotificationIcon, string> = {
  order: 'bg-blue-100 text-blue-600',
  offer: 'bg-purple-100 text-purple-600',
  payment: 'bg-green-100 text-green-600',
  crypto: 'bg-amber-100 text-amber-600',
  stock: 'bg-red-100 text-red-600',
  user: 'bg-cyan-100 text-cyan-600',
  system: 'bg-gray-100 text-gray-600'
};
function NotifIcon({
  icon
}: {
  icon?: string | null;
}) {
  const key = (icon ?? 'system') as NotificationIcon;
  const Ic = ICON_MAP[key] ?? Settings;
  const col = ICON_COLOR[key] ?? ICON_COLOR.system;
  return <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${col}`}>
      <Ic size={16} />
    </div>;
}

// ── Single notification row ───────────────────────────────────────────────────
function NotifRow({
  notif,
  onRead
}: {
  notif: AppNotification;
  onRead: (id: string) => void;
}) {
  const content = <div className={`flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors cursor-pointer ${!notif.read ? 'bg-blue-50/40' : ''}`} onClick={() => {
    if (!notif.read) onRead(notif.id);
  }}>
      <NotifIcon icon={notif.icon} />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className={`text-[13px] leading-snug ${notif.read ? 'text-foreground' : 'font-semibold text-foreground'}`}>
            {notif.title}
          </p>
          {!notif.read && <span className="w-2 h-2 bg-primary rounded-full shrink-0 mt-1" />}
        </div>
        <p className="text-[12px] text-muted-foreground mt-0.5 line-clamp-2">{notif.body}</p>
        <p className="text-[11px] text-muted-foreground/70 mt-1">{timeAgo(notif.createdAt)}</p>
      </div>
    </div>;
  if (notif.link) {
    return <Link to={notif.link} className="block">{content}</Link>;
  }
  return content;
}

// ── Main component ────────────────────────────────────────────────────────────
interface Props {
  /** 'desktop' = larger dropdown anchored right; 'mobile' = full-width bottom sheet style */
  variant?: 'desktop' | 'mobile';
}
export default function NotificationBell({
  variant = 'desktop'
}: Props) {
  const {
    notifications,
    unreadCount,
    loading,
    markRead,
    markAllRead
  } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);
  const preview = notifications.slice(0, 8);
  return <div ref={ref} className="relative">
      {/* Bell button */}
      <button onClick={() => setOpen(o => !o)} className="relative w-10 h-10 flex items-center justify-center rounded-xl hover:bg-muted transition-colors" aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}>
        <Bell size={18} className={unreadCount > 0 ? 'text-primary' : 'text-foreground'} />
        {unreadCount > 0 && <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center px-0.5 leading-none">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>}
      </button>

      {/* Dropdown panel */}
      {open && <div className={`z-[100] bg-white rounded-2xl shadow-2xl border border-border overflow-hidden
          ${variant === 'desktop' ? 'absolute right-0 top-12 w-[380px]' : 'fixed top-[56px] right-3 left-3 w-auto'}`}>
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div className="flex items-center gap-2">
              <h3 className="text-[14px] font-black text-foreground">Notifications</h3>
              {unreadCount > 0 && <span className="bg-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {unreadCount}
                </span>}
            </div>
            <div className="flex items-center gap-1">
              {unreadCount > 0 && <button onClick={markAllRead} className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-primary hover:bg-blue-50 transition-colors" title="Mark all as read">
                  <CheckCheck size={13} /> All read
                </button>}
              <button onClick={() => setOpen(false)} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-muted text-muted-foreground">
                <X size={14} />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="max-h-[420px] overflow-y-auto divide-y divide-border/60">
            {loading && <div className="py-10 text-center">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
              </div>}

            {!loading && preview.length === 0 && <div className="py-12 text-center px-6">
                <Bell size={32} className="text-muted-foreground mx-auto mb-3 opacity-40" />
                <p className="text-[13px] font-semibold text-foreground">All caught up!</p>
                <p className="text-[12px] text-muted-foreground mt-1">No notifications yet</p>
              </div>}

            {!loading && preview.map(n => <NotifRow key={n.id} notif={n} onRead={id => {
          markRead(id);
        }} />)}
          </div>

          {/* Footer */}
          {!loading && notifications.length > 0 && <div className="border-t border-border">
              <Link to="/notifications" onClick={() => setOpen(false)} className="flex items-center justify-center gap-1.5 py-3 text-[13px] font-semibold text-primary hover:bg-blue-50 transition-colors">
                View all notifications <ChevronRight size={14} />
              </Link>
            </div>}
        </div>}
    </div>;
}
