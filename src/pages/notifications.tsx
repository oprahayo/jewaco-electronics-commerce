/**
 * /notifications — Full notifications page
 *
 * Shows all notifications for the current user (or admin broadcast).
 * Groups by Today / Yesterday / Earlier.
 * Mark individual or all as read.
 * Tapping a notification with a link navigates to it.
 */
import { useMemo } from 'react';
import { Link, useNavigate } from "react-router";
import { Bell, ShoppingBag, Tag, CreditCard, Bitcoin, Package, User, Settings, CheckCheck, ArrowLeft, Zap } from 'lucide-react';
import BottomNav from '@/components/jewaco/BottomNav';
import { useNotifications } from '@/hooks/useNotifications';
import type { AppNotification, NotificationIcon } from '@/lib/notifications';
import { timeAgo } from '@/lib/notifications';

// ── Icon helpers ──────────────────────────────────────────────────────────────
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
  return <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${col}`}>
      <Ic size={18} />
    </div>;
}

// ── Group notifications by date ───────────────────────────────────────────────
function groupByDate(notifications: AppNotification[]) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const groups: {
    label: string;
    items: AppNotification[];
  }[] = [{
    label: 'Today',
    items: []
  }, {
    label: 'Yesterday',
    items: []
  }, {
    label: 'Earlier',
    items: []
  }];
  for (const n of notifications) {
    const d = new Date(n.createdAt);
    d.setHours(0, 0, 0, 0);
    if (d.getTime() === today.getTime()) groups[0].items.push(n);else if (d.getTime() === yesterday.getTime()) groups[1].items.push(n);else groups[2].items.push(n);
  }
  return groups.filter(g => g.items.length > 0);
}

// ── Single notification card ──────────────────────────────────────────────────
function NotifCard({
  notif,
  onRead
}: {
  notif: AppNotification;
  onRead: (id: string) => void;
}) {
  const navigate = useNavigate();
  function handleClick() {
    if (!notif.read) onRead(notif.id);
    if (notif.link) navigate(notif.link);
  }
  return <div onClick={handleClick} className={`flex items-start gap-4 px-4 py-4 cursor-pointer transition-colors hover:bg-gray-50 active:bg-gray-100 ${!notif.read ? 'bg-blue-50/50' : 'bg-white'}`}>
      <NotifIcon icon={notif.icon} />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <p className={`text-[14px] leading-snug ${notif.read ? 'text-foreground font-medium' : 'text-foreground font-bold'}`}>
            {notif.title}
          </p>
          {!notif.read && <span className="w-2.5 h-2.5 bg-primary rounded-full shrink-0 mt-1.5" />}
        </div>
        <p className="text-[13px] text-muted-foreground mt-1 leading-relaxed">{notif.body}</p>
        <div className="flex items-center gap-3 mt-2">
          <span className="text-[11px] text-muted-foreground/70">{timeAgo(notif.createdAt)}</span>
          {notif.link && <span className="text-[11px] text-primary font-semibold">Tap to view →</span>}
        </div>
      </div>
    </div>;
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    loading,
    markRead,
    markAllRead
  } = useNotifications();
  const groups = useMemo(() => groupByDate(notifications), [notifications]);
  return <>
      <title>Notifications — Jewaco</title>

      <div className="app-shell pb-safe">

        {/* ── Mobile header ── */}
        <div className="mobile-only sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-border shadow-sm">
          <div className="flex items-center gap-3 px-4 h-14">
            <Link to="/" className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-muted transition-colors">
              <ArrowLeft size={20} />
            </Link>
            <h1 className="text-[16px] font-black text-foreground flex-1">Notifications</h1>
            {unreadCount > 0 && <button onClick={markAllRead} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 text-primary text-[12px] font-semibold hover:bg-blue-100 transition-colors">
                <CheckCheck size={14} /> Mark all read
              </button>}
          </div>
        </div>

        {/* ── Desktop header ── */}
        <div className="desktop-only max-w-[720px] mx-auto px-6 pt-8 pb-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-[28px] font-black text-foreground">Notifications</h1>
              <p className="text-[14px] text-muted-foreground mt-1">
                {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up'}
              </p>
            </div>
            {unreadCount > 0 && <button onClick={markAllRead} className="flex items-center gap-2 h-10 px-4 rounded-xl bg-primary text-white text-[13px] font-bold hover:bg-blue-700 transition-colors">
                <CheckCheck size={15} /> Mark all as read
              </button>}
          </div>
        </div>

        {/* ── Content ── */}
        <div className="max-w-[720px] mx-auto">

          {/* Loading */}
          {loading && <div className="py-16 text-center">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-[13px] text-muted-foreground mt-3">Loading notifications…</p>
            </div>}

          {/* Empty */}
          {!loading && notifications.length === 0 && <div className="py-20 text-center px-6">
              <div className="w-20 h-20 bg-blue-50 rounded-3xl flex items-center justify-center mx-auto mb-5">
                <Bell size={36} className="text-primary opacity-60" />
              </div>
              <h2 className="text-[18px] font-black text-foreground mb-2">All caught up!</h2>
              <p className="text-[14px] text-muted-foreground max-w-[280px] mx-auto">
                You have no notifications yet. We'll let you know when something needs your attention.
              </p>
              <Link to="/" className="inline-flex items-center gap-2 mt-6 h-11 px-6 bg-primary text-white rounded-xl text-[14px] font-bold hover:bg-blue-700 transition-colors">
                <Zap size={16} fill="white" /> Continue Shopping
              </Link>
            </div>}

          {/* Grouped list */}
          {!loading && groups.length > 0 && <div className="bg-white md:rounded-2xl md:border md:border-border md:mx-6 md:mb-6 overflow-hidden divide-y divide-border/60">
              {groups.map((group, gi) => <div key={group.label}>
                  {/* Group label */}
                  <div className="px-4 py-2.5 bg-gray-50/80 border-b border-border/60">
                    <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">{group.label}</p>
                  </div>
                  {/* Items */}
                  <div className="divide-y divide-border/40">
                    {group.items.map(n => <NotifCard key={n.id} notif={n} onRead={markRead} />)}
                  </div>
                </div>)}
            </div>}
        </div>

        <BottomNav />
      </div>
    </>;
}
