import React, { useEffect, useState } from 'react';

const SESSION_KEY = 'ninila_intro_played';

function CornerFloral({ className = '' }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={`w-16 h-16 sm:w-24 sm:h-24 text-gold/45 pointer-events-none ${className}`}
    >
      <path
        d="M8 8C36 8 54 18 66 36C48 34 30 42 20 58C12 42 8 26 8 8Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M14 14C28 24 40 36 50 50"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="2 3"
      />
      <circle cx="24" cy="24" r="3" fill="currentColor" />
      <path
        d="M10 42C24 40 34 46 38 58C26 56 16 52 10 42Z"
        stroke="currentColor"
        strokeWidth="1"
      />
      <path
        d="M42 10C40 24 46 34 58 38C56 26 52 16 42 10Z"
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}

function SparkleStar({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z" />
    </svg>
  );
}

export default function IntroOverlay({ onComplete }) {
  const [phase, setPhase] = useState(() => {
    if (typeof window !== 'undefined' && sessionStorage.getItem(SESSION_KEY) === 'true') {
      return 'done';
    }
    return 'playing';
  });

  useEffect(() => {
    if (phase === 'done') {
      onComplete?.();
      return;
    }

    // Begin smooth exit at 1.65s so total intro duration is exactly 2.0s
    const fadeTimer = setTimeout(() => {
      setPhase('fading');
    }, 1650);

    const finishTimer = setTimeout(() => {
      sessionStorage.setItem(SESSION_KEY, 'true');
      setPhase('done');
      onComplete?.();
    }, 2000);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(finishTimer);
    };
  }, [phase, onComplete]);

  if (phase === 'done') return null;

  const isFading = phase === 'fading';

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden transition-all duration-350 ease-out ${
        isFading ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 45%, #4A0E22 0%, #2B0713 52%, #140308 100%)',
      }}
    >
      {/* Subtle Golden Corner Florals */}
      <CornerFloral className="absolute top-3 left-3 sm:top-6 sm:left-6" />
      <CornerFloral className="absolute top-3 right-3 sm:top-6 sm:right-6 -scale-x-100" />
      <CornerFloral className="absolute bottom-3 left-3 sm:bottom-6 sm:left-6 -scale-y-100" />
      <CornerFloral className="absolute bottom-3 right-3 sm:bottom-6 sm:right-6 -scale-x-100 -scale-y-100" />

      {/* Center Stage */}
      <div className="relative flex flex-col items-center justify-center text-center px-6">
        {/* Golden Radial Glow */}
        <div
          className="animate-intro-aura absolute -top-10 w-64 h-64 sm:w-80 sm:h-80 rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(245, 208, 107, 0.34) 0%, rgba(198, 155, 75, 0.12) 45%, transparent 72%)',
          }}
        />

        {/* Golden Flash Burst */}
        <div
          className="animate-intro-flash absolute top-2 w-48 h-48 sm:w-56 sm:h-56 rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 248, 214, 0.85) 0%, rgba(245, 208, 107, 0.35) 38%, transparent 70%)',
          }}
        />

        {/* Light Streak Sweep */}
        <div
          className="animate-intro-streak absolute top-16 w-72 sm:w-96 h-10 pointer-events-none blur-md"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255, 244, 198, 0.75) 50%, transparent 100%)',
          }}
        />

        {/* Custom Needle-and-Thread "N" Emblem */}
        <div className="relative w-36 h-36 sm:w-44 sm:h-44 flex items-center justify-center">
          <svg viewBox="0 0 180 180" fill="none" className="w-full h-full overflow-visible">
            <defs>
              <linearGradient id="ninilaGold" x1="20" y1="20" x2="160" y2="160" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFF4CC" />
                <stop offset="45%" stopColor="#F0C764" />
                <stop offset="100%" stopColor="#B88428" />
              </linearGradient>
            </defs>

            {/* Subtle Ornamental Halo Ring */}
            <circle
              cx="90"
              cy="90"
              r="76"
              stroke="url(#ninilaGold)"
              strokeOpacity="0.28"
              strokeWidth="1"
              strokeDasharray="3 5"
            />

            {/* Animated Needle-Drawn Letter N */}
            <path
              d="M46 134 V46 L134 134 V46"
              stroke="url(#ninilaGold)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-intro-draw-n"
            />

            {/* Fine Golden Thread Accent Loop */}
            <path
              d="M46 134 C34 146 28 134 38 124"
              stroke="#FFF4CC"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.7"
            />
          </svg>

          {/* Moving Golden Sewing Needle */}
          <svg
            viewBox="0 0 40 40"
            fill="none"
            className="animate-intro-needle absolute w-8 h-8 sm:w-10 sm:h-10 text-[#FFF4CC] drop-shadow-[0_0_8px_rgba(245,208,107,0.95)]"
          >
            <path
              d="M6 34 L34 6"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <ellipse
              cx="30"
              cy="10"
              rx="1.6"
              ry="3.4"
              transform="rotate(45 30 10)"
              stroke="#2B0713"
              strokeWidth="1.2"
              fill="#FFF4CC"
            />
          </svg>

          {/* Sparkle Glints */}
          <SparkleStar className="animate-intro-sparkle-1 absolute top-4 right-5 w-4 h-4 text-[#FFF4CC] drop-shadow-[0_0_8px_rgba(255,244,204,1)]" />
          <SparkleStar className="animate-intro-sparkle-2 absolute bottom-6 left-4 w-3 h-3 text-[#F5D06B] drop-shadow-[0_0_6px_rgba(245,208,107,0.95)]" />
        </div>

        {/* Brand Typography */}
        <h1
          className="animate-intro-title font-serif text-4xl sm:text-6xl font-semibold uppercase mt-3 bg-gradient-to-b from-[#FFF7D6] via-[#F2CA6B] to-[#B9862B] bg-clip-text text-transparent drop-shadow-[0_4px_18px_rgba(242,202,107,0.35)]"
        >
          NINILA
        </h1>

        <p className="animate-intro-subtitle text-[11px] sm:text-xs tracking-[0.42em] uppercase text-[#DFBE7D] mt-2 font-medium">
          TAILORING &amp; DESIGNS
        </p>
      </div>
    </div>
  );
}
