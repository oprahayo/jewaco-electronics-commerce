import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from "react-router";
import { Search, SlidersHorizontal, ShoppingCart, Tag, Star } from 'lucide-react';
import BottomNav from '@/components/jewaco/BottomNav';
import AlertTicker from '@/components/jewaco/AlertTicker';
import ProductCard from '@/components/jewaco/ProductCard';
import FilterSheet, { type FilterState } from '@/components/jewaco/FilterSheet';
import { ProductCardSkeleton } from '@/components/jewaco/SkeletonLoader';
import NotificationBell from '@/components/jewaco/NotificationBell';
import HeroCarousel from '@/components/jewaco/HeroCarousel';
import Logo from '@/components/jewaco/Logo';
import AuthPromptModal from '@/components/jewaco/AuthPromptModal';
import { useProducts } from '@/hooks/useProducts';
import { useSettings } from '@/hooks/useSettings';
import { useCategoriesAndBrands } from '@/hooks/useCategoriesAndBrands';
import { useWishlist } from '@/hooks/useWishlist';
import { useCart } from '@/hooks/useCart';
const PAGE_SIZE = 12;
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
export default function ShopHome() {
  const navigate = useNavigate();
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    sortBy: 'newest',
    sortDir: 'desc',
    brands: [],
    categories: []
  });
  const [heroIndex, setHeroIndex] = useState(0);
  const [authPromptOpen, setAuthPromptOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const heroTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const {
    settings
  } = useSettings();
  const {
    categories,
    brands
  } = useCategoriesAndBrands();
  const {
    toggleWishlist,
    isInWishlist,
    requiresAuth
  } = useWishlist();
  const {
    items: cartItems
  } = useCart();
  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const handleWishlistToggle = async (productId: string) => {
    if (requiresAuth) {
      setAuthPromptOpen(true);
      return;
    }
    await toggleWishlist(productId);
  };

  // Fetch hero slides
  useEffect(() => {
    async function fetchSlides() {
      try {
        const res = await fetch('/api/hero-slides');
        if (res.ok) {
          const data = (await res.json()) as {
            slides: HeroSlide[];
          };
          setSlides(data.slides || []);
        }
      } catch (e) {
        console.error('Failed to fetch slides:', e);
      }
    }
    fetchSlides();
  }, []);

  // Map FilterState sort → API sort param
  const sortParam = filters.sortBy === 'price' && filters.sortDir === 'asc' ? 'price_asc' : filters.sortBy === 'price' && filters.sortDir === 'desc' ? 'price_desc' : 'newest';
  const activeBrandName = filters.brands.length === 1 ? brands.find(b => b.id === filters.brands[0])?.name : undefined;
  const {
    products,
    loading,
    hasMore,
    loadMore,
    total
  } = useProducts({
    category: activeCategory ?? undefined,
    brand: activeBrandName,
    sort: sortParam,
    limit: PAGE_SIZE
  });
  useEffect(() => {
    if (slides.length === 0) return;
    heroTimer.current = setInterval(() => {
      setHeroIndex(i => (i + 1) % slides.length);
    }, 4000);
    return () => {
      if (heroTimer.current) clearInterval(heroTimer.current);
    };
  }, [slides.length]);
  const applyFilters = (f: FilterState) => {
    setFilters(f);
  };
  const activeFilterCount = filters.brands.length + filters.categories.length;

  // Infinite scroll sentinel
  const loadMoreCb = () => {
    loadMore();
  };
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) loadMoreCb();
    }, {
      threshold: 0.1
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMoreCb]);
  return <>
      <title>Jewaco Electronics — Shop Premium Gadgets Nigeria</title>
      <meta name="description" content="Browse premium electronics — smartphones, laptops, gadgets and accessories. Negotiate your best price on Jewaco Electronics." />

      <div className="app-shell pb-safe">
        {/* ── Mobile header (hidden on desktop) ── */}
        <div className="mobile-only sticky top-0 z-30 bg-white/95 backdrop-blur-sm px-4 pt-4 pb-3 border-b border-border shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Link to="/" className="flex items-center mr-auto">
              <Logo height={40} maxWidth={150} />
            </Link>
            {/* Notification bell — mobile */}
            <NotificationBell variant="mobile" />
            {/* Cart icon — mobile */}
            <Link to="/cart" className="relative w-9 h-9 flex items-center justify-center rounded-xl hover:bg-muted transition-colors">
              <ShoppingCart size={20} className="text-foreground" />
              {cartCount > 0 && <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center leading-none px-1">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>}
            </Link>
          </div>
          <div className="flex gap-2">
            <button onClick={() => navigate('/search')} className="flex-1 flex items-center gap-2 bg-muted border border-border rounded-xl px-3 h-11 text-[13px] text-muted-foreground">
              <Search size={16} className="text-muted-foreground" />
              Search electronics, brands...
            </button>
            <button onClick={() => setFilterOpen(true)} className={`relative w-11 h-11 flex items-center justify-center rounded-xl border shadow-sm transition-colors ${activeFilterCount > 0 ? 'bg-primary border-primary text-white' : 'bg-white border-border text-foreground'}`}>
              <SlidersHorizontal size={18} />
              {activeFilterCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center leading-none">
                  {activeFilterCount}
                </span>}
            </button>
          </div>
        </div>

        {/* ── Desktop layout: sidebar + main ── */}
        <div className="desktop-layout">

          {/* ── Desktop Sidebar ── */}
          <aside className="desktop-sidebar p-4 space-y-6">
            {/* Categories */}
            <div>
              <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-3">Categories</p>
              <div className="space-y-0.5">
                <button onClick={() => setActiveCategory(null)} className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[13px] font-semibold transition-colors ${!activeCategory ? 'bg-primary text-white' : 'text-foreground hover:bg-muted'}`}>
                  <span>All Products</span>
                </button>
                {categories.map(cat => <button key={cat.id} onClick={() => setActiveCategory(cat.slug)} className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[13px] font-medium transition-colors ${activeCategory === cat.slug ? 'bg-primary text-white' : 'text-foreground hover:bg-muted'}`}>
                    <span>{cat.name}</span>
                  </button>)}
              </div>
            </div>

            {/* Brands */}
            <div>
              <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-3">Brands</p>
              <div className="flex flex-wrap gap-1.5">
                {brands.map(brand => <button key={brand.id} className="text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-border hover:border-primary hover:text-primary transition-colors bg-white">
                    {brand.name}
                  </button>)}
              </div>
            </div>

            {/* Promo card */}
            <div className="bg-gradient-to-br from-primary to-blue-800 rounded-2xl p-4 text-white">
              <Tag size={20} className="mb-2" />
              <p className="text-[13px] font-bold mb-1">Negotiate Prices</p>
              <p className="text-[11px] text-white/80 leading-relaxed">
                Get the best deal by making an offer on any negotiable product.
              </p>
              <Link to="/offers" className="mt-3 inline-block bg-white text-primary text-[11px] font-bold px-3 py-1.5 rounded-lg">
                My Offers
              </Link>
            </div>
          </aside>

          {/* ── Main content ── */}
          <main className="desktop-content">
            {/* Hero Carousel */}
            <HeroCarousel slides={slides} heroIndex={heroIndex} setHeroIndex={setHeroIndex} navigate={navigate} />
            {/* Category Chips — mobile only */}
            <div className="mobile-only px-4 py-3">
              <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
                <button onClick={() => setActiveCategory(null)} className={`shrink-0 text-[12px] font-semibold px-4 py-2 rounded-full transition-colors ${!activeCategory ? 'bg-primary text-white' : 'bg-white border border-border text-foreground'}`}>
                  All
                </button>
                {categories.map(cat => <button key={cat.id} onClick={() => setActiveCategory(cat.slug)} className={`shrink-0 text-[12px] font-medium px-4 py-2 rounded-full transition-colors ${activeCategory === cat.slug ? 'bg-primary text-white' : 'bg-white border border-border text-foreground hover:border-primary hover:text-primary'}`}>
                    {cat.name}
                  </button>)}
              </div>
            </div>
            {/* Active category label — mobile */}
            {activeCategory && <div className="mobile-only px-4 pb-1 flex items-center gap-2">
                <span className="text-[13px] font-bold text-foreground">
                  {categories.find(c => c.slug === activeCategory)?.name}
                </span>
                <button onClick={() => setActiveCategory(null)} className="text-[11px] text-muted-foreground underline">
                  Clear
                </button>
              </div>}

            {/* Featured Sections - Removed temporarily */}

            {/* Desktop filter bar */}
            <div className="desktop-only px-6 py-3 flex items-center justify-between border-b border-border bg-white/50">
              <div className="flex items-center gap-2">
                <h2 className="text-[15px] font-bold text-foreground">
                  {activeCategory ? categories.find(c => c.slug === activeCategory)?.name : 'All Products'}
                </h2>
                <span className="text-[12px] text-muted-foreground">({total} items)</span>
              </div>
              <div className="flex items-center gap-2">
                <select className="text-[12px] border border-border rounded-lg px-3 py-1.5 bg-white font-medium" onChange={e => {
                const [sortBy, sortDir] = e.target.value.split('-');
                setFilters(f => ({
                  ...f,
                  sortBy,
                  sortDir: sortDir as 'asc' | 'desc'
                }));
              }}>
                  <option value="newest-desc">Newest First</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name A–Z</option>
                </select>
                <button onClick={() => setFilterOpen(true)} className={`flex items-center gap-1.5 text-[12px] font-semibold px-3 py-1.5 rounded-lg border transition-colors ${activeFilterCount > 0 ? 'bg-primary text-white border-primary' : 'bg-white border-border text-foreground hover:border-primary'}`}>
                  <SlidersHorizontal size={14} />
                  Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
                </button>
              </div>
            </div>

            {/* Mobile filter row */}
            <div className="mobile-only px-4 py-2 flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-foreground">
                All Products
                {activeFilterCount > 0 && <span className="ml-2 text-[11px] text-primary font-normal">({total} results)</span>}
              </h2>
              <span className="text-[12px] text-muted-foreground">{total} items</span>
            </div>

            {/* Product Grid */}
            <div className="px-4 pb-4 md:px-6 md:pb-6">
              {loading && products.length === 0 ? <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
                  {Array.from({
                length: 8
              }).map((_, i) => <ProductCardSkeleton key={i} />)}
                </div> : products.length === 0 ? <div className="text-center py-12">
                  <p className="text-4xl mb-3">🔍</p>
                  <p className="text-[14px] font-semibold text-foreground">No products match your filters</p>
                  <button onClick={() => {
                setFilters({
                  sortBy: 'newest',
                  sortDir: 'desc',
                  brands: [],
                  categories: []
                });
                setActiveCategory(null);
              }} className="text-[13px] text-primary mt-2">
                    Clear filters
                  </button>
                </div> : <>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
                    {products.map(p => <ProductCard key={p.id} product={p} wishlisted={isInWishlist(p.id)} onWishlistToggle={handleWishlistToggle} />)}
                  </div>

                  <div ref={sentinelRef} className="h-4 mt-2" />

                  {loading && <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 mt-3">
                      {Array.from({
                  length: 4
                }).map((_, i) => <ProductCardSkeleton key={i} />)}
                    </div>}

                  {!hasMore && !loading && <div className="text-center py-6">
                      <div className="inline-flex items-center gap-2 bg-muted rounded-full px-4 py-2">
                        <Star size={12} className="text-primary" />
                        <span className="text-[12px] text-muted-foreground font-medium">You've seen all {total} products</span>
                      </div>
                    </div>}
                </>}
            </div>
          </main>
        </div>

        {/* Alert Ticker */}
        <AlertTicker messages={settings.alertTickerMessages ? typeof settings.alertTickerMessages === 'string' ? JSON.parse(settings.alertTickerMessages) : settings.alertTickerMessages : []} />

        {/* Bottom Nav — mobile only */}
        <BottomNav />
      </div>

      <FilterSheet isOpen={filterOpen} onClose={() => setFilterOpen(false)} onApply={applyFilters} brands={brands} categories={categories} initialFilters={filters} />

      <AuthPromptModal isOpen={authPromptOpen} onClose={() => setAuthPromptOpen(false)} action="save products to your wishlist" />
    </>;
}
