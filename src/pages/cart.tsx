import { useNavigate } from "react-router";
import { ArrowLeft, Minus, Plus, Trash2, ShoppingCart, Tag, Truck, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BottomNav from '@/components/jewaco/BottomNav';
import AlertTicker from '@/components/jewaco/AlertTicker';
import EmptyState from '@/components/jewaco/EmptyState';
import { useCart } from '@/hooks/useCart';
import { DEMO_SETTINGS, formatNGN } from '@/lib/store';
export default function CartPage() {
  const navigate = useNavigate();
  const {
    items,
    loading,
    updateQty,
    removeItem,
    subtotal,
    deliveryFee,
    total
  } = useCart();
  return <>
      <title>Cart — Jewaco Electronics</title>
      <div className="app-shell pb-safe">

        {/* ── Sticky header ── */}
        <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-border flex items-center px-4 h-14 md:px-8">
          <button onClick={() => navigate(-1)} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted mr-2 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-[16px] font-bold flex-1">My Cart</h1>
          {!loading && items.length > 0 && <span className="text-[13px] text-muted-foreground">
              {items.length} item{items.length !== 1 ? 's' : ''}
            </span>}
        </div>

        {/* ── Body ── */}
        {loading ? <div className="py-24 text-center">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-[13px] text-muted-foreground mt-3">Loading cart…</p>
          </div> : items.length === 0 ? <div className="px-4 py-8 md:px-8">
            <EmptyState icon={<ShoppingCart size={36} className="text-gray-300" />} title="Your cart is empty" description="Add products to your cart to get started" action={{
          label: 'Start Shopping',
          href: '/'
        }} />
          </div> : (/* ── Desktop two-column layout ── */
      <div className="desktop-layout md:px-8 md:py-6 px-4 py-4">

            {/* ── LEFT: Cart items ── */}
            <main className="desktop-content space-y-3">
              <h2 className="desktop-only text-[18px] font-black text-foreground mb-1">
                Shopping Cart
                <span className="ml-2 text-[14px] font-normal text-muted-foreground">({items.length} items)</span>
              </h2>

              {items.map(item => <div key={item.id} className="bg-white rounded-2xl border border-border p-4 transition-shadow hover:shadow-sm">
                  <div className="flex gap-4">
                    {/* Product image */}
                    <div className="w-20 h-20 md:w-24 md:h-24 rounded-xl overflow-hidden bg-gray-50 shrink-0 cursor-pointer" onClick={() => navigate(`/product/${item.product.slug}`)}>
                      {item.product.images[0] ? <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-3xl">📦</div>}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] md:text-[14px] font-semibold line-clamp-2 cursor-pointer hover:text-primary transition-colors leading-snug" onClick={() => navigate(`/product/${item.product.slug}`)}>
                            {item.product.name}
                          </p>
                          <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">{item.product.subtitle}</p>
                          {item.product.brand && <span className="inline-block mt-1 text-[10px] font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                              {item.product.brand}
                            </span>}
                        </div>
                        <button onClick={() => removeItem(item.id)} className="w-8 h-8 flex items-center justify-center rounded-xl text-red-400 hover:bg-red-50 transition-colors shrink-0" title="Remove item">
                          <Trash2 size={15} />
                        </button>
                      </div>

                      {/* Price + qty row */}
                      <div className="flex items-center justify-between mt-3">
                        <div>
                          <span className="text-[16px] md:text-[18px] font-black text-primary">
                            {formatNGN(item.product.price * item.quantity)}
                          </span>
                          {item.quantity > 1 && <span className="ml-1.5 text-[11px] text-muted-foreground">
                              ({formatNGN(item.product.price)} each)
                            </span>}
                        </div>

                        {/* Quantity stepper */}
                        <div className="flex items-center gap-2">
                          <button onClick={() => item.quantity > 1 ? updateQty(item.id, item.quantity - 1) : removeItem(item.id)} className="w-8 h-8 flex items-center justify-center rounded-xl border border-border hover:bg-muted transition-colors">
                            <Minus size={14} />
                          </button>
                          <span className="text-[14px] font-bold w-7 text-center tabular-nums">{item.quantity}</span>
                          <button onClick={() => updateQty(item.id, item.quantity + 1)} className="w-8 h-8 flex items-center justify-center rounded-xl bg-primary text-white hover:bg-blue-700 transition-colors">
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>)}

              {/* Trust badges — desktop only */}
              <div className="desktop-only mt-4 grid grid-cols-3 gap-3">
                {[{
              icon: <Truck size={16} className="text-primary" />,
              label: 'Free delivery',
              sub: 'Orders above ₦50,000'
            }, {
              icon: <ShieldCheck size={16} className="text-primary" />,
              label: 'Secure checkout',
              sub: 'SSL encrypted'
            }, {
              icon: <Tag size={16} className="text-primary" />,
              label: 'Best prices',
              sub: 'Negotiate any item'
            }].map(b => <div key={b.label} className="flex items-center gap-2.5 bg-muted/60 rounded-xl px-3 py-2.5">
                    <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm shrink-0">{b.icon}</div>
                    <div>
                      <p className="text-[12px] font-semibold text-foreground">{b.label}</p>
                      <p className="text-[10px] text-muted-foreground">{b.sub}</p>
                    </div>
                  </div>)}
              </div>
            </main>

            {/* ── RIGHT: Order summary sidebar ── */}
            <aside className="desktop-sidebar">
              <div className="bg-white rounded-2xl border border-border overflow-hidden sticky top-20">
                <div className="px-5 py-4 border-b border-border">
                  <h3 className="text-[15px] font-bold text-foreground">Order Summary</h3>
                </div>
                <div className="px-5 py-4 space-y-3">
                  {/* Line items */}
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {items.map(item => <div key={item.id} className="flex items-center justify-between gap-2 text-[12px]">
                        <span className="text-muted-foreground line-clamp-1 flex-1">
                          {item.product.name}
                          <span className="text-foreground font-medium"> ×{item.quantity}</span>
                        </span>
                        <span className="font-semibold shrink-0">{formatNGN(item.product.price * item.quantity)}</span>
                      </div>)}
                  </div>

                  <div className="border-t border-border pt-3 space-y-2">
                    <div className="flex justify-between text-[13px]">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-semibold">{formatNGN(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-[13px]">
                      <span className="text-muted-foreground">Delivery</span>
                      <span className={`font-semibold ${deliveryFee === 0 ? 'text-green-600' : ''}`}>
                        {deliveryFee === 0 ? 'FREE' : formatNGN(deliveryFee)}
                      </span>
                    </div>
                    {deliveryFee > 0 && <p className="text-[10px] text-muted-foreground bg-blue-50 rounded-lg px-2.5 py-1.5">
                        Add {formatNGN(50000 - subtotal)} more for free delivery
                      </p>}
                  </div>

                  <div className="border-t border-border pt-3 flex justify-between items-center">
                    <span className="text-[15px] font-black text-foreground">Total</span>
                    <span className="text-[20px] font-black text-primary">{formatNGN(total)}</span>
                  </div>

                  <Button onClick={() => navigate('/checkout')} className="w-full h-12 text-[14px] font-black rounded-xl bg-primary hover:bg-blue-700 mt-1">
                    Proceed to Checkout
                  </Button>

                  <button onClick={() => navigate('/')} className="w-full text-[12px] text-primary font-semibold py-2 hover:underline">
                    Continue Shopping
                  </button>
                </div>
              </div>
            </aside>

            {/* ── Mobile sticky checkout bar ── */}
            <div className="mobile-only fixed bottom-16 left-0 right-0 z-40 px-4 pb-2 pt-2 bg-white/95 backdrop-blur-sm border-t border-border">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[12px] text-muted-foreground">Total ({items.length} items)</span>
                <span className="text-[16px] font-black text-primary">{formatNGN(total)}</span>
              </div>
              <Button onClick={() => navigate('/checkout')} className="w-full h-11 text-[14px] font-black rounded-xl bg-primary hover:bg-blue-700">
                Checkout
              </Button>
            </div>
          </div>)}

        <AlertTicker messages={DEMO_SETTINGS.alertTickerMessages} />
        <BottomNav />
      </div>
    </>;
}
