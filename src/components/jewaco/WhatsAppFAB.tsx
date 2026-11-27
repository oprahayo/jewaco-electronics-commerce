import { useLocation } from "react-router";
import { MessageCircle } from 'lucide-react';
import { useWhatsAppNumber } from '@/hooks/useSettings';
import { buildWhatsAppUrl } from '@/lib/store';
const GENERIC_MESSAGE = "Hi! I'd like to enquire about a product on Jewaco Electronics.";

// Pages where the FAB should be hidden
const HIDDEN_PATHS = ['/admin', '/login', '/signup', '/checkout'];
export default function WhatsAppFAB() {
  const location = useLocation();
  const whatsappNumber = useWhatsAppNumber();

  // Hide on admin pages, auth pages, checkout, and product detail (has its own CTA)
  const path = location.pathname;
  const isHidden = HIDDEN_PATHS.some(p => path.startsWith(p)) || path.startsWith('/products/');
  if (isHidden) return null;
  const url = buildWhatsAppUrl(whatsappNumber, GENERIC_MESSAGE);
  return <a href={url} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp" className="fixed bottom-20 right-4 z-50 md:bottom-6 md:right-6 group">
      {/* Pulse ring */}
      <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-30 animate-ping" />

      {/* Button */}
      <span className="relative flex items-center gap-2 bg-[#25D366] hover:bg-[#20BA5A] text-white rounded-full shadow-lg transition-all duration-200 active:scale-95 pl-3 pr-4 py-3 md:pl-4 md:pr-5">
        <MessageCircle size={22} className="fill-white shrink-0" />
        <span className="text-[13px] font-bold hidden md:inline whitespace-nowrap">Chat on WhatsApp</span>
      </span>
    </a>;
}
