import React, { useEffect, useState } from 'react';

const NEEDLE_BODY = 'M 49 307 L 78 43 L 77 30 C 76 22 79 17 83 15 C 88 17 91 23 90 31 L 88 43 L 49 307 Z';
const THREAD = 'M 45 57 C 75 27 119 54 149 108 C 176 158 188 211 173 242 C 166 255 155 249 158 236 C 162 220 171 201 177 182 L 198 34';
const BRAND_REVEAL_AT_MS = 3000;
const EXIT_AT_MS = 5000;
const INTRO_END_AT_MS = 5350;

export default function IntroOverlay() {
  const [phase, setPhase] = useState('needle');

  useEffect(() => {
    const brandTimer = setTimeout(() => setPhase('brand'), BRAND_REVEAL_AT_MS);
    const fadeTimer = setTimeout(() => setPhase('fading'), EXIT_AT_MS);
    const finishTimer = setTimeout(() => setPhase('done'), INTRO_END_AT_MS);
    return () => {
      clearTimeout(brandTimer);
      clearTimeout(fadeTimer);
      clearTimeout(finishTimer);
    };
  }, []);

  if (phase === 'done') return null;

  return (
    <div
      aria-hidden="true"
      className={`intro-screen pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden transition-opacity duration-[350ms] ease-out ${
        phase === 'fading' ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="intro-aura" />
      <div className="intro-red-streak intro-red-streak-one" />
      <div className="intro-red-streak intro-red-streak-two" />

      <div className="intro-content">
        <div className="intro-symbol-stage">
          <svg className="intro-symbol" viewBox="0 0 200 320" role="presentation" aria-hidden="true">
            <defs>
              <linearGradient id="ninilaNeedleGold" x1="45" y1="302" x2="90" y2="15" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#A4752D" />
                <stop offset="0.36" stopColor="#D7B254" />
                <stop offset="0.72" stopColor="#F2D982" />
                <stop offset="1" stopColor="#B8842F" />
              </linearGradient>
              <linearGradient id="ninilaNeedleLight" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" stopColor="#FFF1B9" stopOpacity="0" />
                <stop offset="0.48" stopColor="#FFF9DF" stopOpacity="1" />
                <stop offset="1" stopColor="#EAC76C" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="ninilaSweepGold" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#FFF5CC" stopOpacity="0" />
                <stop offset="0.42" stopColor="#D7AB4C" stopOpacity="0.12" />
                <stop offset="0.5" stopColor="#FFF8D8" stopOpacity="1" />
                <stop offset="0.58" stopColor="#D7AB4C" stopOpacity="0.16" />
                <stop offset="1" stopColor="#FFF5CC" stopOpacity="0" />
              </linearGradient>
              <clipPath id="ninilaNeedleClip">
                <path d={NEEDLE_BODY} />
              </clipPath>
              <clipPath id="ninilaNClip">
                <path d={NEEDLE_BODY} />
                <path d={THREAD} fill="none" stroke="white" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
              </clipPath>
            </defs>

            <path className="intro-needle-body" d={NEEDLE_BODY} fill="url(#ninilaNeedleGold)" />
            <rect className="intro-needle-sweep" x="0" y="276" width="200" height="42" fill="url(#ninilaNeedleLight)" clipPath="url(#ninilaNeedleClip)" />
            <ellipse className="intro-needle-eye" cx="83.5" cy="29.5" rx="2.7" ry="6.6" transform="rotate(5 83.5 29.5)" />

            <path className="intro-thread-base" d={THREAD} fill="none" stroke="url(#ninilaNeedleGold)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <path className="intro-thread-trace" d={THREAD} fill="none" stroke="#FFF0B0" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round" />
            <rect className="intro-metal-sweep" x="-250" y="0" width="220" height="320" fill="url(#ninilaSweepGold)" clipPath="url(#ninilaNClip)" />
          </svg>
        </div>

        <div className={`intro-brand text-center ${phase === 'needle' ? '' : 'intro-brand-visible'}`}>
          <h1 className="font-serif text-3xl font-medium uppercase tracking-[0.3em] text-[#E8C56A] sm:text-5xl sm:tracking-[0.38em]">
            Ninila Designs
          </h1>
          <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.34em] text-[#D8B968] sm:text-xs sm:tracking-[0.46em]">
            Ladies Tailoring &amp; Couture
          </p>
        </div>
      </div>
    </div>
  );
}


