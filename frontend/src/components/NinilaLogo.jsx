import React from 'react';

export default function NinilaLogo({ size = 'md', light = false, showWordmark = true }) {
  const dim = size === 'lg' ? 'w-20 h-20' : size === 'sm' ? 'w-9 h-9' : 'w-11 h-11';
  const titleColor = light ? 'text-ivory' : 'text-wine';
  const subColor = light ? 'text-gold-light' : 'text-burgundy';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <span className={`relative inline-flex ${dim} shrink-0 overflow-hidden rounded-full bg-wine shadow-md`}>
        <img
          src="/ninila-brand-logo.png"
          alt={showWordmark ? '' : 'Ninila Designs official logo'}
          aria-hidden={showWordmark ? 'true' : undefined}
          className="absolute max-w-none"
          style={{ width: '250%', height: '250%', left: '-87.5%', top: '-45%' }}
        />
      </span>
      {showWordmark && (
        <span className="leading-none">
          <span
            className={`block font-serif font-semibold tracking-[0.14em] uppercase ${
              size === 'lg' ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'
            } ${titleColor}`}
          >
            Ninila Designs
          </span>
          <span className={`mt-1 block text-[10px] font-medium tracking-[0.26em] uppercase ${subColor}`}>
            Ladies Tailoring &amp; Couture
          </span>
        </span>
      )}
    </div>
  );
}
