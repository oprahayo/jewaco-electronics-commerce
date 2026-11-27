import { Link } from "react-router";
import { ArrowLeft, FileText } from 'lucide-react';
import BottomNav from '@/components/jewaco/BottomNav';
export default function TermsPage() {
  return <>
      <title>Terms of Service — Jewaco Electronics</title>
      <div className="app-shell pb-safe">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 h-14 flex items-center px-4 md:h-16 md:px-8">
          <Link to="/" className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 mr-2">
            <ArrowLeft size={20} />
          </Link>
          <div className="flex items-center gap-2">
            <FileText size={18} className="text-primary" />
            <h1 className="text-[16px] font-bold">Terms of Service</h1>
          </div>
        </header>

        <div className="px-4 py-6 md:px-8 md:py-8 max-w-3xl">
          <p className="text-[12px] text-muted-foreground mb-6">Last updated: January 2025</p>

          <div className="space-y-6 text-[14px] leading-relaxed text-foreground">

            <section>
              <h2 className="text-[16px] font-bold mb-2">1. Acceptance of Terms</h2>
              <p className="text-muted-foreground">
                By accessing or using Jewaco Electronics ("the Platform"), you agree to be bound by these Terms of Service. If you do not agree, please do not use our services.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-bold mb-2">2. Eligibility</h2>
              <p className="text-muted-foreground">
                You must be at least 18 years old to create an account and make purchases. By using the Platform, you represent that you meet this requirement.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-bold mb-2">3. Orders & Payments</h2>
              <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                <li>All prices are listed in Nigerian Naira (₦) and are subject to change without notice.</li>
                <li>Orders are confirmed only after successful payment verification.</li>
                <li>For bank transfers, orders are confirmed after admin review of your payment proof.</li>
                <li>For crypto payments, orders are confirmed after blockchain verification by our team.</li>
                <li>We reserve the right to cancel orders in cases of pricing errors or stock unavailability.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-[16px] font-bold mb-2">4. Delivery</h2>
              <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                <li>Delivery timelines are estimates and not guaranteed.</li>
                <li>Jewaco is not liable for delays caused by logistics partners or force majeure events.</li>
                <li>Ensure your delivery address is accurate. We are not responsible for failed deliveries due to incorrect addresses.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-[16px] font-bold mb-2">5. Returns & Refunds</h2>
              <p className="text-muted-foreground">
                Items may be returned within 7 days of delivery if they are defective, damaged, or not as described. To initiate a return, contact us via WhatsApp with your order number and photos of the issue. Refunds are processed within 5–10 business days after inspection.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-bold mb-2">6. Price Negotiation</h2>
              <p className="text-muted-foreground">
                Our negotiation feature allows customers to submit offers on eligible products. Submitted offers are not binding until explicitly accepted by our team. Counter-offers expire after 48 hours if not accepted.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-bold mb-2">7. Prohibited Activities</h2>
              <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                <li>Submitting fraudulent payment proofs</li>
                <li>Creating multiple accounts to abuse referral or promotional systems</li>
                <li>Attempting to reverse-engineer or scrape the Platform</li>
                <li>Using the Platform for any unlawful purpose</li>
              </ul>
            </section>

            <section>
              <h2 className="text-[16px] font-bold mb-2">8. Limitation of Liability</h2>
              <p className="text-muted-foreground">
                Jewaco Electronics shall not be liable for any indirect, incidental, or consequential damages arising from your use of the Platform. Our total liability shall not exceed the amount paid for the specific order in dispute.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-bold mb-2">9. Governing Law</h2>
              <p className="text-muted-foreground">
                These Terms are governed by the laws of the Federal Republic of Nigeria. Any disputes shall be resolved in Nigerian courts.
              </p>
            </section>

            <section>
              <h2 className="text-[16px] font-bold mb-2">10. Changes to Terms</h2>
              <p className="text-muted-foreground">
                We may update these Terms at any time. Continued use of the Platform after changes constitutes acceptance of the new Terms.
              </p>
            </section>

          </div>

          <div className="mt-8 pt-6 border-t border-gray-200 flex gap-4">
            <Link to="/privacy" className="text-[13px] text-primary font-semibold">Privacy Policy →</Link>
            <Link to="/faq" className="text-[13px] text-primary font-semibold">FAQs →</Link>
          </div>
        </div>

        <BottomNav />
      </div>
    </>;
}
