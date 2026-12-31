import React, { useEffect, useState } from 'react';

const LOGO_URL = '/ninila-official-logo.png';
const REVEAL_END_AT_MS = 2000;
const MOVE_DURATION_MS = 650;
const FINISH_AT_MS = REVEAL_END_AT_MS + MOVE_DURATION_MS + 250;

let introPlayed = false;

function getHeaderTarget() {
  const emblem = document.querySelector('.navbar-logo-emblem');
  if (emblem) {
    const rect = emblem.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, size: rect.width };
    }
  }
  return { x: 42, y: 36, size: 36 };
}

export default function IntroOverlay() {
  const [phase, setPhase] = useState('reveal');
  const [flight, setFlight] = useState(null);

  useEffect(() => {
    if (introPlayed || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      introPlayed = true;
      setPhase('done');
      return undefined;
    }
    introPlayed = true;

    const moveTimer = setTimeout(() => {
      const initialSize = Math.min(window.innerWidth * 0.44, window.innerHeight * 0.44, 220);
      const target = getHeaderTarget();
      setFlight({
        dx: target.x - window.innerWidth / 2,
        dy: target.y - window.innerHeight * 0.44,
        scale: target.size / initialSize,
      });
      setPhase('moving');
    }, REVEAL_END_AT_MS);

    const fadeTimer = setTimeout(() => setPhase('fading'), FINISH_AT_MS - 180);
    const finishTimer = setTimeout(() => setPhase('done'), FINISH_AT_MS);

    return () => {
      clearTimeout(moveTimer);
      clearTimeout(fadeTimer);
      clearTimeout(finishTimer);
    };
  }, []);

  if (phase === 'done') return null;

  const isMoving = phase === 'moving' || phase === 'fading';
  const flightStyle = isMoving && flight
    ? {
        transform: `translate(calc(-50% + ${flight.dx}px), calc(-50% + ${flight.dy}px)) scale(${flight.scale})`,
      }
    : undefined;

  return (
    <div
      aria-hidden="true"
      className={`intro-screen pointer-events-none fixed inset-0 z-50 overflow-hidden transition-opacity duration-200 ease-out ${
        phase === 'fading' ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className={`intro-aura ${isMoving ? 'intro-aura-leaving' : ''}`} />
      <div className={`intro-logo-flight ${isMoving ? 'intro-logo-moving' : ''}`} style={flightStyle}>
        <img src={LOGO_URL} alt="" className="intro-official-logo h-full w-full rounded-full object-contain" />
      </div>
      <div className={`intro-brand ${isMoving ? 'intro-brand-leaving' : 'intro-brand-visible'}`}>
        <h1 className="font-serif text-3xl font-medium uppercase tracking-[0.3em] text-[#E8C56A] sm:text-5xl sm:tracking-[0.38em]">
          Ninila Designs
        </h1>
        <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.34em] text-[#D8B968] sm:text-xs sm:tracking-[0.46em]">
          Ladies Tailoring &amp; Couture
        </p>
      </div>
    </div>
  );
}
