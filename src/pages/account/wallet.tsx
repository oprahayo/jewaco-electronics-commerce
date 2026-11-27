import { Link } from "react-router";
import { ArrowLeft, Wallet, ArrowDownLeft, ArrowUpRight, Clock } from 'lucide-react';
import BottomNav from '@/components/jewaco/BottomNav';
import { useSession } from '@/lib/auth/auth-client';
export default function WalletPage() {
  const {
    data: session
  } = useSession();
  const name = session?.user?.name ?? 'Customer';
  return <>
      <title>Wallet — Jewaco Electronics</title>
      <div className="app-shell pb-safe">
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 h-14 flex items-center px-4 md:h-16 md:px-8">
          <Link to="/account" className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 mr-2">
            <ArrowLeft size={20} />
          </Link>
          <div className="flex items-center gap-2">
            <Wallet size={18} className="text-primary" />
            <h1 className="text-[16px] font-bold">My Wallet</h1>
          </div>
        </header>

        <div className="px-4 py-6 md:px-8 space-y-5 max-w-xl">
          {/* Balance card */}
          <div className="bg-gradient-to-br from-primary to-blue-700 rounded-2xl p-6 text-white">
            <p className="text-[12px] text-white/70 mb-1">Available Balance</p>
            <p className="text-[36px] font-black">₦0.00</p>
            <p className="text-[12px] text-white/70 mt-2">{name}</p>
          </div>

          {/* Quick actions */}
          <div className="grid grid-cols-2 gap-3">
            <button className="flex flex-col items-center gap-2 bg-white rounded-2xl border border-gray-200 p-4 hover:shadow-sm transition-shadow opacity-60 cursor-not-allowed">
              <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
                <ArrowDownLeft size={18} className="text-green-600" />
              </div>
              <span className="text-[12px] font-semibold text-foreground">Add Funds</span>
              <span className="text-[10px] text-muted-foreground">Coming soon</span>
            </button>
            <button className="flex flex-col items-center gap-2 bg-white rounded-2xl border border-gray-200 p-4 hover:shadow-sm transition-shadow opacity-60 cursor-not-allowed">
              <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
                <ArrowUpRight size={18} className="text-red-500" />
              </div>
              <span className="text-[12px] font-semibold text-foreground">Withdraw</span>
              <span className="text-[10px] text-muted-foreground">Coming soon</span>
            </button>
          </div>

          {/* Transactions */}
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 flex items-center gap-2">
              <Clock size={14} className="text-muted-foreground" />
              <h3 className="text-[13px] font-bold">Transaction History</h3>
            </div>
            <div className="flex flex-col items-center justify-center py-12 text-center px-4">
              <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                <Wallet size={24} className="text-gray-400" />
              </div>
              <p className="text-[14px] font-bold text-foreground">No transactions yet</p>
              <p className="text-[12px] text-muted-foreground mt-1">
                Wallet credits from referrals and refunds will appear here.
              </p>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
            <p className="text-[12px] font-semibold text-blue-700 mb-1">How to earn wallet credits</p>
            <ul className="text-[12px] text-blue-600 space-y-1 list-disc pl-4">
              <li>Refer friends using your <Link to="/account/referral" className="font-bold underline">referral link</Link></li>
              <li>Receive refunds from returned orders</li>
              <li>Promotional credits from Jewaco</li>
            </ul>
          </div>
        </div>

        <BottomNav />
      </div>
    </>;
}
