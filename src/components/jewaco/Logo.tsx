import fallbackSrc from '@/assets/logo-data';
import { useSettings } from '@/hooks/useSettings';

interface LogoProps {
  className?: string;
  height?: number;
  maxWidth?: number;
  alt?: string;
  style?: React.CSSProperties;
}

export default function Logo({
  className = 'w-auto object-contain',
  height = 40,
  maxWidth = 160,
  alt = 'Jewaco Electronics',
  style,
}: LogoProps) {
  const { settings } = useSettings();
  // Use admin-uploaded logo if set, otherwise fall back to bundled asset
  const src = settings.brandLogo || fallbackSrc;

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={{ height: height ?? undefined, maxWidth: maxWidth ?? undefined, ...style }}
      draggable={false}
      onError={(e) => {
        // If the uploaded logo URL fails, fall back to bundled asset
        const img = e.currentTarget;
        if (img.src !== fallbackSrc) {
          img.src = fallbackSrc;
        }
      }}
    />
  );
}
