import { useState } from 'react';
import { Link, useNavigate } from "react-router";
import { Heart, MessageCircle, ShoppingCart, Check } from 'lucide-react';
import { type Product, formatNGN, buildProductWhatsAppMessage, buildWhatsAppUrl } from '@/lib/store';
import { useWhatsAppNumber } from '@/hooks/useSettings';
import { useCart } from '@/hooks/useCart';
interface ProductCardProps {
  product: Product;
  wishlisted?: boolean;
  onWishlistToggle?: (productId: string) => void;
}
export default function ProductCard({
  product,
  wishlisted = false,
  onWishlistToggle
}: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [adding, setAdding] = useState(false);
  const whatsappNumber = useWhatsAppNumber();
  const {
    addToCart
  } = useCart();
  const navigate = useNavigate();
  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onWishlistToggle?.(product.id);
  };
  const handleWhatsApp = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const productUrl = `https://jewaco.ng/products/${product.slug}`;
    const message = buildProductWhatsAppMessage(product, productUrl);
    window.open(buildWhatsAppUrl(whatsappNumber, message), '_blank', 'noopener,noreferrer');
  };
  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (adding || product.stockStatus === 'out_of_stock') return;
    setAdding(true);
    await addToCart(product.id, 1);
    setAdding(false);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 3000);
  };
  const handleGoToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate('/cart');
  };
  const discount = product.oldPrice ? Math.round((product.oldPrice - product.price) / product.oldPrice * 100) : 0;
  const isOutOfStock = product.stockStatus === 'out_of_stock';
  return <Link to={`/products/${product.slug}`} className="block">
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-border card-hover group relative">
        {/* Image */}
        <div className="relative aspect-square bg-gray-50 overflow-hidden">
          {!imgError ? <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" onError={() => setImgError(true)} /> : null}

          {/* Watermark fallback */}
          <div className={`absolute inset-0 flex flex-col items-center justify-center gap-1 bg-gradient-to-br from-blue-50 to-blue-100 ${!imgError ? 'opacity-0' : 'opacity-100'}`} aria-hidden={!imgError}>
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center mb-1">
              <span className="text-white text-[14px] font-black">J</span>
            </div>
            <span className="text-[11px] font-bold text-primary tracking-wide">Jewaco Electronics</span>
            <span className="text-[9px] text-blue-400">by Jewako Enterprises</span>
          </div>

          {/* Subtle watermark */}
          <div className="absolute bottom-1.5 left-1.5 pointer-events-none">
            <span className="text-[8px] font-bold text-white/40 tracking-wide select-none">JEWACO</span>
          </div>

          {/* WhatsApp quick-chat */}
          <button onClick={handleWhatsApp} className="absolute bottom-2 right-2 w-8 h-8 bg-[#25D366] rounded-full flex items-center justify-center shadow-md md:opacity-0 md:group-hover:opacity-100 transition-opacity active:scale-90 z-10" aria-label="Chat on WhatsApp" title="Chat on WhatsApp">
            <MessageCircle size={15} className="text-white fill-white" />
          </button>

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {product.stockStatus === 'out_of_stock' && <span className="bg-gray-800 text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
                OUT OF STOCK
              </span>}
            {product.stockStatus === 'low_stock' && <span className="bg-amber-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
                LOW STOCK
              </span>}
            {discount > 0 && <span className="bg-primary text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
                -{discount}%
              </span>}
          </div>

          {/* Out of stock overlay */}
          {isOutOfStock && <div className="absolute inset-0 bg-white/60" />}

          {/* Wishlist */}
          <button onClick={handleWishlist} className="absolute top-2 right-2 w-7 h-7 bg-white rounded-full shadow-sm flex items-center justify-center transition-transform active:scale-90 z-10" aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}>
            <Heart size={14} className={wishlisted ? 'text-red-500 fill-red-500' : 'text-gray-400'} />
          </button>
        </div>

        {/* Info */}
        <div className="p-2.5 pb-1.5">
          <p className="text-[11px] text-muted-foreground line-clamp-1 mb-0.5">{product.subtitle}</p>
          <h3 className="text-[13px] font-semibold text-foreground line-clamp-2 leading-tight mb-1.5">
            {product.name}
          </h3>
          <div className="flex items-center gap-1.5 mb-2">
            <span className="text-[14px] font-bold text-foreground">{formatNGN(product.price)}</span>
            {product.oldPrice && <span className="text-[11px] text-muted-foreground line-through">{formatNGN(product.oldPrice)}</span>}
          </div>

          {/* Add to Cart button */}
          <button onClick={handleAddToCart} disabled={isOutOfStock || adding} className={`w-full flex items-center justify-center gap-1.5 rounded-xl py-2 text-[12px] font-bold transition-all active:scale-95 mb-1.5
              ${isOutOfStock ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : addedToCart ? 'bg-green-500 text-white' : 'bg-primary text-white hover:bg-blue-700'}`} aria-label="Add to cart">
            {addedToCart ? <><Check size={13} /> Added!</> : <><ShoppingCart size={13} /> {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</>}
          </button>

          {product.negotiationEnabled && <div className="mb-1">
              <span className="text-[10px] text-primary font-medium bg-blue-50 px-2 py-0.5 rounded-full">
                Negotiable
              </span>
            </div>}
        </div>

        {/* "Go to Cart" slide-up banner */}
        <div className={`absolute bottom-0 left-0 right-0 bg-gray-900 text-white flex items-center justify-between px-3 py-2.5 transition-transform duration-300 rounded-b-2xl z-20
            ${addedToCart ? 'translate-y-0' : 'translate-y-full'}`}>
          <span className="text-[12px] font-semibold">Added to cart!</span>
          <button onClick={handleGoToCart} className="text-[12px] font-black text-blue-300 hover:text-white transition-colors">
            Go to Cart →
          </button>
        </div>
      </div>
    </Link>;
}
