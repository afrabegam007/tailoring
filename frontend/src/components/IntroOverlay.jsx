import React, { useEffect, useState } from 'react';

export default function IntroOverlay() {
  const [phase, setPhase] = useState('playing');

  useEffect(() => {
    const fadeTimer = setTimeout(() => setPhase('fading'), 1650);
    const finishTimer = setTimeout(() => setPhase('done'), 2000);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(finishTimer);
    };
  }, []);

  if (phase === 'done') return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden transition-opacity duration-[350ms] ease-out ${
        phase === 'fading' ? 'opacity-0' : 'opacity-100'
      }`}
      style={{ background: 'radial-gradient(circle at 50% 46%, #32101a 0%, #1b070d 56%, #120308 100%)' }}
    >
      <div
        className="animate-intro-aura pointer-events-none absolute h-[min(90vw,620px)] w-[min(90vw,620px)] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(245, 208, 107, 0.25) 0%, rgba(198, 155, 75, 0.1) 44%, transparent 72%)' }}
      />
      <div
        className="animate-intro-streak pointer-events-none absolute h-12 w-[min(100vw,760px)] blur-md"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(255, 244, 198, 0.7), transparent)' }}
      />
      <img
        src="/ninila-brand-logo.png"
        alt="Ninila Designs official brand logo"
        fetchPriority="high"
        className="animate-intro-logo relative z-10 w-[min(78vw,460px)] rounded-[1.75rem] object-contain shadow-[0_0_48px_rgba(198,155,75,0.18)]"
      />
    </div>
  );
}
