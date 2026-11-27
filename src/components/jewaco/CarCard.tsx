import { useState } from 'react';
import { Link } from "react-router";
import { MapPin, Gauge, Fuel } from 'lucide-react';
import { type Car, formatNGN } from '@/lib/store';
interface CarCardProps {
  car: Car;
}
export default function CarCard({
  car
}: CarCardProps) {
  const [imgError, setImgError] = useState(false);
  return <Link to={`/cars/${car.slug}`} className="block">
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-border card-hover">
        {/* Image */}
        <div className="relative aspect-video bg-gray-50 overflow-hidden">
          {!imgError ? <img src={car.images[0]} alt={car.title} className="w-full h-full object-cover" onError={() => setImgError(true)} /> : <div className="w-full h-full flex items-center justify-center bg-gray-100">
              <span className="text-4xl">🚗</span>
            </div>}
          <div className="absolute top-2 left-2 flex gap-1">
            {car.negotiable && <span className="bg-primary text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
                NEGOTIABLE
              </span>}
            <span className="bg-gray-800/80 text-white text-[9px] font-bold px-2 py-0.5 rounded-full capitalize">
              {car.condition.replace('_', ' ')}
            </span>
          </div>
        </div>

        {/* Info */}
        <div className="p-3">
          <h3 className="text-[14px] font-semibold text-foreground line-clamp-1 mb-1">{car.title}</h3>
          <div className="flex items-center gap-3 text-[11px] text-muted-foreground mb-2">
            <span className="flex items-center gap-1">
              <Gauge size={11} />
              {car.mileage.toLocaleString()} km
            </span>
            <span className="flex items-center gap-1">
              <Fuel size={11} />
              {car.fuel}
            </span>
            <span className="flex items-center gap-1">
              <MapPin size={11} />
              {car.location.split(',')[0]}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[15px] font-bold text-foreground">{formatNGN(car.price)}</span>
            <span className="text-[10px] text-primary font-medium bg-orange-50 px-2 py-0.5 rounded-full capitalize">
              {car.transmission}
            </span>
          </div>
        </div>
      </div>
    </Link>;
}
