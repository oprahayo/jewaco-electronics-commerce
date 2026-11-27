import { useState } from 'react';
import { useParams, useNavigate, Link } from "react-router";
import { ArrowLeft, Share2, MapPin, Gauge, Fuel, Calendar, Tag, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BottomNav from '@/components/jewaco/BottomNav';
import AlertTicker from '@/components/jewaco/AlertTicker';
import OfferModal from '@/components/jewaco/OfferModal';
import WhatsAppButton from '@/components/jewaco/WhatsAppButton';
import { DEMO_CARS, DEMO_SETTINGS, formatNGN, buildCarWhatsAppMessage } from '@/lib/store';
export default function CarDetail() {
  const {
    slug
  } = useParams<{
    slug: string;
  }>();
  const navigate = useNavigate();
  const car = DEMO_CARS.find(c => c.slug === slug);
  const [imgIndex, setImgIndex] = useState(0);
  const [offerOpen, setOfferOpen] = useState(false);
  if (!car) {
    return <div className="app-shell flex items-center justify-center min-h-screen">
        <div className="text-center px-6">
          <p className="text-5xl mb-4">🚗</p>
          <h2 className="text-[18px] font-bold mb-2">Car not found</h2>
          <Link to="/cars" className="text-primary text-[14px] font-semibold">← Back to Cars</Link>
        </div>
      </div>;
  }
  const settings = DEMO_SETTINGS;
  const carUrl = `https://jewaco.ng/cars/${car.slug}`;
  const whatsappMessage = buildCarWhatsAppMessage(car, carUrl);
  const specs = [{
    icon: Calendar,
    label: 'Year',
    value: car.year.toString()
  }, {
    icon: Gauge,
    label: 'Mileage',
    value: `${car.mileage.toLocaleString()} km`
  }, {
    icon: Fuel,
    label: 'Fuel',
    value: car.fuel
  }, {
    icon: Tag,
    label: 'Transmission',
    value: car.transmission
  }, {
    icon: MapPin,
    label: 'Location',
    value: car.location
  }, {
    icon: Tag,
    label: 'Condition',
    value: car.condition.replace('_', ' ')
  }, {
    icon: Tag,
    label: 'Color',
    value: car.color
  }];
  return <>
      <title>{car.title} — Jewaco Cars</title>
      <div className="app-shell pb-safe">
        <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm flex items-center justify-between px-4 h-14 border-b border-border">
          <button onClick={() => navigate(-1)} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-[14px] font-bold line-clamp-1 flex-1 mx-3">{car.title}</h1>
          <button className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted">
            <Share2 size={18} />
          </button>
        </div>

        <div className="overflow-y-auto">
          {/* Gallery */}
          <div className="relative bg-gray-900" style={{
          height: 240
        }}>
            <img src={car.images[imgIndex]} alt={car.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
            {car.negotiable && <div className="absolute top-4 left-4 bg-primary text-white text-[11px] font-bold px-3 py-1 rounded-full">
                NEGOTIABLE
              </div>}
            {car.images.length > 1 && <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2">
                {car.images.map((_, i) => <button key={i} onClick={() => setImgIndex(i)} className={`rounded-full transition-all ${i === imgIndex ? 'w-5 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/50'}`} />)}
              </div>}
          </div>

          {/* Info */}
          <div className="px-4 py-4 bg-background">
            <h1 className="text-[20px] font-black text-foreground mb-1">{car.title}</h1>
            <div className="flex items-center gap-2 mb-3">
              <MapPin size={13} className="text-muted-foreground" />
              <span className="text-[13px] text-muted-foreground">{car.location}</span>
            </div>
            <div className="text-[26px] font-black text-foreground mb-1">{formatNGN(car.price)}</div>
            {car.negotiable && <span className="text-[12px] text-primary font-semibold bg-orange-50 px-3 py-1 rounded-full">
                Price is negotiable
              </span>}

            {/* CTAs — Make an Offer is PRIMARY for cars */}
            <div className="space-y-2.5 mt-5">
              <Button onClick={() => setOfferOpen(true)} className="w-full h-14 rounded-xl text-[16px] font-black bg-primary hover:bg-orange-600 shadow-md">
                <Tag size={20} className="mr-2" />
                Make an Offer
              </Button>
              <Button variant="outline" className="w-full h-12 rounded-xl text-[14px] font-bold border-2 border-border text-foreground">
                <ShoppingCart size={16} className="mr-2" />
                Buy at Listed Price
              </Button>
              <WhatsAppButton phone={settings.whatsappNumber} message={whatsappMessage} />
            </div>

            {/* Specs */}
            <div className="mt-5">
              <h2 className="text-[15px] font-bold mb-3">Specifications</h2>
              <div className="bg-white rounded-2xl border border-border overflow-hidden">
                {specs.map((spec, i) => <div key={i} className={`flex items-center justify-between px-4 py-3 ${i > 0 ? 'border-t border-border' : ''}`}>
                    <div className="flex items-center gap-2">
                      <spec.icon size={14} className="text-muted-foreground" />
                      <span className="text-[13px] text-muted-foreground capitalize">{spec.label}</span>
                    </div>
                    <span className="text-[13px] font-semibold text-foreground capitalize">{spec.value}</span>
                  </div>)}
              </div>
            </div>

            {/* Description */}
            <div className="mt-4">
              <h2 className="text-[15px] font-bold mb-2">Description</h2>
              <p className="text-[14px] text-foreground leading-relaxed">{car.description}</p>
            </div>

            {/* Trust note */}
            <div className="mt-4 bg-muted rounded-xl p-3">
              <p className="text-[11px] text-muted-foreground text-center">
                🔒 All listings verified · 📋 Inspection available · ✅ Duty paid confirmation
              </p>
            </div>
          </div>

          <div className="h-6" />
        </div>

        <AlertTicker messages={settings.alertTickerMessages} />
        <BottomNav />
      </div>

      <OfferModal isOpen={offerOpen} onClose={() => setOfferOpen(false)} suggestedPercentages={settings.offerSuggestedPercentages} />
    </>;
}
