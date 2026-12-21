import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { WHATSAPP_URL } from '../components/WhatsAppButton';

const COLLECTIONS = [
  {
    id: 'bridal-couture',
    plate: '01',
    title: 'Bridal Silk Blouses',
    subtitle: 'Zari, Maggam & Sculpted Fit',
    description:
      'Custom-drafted bridal blouses in deep burgundy and wine silk, adorned with antique gold zari and pearl edging.',
    image: '/images/bridal-blouse.jpg',
    rotation: '-rotate-2',
    serviceLink: '/services/bridal-blouse',
  },
  {
    id: 'aari-embroidery',
    plate: '02',
    title: 'Khatla Aari Craft',
    subtitle: 'Heirloom Hand Needlework',
    description:
      'Every motif is hand-stretched on our wooden aari frame and worked stitch-by-stitch with kasab, beads, and sequins.',
    image: '/images/aari-embroidery.jpg',
    rotation: 'rotate-1',
    serviceLink: '/services/aari-embroidery',
  },
  {
    id: 'saree-tassels',
    plate: '03',
    title: 'Kanjivaram Kuchu & Pleats',
    subtitle: 'Saree Tassel Work & Pre-Pleating',
    description:
      'Hand-knotted silk tassels with antique gold beads and precision steam pre-pleating for effortless draping.',
    image: '/images/saree-tassels.jpg',
    rotation: '-rotate-1',
    serviceLink: '/services/saree-tassel-work',
  },
  {
    id: 'atelier-tailoring',
    plate: '04',
    title: 'Sivakasi Atelier',
    subtitle: 'Bespoke Pattern Drafting',
    description:
      'From everyday normal blouses to statement designer silhouettes, every garment is cut to your personal measurements.',
    image: '/images/tailoring-craft.jpg',
    rotation: 'rotate-2',
    serviceLink: '/services/normal-blouse',
  },
  {
    id: 'saree-conversions',
    plate: '05',
    title: 'Saree Converted Couture',
    subtitle: 'Anarkalis, Gowns & Twinning',
    description:
      'Transform cherished silk sarees into flowing floor-length gowns or coordinated Mom & Daughter ensembles.',
    image: '/images/saree-converted-dress.jpg',
    rotation: '-rotate-2',
    serviceLink: '/services/saree-converted-dress',
  },
  {
    id: 'kids-ethnic',
    plate: '06',
    title: 'Kids Festive Silk',
    subtitle: 'Pattu Pavadai & Custom Dresses',
    description:
      'Soft-lined traditional pattu pavadai sets and festive ethnic wear tailored for comfort and celebration.',
    image: '/images/kids-ethnic-dress.jpg',
    rotation: 'rotate-1',
    serviceLink: '/services/kids-dress',
  },
];

