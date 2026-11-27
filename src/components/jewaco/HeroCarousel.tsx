/**
 * HeroCarousel
 * - Pure image banner — zero overlay, zero text, zero button on top
 * - Entire slide is clickable and opens the admin-set link
 * - Internal paths → React Router (no reload), external URLs → new tab
 * - Touch swipe for mobile, prev/next arrows on desktop only
 * - Dot indicators
 * - Mobile: 4:3 aspect ratio | Desktop: 16:5 aspect ratio
 */
import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { NavigateFunction } from "react-router";
interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  ctaText: string;
  ctaLink: string;
  bgColor: string;
  sortOrder: number;
}
interface HeroCarouselProps {
  slides: HeroSlide[];
  heroIndex: number;
  setHeroIndex: (i: number) => void;
  navigate: NavigateFunction;
}
function isExternal(url: string): boolean {
  return /^https?:\/\//i.test(url);
}
interface InnerProps {
  slides: HeroSlide[];
  heroIndex: number;
  setHeroIndex: (i: number) => void;
  navigate: NavigateFunction;
  showArrows: boolean;
}
function CarouselInner({
  slides,
  heroIndex,
  setHeroIndex,
  navigate,
  showArrows
}: InnerProps) {
  const handleSlideClick = (link: string) => {
    if (!link) return;
    if (isExternal(link)) {
      window.open(link, '_blank', 'noopener,noreferrer');
    } else {
      navigate(link);
    }
  };
  const prev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setHeroIndex((heroIndex - 1 + slides.length) % slides.length);
  };
  const next = (e: React.MouseEvent) => {
    e.stopPropagation();
    setHeroIndex((heroIndex + 1) % slides.length);
  };
  return <>
      {slides.map((slide, i) => {
      const link = slide.ctaLink || '';
      const hasLink = !!link;
      return <div key={slide.id} className={`absolute inset-0 transition-opacity duration-700 ${i === heroIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'} ${hasLink ? 'cursor-pointer' : 'cursor-default'}`} style={{
        background: slide.bgColor || '#e5e7eb'
      }} onClick={() => hasLink && handleSlideClick(link)}>
            {slide.image && <img src={slide.image} alt={slide.title || `Banner ${i + 1}`} className="absolute inset-0 w-full h-full object-cover" draggable={false} />}
          </div>;
    })}

      {showArrows && slides.length > 1 && <>
          <button onClick={prev} className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 bg-black/25 hover:bg-black/45 text-white rounded-full flex items-center justify-center transition-colors" aria-label="Previous slide">
            <ChevronLeft size={16} />
          </button>
          <button onClick={next} className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 bg-black/25 hover:bg-black/45 text-white rounded-full flex items-center justify-center transition-colors" aria-label="Next slide">
            <ChevronRight size={16} />
          </button>
        </>}

      {slides.length > 1 && <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex gap-1.5">
          {slides.map((_, i) => <button key={i} onClick={e => {
        e.stopPropagation();
        setHeroIndex(i);
      }} aria-label={`Slide ${i + 1}`} className={`rounded-full transition-all duration-300 ${i === heroIndex ? 'w-5 h-1.5 bg-white shadow' : 'w-1.5 h-1.5 bg-white/50 hover:bg-white/80'}`} />)}
        </div>}
    </>;
}
export default function HeroCarousel({
  slides,
  heroIndex,
  setHeroIndex,
  navigate
}: HeroCarouselProps) {
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    const movedFar = Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy);
    if (movedFar) {
      if (dx < 0) {
        setHeroIndex((heroIndex + 1) % slides.length);
      } else {
        setHeroIndex((heroIndex - 1 + slides.length) % slides.length);
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };
  if (slides.length === 0) {
    return <div className="px-3 pt-3 pb-2 md:px-6 md:pt-6">
        <div className="rounded-2xl overflow-hidden bg-muted animate-pulse w-full block md:hidden" style={{
        aspectRatio: '4/3'
      }} />
        <div className="rounded-2xl overflow-hidden bg-muted animate-pulse w-full hidden md:block" style={{
        aspectRatio: '16/5'
      }} />
      </div>;
  }
  const innerProps: InnerProps = {
    slides,
    heroIndex,
    setHeroIndex,
    navigate,
    showArrows: false
  };
  return <div className="px-3 pt-3 pb-2 md:px-6 md:pt-6">
      {/* Mobile: 4:3 ratio — portrait-friendly */}
      <div className="relative rounded-2xl overflow-hidden select-none w-full block md:hidden" style={{
      aspectRatio: '4/3'
    }} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
        <CarouselInner {...innerProps} showArrows={false} />
      </div>

      {/* Desktop: 16:5 ratio — wide banner, not too tall */}
      <div className="relative rounded-2xl overflow-hidden select-none w-full hidden md:block" style={{
      aspectRatio: '16/5'
    }} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
        <CarouselInner {...innerProps} showArrows={true} />
      </div>
    </div>;
}
