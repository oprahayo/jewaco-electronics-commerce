import { Link } from "react-router";
import { ArrowLeft, CreditCard } from 'lucide-react';
import BottomNav from '@/components/jewaco/BottomNav';
export default function CardsPage() {
  return <>
      <title>Payment Cards — Jewaco Electronics</title>
      <div className="app-shell pb-safe">
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 h-14 flex items-center justify-between px-4 md:h-16 md:px-8">
          <div className="flex items-center gap-2">
            <Link to="/account" className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100">
              <ArrowLeft size={20} />
            </Link>
            <div className="flex items-center gap-2">
              <CreditCard size={18} className="text-purple-500" />
              <h1 className="text-[16px] font-bold">Payment Cards</h1>
            </div>
          </div>
        </header>

        <div className="px-4 py-6 md:px-8 max-w-xl">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5">
            <p className="text-[13px] font-semibold text-amber-700">Card management coming soon</p>
            <p className="text-[12px] text-amber-600 mt-1">
              You can pay with your card at checkout via Paystack. Saved cards will be available in a future update.
            </p>
          </div>

          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center mb-4">
              <CreditCard size={28} className="text-purple-400" />
            </div>
            <p className="text-[15px] font-bold text-foreground">No saved cards</p>
            <p className="text-[13px] text-muted-foreground mt-1 max-w-xs">
              Cards saved during Paystack checkout will appear here.
            </p>
          </div>
        </div>

        <BottomNav />
      </div>
    </>;
}
