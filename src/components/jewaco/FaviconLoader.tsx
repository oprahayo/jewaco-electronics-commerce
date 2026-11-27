/**
 * FaviconLoader — Dynamically updates the browser favicon from settings.
 * Loads once on mount and updates the <link rel="icon"> tag.
 */
import { useEffect } from 'react';
import { useSettings } from '@/hooks/useSettings';

export default function FaviconLoader() {
  const { settings } = useSettings();

  useEffect(() => {
    if (!settings?.brandFavicon) return;

    // Find or create favicon link element
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }

    // Update href
    link.href = settings.brandFavicon;
  }, [settings?.brandFavicon]);

  return null; // This component doesn't render anything
}
