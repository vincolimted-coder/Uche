import { OFFICIAL_LOGO_SRC } from '../data/products';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  inverted?: boolean;
}

export function BrandLogo({
  size = 'md',
  showWordmark = true,
  inverted = false,
}: BrandLogoProps) {
  const sizeClasses = {
    sm: 'h-10 w-10',
    md: 'h-11 w-11 sm:h-12 sm:w-12',
    lg: 'h-24 w-24 sm:h-28 sm:w-28',
  }[size];

  return (
    <span className="inline-flex items-center gap-3 shrink-0">
      <span
        className={`inline-flex items-center justify-center rounded-full bg-[#FAF6EC] overflow-hidden shrink-0 ${sizeClasses}`}
      >
        <img
          src={OFFICIAL_LOGO_SRC}
          alt="BELLA FOOTWEARS — BESPOKE official logo"
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain"
        />
      </span>
      {showWordmark && (
        <span
          className={`font-display text-lg sm:text-xl font-semibold tracking-[0.06em] whitespace-nowrap shrink-0 ${
            inverted ? 'text-white' : 'text-[#0B1733]'
          }`}
        >
          BELLA FOOTWEARS
        </span>
      )}
    </span>
  );
}
