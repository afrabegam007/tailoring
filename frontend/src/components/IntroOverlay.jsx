import React, { useEffect, useState } from 'react';

const NEEDLE = 'M 38 310 L 72 48 C 75 27 84 16 96 16 C 108 16 114 27 111 39 C 108 51 98 60 85 68 L 77 49';
const THREAD = 'M 45 57 C 75 27 119 54 149 108 C 176 158 188 211 173 242 C 166 255 155 249 158 236 C 162 220 171 201 177 182 L 198 34';

export default function IntroOverlay() {
  const [phase, setPhase] = useState('symbol');

  useEffect(() => {
    const brandTimer = setTimeout(() => setPhase('brand'), 1080);
    const fadeTimer = setTimeout(() => setPhase('fading'), 1940);
    const finishTimer = setTimeout(() => setPhase('done'), 2300);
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
      className={`intro-screen pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden transition-opacity duration-[360ms] ease-out ${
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
              <linearGradient id="ninilaMetalGold" x1="35" y1="270" x2="170" y2="38" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#9C6B24" />
                <stop offset="0.28" stopColor="#E7C56C" />
                <stop offset="0.53" stopColor="#FFF0B8" />
                <stop offset="0.76" stopColor="#C89438" />
                <stop offset="1" stopColor="#F8E3A1" />
              </linearGradient>
              <linearGradient id="ninilaSweepGold" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#FFF5CC" stopOpacity="0" />
                <stop offset="0.42" stopColor="#D7AB4C" stopOpacity="0.12" />
                <stop offset="0.5" stopColor="#FFF8D8" stopOpacity="1" />
                <stop offset="0.58" stopColor="#D7AB4C" stopOpacity="0.16" />
                <stop offset="1" stopColor="#FFF5CC" stopOpacity="0" />
              </linearGradient>
              <filter id="ninilaSoftGlow" x="-50%" y="-25%" width="200%" height="150%">
                <feGaussianBlur stdDeviation="3.4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <clipPath id="ninilaNClip">
                <path d={NEEDLE} />
                <path d={THREAD} fill="none" stroke="white" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
              </clipPath>
            </defs>

            <path className="intro-needle-glow" d={NEEDLE} fill="url(#ninilaMetalGold)" filter="url(#ninilaSoftGlow)" />
            <path className="intro-thread-base" d={THREAD} fill="none" stroke="url(#ninilaMetalGold)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path className="intro-thread-trace" d={THREAD} fill="none" stroke="#FFF4C7" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            <rect className="intro-metal-sweep" x="-250" y="0" width="220" height="320" fill="url(#ninilaSweepGold)" clipPath="url(#ninilaNClip)" />
            <ellipse className="intro-needle-eye" cx="96" cy="34" rx="3.1" ry="7.2" transform="rotate(17 96 34)" />
          </svg>
        </div>

        <div className={`intro-brand text-center ${phase === 'symbol' ? '' : 'intro-brand-visible'}`}>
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
