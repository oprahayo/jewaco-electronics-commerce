import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from "react-router";
import { ArrowLeft, Heart, Share2, ShoppingCart, Tag, Star, ChevronRight, ChevronLeft, Shield, Truck, RotateCcw, MessageCircle, Zap, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BottomNav from '@/components/jewaco/BottomNav';
import AlertTicker from '@/components/jewaco/AlertTicker';
import OfferModal from '@/components/jewaco/OfferModal';
import AuthPromptModal from '@/components/jewaco/AuthPromptModal';
import WhatsAppButton from '@/components/jewaco/WhatsAppButton';
import StatusBadge from '@/components/jewaco/StatusBadge';
import ProductCard from '@/components/jewaco/ProductCard';
import { fetchProduct } from '@/hooks/useProducts';
import { useCart } from '@/hooks/useCart';
import { useWishlist } from '@/hooks/useWishlist';
import { useSettings } from '@/hooks/useSettings';
import { useSession } from '@/lib/auth/auth-client';
import { DEMO_PRODUCTS, DEMO_SETTINGS, formatNGN, buildProductWhatsAppMessage, type Product } from '@/lib/store';
export default function ProductDetail() {
  const {
    slug
  } = useParams<{
    slug: string;
  }>();
  const navigate = useNavigate();
  const {
    addToCart
  } = useCart();
  const {
    toggleWishlist,
    isInWishlist,
    requiresAuth: wishlistRequiresAuth
  } = useWishlist();
  const {
    settings
  } = useSettings();
  const {
    data: session
  } = useSession();
  const [product, setProduct] = useState<Product | null>(null);
  const [loadingProduct, setLoadingProduct] = useState(true);
  const [imgIndex, setImgIndex] = useState(0);
  const [imgError, setImgError] = useState(false);
  const [offerOpen, setOfferOpen] = useState(false);
  const [authPromptOpen, setAuthPromptOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'description' | 'specs'>('description');
  const [addedToCart, setAddedToCart] = useState(false);
  const [offerSubmitted, setOfferSubmitted] = useState(false);
  const [submittedAmount, setSubmittedAmount] = useState(0);
  useEffect(() => {
    if (!slug) return;
    setLoadingProduct(true);
    fetchProduct(slug).then(p => {
      setProduct(p);
      setLoadingProduct(false);
    });
  }, [slug]);
  if (loadingProduct) {
    return <div className="app-shell flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>;
  }
  if (!product) {
    return <div className="app-shell flex items-center justify-center min-h-screen">
        <div className="text-center px-6">
          <p className="text-5xl mb-4">😕</p>
          <h2 className="text-[18px] font-bold mb-2">Product not found</h2>
          <Link to="/" className="text-primary text-[14px] font-semibold">← Back to Shop</Link>
        </div>
      </div>;
  }
  const settings_wa = settings;
  const productUrl = `https://jewaco.ng/products/${product.slug}`;
  const whatsappMessage = buildProductWhatsAppMessage(product, productUrl);
  const demoSettings = DEMO_SETTINGS;
  const relatedProducts = DEMO_PRODUCTS.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
  const discount = product.oldPrice ? Math.round((product.oldPrice - product.price) / product.oldPrice * 100) : 0;
  const handleToggleWishlist = async () => {
    if (!product) return;
    if (wishlistRequiresAuth) {
      setAuthPromptOpen(true);
      return;
    }
    await toggleWishlist(product.id);
  };
  const handleAddToCart = async () => {
    await addToCart(product.id, 1);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2500);
  };
  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: product.name,
        url: productUrl
      });
    } else {
      navigator.clipboard.writeText(productUrl);
    }
  };
  const handleOfferSubmit = async (amount: number, note?: string) => {
    try {
      const res = await fetch('/api/offers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          productId: product!.id,
          amount,
          note
        })
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(err.error ?? 'Failed to submit offer');
      }
      setSubmittedAmount(amount);
      setOfferSubmitted(true);
    } catch (e) {
      throw e;
    }
  };

  /** Opens offer modal — shows auth prompt if not logged in */
  const handleNegotiateClick = () => {
    if (!session) {
      setAuthPromptOpen(true);
    } else {
      setOfferOpen(true);
    }
  };
  const prevImg = () => setImgIndex(i => (i - 1 + product.images.length) % product.images.length);
  const nextImg = () => setImgIndex(i => (i + 1) % product.images.length);
  return <>
      <title>{product.name} — Jewaco Electronics</title>
      <meta name="description" content={product.description} />

      <div className="app-shell pb-safe">
        {/* Mobile top bar */}
        <div className="mobile-only sticky top-0 z-30 bg-white/95 backdrop-blur-sm flex items-center justify-between px-4 h-14 border-b border-border">
          <button onClick={() => navigate(-1)} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted">
            <ArrowLeft size={20} />
          </button>
          <div className="flex items-center gap-1.5 flex-1 mx-2">
            <Zap size={14} className="text-primary" fill="currentColor" />
            <span className="text-[13px] font-bold text-primary line-clamp-1">{product.name}</span>
          </div>
          <div className="flex gap-1">
            <button onClick={handleShare} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted">
              <Share2 size={18} />
            </button>
            <button onClick={handleToggleWishlist} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted" title={isInWishlist(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}>
              <Heart size={18} className={isInWishlist(product.id) ? 'text-red-500 fill-red-500' : 'text-gray-500'} />
            </button>
          </div>
        </div>

        {/* Desktop breadcrumb */}
        <div className="desktop-only max-w-6xl mx-auto px-6 pt-5 pb-2 flex items-center gap-2 text-[12px] text-muted-foreground">
          <Link to="/" className="hover:text-primary">Home</Link>
          <ChevronRight size={12} />
          <Link to={`/?category=${product.category}`} className="hover:text-primary capitalize">{product.category}</Link>
          <ChevronRight size={12} />
          <span className="text-foreground font-medium line-clamp-1">{product.name}</span>
        </div>

        {/* ── Desktop: two-column. Mobile: single column ── */}
        <div className="md:max-w-6xl md:mx-auto md:px-6 md:pb-8 md:grid md:grid-cols-[1fr_420px] md:gap-10 md:items-start">

          {/* ── LEFT: Gallery ── */}
          <div>
            {/* Main image */}
            <div className="relative bg-white md:rounded-2xl md:border md:border-border md:overflow-hidden" style={{
            height: 320
          }}>
              {!imgError ? <img src={product.images[imgIndex]} alt={product.name} className="w-full h-full object-contain p-6" onError={() => setImgError(true)} /> : <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 gap-2">
                  <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center">
                    <Zap size={24} className="text-white" fill="white" />
                  </div>
                  <span className="text-[13px] font-bold text-primary">Jewaco Electronics</span>
                </div>}

              <div className="absolute bottom-2 right-3 pointer-events-none">
                <span className="text-[9px] font-bold text-gray-300 tracking-widest select-none">JEWACO</span>
              </div>

              {product.stockStatus === 'out_of_stock' && <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                  <span className="bg-gray-800 text-white text-[13px] font-bold px-4 py-2 rounded-full">OUT OF STOCK</span>
                </div>}

              {discount > 0 && <div className="absolute top-4 left-4 bg-primary text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-md">
                  -{discount}% OFF
                </div>}

              {product.images.length > 1 && <>
                  <button onClick={prevImg} className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 rounded-full shadow-md flex items-center justify-center">
                    <ChevronLeft size={16} />
                  </button>
                  <button onClick={nextImg} className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 rounded-full shadow-md flex items-center justify-center">
                    <ChevronRight size={16} />
                  </button>
                  <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
                    {product.images.map((_, i) => <button key={i} onClick={() => setImgIndex(i)} className={`rounded-full transition-all ${i === imgIndex ? 'w-5 h-1.5 bg-primary' : 'w-1.5 h-1.5 bg-gray-300'}`} />)}
                  </div>
                </>}
            </div>

            {/* Thumbnails */}
            {product.images.length > 1 && <div className="flex gap-2 px-4 py-2.5 bg-white border-b border-border md:border-0 md:px-0 md:mt-3">
                {product.images.map((img, i) => <button key={i} onClick={() => setImgIndex(i)} className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all ${i === imgIndex ? 'border-primary shadow-sm' : 'border-transparent'}`}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>)}
              </div>}

            {/* Tabs — description & specs (desktop shows below gallery) */}
            <div className="hidden md:block mt-6">
              <div className="flex bg-muted rounded-xl p-1 mb-4">
                {(['description', 'specs'] as const).map(tab => <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 py-2.5 rounded-lg text-[13px] font-semibold transition-all capitalize ${activeTab === tab ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground'}`}>
                    {tab === 'specs' ? 'Specifications' : 'Description'}
                  </button>)}
              </div>
              {activeTab === 'description' ? <p className="text-[14px] text-foreground leading-relaxed">{product.description}</p> : <div className="space-y-0 rounded-xl overflow-hidden border border-border">
                  {product.specifications.map((spec, i) => <div key={i} className={`flex items-center justify-between px-4 py-3 ${i % 2 === 0 ? 'bg-white' : 'bg-muted/50'}`}>
                      <span className="text-[13px] text-muted-foreground">{spec.label}</span>
                      <span className="text-[13px] font-semibold text-foreground text-right max-w-[55%]">{spec.value}</span>
                    </div>)}
                </div>}
            </div>
          </div>

          {/* ── RIGHT: Product info + CTAs ── */}
          <div className="px-4 py-4 bg-background md:px-0 md:py-0 md:sticky md:top-6">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex-1">
                <p className="text-[11px] text-muted-foreground mb-0.5 font-medium">{product.brand} · {product.sku}</p>
                <h1 className="text-[19px] font-black text-foreground leading-tight">{product.name}</h1>
                <p className="text-[13px] text-muted-foreground mt-0.5">{product.subtitle}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <StatusBadge status={product.stockStatus} size="sm" />
                <button onClick={handleToggleWishlist} className="desktop-only w-9 h-9 flex items-center justify-center rounded-full border border-border hover:border-red-300 transition-colors" title={isInWishlist(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}>
                  <Heart size={16} className={isInWishlist(product.id) ? 'text-red-500 fill-red-500' : 'text-gray-400'} />
                </button>
              </div>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center gap-0.5">
                {Array.from({
                length: 5
              }).map((_, i) => <Star key={i} size={13} className={i < Math.floor(product.rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-200'} />)}
              </div>
              <span className="text-[12px] text-muted-foreground">{product.rating} ({product.reviewCount} reviews)</span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-[28px] font-black text-foreground">{formatNGN(product.price)}</span>
              {product.oldPrice && <span className="text-[15px] text-muted-foreground line-through">{formatNGN(product.oldPrice)}</span>}
            </div>
            {discount > 0 && <p className="text-[12px] text-green-600 font-semibold mb-4">
                You save {formatNGN(product.oldPrice! - product.price)} ({discount}% off)
              </p>}

            {/* Offer submitted banner */}
            {offerSubmitted && <div className="bg-green-50 border border-green-200 rounded-2xl p-4 mb-4 flex items-start gap-3">
                <CheckCircle size={20} className="text-green-500 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-[13px] font-bold text-green-700">Offer Submitted!</p>
                  <p className="text-[12px] text-green-600 mt-0.5">
                    Your offer of <strong>{formatNGN(submittedAmount)}</strong> is under review.
                  </p>
                  <button onClick={() => navigate('/offers')} className="text-[12px] text-primary font-semibold mt-1.5 flex items-center gap-1">
                    Track offer status <ChevronRight size={12} />
                  </button>
                </div>
              </div>}

            {/* CTAs */}
            <div className="space-y-2.5 mb-5">
              {addedToCart ? <div className="flex gap-2">
                  <Button onClick={handleAddToCart} className="flex-1 rounded-2xl text-[14px] font-bold bg-green-500 hover:bg-green-600 h-14 shadow-md">
                    <ShoppingCart size={18} className="mr-2" />
                    ✓ Added!
                  </Button>
                  <Button onClick={() => navigate('/cart')} className="flex-1 rounded-2xl text-[14px] font-black bg-primary hover:bg-blue-700 h-14 shadow-md">
                    Go to Cart →
                  </Button>
                </div> : <Button onClick={handleAddToCart} disabled={product.stockStatus === 'out_of_stock'} className="w-full rounded-2xl text-[15px] font-black bg-primary hover:bg-blue-700 disabled:opacity-50 h-14 shadow-md">
                  <ShoppingCart size={18} className="mr-2" />
                  {product.stockStatus === 'out_of_stock' ? 'Out of Stock' : 'Add to Cart — ' + formatNGN(product.price)}
                </Button>}

              {product.negotiationEnabled && !offerSubmitted && <Button onClick={handleNegotiateClick} variant="outline" className="w-full rounded-2xl text-[15px] font-bold border-2 border-primary text-primary hover:bg-blue-50 h-14">
                  <Tag size={18} className="mr-2" />
                  Negotiate Price
                </Button>}

              <WhatsAppButton phone={settings_wa.whatsappNumber} message={whatsappMessage} />
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-2 mb-5">
              {[{
              icon: Shield,
              label: 'Authentic',
              sub: 'Verified products'
            }, {
              icon: Truck,
              label: 'Fast Delivery',
              sub: 'Lagos & nationwide'
            }, {
              icon: RotateCcw,
              label: 'Easy Returns',
              sub: '7-day policy'
            }].map(item => <div key={item.label} className="bg-muted rounded-xl p-2.5 text-center">
                  <item.icon size={16} className="text-primary mx-auto mb-1" />
                  <p className="text-[11px] font-semibold text-foreground">{item.label}</p>
                  <p className="text-[9px] text-muted-foreground">{item.sub}</p>
                </div>)}
            </div>

            {/* Tabs — mobile only (desktop shows below gallery) */}
            <div className="md:hidden">
              <div className="flex bg-muted rounded-xl p-1 mb-4">
                {(['description', 'specs'] as const).map(tab => <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 py-2.5 rounded-lg text-[13px] font-semibold transition-all capitalize ${activeTab === tab ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground'}`}>
                    {tab === 'specs' ? 'Specifications' : 'Description'}
                  </button>)}
              </div>
              {activeTab === 'description' ? <p className="text-[14px] text-foreground leading-relaxed">{product.description}</p> : <div className="space-y-0 rounded-xl overflow-hidden border border-border">
                  {product.specifications.map((spec, i) => <div key={i} className={`flex items-center justify-between px-4 py-3 ${i % 2 === 0 ? 'bg-white' : 'bg-muted/50'}`}>
                      <span className="text-[13px] text-muted-foreground">{spec.label}</span>
                      <span className="text-[13px] font-semibold text-foreground text-right max-w-[55%]">{spec.value}</span>
                    </div>)}
                </div>}
            </div>
          </div>
        </div>

        {/* WhatsApp enquiry strip */}
        <div className="mx-4 mb-4 md:max-w-6xl md:mx-auto md:px-6 md:mb-6">
          <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <p className="text-white text-[13px] font-bold">Have questions?</p>
              <p className="text-white/80 text-[11px]">Chat with us on WhatsApp</p>
            </div>
            <a href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`} target="_blank" rel="noopener noreferrer" className="bg-white text-green-600 text-[12px] font-bold px-3 py-2 rounded-xl flex items-center gap-1.5">
              <MessageCircle size={14} /> Chat Now
            </a>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && <div className="px-4 py-4 bg-background md:max-w-6xl md:mx-auto md:px-6 md:pb-8">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[15px] font-bold">You may also like</h2>
              <Link to={`/?category=${product.category}`} className="text-[12px] text-primary font-semibold flex items-center gap-0.5">
                See all <ChevronRight size={12} />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
              {relatedProducts.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>}

        <div className="h-6" />

        <AlertTicker messages={demoSettings.alertTickerMessages} />
        <BottomNav />
      </div>

      <OfferModal isOpen={offerOpen} onClose={() => setOfferOpen(false)} product={product} suggestedPercentages={demoSettings.offerSuggestedPercentages} onSubmit={handleOfferSubmit} />

      <AuthPromptModal isOpen={authPromptOpen} onClose={() => setAuthPromptOpen(false)} action="negotiate a price" returnTo={`/products/${product.slug}`} />
    </>;
}
