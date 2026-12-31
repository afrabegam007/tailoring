import React, { useEffect, useState } from 'react';

// Path geometry matches the canonical /ninila-needle-n.svg asset.
const NEEDLE_FILL = 'M 152 374 C 150 320 150 226 152 154 C 153 136 166 132 170 148 C 174 166 172 224 172 274 L 172 374 C 172 384 152 384 152 374 Z M 161 162 C 158 162 157 166 157 178 C 157 190 158 194 161 194 C 164 194 165 190 165 178 C 165 166 164 162 161 162 Z';
const NEEDLE_LINE = 'M 162 376 C 160 302 161 222 161 148';
const DIAGONAL_FILL = 'M 164 148 C 202 192 266 278 344 370 C 352 380 338 390 328 378 C 252 292 194 212 154 166 C 148 158 156 140 164 148 Z';
const DIAGONAL_LINE = 'M 162 154 C 202 198 268 284 338 374';
const RIGHT_FILL = 'M 346 148 C 330 186 322 232 326 276 C 330 318 338 352 346 374 C 349 384 365 380 362 370 C 352 326 344 282 346 238 C 348 202 358 172 364 154 C 368 142 352 136 346 148 Z';
const RIGHT_LINE = 'M 356 150 C 338 190 334 242 338 290 C 341 326 347 354 354 374';
const LOOP = 'M 358 150 C 371 133 387 139 381 154 C 377 165 366 166 360 159';
const HIGHLIGHT = 'M 169 158 C 207 202 267 284 337 368';

const DRAW_END_AT_MS = 2000;
const MOVE_DURATION_MS = 650;
const FINISH_AT_MS = DRAW_END_AT_MS + MOVE_DURATION_MS + 250;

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
  const [phase, setPhase] = useState('draw');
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
    }, DRAW_END_AT_MS);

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
        <svg className="intro-symbol" viewBox="0 0 512 512" role="presentation" aria-hidden="true">
          <defs>
            <linearGradient id="introNeedleGold" x1="140" y1="130" x2="374" y2="384" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#F7E2A4" />
              <stop offset="0.24" stopColor="#D9B15A" />
              <stop offset="0.48" stopColor="#B48634" />
              <stop offset="0.7" stopColor="#E9C979" />
              <stop offset="0.88" stopColor="#C59741" />
              <stop offset="1" stopColor="#9B6D27" />
            </linearGradient>
            <linearGradient id="introShine" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#FFF5CF" stopOpacity="0" />
              <stop offset="0.5" stopColor="#FFF8DF" stopOpacity="0.82" />
              <stop offset="1" stopColor="#FFF5CF" stopOpacity="0" />
            </linearGradient>
            <clipPath id="introNClip">
              <path d={NEEDLE_FILL} fillRule="evenodd" />
              <path d={DIAGONAL_FILL} />
              <path d={RIGHT_FILL} />
              <path d={LOOP} fill="none" stroke="white" strokeWidth="4" />
            </clipPath>
          </defs>

          <g transform="translate(256 256) scale(1.18) translate(-256 -256)">
          <path className="intro-needle-line" d={NEEDLE_LINE} fill="none" stroke="url(#introNeedleGold)" strokeWidth="18" strokeLinecap="round" />
          <path className="intro-diagonal-line" d={DIAGONAL_LINE} fill="none" stroke="url(#introNeedleGold)" strokeWidth="14" strokeLinecap="round" />
          <path className="intro-right-line" d={RIGHT_LINE} fill="none" stroke="url(#introNeedleGold)" strokeWidth="14" strokeLinecap="round" />
          <path className="intro-loop-line" d={LOOP} fill="none" stroke="url(#introNeedleGold)" strokeWidth="3.6" strokeLinecap="round" />

          <path className="intro-needle-fill" d={NEEDLE_FILL} fill="url(#introNeedleGold)" fillRule="evenodd" />
          <path className="intro-diagonal-fill" d={DIAGONAL_FILL} fill="url(#introNeedleGold)" />
          <path className="intro-right-fill" d={RIGHT_FILL} fill="url(#introNeedleGold)" />
          <path className="intro-highlight" d={HIGHLIGHT} fill="none" stroke="#FFF5CF" strokeWidth="1.6" strokeLinecap="round" />

          <rect className="intro-shine" x="-260" y="80" width="180" height="352" fill="url(#introShine)" clipPath="url(#introNClip)" transform="rotate(18 256 256)" />
          </g>
        </svg>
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
