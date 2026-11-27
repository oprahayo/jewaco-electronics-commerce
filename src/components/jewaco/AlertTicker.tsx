import { ShieldAlert } from 'lucide-react';

interface AlertTickerProps {
  messages: string[];
}

export default function AlertTicker({ messages }: AlertTickerProps) {
  if (messages.length === 0) return null;

  // Duplicate messages for seamless loop
  const combined = [...messages, ...messages].join('   •   ');

  return (
    <div className="fixed bottom-16 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-40 bg-red-600 text-white px-3 py-2 flex items-center gap-2 overflow-hidden">
      <ShieldAlert size={14} className="shrink-0" />
      <div className="flex-1 overflow-hidden">
        <div className="marquee-track whitespace-nowrap text-[11px] font-medium">
          {combined}
        </div>
      </div>
    </div>
  );
}
