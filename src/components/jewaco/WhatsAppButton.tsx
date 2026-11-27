import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/store';

interface WhatsAppButtonProps {
  phone: string;
  message: string;
  className?: string;
  variant?: 'full' | 'icon';
}

export default function WhatsAppButton({ phone, message, className = '', variant = 'full' }: WhatsAppButtonProps) {
  const url = buildWhatsAppUrl(phone, message);

  if (variant === 'icon') {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={`w-12 h-12 bg-[#25D366] rounded-full flex items-center justify-center shadow-md active:scale-95 transition-transform ${className}`}
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle size={22} className="text-white fill-white" />
      </a>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`flex items-center justify-center gap-2 w-full h-12 bg-[#25D366] hover:bg-[#20BA5A] text-white rounded-xl font-semibold text-[14px] transition-colors active:scale-[0.98] ${className}`}
    >
      <MessageCircle size={18} className="fill-white" />
      Chat on WhatsApp
    </a>
  );
}
