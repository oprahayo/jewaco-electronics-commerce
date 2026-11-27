import { Link, useNavigate } from "react-router";
import { Home, ArrowLeft, Search, Tag } from 'lucide-react';
import Logo from '@/components/jewaco/Logo';
export default function NotFoundPage() {
  const navigate = useNavigate();
  return <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex flex-col">
      {/* Top bar */}
      <div className="px-5 py-4 flex items-center gap-2">
        <Link to="/">
          <Logo height={40} maxWidth={160} />
        </Link>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center pb-16">

        {/* Illustration */}
        <div className="relative mb-8">
          {/* Big 404 */}
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-[80px] md:text-[120px] font-black text-primary/10 leading-none select-none">4</span>
            <div className="w-20 h-20 md:w-28 md:h-28 bg-white rounded-3xl flex items-center justify-center shadow-xl shadow-primary/20 -mt-2 p-2">
              <Logo height={undefined} maxWidth={undefined} className="w-full h-full object-contain" alt="Jewaco" />
            </div>
            <span className="text-[80px] md:text-[120px] font-black text-primary/10 leading-none select-none">4</span>
          </div>
          {/* Decorative dots */}
          <div className="absolute -top-4 -left-4 w-3 h-3 bg-primary/20 rounded-full" />
          <div className="absolute -bottom-2 -right-6 w-5 h-5 bg-blue-200 rounded-full" />
          <div className="absolute top-8 -right-8 w-2 h-2 bg-primary/30 rounded-full" />
        </div>

        {/* Text */}
        <h1 className="text-[26px] md:text-[32px] font-black text-foreground mb-2 leading-tight">
          Page Not Found
        </h1>
        <p className="text-[14px] md:text-[15px] text-muted-foreground max-w-xs leading-relaxed mb-8">
          Looks like this page went out of stock. Let's get you back to shopping premium electronics.
        </p>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs">
          <Link to="/" className="flex-1 flex items-center justify-center gap-2 bg-primary text-white text-[14px] font-bold h-12 rounded-2xl shadow-md shadow-primary/30 hover:bg-blue-700 transition-colors">
            <Home size={16} />
            Back to Shop
          </Link>
          <button onClick={() => navigate(-1)} className="flex-1 flex items-center justify-center gap-2 bg-white text-foreground text-[14px] font-bold h-12 rounded-2xl border-2 border-border hover:border-primary hover:text-primary transition-colors">
            <ArrowLeft size={16} />
            Go Back
          </button>
        </div>

        {/* Quick links */}
        <div className="mt-10 w-full max-w-sm">
          <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-4">
            Or explore
          </p>
          <div className="grid grid-cols-2 gap-3">
            {[{
            to: '/search',
            icon: Search,
            label: 'Search Products'
          }, {
            to: '/offers',
            icon: Tag,
            label: 'My Offers'
          }].map(item => <Link key={item.to} to={item.to} className="flex items-center gap-2.5 bg-white border border-border rounded-2xl px-4 py-3 text-[13px] font-semibold text-foreground hover:border-primary hover:text-primary transition-colors">
                <item.icon size={16} className="text-primary shrink-0" />
                {item.label}
              </Link>)}
          </div>
        </div>
      </div>

      {/* Bottom brand strip */}
      <div className="py-4 text-center border-t border-border bg-white/60">
        <p className="text-[11px] text-muted-foreground">
          &copy; {new Date().getFullYear()} Jewaco Electronics &mdash; Premium Gadgets Nigeria
        </p>
      </div>
    </div>;
}
