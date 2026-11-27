import { useNavigate } from "react-router";
import { ArrowLeft } from 'lucide-react';
import BottomNav from '@/components/jewaco/BottomNav';
import AlertTicker from '@/components/jewaco/AlertTicker';
import CarCard from '@/components/jewaco/CarCard';
import { DEMO_CARS, DEMO_SETTINGS } from '@/lib/store';
export default function CarsPage() {
  const navigate = useNavigate();
  return <>
      <title>Cars & Automobiles — Jewaco</title>
      <div className="app-shell pb-safe">
        <div className="sticky top-0 z-30 bg-white border-b border-border flex items-center px-4 h-14">
          <button onClick={() => navigate(-1)} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted mr-2">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-[16px] font-bold flex-1">Cars & Automobiles</h1>
          <span className="text-[13px] text-muted-foreground">{DEMO_CARS.length} listings</span>
        </div>

        <div className="overflow-y-auto px-4 py-4">
          {/* Banner */}
          <div className="bg-gray-900 rounded-2xl overflow-hidden relative mb-4" style={{
          height: 100
        }}>
            <img src="https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&q=80" alt="Cars" className="absolute inset-0 w-full h-full object-cover opacity-40" />
            <div className="absolute inset-0 flex items-center px-5">
              <div>
                <p className="text-white/80 text-[11px]">Negotiate your best deal</p>
                <h2 className="text-white text-[18px] font-black">Premium Automobiles</h2>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {DEMO_CARS.map(car => <CarCard key={car.id} car={car} />)}
          </div>
        </div>

        <AlertTicker messages={DEMO_SETTINGS.alertTickerMessages} />
        <BottomNav />
      </div>
    </>;
}
