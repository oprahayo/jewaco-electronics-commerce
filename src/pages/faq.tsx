import { useState } from 'react';
import { Link } from "react-router";
import { ArrowLeft, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import BottomNav from '@/components/jewaco/BottomNav';
const FAQS = [{
  category: 'Orders & Payments',
  items: [{
    q: 'How do I place an order?',
    a: 'Browse our catalogue, add items to your cart, and proceed to checkout. You can pay via Paystack (card/bank), bank transfer, or cryptocurrency.'
  }, {
    q: 'How long does payment confirmation take?',
    a: 'Paystack payments are confirmed instantly. Bank transfer proofs are reviewed within 1–4 business hours. Crypto payments are confirmed after blockchain verification, usually within 30 minutes.'
  }, {
    q: 'Can I cancel my order?',
    a: 'Orders can be cancelled before they enter the "Processing" stage. Contact us via WhatsApp immediately with your order number.'
  }, {
    q: 'What payment methods do you accept?',
    a: 'We accept card payments via Paystack, direct bank transfers, and cryptocurrency (BTC, ETH, USDT). All payment options are available at checkout.'
  }]
}, {
  category: 'Delivery',
  items: [{
    q: 'How long does delivery take?',
    a: 'Delivery within Lagos typically takes 1–3 business days. Other states take 3–7 business days depending on your location.'
  }, {
    q: 'Do you deliver nationwide?',
    a: 'Yes, we deliver to all 36 states in Nigeria. Delivery fees vary by location and are calculated at checkout.'
  }, {
    q: 'How do I track my order?',
    a: 'You can track your order status in real time from your Order History page. You will also receive WhatsApp notifications at each stage.'
  }]
}, {
  category: 'Returns & Refunds',
  items: [{
    q: 'What is your return policy?',
    a: 'We accept returns within 7 days of delivery for items that are defective, damaged, or not as described. Items must be in original packaging.'
  }, {
    q: 'How do I initiate a return?',
    a: 'Contact us via WhatsApp with your order number and clear photos of the issue. Our team will guide you through the return process.'
  }, {
    q: 'How long do refunds take?',
    a: 'Refunds are processed within 5–10 business days after we receive and inspect the returned item.'
  }]
}, {
  category: 'Negotiation & Offers',
  items: [{
    q: 'How does price negotiation work?',
    a: 'On eligible products, you will see a "Negotiate Price" button. Submit your offer and our team will review it. We may accept, counter, or decline your offer.'
  }, {
    q: 'How long does it take to get a response on my offer?',
    a: 'We typically respond to offers within 2–6 business hours during working hours (9am–6pm WAT, Monday–Saturday).'
  }, {
    q: 'Can I negotiate on all products?',
    a: 'Negotiation is available on selected products marked with the "Negotiate" badge. Not all products are eligible.'
  }]
}, {
  category: 'Account & Security',
  items: [{
    q: 'How do I verify my account (KYC)?',
    a: 'Go to Account → Verification / KYC and follow the steps to submit your ID. Verified accounts get access to higher negotiation limits and priority support.'
  }, {
    q: 'I forgot my password. What do I do?',
    a: 'On the login page, click "Forgot password" and enter your email. You will receive a reset link within a few minutes.'
  }, {
    q: 'How do I delete my account?',
    a: 'You can request account deletion from the Danger Zone section in your Account page. Note that order history is retained for legal compliance.'
  }]
}];
function FAQItem({
  q,
  a
}: {
  q: string;
  a: string;
}) {
  const [open, setOpen] = useState(false);
  return <div className="border-b border-gray-100 last:border-0">
      <button onClick={() => setOpen(!open)} className="w-full flex items-start justify-between gap-3 py-4 text-left">
        <span className="text-[13px] font-semibold text-foreground leading-snug">{q}</span>
        {open ? <ChevronUp size={16} className="text-primary shrink-0 mt-0.5" /> : <ChevronDown size={16} className="text-muted-foreground shrink-0 mt-0.5" />}
      </button>
      {open && <p className="text-[13px] text-muted-foreground leading-relaxed pb-4 -mt-1">{a}</p>}
    </div>;
}
export default function FAQPage() {
  return <>
      <title>FAQs — Jewaco Electronics</title>
      <div className="app-shell pb-safe">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 h-14 flex items-center px-4 md:h-16 md:px-8">
          <Link to="/" className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 mr-2">
            <ArrowLeft size={20} />
          </Link>
          <div className="flex items-center gap-2">
            <HelpCircle size={18} className="text-primary" />
            <h1 className="text-[16px] font-bold">Frequently Asked Questions</h1>
          </div>
        </header>

        <div className="px-4 py-6 md:px-8 md:py-8 max-w-3xl space-y-6">
          {FAQS.map(section => <div key={section.category} className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              <div className="px-4 py-3 bg-blue-50 border-b border-gray-100">
                <h2 className="text-[13px] font-bold text-primary">{section.category}</h2>
              </div>
              <div className="px-4">
                {section.items.map(item => <FAQItem key={item.q} q={item.q} a={item.a} />)}
              </div>
            </div>)}

          <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5 text-center">
            <p className="text-[14px] font-bold text-foreground mb-1">Still have questions?</p>
            <p className="text-[13px] text-muted-foreground mb-4">Our support team is available on WhatsApp 9am–6pm WAT, Mon–Sat.</p>
            <Link to="/account" className="inline-flex items-center gap-2 bg-primary text-white text-[13px] font-bold px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-colors">
              Contact Support
            </Link>
          </div>
        </div>

        <BottomNav />
      </div>
    </>;
}
