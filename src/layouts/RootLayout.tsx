import { type ReactElement } from 'react';
import Website from '@/layouts/Website';
import DesktopNav from '@/components/jewaco/DesktopNav';
import WhatsAppFAB from '@/components/jewaco/WhatsAppFAB';

interface RootLayoutProps {
  children: ReactElement;
}

// Jewaco: mobile app shell + desktop top nav
// Each page owns its own .app-shell div (mobile-first)
// DesktopNav is shown only on ≥768px via CSS .desktop-only
export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <Website>
      <>
        <DesktopNav />
        {children}
        <WhatsAppFAB />
      </>
    </Website>
  );
}
