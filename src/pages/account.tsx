import { useState } from 'react';
import { Link, useNavigate } from "react-router";
import { MapPin, ShieldCheck, Package, CreditCard, Building2, Gift, FileText, HelpCircle, Tag, Trash2, LogOut, ChevronRight, Edit, MessageCircle, Phone, Mail, Wallet, User, Info, Heart } from 'lucide-react';
import BottomNav from '@/components/jewaco/BottomNav';
import AlertTicker from '@/components/jewaco/AlertTicker';
import AskProductModal from '@/components/jewaco/AskProductModal';
import { DEMO_SETTINGS } from '@/lib/store';
import { useSession, signOut } from '@/lib/auth/auth-client';
import { useSettings } from '@/hooks/useSettings';
import { useAccountStats } from '@/hooks/useAccountStats';
const menuItems = [{
  icon: Tag,
  label: 'My Offers',
  href: '/offers',
  color: 'text-primary'
}, {
  icon: Heart,
  label: 'Saved Items',
  href: '/wishlist',
  color: 'text-red-500'
}, {
  icon: MapPin,
  label: 'Delivery Addresses',
  href: '/account/addresses',
  color: 'text-blue-500'
}, {
  icon: ShieldCheck,
  label: 'Verification / KYC',
  href: '/account/kyc',
  color: 'text-green-500'
}, {
  icon: Package,
  label: 'Order History',
  href: '/history',
  color: 'text-blue-500'
}, {
  icon: CreditCard,
  label: 'Payment Cards',
  href: '/account/cards',
  color: 'text-purple-500'
}, {
  icon: Building2,
  label: 'Bank Accounts',
  href: '/account/banks',
  color: 'text-indigo-500'
}, {
  icon: Gift,
  label: 'Referral Link',
  href: '/account/referral',
  color: 'text-pink-500'
}, {
  icon: Info,
  label: 'About Us',
  href: '/about',
  color: 'text-blue-600'
}, {
  icon: FileText,
  label: 'Legal & Policies',
  href: '/account/legal',
  color: 'text-gray-500'
}, {
  icon: HelpCircle,
  label: 'FAQs',
  href: '/account/faqs',
  color: 'text-cyan-500'
}];
export default function AccountPage() {
  const navigate = useNavigate();
  const [askProductOpen, setAskProductOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const {
    settings
  } = useSettings();
  const {
    data: session
  } = useSession();
  const {
    orderCount,
    offerCount,
    loading: statsLoading
  } = useAccountStats();
  const user = {
    name: session?.user?.name || 'Guest',
    email: session?.user?.email || '',
    avatar: session?.user?.image || null,
    moneyboxBalance: 0
  };
  const initials = user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);
  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      window.location.href = '/login';
    } catch {
      setSigningOut(false);
    }
  }

  // ── Reusable blocks ──────────────────────────────────────────────────────────

  const profileCard = <div className="bg-white rounded-2xl shadow-sm border border-border p-5">
      {/* Avatar row */}
      <div className="flex items-center gap-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-white text-[20px] font-black overflow-hidden">
            {user.avatar ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" /> : initials}
          </div>
          <Link to="/account/edit" className="absolute -bottom-1 -right-1 w-6 h-6 bg-primary rounded-full flex items-center justify-center shadow-sm">
            <Edit size={11} className="text-white" />
          </Link>
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-[16px] font-black text-foreground uppercase tracking-wide truncate">{user.name}</h2>
          <p className="text-[12px] text-muted-foreground truncate">{user.email}</p>
        </div>
      </div>

      {/* Quick stats */}
      <div className="flex gap-2 mt-4">
        <button onClick={() => navigate('/account/wallet')} className="flex-1 flex flex-col items-center gap-1 bg-blue-50 rounded-xl py-3 px-2">
          <Wallet size={18} className="text-primary" />
          <span className="text-[10px] font-semibold text-primary">Wallet</span>
          <span className="text-[11px] font-bold text-foreground">₦{user.moneyboxBalance.toLocaleString()}</span>
        </button>
        <button onClick={() => navigate('/account/kyc')} className="flex-1 flex flex-col items-center gap-1 bg-green-50 rounded-xl py-3 px-2">
          <ShieldCheck size={18} className="text-green-600" />
          <span className="text-[10px] font-semibold text-green-600">Verify</span>
          <span className="text-[11px] font-bold text-foreground">KYC</span>
        </button>
      </div>
    </div>;
  const menuCard = <div className="bg-white rounded-2xl border border-border overflow-hidden">
      {menuItems.map((item, i) => <Link key={item.href} to={item.href} className={`flex items-center gap-3 px-4 py-3.5 hover:bg-muted transition-colors ${i > 0 ? 'border-t border-border' : ''}`}>
          <div className={`w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center ${item.color}`}>
            <item.icon size={16} />
          </div>
          <span className="flex-1 text-[14px] font-medium text-foreground">{item.label}</span>
          <ChevronRight size={16} className="text-muted-foreground" />
        </Link>)}
    </div>;
  const supportCard = <div className="bg-white rounded-2xl border border-border p-4">
      <h3 className="text-[14px] font-bold mb-3">Support</h3>
      <div className="space-y-2">
        {settings.supportWhatsapp && <a href={`https://wa.me/${settings.supportWhatsapp}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 py-2.5 px-3 bg-green-50 rounded-xl">
            <MessageCircle size={16} className="text-[#25D366]" />
            <span className="text-[13px] font-medium text-foreground">WhatsApp Support</span>
            <ChevronRight size={14} className="ml-auto text-muted-foreground" />
          </a>}
        {settings.supportPhone && <a href={`tel:${settings.supportPhone}`} className="flex items-center gap-3 py-2.5 px-3 bg-blue-50 rounded-xl">
            <Phone size={16} className="text-blue-600" />
            <span className="text-[13px] font-medium text-foreground">{settings.supportPhone}</span>
            <ChevronRight size={14} className="ml-auto text-muted-foreground" />
          </a>}
        {settings.supportEmail && <a href={`mailto:${settings.supportEmail}`} className="flex items-center gap-3 py-2.5 px-3 bg-purple-50 rounded-xl">
            <Mail size={16} className="text-purple-600" />
            <span className="text-[13px] font-medium text-foreground">{settings.supportEmail}</span>
            <ChevronRight size={14} className="ml-auto text-muted-foreground" />
          </a>}
        {!settings.supportWhatsapp && !settings.supportPhone && !settings.supportEmail && <p className="text-[13px] text-muted-foreground text-center py-2">No support contacts configured</p>}
      </div>
    </div>;
  const promoBanner = <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-4 flex items-center justify-between">
      <div>
        <p className="text-white text-[13px] font-bold">Refer &amp; Earn!</p>
        <p className="text-white/80 text-[11px] mt-0.5">Earn ₦500 per referral</p>
      </div>
      <Link to="/account/referral" className="bg-white text-primary text-[12px] font-bold px-3 py-2 rounded-xl">
        Share Link
      </Link>
    </div>;
  const dangerZone = <div className="bg-white rounded-2xl border border-border overflow-hidden">
      <button className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-red-50 transition-colors">
        <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center">
          <Trash2 size={16} className="text-red-500" />
        </div>
        <span className="flex-1 text-[14px] font-medium text-red-500 text-left">Delete Profile</span>
        <ChevronRight size={16} className="text-red-300" />
      </button>
      <button className="w-full flex items-center gap-3 px-4 py-3.5 border-t border-border hover:bg-muted transition-colors" onClick={handleSignOut} disabled={signingOut}>
        <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center">
          <LogOut size={16} className="text-gray-500" />
        </div>
        <span className="flex-1 text-[14px] font-medium text-foreground text-left">
          {signingOut ? 'Signing out…' : 'Sign Out'}
        </span>
        <ChevronRight size={16} className="text-muted-foreground" />
      </button>
    </div>;
  return <>
      <title>Account — Jewaco</title>

      {/* ── MOBILE layout ──────────────────────────────────────────────────────── */}
      <div className="md:hidden app-shell pb-safe">
        {/* Sticky header */}
        <div className="sticky top-0 z-30 bg-white border-b border-border px-4 h-14 flex items-center">
          <h1 className="text-[16px] font-bold flex-1">My Account</h1>
        </div>

        <div className="overflow-y-auto px-4 py-4 space-y-4">
          {profileCard}
          {menuCard}
          {supportCard}
          {promoBanner}
          {dangerZone}
          <div className="h-2" />
        </div>

        <AlertTicker messages={DEMO_SETTINGS.alertTickerMessages} />
        <BottomNav />
      </div>

      {/* ── DESKTOP layout ─────────────────────────────────────────────────────── */}
      <div className="hidden md:block min-h-screen bg-gray-50">
        {/* Page header bar */}
        <div className="bg-white border-b border-gray-200 px-8 py-5">
          <div className="max-w-5xl mx-auto flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
              <User size={18} className="text-primary" />
            </div>
            <div>
              <h1 className="text-[18px] font-black text-foreground">My Account</h1>
              <p className="text-[12px] text-muted-foreground">Manage your profile and preferences</p>
            </div>
          </div>
        </div>

        {/* Two-column body */}
        <div className="max-w-5xl mx-auto px-8 py-8">
          <div className="flex gap-6 items-start">

            {/* ── Left column: profile + nav ──────────────────────────────────── */}
            <div className="w-72 xl:w-80 shrink-0 space-y-4 sticky top-8">
              {profileCard}
              {menuCard}
            </div>

            {/* ── Right column: support, promo, danger ────────────────────────── */}
            <div className="flex-1 min-w-0 space-y-4">
              {/* Account overview card */}
              <div className="bg-white rounded-2xl border border-border p-5">
                <h3 className="text-[15px] font-bold mb-4">Account Overview</h3>
                <div className="grid grid-cols-3 gap-4">
                  {[{
                  label: 'Orders',
                  value: statsLoading ? null : orderCount !== null ? orderCount : '—',
                  color: 'text-blue-600',
                  bg: 'bg-blue-50',
                  href: '/history'
                }, {
                  label: 'Offers',
                  value: statsLoading ? null : offerCount !== null ? offerCount : '—',
                  color: 'text-primary',
                  bg: 'bg-blue-50',
                  href: '/offers'
                }, {
                  label: 'Wallet',
                  value: `₦${user.moneyboxBalance.toLocaleString()}`,
                  color: 'text-green-600',
                  bg: 'bg-green-50',
                  href: '/account/wallet'
                }].map(stat => <Link key={stat.label} to={stat.href} className={`${stat.bg} rounded-xl p-4 text-center hover:brightness-95 transition-all`}>
                      {stat.value === null ? <div className="h-7 w-8 bg-gray-200 rounded-md animate-pulse mx-auto mb-1" /> : <p className={`text-[20px] font-black ${stat.color}`}>{stat.value}</p>}
                      <p className="text-[11px] text-muted-foreground mt-0.5">{stat.label}</p>
                    </Link>)}
                </div>
              </div>

              {supportCard}
              {promoBanner}
              {dangerZone}
            </div>

          </div>
        </div>
      </div>

      <AskProductModal isOpen={askProductOpen} onClose={() => setAskProductOpen(false)} />
    </>;
}
