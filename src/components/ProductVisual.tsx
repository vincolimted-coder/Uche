import { useState } from 'react';
import { Product } from '../types/store';

interface ProductVisualProps {
  product: Product;
  className?: string;
  interactiveHover?: boolean;
}

export function ProductVisual({
  product,
  className = '',
  interactiveHover = true,
}: ProductVisualProps) {
  const [imgError, setImgError] = useState(false);

  if (product.imageUrl && !imgError) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#F4F5F7] ${className}`}>
        <img
          src={product.imageUrl}
          alt={`${product.name} — ${product.leatherFinish}`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`w-full h-full object-cover object-center ${
            interactiveHover
              ? 'transition-transform duration-300 ease-out group-hover:scale-[1.03]'
              : ''
          }`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-[#F5F7FC] to-[#E9EEF7] text-center ${className}`}
    >
      <span className="font-display text-xl font-semibold text-[#102E70]">
        BELLA FOOTWEARS
      </span>
      <span className="mt-1 text-xs tracking-widest uppercase text-[#96721F]">
        {product.name}
      </span>
    </div>
  );
}
