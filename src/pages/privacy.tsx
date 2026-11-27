import { Link } from "react-router";
import { ArrowLeft, Shield } from 'lucide-react';
import BottomNav from '@/components/jewaco/BottomNav';
export default function PrivacyPage() {
  return <>
      <title>Privacy Policy — Jewaco Electronics</title>
      <div className="app-shell pb-safe">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 h-14 flex items-center px-4 md:h-16 md:px-8">
          <Link to="/" className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 mr-2">
            <ArrowLeft size={20} />
          </Link>
          <div className="flex items-center gap-2">
            <Shield size={18} className="text-primary" />
            <h1 className="text-[16px] font-bold">Privacy Policy</h1>
          </div>
        </header>

        <div className="px-4 py-6 md:px-8 md:py-8 max-w-3xl">
          <p className="text-[12px] text-muted-foreground mb-6">Last updated: January 2025</p>

          <div className="space-y-6 text-[14px] leading-relaxed text-foreground">

            <section>
              <h2 className="text-[16px] font-bold mb-2">1. Introduction</h2>
              <p className="text-muted-foreground">
                Jewaco Electronics ("we", "us", or "our") is committed to protecting your personal information. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our website and services.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-bold mb-2">2. Information We Collect</h2>
              <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                <li><strong className="text-foreground">Account information:</strong> Name, email address, phone number, and password when you register.</li>
                <li><strong className="text-foreground">Order information:</strong> Delivery address, payment method, and transaction history.</li>
                <li><strong className="text-foreground">Device information:</strong> IP address, browser type, and operating system for security purposes.</li>
                <li><strong className="text-foreground">Usage data:</strong> Pages visited, products viewed, and search queries to improve your experience.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-[16px] font-bold mb-2">3. How We Use Your Information</h2>
              <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                <li>Process and fulfil your orders</li>
                <li>Send order confirmations and delivery updates</li>
                <li>Respond to customer service requests</li>
                <li>Prevent fraud and ensure platform security</li>
                <li>Improve our products and services</li>
                <li>Send promotional communications (with your consent)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-[16px] font-bold mb-2">4. Payment Information</h2>
              <p className="text-muted-foreground">
                We do not store your card details. Payments via Paystack are processed securely on their platform. Bank transfer proofs are stored solely to verify your payment and are deleted after confirmation. Crypto transaction hashes are stored for verification purposes only.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-bold mb-2">5. Sharing Your Information</h2>
              <p className="text-muted-foreground">
                We do not sell your personal data. We may share information with:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-muted-foreground mt-2">
                <li>Delivery partners to fulfil your orders</li>
                <li>Payment processors (Paystack) for transaction processing</li>
                <li>Law enforcement when required by Nigerian law</li>
              </ul>
            </section>

            <section>
              <h2 className="text-[16px] font-bold mb-2">6. Data Retention</h2>
              <p className="text-muted-foreground">
                We retain your account data for as long as your account is active. Order records are kept for 7 years for tax and legal compliance. You may request deletion of your account at any time from your account settings.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-bold mb-2">7. Your Rights</h2>
              <p className="text-muted-foreground">Under applicable Nigerian data protection regulations, you have the right to:</p>
              <ul className="list-disc pl-5 space-y-1 text-muted-foreground mt-2">
                <li>Access the personal data we hold about you</li>
                <li>Request correction of inaccurate data</li>
                <li>Request deletion of your account and data</li>
                <li>Opt out of marketing communications</li>
              </ul>
            </section>

            <section>
              <h2 className="text-[16px] font-bold mb-2">8. Cookies</h2>
              <p className="text-muted-foreground">
                We use essential cookies to keep you logged in and remember your cart. We use analytics cookies to understand how our site is used. You can manage cookie preferences via your browser settings.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-bold mb-2">9. Contact Us</h2>
              <p className="text-muted-foreground">
                For privacy-related enquiries, please contact us via WhatsApp or email from your <Link to="/account" className="text-primary font-medium">account support page</Link>.
              </p>
            </section>

          </div>

          <div className="mt-8 pt-6 border-t border-gray-200 flex gap-4">
            <Link to="/terms" className="text-[13px] text-primary font-semibold">Terms of Service →</Link>
            <Link to="/faq" className="text-[13px] text-primary font-semibold">FAQs →</Link>
          </div>
        </div>

        <BottomNav />
      </div>
    </>;
}
