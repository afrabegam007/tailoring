import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Lock } from 'lucide-react';
import NinilaLogo from './NinilaLogo';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/booking', label: 'Booking' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar({ scrollProgress = 0 }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const location = useLocation();

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const timeString = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  // Scroll-reactive dial rotation (0 to 360 deg based on scrollProgress)
  const dialAngle = Math.round(scrollProgress * 360);

  return (
    <header className="sticky top-0 z-40 border-b border-gold/25 bg-ivory/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-2.5 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0 focus:outline-none">
          <NinilaLogo size="sm" />
        </Link>

        {/* Live Scroll-Reactive Editorial Clock */}
        <div
          className="hidden lg:flex items-center gap-2.5 px-3 py-1.5 rounded-full border border-gold/35 bg-ivory-warm/80"
          title="Atelier Live Time — Dial responds to gallery scroll position"
        >
          <span
            className="w-5 h-5 rounded-full border border-burgundy/40 flex items-center justify-center relative shrink-0"
            aria-hidden="true"
          >
            <span
              className="w-0.5 h-2 bg-magenta rounded-full origin-bottom transition-transform duration-150"
              style={{ transform: `translateY(-2px) rotate(${dialAngle}deg)` }}
            />
            <span className="w-1 h-1 rounded-full bg-gold absolute" />
          </span>
          <span className="font-mono text-[11px] tracking-wider text-wine uppercase">
            {timeString} IST
          </span>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `text-xs uppercase tracking-[0.18em] font-medium transition-colors pb-0.5 border-b ${
                  isActive
                    ? 'text-burgundy border-gold font-semibold'
                    : 'text-wine/75 border-transparent hover:text-magenta'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] px-3 py-1.5 rounded-full border border-burgundy/30 text-burgundy hover:bg-burgundy hover:text-ivory transition-colors"
          >
            <Lock className="w-3 h-3" />
            Admin
          </Link>
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-lg border border-gold/30 text-wine hover:bg-ivory-warm"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gold/25 bg-ivory px-4 py-4 space-y-2">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-gold/20">
            <span className="font-mono text-[11px] text-burgundy">{timeString} IST</span>
            <span className="text-[11px] uppercase tracking-widest text-wine/60">Sivakasi Atelier</span>
          </div>
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `block py-2 px-3 rounded-lg text-sm uppercase tracking-[0.14em] ${
                  isActive ? 'bg-burgundy text-ivory font-medium' : 'text-wine hover:bg-ivory-warm'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <Link
            to="/admin"
            className="flex items-center gap-2 py-2 px-3 rounded-lg text-sm uppercase tracking-[0.14em] text-burgundy border border-burgundy/25"
          >
            <Lock className="w-3.5 h-3.5" />
            Admin Portal
          </Link>
        </div>
      )}
    </header>
  );
}
