import React from 'react';

export default function NinilaLogo({ size = 'md', light = false, showWordmark = true, navbarEmblem = false, brandName = 'Ninila Designs', tagline = 'Ladies Tailoring & Couture', logoUrl = '/ninila-brand-logo.png' }) {
  const dim = navbarEmblem
    ? 'h-8 w-8 sm:h-10 sm:w-10 lg:h-12 lg:w-12'
    : size === 'lg' ? 'w-20 h-20' : size === 'sm' ? 'h-7 w-7 sm:h-9 sm:w-9 lg:h-10 lg:w-10' : 'w-11 h-11';
  const gap = size === 'sm' ? 'gap-1.5 sm:gap-2.5 lg:gap-3' : 'gap-3';
  const titleColor = light ? 'text-ivory' : 'text-wine';
  const subColor = light ? 'text-gold-light' : 'text-burgundy';

  return (
    <div className={`inline-flex items-center ${gap} select-none`}>
      <span className={`relative inline-flex ${dim} shrink-0 overflow-hidden rounded-full ${navbarEmblem ? 'navbar-logo-emblem' : 'bg-wine shadow-md'}`}>
        <img
          src={logoUrl}
          alt={showWordmark ? '' : 'Ninila Designs official logo'}
          aria-hidden={showWordmark ? 'true' : undefined}
          className={`absolute max-w-none ${navbarEmblem ? 'navbar-logo-emblem-art' : ''}`}
          style={{
            width: navbarEmblem ? '260%' : '250%',
            height: '250%',
            left: navbarEmblem ? '-83%' : '-87.5%',
            top: navbarEmblem ? '-43%' : '-45%',
          }}
        />
      </span>
      {showWordmark && (
        <span className="whitespace-nowrap leading-none">
          <span
            className={`block font-serif font-semibold uppercase ${
              size === 'lg' ? 'text-2xl tracking-[0.14em] sm:text-3xl' : size === 'sm' ? 'text-[clamp(0.8125rem,4vw,1.25rem)] tracking-[0.08em] sm:tracking-[0.14em]' : 'text-lg tracking-[0.14em] sm:text-xl'
            } ${titleColor}`}
          >
            {brandName}
          </span>
          <span className={`mt-1 block font-medium uppercase ${size === 'sm' ? 'text-[clamp(0.4375rem,2.6vw,0.625rem)] tracking-[0.08em] sm:tracking-[0.2em] lg:tracking-[0.26em]' : 'text-[10px] tracking-[0.26em]'} ${subColor}`}>
            {tagline}
          </span>
        </span>
      )}
    </div>
  );
}
