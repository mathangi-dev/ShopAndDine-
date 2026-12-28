import React, { useState } from 'react';
import { ShoppingBag, UtensilsCrossed } from 'lucide-react';

export default function SmartImage({ src, alt, variant = 'product', className = '' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={`smart-img-fallback ${variant === 'restaurant' ? 'restaurant' : ''} ${className}`}>
        {variant === 'restaurant' ? <UtensilsCrossed size={28} strokeWidth={1.6} /> : <ShoppingBag size={28} strokeWidth={1.6} />}
        <span>{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
