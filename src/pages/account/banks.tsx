import { Link } from "react-router";
import { ArrowLeft, Building2, Plus } from 'lucide-react';
import BottomNav from '@/components/jewaco/BottomNav';
export default function BanksPage() {
  return <>
      <title>Bank Accounts — Jewaco Electronics</title>
      <div className="app-shell pb-safe">
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 h-14 flex items-center justify-between px-4 md:h-16 md:px-8">
          <div className="flex items-center gap-2">
            <Link to="/account" className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100">
              <ArrowLeft size={20} />
            </Link>
            <div className="flex items-center gap-2">
              <Building2 size={18} className="text-indigo-500" />
              <h1 className="text-[16px] font-bold">Bank Accounts</h1>
            </div>
          </div>
        </header>

        <div className="px-4 py-6 md:px-8 max-w-xl">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5">
            <p className="text-[13px] font-semibold text-amber-700">Bank account management coming soon</p>
            <p className="text-[12px] text-amber-600 mt-1">
              Saved bank accounts for faster refunds will be available in a future update.
            </p>
          </div>

          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mb-4">
              <Building2 size={28} className="text-indigo-400" />
            </div>
            <p className="text-[15px] font-bold text-foreground">No saved bank accounts</p>
            <p className="text-[13px] text-muted-foreground mt-1 max-w-xs">
              Add your bank account details to receive refunds faster.
            </p>
            <button className="mt-5 flex items-center gap-2 bg-primary text-white text-[13px] font-bold px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-colors opacity-60 cursor-not-allowed">
              <Plus size={16} />
              Add Bank Account
            </button>
          </div>
        </div>

        <BottomNav />
      </div>
    </>;
}
