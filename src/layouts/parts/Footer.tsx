import { Link } from "react-router";
import Logo from '@/components/jewaco/Logo';

/**
 * Jewaco Electronics footer — shown on desktop only (mobile uses BottomNav).
 * Kept minimal; full-width inside the app-shell.
 */
export default function Footer() {
  const year = new Date().getFullYear();
  return <footer className="desktop-only border-t border-border bg-white mt-auto">
      <div className="max-w-[1280px] mx-auto px-6 py-5">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">

          {/* Brand */}
          <div className="flex items-center gap-3">
            <Logo height={32} maxWidth={120} />
            <span className="text-[12px] text-muted-foreground">© {year}</span>
          </div>

          {/* Links */}
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 justify-center">
            <Link to="/about" className="text-[12px] text-muted-foreground hover:text-foreground transition-colors">About Us</Link>
            <Link to="/faq" className="text-[12px] text-muted-foreground hover:text-foreground transition-colors">FAQs</Link>
            <Link to="/privacy" className="text-[12px] text-muted-foreground hover:text-foreground transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="text-[12px] text-muted-foreground hover:text-foreground transition-colors">Terms of Service</Link>
            <Link to="/account/referral" className="text-[12px] text-muted-foreground hover:text-foreground transition-colors">Referral Programme</Link>
          </nav>

        </div>
      </div>
    </footer>;
}