export default function HomePage({ onScrollProgress }) {
  const railRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });

  // Track the actual rail position without wrapping or moving it programmatically.
  const handleRailScroll = () => {
    const rail = railRef.current;
    if (!rail) return;

    const maxScroll = rail.scrollWidth - rail.clientWidth;
    onScrollProgress?.(maxScroll > 0 ? rail.scrollLeft / maxScroll : 0);

    const railCenter = rail.getBoundingClientRect().left + rail.clientWidth / 2;
    const cards = Array.from(rail.children);
    const closestIndex = cards.reduce((closest, card, index) => {
      const cardCenter = card.getBoundingClientRect().left + card.clientWidth / 2;
      const closestCenter = cards[closest].getBoundingClientRect().left + cards[closest].clientWidth / 2;
      return Math.abs(cardCenter - railCenter) < Math.abs(closestCenter - railCenter) ? index : closest;
    }, 0);
    setActiveIndex(closestIndex);
  };

  // Convert vertical mouse wheel to horizontal glide on desktop
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    const onWheel = (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        rail.scrollLeft += e.deltaY * 1.15;
      }
    };

    rail.addEventListener('wheel', onWheel, { passive: false });
    return () => rail.removeEventListener('wheel', onWheel);
  }, []);

  // Pointer drag handlers
  const handlePointerDown = (e) => {
    const rail = railRef.current;
    if (!rail) return;
    dragState.current = {
      active: true,
      startX: e.pageX - rail.offsetLeft,
      scrollLeft: rail.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    if (!dragState.current.active || !railRef.current) return;
    const x = e.pageX - railRef.current.offsetLeft;
    const walk = (x - dragState.current.startX) * 1.35;
    if (Math.abs(walk) > 6) {
      dragState.current.moved = true;
    }
    railRef.current.scrollLeft = dragState.current.scrollLeft - walk;
  };

  const handlePointerUp = () => {
    dragState.current.active = false;
    setIsDragging(false);
  };

  const jumpToCollection = (idx) => {
    const rail = railRef.current;
    const card = rail?.children[idx];
    if (!rail || !card) return;

    const railRect = rail.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const targetLeft = Math.max(0, Math.min(
      rail.scrollWidth - rail.clientWidth,
      rail.scrollLeft + cardRect.left - railRect.left,
    ));
    rail.scrollTo({ left: targetLeft, behavior: 'smooth' });
    setActiveIndex(idx);
  };

  const stepCollection = (direction) => {
    const nextIdx = Math.max(0, Math.min(COLLECTIONS.length - 1, activeIndex + direction));
    jumpToCollection(nextIdx);
  };

  return (
    <div className="riso-paper min-h-[calc(100vh-4.5rem)] flex flex-col justify-between">
      {/* Top Editorial Intro Strip */}
      <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-magenta font-semibold flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-gold-dark" />
            Risograph Editorial Lookbook • Sivakasi
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-wine mt-1 leading-tight">
            Heirloom Craft, <span className="italic text-burgundy">Tailored to You</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-burgundy text-ivory text-xs uppercase tracking-[0.18em] font-medium hover:bg-wine transition-colors shadow-sm"
          >
            <Calendar className="w-3.5 h-3.5 text-gold-light" />
            Enquire on WhatsApp
          </a>
          <Link
            to="/services"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-burgundy/35 text-burgundy text-xs uppercase tracking-[0.18em] font-medium hover:bg-ivory-warm transition-colors"
          >
            Explore 12 Services
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* Horizontal Editorial Rail */}
      <section aria-label="Fashion Collections Gallery" className="relative py-6 sm:py-8">
        {/* Left/Right Accessible Controls */}
        <div className="hidden md:flex items-center justify-between pointer-events-none absolute inset-y-0 left-3 right-3 z-20">
          <button
            type="button"
            onClick={() => stepCollection(-1)}
            className="pointer-events-auto w-10 h-10 rounded-full bg-ivory/90 border border-gold/40 shadow-md flex items-center justify-center text-wine hover:bg-burgundy hover:text-ivory transition-colors"
            aria-label="Previous collection"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => stepCollection(1)}
            className="pointer-events-auto w-10 h-10 rounded-full bg-ivory/90 border border-gold/40 shadow-md flex items-center justify-center text-wine hover:bg-burgundy hover:text-ivory transition-colors"
            aria-label="Next collection"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div
          ref={railRef}
          onScroll={handleRailScroll}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className={`flex items-center gap-7 sm:gap-10 overflow-x-auto no-scrollbar px-8 sm:px-16 py-6 select-none ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {COLLECTIONS.map((item) => (
            <article
              key={item.id}
              className={`riso-card sheen-overlay shrink-0 w-[78vw] sm:w-[330px] md:w-[360px] rounded-2xl p-4 border border-gold/30 transition-transform duration-500 hover:rotate-0 hover:-translate-y-1.5 ${item.rotation}`}
            >
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.22em] text-burgundy/75 mb-3">
                <span>Plate {item.plate}</span>
                <span>Ninila Atelier</span>
              </div>

              <Link
                to={item.serviceLink}
                onClick={(e) => {
                  if (dragState.current.moved) e.preventDefault();
                }}
                className="block focus:outline-none"
              >
                <div className="aspect-[4/5] rounded-xl overflow-hidden bg-ivory-paper border border-gold/20">
                  <img
                    src={item.image}
                    alt={item.title}
                    draggable={false}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>

                <div className="pt-4 pb-1">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-magenta font-semibold">
                    {item.subtitle}
                  </p>
                  <h2 className="font-serif text-2xl font-semibold text-wine mt-0.5 hover:text-burgundy transition-colors">
                    {item.title}
                  </h2>
                  <p className="text-xs text-wine/75 mt-1.5 leading-relaxed line-clamp-2">
                    {item.description}
                  </p>
                </div>
              </Link>

              <div className="mt-4 pt-3 border-t border-gold/20 flex items-center justify-between">
                  <Link
                    to={item.serviceLink}
                    onClick={(e) => {
                      if (dragState.current.moved) e.preventDefault();
                    }}
                    className="text-[11px] uppercase tracking-[0.18em] font-semibold text-burgundy hover:text-magenta inline-flex items-center gap-1.5"
                  >
                    View Craft <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      if (dragState.current.moved) e.preventDefault();
                    }}
                    className="text-[11px] uppercase tracking-[0.16em] text-gold-dark hover:text-wine font-medium"
                  >
                    Enquire
                  </a>
                </div>
            </article>
          ))}
        </div>
      </section>

      {/* Bottom Timeline Navigation */}
      <section className="border-t border-gold/25 bg-ivory/85 backdrop-blur-sm py-4 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar max-w-full pb-1 sm:pb-0">
            {COLLECTIONS.map((col, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => jumpToCollection(idx)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-mono tracking-wider whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-burgundy text-ivory shadow-sm'
                      : 'text-wine/70 hover:bg-ivory-warm hover:text-wine'
                  }`}
                >
                  {col.plate} • {col.title}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-wine/60 font-mono hidden lg:block">
            Drag, scroll, or use timeline to explore
          </p>
        </div>
      </section>
    </div>
  );
}
