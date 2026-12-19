import React, { useEffect, useState } from 'react';
import NinilaLogo from './NinilaLogo';

const SESSION_KEY = 'ninila_intro_played';

export default function IntroOverlay({ onComplete }) {
  const [phase, setPhase] = useState(() => {
    if (typeof window !== 'undefined' && sessionStorage.getItem(SESSION_KEY) === 'true') {
      return 'done';
    }
    return 'centered';
  });

  useEffect(() => {
    if (phase === 'done') {
      onComplete?.();
      return;
    }

    // Hold centered for 2 seconds, then glide smoothly to top-left navbar
    const glideTimer = setTimeout(() => {
      setPhase('gliding');
    }, 2000);

    const finishTimer = setTimeout(() => {
      sessionStorage.setItem(SESSION_KEY, 'true');
      setPhase('done');
      onComplete?.();
    }, 2850);

    return () => {
      clearTimeout(glideTimer);
      clearTimeout(finishTimer);
    };
  }, [phase, onComplete]);

  if (phase === 'done') return null;

  const isGliding = phase === 'gliding';

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 transition-opacity duration-700 ease-out ${
        isGliding ? 'bg-wine/0 pointer-events-none' : 'bg-wine'
      }`}
    >
      {/* Subtle risograph background veil that fades out */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${
          isGliding ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 45%, rgba(158, 31, 84, 0.35), rgba(30, 6, 13, 0.96) 70%)',
        }}
      />

      {/* Centered Logo that animates to top-left navbar */}
      <div
        className={`fixed transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isGliding
            ? 'top-3.5 left-4 sm:left-8 translate-x-0 translate-y-0 scale-75 opacity-0'
            : 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 scale-100 opacity-100 animate-intro-pop'
        }`}
      >
        <div className="flex flex-col items-center text-center gap-4">
          <NinilaLogo size="lg" light />
          <p
            className={`text-xs tracking-[0.3em] uppercase text-gold-light/80 transition-opacity duration-300 ${
              isGliding ? 'opacity-0' : 'opacity-100'
            }`}
          >
            Sivakasi Atelier • Est. Craftsmanship
          </p>
        </div>
      </div>
    </div>
  );
}
