import { useState } from 'react';
import { useNavigate, Link } from "react-router";
import { ArrowLeft, Share2, Heart, ShoppingCart, Tag } from 'lucide-react';
import BottomNav from '@/components/jewaco/BottomNav';
import AlertTicker from '@/components/jewaco/AlertTicker';
import EmptyState from '@/components/jewaco/EmptyState';
import { useCart } from '@/hooks/useCart';
import { useWishlist } from '@/hooks/useWishlist';
import { DEMO_SETTINGS, formatNGN } from '@/lib/store';
export default function WishlistPage() {
  const navigate = useNavigate();
  const {
    addToCart
  } = useCart();
  const {
    items: wishlistItems,
    loading,
    removeFromWishlist
  } = useWishlist();
  const [addedIds, setAddedIds] = useState<string[]>([]);
  const handleAddToCart = async (productId: string) => {
    await addToCart(productId, 1);
    setAddedIds(prev => [...prev, productId]);
    setTimeout(() => setAddedIds(prev => prev.filter(id => id !== productId)), 2000);
  };
  const handleRemove = async (id: string) => {
    await removeFromWishlist(id);
  };
  const shareWishlist = () => {
    if (navigator.share) {
      navigator.share({
        title: 'My Jewaco Wishlist',
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };
  return <>
      <title>Wishlist — Jewaco Electronics</title>
      <div className="app-shell pb-safe">

        {/* ── Sticky header ── */}
        <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-border flex items-center px-4 h-14 md:px-8">
          <button onClick={() => navigate(-1)} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted mr-2 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-[16px] font-bold flex-1">Wishlist</h1>
          <div className="flex items-center gap-2">
            {wishlistItems.length > 0 && <button onClick={shareWishlist} className="flex items-center gap-1.5 text-[12px] font-semibold text-primary border border-primary/30 bg-primary/5 px-3 py-1.5 rounded-full hover:bg-primary/10 transition-colors">
                <Share2 size={13} />
                Share
              </button>}
            <span className="text-[13px] text-muted-foreground">
              {loading ? '...' : `${wishlistItems.length} items`}
            </span>
          </div>
        </div>

        {/* ── Body ── */}
        {loading ? <div className="px-4 py-8 md:px-8 flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div> : wishlistItems.length === 0 ? <div className="px-4 py-8 md:px-8">
            <EmptyState icon={<Heart size={36} className="text-gray-300" />} title="Your wishlist is empty" description="Save products you love to find them easily later" action={{
          label: 'Browse Products',
          href: '/'
        }} />
          </div> : <div className="desktop-layout md:px-8 md:py-6 px-4 py-4">

            {/* ── LEFT: Product grid ── */}
            <main className="desktop-content">
              <h2 className="desktop-only text-[18px] font-black text-foreground mb-4">
                Saved Items
                <span className="ml-2 text-[14px] font-normal text-muted-foreground">({wishlistItems.length})</span>
              </h2>

              <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                {wishlistItems.map(item => {
              const product = item.product;
              const isAdded = addedIds.includes(product.id);
              const isOOS = product.stockStatus === 'out_of_stock';
              return <div key={item.id} className="bg-white rounded-2xl overflow-hidden border border-border hover:shadow-md transition-shadow group">
                      {/* Image */}
                      <Link to={`/products/${product.slug}`} className="block relative aspect-square bg-gray-50">
                        {product.images[0] ? <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" /> : <div className="w-full h-full flex items-center justify-center text-4xl">📦</div>}
                        {isOOS && <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                            <span className="bg-gray-800 text-white text-[9px] font-bold px-2 py-0.5 rounded-full">OUT OF STOCK</span>
                          </div>}
                        {/* Remove heart */}
                        <button onClick={e => {
                    e.preventDefault();
                    handleRemove(item.id);
                  }} className="absolute top-2 right-2 w-8 h-8 bg-white rounded-full shadow-sm flex items-center justify-center hover:scale-110 transition-transform" title="Remove from wishlist">
                          <Heart size={15} className="text-red-500 fill-red-500" />
                        </button>
                        {/* Negotiable badge */}
                        {product.negotiationEnabled && <div className="absolute top-2 left-2 flex items-center gap-1 bg-primary text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                            <Tag size={8} />
                            NEGOTIATE
                          </div>}
                      </Link>

                      {/* Info */}
                      <div className="p-3">
                        <p className="text-[10px] text-muted-foreground line-clamp-1 mb-0.5">{product.subtitle}</p>
                        <Link to={`/products/${product.slug}`}>
                          <h3 className="text-[13px] font-semibold line-clamp-2 leading-tight hover:text-primary transition-colors mb-2">
                            {product.name}
                          </h3>
                        </Link>
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-[15px] font-black text-foreground">{formatNGN(product.price)}</p>
                            {product.oldPrice && <p className="text-[10px] text-muted-foreground line-through">{formatNGN(product.oldPrice)}</p>}
                          </div>
                          <button onClick={() => handleAddToCart(product.id)} disabled={isOOS || isAdded} className={`w-9 h-9 flex items-center justify-center rounded-xl transition-all shrink-0 ${isAdded ? 'bg-green-500 text-white' : isOOS ? 'bg-muted text-muted-foreground cursor-not-allowed' : 'bg-primary text-white hover:bg-blue-700'}`} title={isAdded ? 'Added!' : 'Add to cart'}>
                            <ShoppingCart size={15} />
                          </button>
                        </div>
                      </div>
                    </div>;
            })}
              </div>
            </main>

            {/* ── RIGHT: Summary sidebar ── */}
            <aside className="desktop-sidebar">
              <div className="bg-white rounded-2xl border border-border overflow-hidden sticky top-20">
                <div className="px-5 py-4 border-b border-border">
                  <h3 className="text-[15px] font-bold text-foreground">Wishlist Summary</h3>
                </div>
                <div className="px-5 py-4 space-y-4">
                  <div className="space-y-2">
                    {wishlistItems.map(item => {
                  const p = item.product;
                  return <div key={item.id} className="flex items-center gap-2.5">
                          <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-50 shrink-0">
                            {p.images[0] ? <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-lg">📦</div>}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[12px] font-medium line-clamp-1">{p.name}</p>
                            <p className="text-[11px] text-primary font-semibold">{formatNGN(p.price)}</p>
                          </div>
                          <button onClick={() => handleRemove(item.id)} className="text-red-400 hover:text-red-600 transition-colors" title="Remove">
                            <Heart size={14} className="fill-current" />
                          </button>
                        </div>;
                })}
                  </div>

                  <div className="border-t border-border pt-3">
                    <div className="flex justify-between text-[13px] mb-3">
                      <span className="text-muted-foreground">Total value</span>
                      <span className="font-black text-foreground">
                        {formatNGN(wishlistItems.reduce((s, item) => s + item.product.price, 0))}
                      </span>
                    </div>
                    <button onClick={() => navigate('/')} className="w-full h-10 bg-primary text-white text-[13px] font-bold rounded-xl hover:bg-blue-700 transition-colors">
                      Continue Shopping
                    </button>
                    <button onClick={shareWishlist} className="w-full mt-2 h-10 border border-border text-[13px] font-semibold rounded-xl hover:bg-muted transition-colors flex items-center justify-center gap-2">
                      <Share2 size={14} />
                      Share Wishlist
                    </button>
                  </div>
                </div>
              </div>
            </aside>
          </div>}

        <AlertTicker messages={DEMO_SETTINGS.alertTickerMessages} />
        <BottomNav />
      </div>
    </>;
}
