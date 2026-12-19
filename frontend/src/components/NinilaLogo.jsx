import React from 'react';

export default function NinilaLogo({ size = 'md', light = false, showWordmark = true }) {
  const dim = size === 'lg' ? 'w-20 h-20' : size === 'sm' ? 'w-9 h-9' : 'w-11 h-11';
  const titleColor = light ? 'text-ivory' : 'text-wine';
  const subColor = light ? 'text-gold-light' : 'text-burgundy';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${dim} rounded-full bg-wine border border-gold/60 flex items-center justify-center shadow-md shrink-0 relative`}
      >
        <svg viewBox="0 0 180 180" fill="none" className="w-full h-full p-0.5">
          <circle cx="90" cy="90" r="82" stroke="#C69B4B" strokeWidth="2" strokeDasharray="4 4" />
          <circle cx="90" cy="90" r="72" stroke="#C69B4B" strokeWidth="1.2" />
          <path
            d="M52 122V58L90 104L128 58V122"
            stroke="#DFBE7D"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M90 34C94 42 102 46 110 46C102 46 94 50 90 58C86 50 78 46 70 46C78 46 86 42 90 34Z"
            fill="#C69B4B"
          />
          <path
            d="M90 124L96 134L90 144L84 134L90 124Z"
            fill="#9E1F54"
            stroke="#C69B4B"
            strokeWidth="1.5"
          />
        </svg>
      </div>
      {showWordmark && (
        <div className="leading-none">
          <span
            className={`block font-serif font-semibold tracking-[0.14em] uppercase ${
              size === 'lg' ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'
            } ${titleColor}`}
          >
            Ninila Designs
          </span>
          <span
            className={`block text-[10px] tracking-[0.26em] uppercase mt-1 font-medium ${subColor}`}
          >
            Ladies Tailoring &amp; Couture
          </span>
        </div>
      )}
    </div>
  );
}
